import { test, expect } from "@playwright/test";
import { chatFixture, chatRoomID } from "./chat-fixture";
import qa from "./fixtures/platform.json" with { type: "json" };
const doc = (page: any) =>
  page.evaluate(() => structuredClone((window as any).chatDocument));
async function open(page: any) {
  await page.getByTestId("chat.attachments").click();
  await page.getByTestId("chat.expression").click();
  await expect(page.getByTestId("expression.drawer")).toBeVisible();
}
for (const width of [320, 375, 390, 430])
  for (const lang of ["en", "th"])
    test(`expressions ${width} ${lang}: original grid, tap joins and sends, static Reduce Motion, replay and private draft`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await chatFixture(page, width, lang);
      await page.getByTestId("chat.input").fill("Keep this little sky.");
      await open(page);
      await expect(page.getByTestId("chat.input")).toHaveCount(0);
      const geometry = await page
        .locator(".expression-grid")
        .evaluate((el) => ({
          width: el.clientWidth,
          scroll: document.documentElement.scrollWidth,
          cells: [...el.querySelectorAll("button")].map((x) => ({
            x: x.getBoundingClientRect().left,
            y: x.getBoundingClientRect().top,
            w: x.getBoundingClientRect().width,
          })),
          images: [...el.querySelectorAll("img")].every(
            (x) => x.complete && x.naturalWidth > 0,
          ),
        }));
      expect(geometry.scroll).toBeLessThanOrEqual(width);
      expect(geometry.cells).toHaveLength(12);
      expect(geometry.images).toBe(true);
      if (width === 375) {
        expect(geometry.cells[0]!.x).toBe(4);
        expect(geometry.cells[0]!.w).toBe(88);
        expect(geometry.cells[1]!.x).toBe(97);
        // 34pt device safe area replaces the source's 16pt bottom gutter.
        expect(geometry.cells[0]!.y).toBe(504);
      }
      await page.screenshot({
        path: `test-results/revalidation/p4c-expressions/web/${width}-${lang}-grid.png`,
      });
      await page.getByTestId("weather-expression-06").click();
      await expect(page.getByTestId("expression.pending")).toHaveCount(0);
      await expect(page.getByTestId("expression.playback")).toBeVisible();
      const center = await page.locator(".expression-stage").evaluate((e) => {
        const rect = e.getBoundingClientRect(),
          style = getComputedStyle(document.documentElement);
        return {
          x: (rect.left + rect.right) / 2,
          y: (rect.top + rect.bottom) / 2,
          expectedY:
            (parseFloat(style.getPropertyValue("--safe-top")) +
              innerHeight -
              parseFloat(style.getPropertyValue("--safe-bottom"))) /
            2,
        };
      });
      expect(Math.abs(center.x - width / 2)).toBeLessThan(1);
      expect(Math.abs(center.y - center.expectedY)).toBeLessThan(1);
      expect(
        await page.getByTestId("expression.close").evaluate((e) => {
          const r = e.getBoundingClientRect();
          return (
            document
              .elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
              ?.closest("button") === e
          );
        }),
      ).toBe(true);
      await expect(page.getByTestId("expression.canvas")).not.toHaveClass(
        /visible/,
      );
      await page.screenshot({
        path: `test-results/revalidation/p4c-expressions/web/${width}-${lang}-reduced.png`,
      });
      await page.getByTestId("expression.close").click();
      await expect(page.getByTestId("chat.input")).toHaveValue(
        "Keep this little sky.",
      );
      const current = await doc(page);
      expect(current.roomDirectory.rooms.find((r:any)=>r.id===chatRoomID).memberIDs).toContain(qa.accountA);
      const sent = current.roomChats.messages.filter(
        (x: any) => x.kind === "expression",
      );
      expect(sent).toHaveLength(1);
      expect(
        current.roomChatByAccount[qa.accountA].drafts[chatRoomID].text,
      ).toBe("Keep this little sky.");
      await page.getByTestId("expression.replay." + sent[0].id).click();
      await page.getByTestId("expression.close").click();
      expect((await doc(page)).roomChats).toEqual(current.roomChats);
    });
test("failed commit keeps selection and join unchanged; explicit retry sends once; dragging a cell does not select", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await chatFixture(page);
  await open(page);
  const cell = page.getByTestId("weather-expression-01"),
    box = (await cell.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 45, box.y + 30);
  await page.mouse.up();
  await expect(page.getByTestId("expression.pending")).toHaveCount(0);
  const before = await doc(page);
  await page.evaluate(() => ((window as any).chatFail = true));
  await cell.click();
  await expect(
    page.getByRole("alert"),
  ).toBeVisible();
  expect(await doc(page)).toEqual(before);
  await page.evaluate(() => ((window as any).chatFail = false));
  await cell.click();
  await expect(page.getByTestId("expression.playback")).toBeVisible();
  expect(
    (await doc(page)).roomChats.messages.filter(
      (m: any) => m.kind === "expression",
    ),
  ).toHaveLength(1);
});
test("local packed video actually animates then ends without replay generating another message", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await chatFixture(page);
  let releaseVideo!: () => void;
  const videoReady = new Promise<void>((resolve) => { releaseVideo = resolve; });
  await page.route("**/expressions/*.mp4", async (route) => {
    await videoReady;
    await route.continue();
  });
  await open(page);
  try {
    await Promise.all([
      page.waitForRequest("**/expressions/*.mp4"),
      page.getByTestId("weather-expression-06").click(),
    ]);
    await expect(page.getByTestId("expression.playback")).toBeVisible();
    await expect(page.getByTestId("expression.canvas")).not.toHaveClass(/visible/);
    await expect(page.locator(".expression-playback-status")).toHaveCount(0);
  } finally {
    releaseVideo();
  }
  await expect(page.getByTestId("expression.canvas")).toHaveClass(/visible/);
  await page.waitForTimeout(500);
  await page.screenshot({
    path: "test-results/revalidation/p4c-expressions/web/375-en-animation.png",
  });
  await expect(page.getByTestId("expression.playback")).toHaveCount(0, {
    timeout: 15000,
  });
  const before = await doc(page),
    id = before.roomChats.messages.find((m: any) => m.kind === "expression").id;
  await page.getByTestId("expression.replay." + id).click();
  await expect(page.getByTestId("expression.canvas")).toHaveClass(/visible/);
  await page.getByTestId("expression.close").click();
  expect((await doc(page)).roomChats).toEqual(before.roomChats);
});

test("GPU setup failure can retry with a fresh canvas, then close without sending again", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await chatFixture(page, 375, "en", undefined, async () => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      let injected = false;
      HTMLCanvasElement.prototype.getContext = function (
        kind: string,
        ...args: any[]
      ): any {
        const context = (get as any).call(this, kind, ...args);
        if (kind === "webgl" && context && !injected) {
          injected = true;
          context.compileShader = () => {
            throw new Error("QA GPU initialization failure");
          };
        }
        return context;
      } as any;
    });
  });
  await open(page);
  await page.getByTestId("weather-expression-06").click();
  await expect(page.locator(".expression-playback-status")).toContainText(
    "could not play",
  );
  const before = await doc(page),
    oldCanvas = await page.getByTestId("expression.canvas").elementHandle();
  await page
    .locator(".expression-playback-status")
    .getByRole("button", { name: "Try again", exact: true })
    .click();
  await expect(page.getByTestId("expression.canvas")).toHaveClass(/visible/);
  expect(await oldCanvas!.evaluate((e) => e.isConnected)).toBe(false);
  await page.getByTestId("expression.close").click();
  expect((await doc(page)).roomChats).toEqual(before.roomChats);
});

test("reduced-motion image failure shows retry, refetches genuine local PNG and never plays or resends", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await chatFixture(page);
  let fail = true;
  await page.route("**/expressions/*.poster.png*", (r) =>
    fail ? r.abort() : r.continue(),
  );
  await open(page);
  await page.getByTestId("weather-expression-06").click();
  await expect(page.locator(".expression-playback-status")).toContainText(
    "could not play",
  );
  const before = await doc(page);
  fail = false;
  await page
    .locator(".expression-playback-status")
    .getByRole("button", { name: "Try again", exact: true })
    .click();
  await expect(page.locator(".expression-playback-status")).toHaveCount(0);
  await expect.poll(() => page.locator(".expression-poster")
    .evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByTestId("expression.canvas")).not.toHaveClass(
    /visible/,
  );
  await page.getByTestId("expression.close").click();
  expect((await doc(page)).roomChats).toEqual(before.roomChats);
});

test("375×812 L52 grid matches original vertical anchors with its 16pt source gutter", async ({ page }) => {
  await chatFixture(page, 375, "en");
  await page.evaluate(() => document.documentElement.style.setProperty("--safe-bottom", "16px"));
  await open(page);
  const drawer = await page.getByTestId("expression.drawer").boundingBox();
  expect(drawer?.x).toBe(0);
  expect(drawer?.width).toBe(375);
  expect(drawer!.y).toBeLessThan(513);
  await expect(page.locator(".expression-hint")).toBeVisible();
  const boxes = await page.locator(".expression-grid button").evaluateAll(elements => elements.map(e => {
    const r = e.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }));
  expect(boxes[0]).toEqual({ x: 4, y: 522, w: 88, h: 88 });
  expect(boxes[4]).toEqual({ x: 4, y: 615, w: 88, h: 88 });
  expect(boxes[8]).toEqual({ x: 4, y: 708, w: 88, h: 88 });
  await page.screenshot({ path: "test-results/revalidation/p4c-expressions/web/375-en-source-gutter-grid.png" });
});

test("live motion preference stops animation, shows genuine poster and resumes on a fresh canvas without business writes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await chatFixture(page);
  await open(page);
  await page.getByTestId("weather-expression-06").click();
  await expect(page.getByTestId("expression.canvas")).toHaveClass(/visible/);
  const before = await doc(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByTestId("expression.canvas")).not.toHaveClass(
    /visible/,
  );
  await expect(page.locator(".expression-poster")).toBeVisible();
  await expect(page.locator(".expression-playback-status")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.getByTestId("expression.canvas")).toHaveClass(/visible/);
  await page.getByTestId("expression.close").click();
  expect((await doc(page)).roomChats).toEqual(before.roomChats);
});

test('点击返回区域、消息区和底部安全区只收起表情面板', async ({page})=>{
  await chatFixture(page,390);
  await page.getByTestId('chat.input').fill('เก็บข้อความนี้');
  for (const [x,y] of [[22,63],[180,225],[195,837]]) {
    await open(page);
    const before=await doc(page);
    await page.mouse.click(x,y);
    await expect(page.getByTestId('expression.drawer')).toHaveCount(0);
    await expect(page.getByTestId('chat.input')).toHaveValue('เก็บข้อความนี้');
    const after=await doc(page);
    expect(after.roomDirectory).toEqual(before.roomDirectory);
    expect(after.roomChats).toEqual(before.roomChats);
  }
});
