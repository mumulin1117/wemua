import { expirePendingOperation } from "./task-feedback";
import { test, expect } from "./task-feedback";
import en from "../src/locales/en.json" with {type:"json"};
import { locationFixture } from "./location-ui-fixture";
import { chatRoomID } from "./chat-fixture";
const dir = "test-results/revalidation/p4d-location/ui/web";
async function open(page: any) {
  await page.getByTestId("chat.attachments").click();
  await page.getByTestId("chat.location").click();
  await expect(page.getByTestId("location.screen")).toBeVisible();
}
for (const width of [320, 375, 390, 430])
  for (const language of ["en", "th"])
    test(`location ${width} ${language}: denied, actual map touch, search, keyboard region, save/cancel/restore`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await locationFixture(page, width, language);
      await page.getByTestId("chat.input").fill("Independent text draft");
      await open(page);
      await expect(page.getByTestId("location.send")).toBeDisabled();
      await expect(page.locator(".location-map-image")).toBeVisible();
      await expect(page.getByTestId("location.retry")).toBeVisible();
      await page.screenshot({ path: `${dir}/denied-${width}-${language}.png` });
      const box = (await page.getByTestId("location.map").boundingBox())!;
      await page.mouse.click(
        box.x + box.width * 0.5,
        box.y + box.height * 0.55,
      );
      await expect(page.getByTestId("location.send")).toBeEnabled();
      await expect(page.locator(".location-map-pin")).toBeVisible();
      await page.getByTestId("location.search.open").click();
      await page.getByTestId("location.query").fill("QA");
      await page.getByTestId("location.query").focus();
      // Model the one already-shrunk container; real iOS keyboard remains a separate acceptance gate.
      await page.evaluate(() => {
        document.documentElement.dataset.keyboard = "true";
      });
      await page.setViewportSize({ width, height: 350 });
      await expect
        .poll(async () =>
          Math.round(
            (await page.getByTestId("location.search.submit").boundingBox())!
              .y +
              (await page.getByTestId("location.search.submit").boundingBox())!
                .height,
          ),
        )
        .toBeLessThanOrEqual(350);
      let geometry = await page
        .getByTestId("location.search.submit")
        .boundingBox();
      expect(geometry!.y + geometry!.height).toBeLessThanOrEqual(350);
      await page.screenshot({
        path: `${dir}/search-short-viewport-${width}-${language}.png`,
      });
      await page.getByTestId("location.search.submit").click();
      await page.getByTestId("location.place.qa-point").click();
      await page.setViewportSize({
        width,
        height:
          width === 320 ? 568 : width === 375 ? 812 : width === 390 ? 844 : 932,
      });
      await expect(page.getByTestId("location.send")).toBeEnabled();
      await expect(page.locator(".location-map-image")).toBeVisible();
      await expect(page.locator(".location-map-pin")).toBeVisible();
      await expect
        .poll(() =>
          page
            .getByTestId("location.screen")
            .locator("img")
            .evaluateAll((a) =>
              a.every(
                (i) =>
                  (i as HTMLImageElement).complete &&
                  (i as HTMLImageElement).naturalWidth > 0,
              ),
            ),
        )
        .toBe(true);
      await page.screenshot({
        path: `${dir}/selected-${width}-${language}.png`,
      });
      const screen = await page
        .getByTestId("location.screen")
        .evaluate((el) => ({ width: el.clientWidth, scroll: el.scrollWidth }));
      expect(screen.scroll).toBe(screen.width);
      await page.getByTestId("location.send").click();
      await expect(page.getByTestId("location.join.confirm")).toBeVisible();
      await page.getByTestId("location.join.cancel").click();
      await page.getByTestId("location.close").click();
      await expect(page.getByTestId("chat.input")).toHaveValue(
        "Independent text draft",
      );
      const saved = await page.evaluate(() => (window as any).chatDocument);
      expect(
        saved.roomChatByAccount[saved.session.userID].locationSelections[
          chatRoomID
        ].location.title,
      ).toBe("QA selected place");
      await page.getByTestId("location.continue").click();
      expect(
        await page.evaluate(
          () =>
            (window as any).locationCalls.filter(
              (c: any) => c.action === "current",
            ).length,
        ),
      ).toBe(1);
      await page.getByTestId("location.send").click();
      await page.getByTestId("location.join.confirm").click();
      await expect(page.getByTestId("location.screen")).toHaveCount(0);
      await expect(page.locator(".chat-location-card")).toBeVisible();
      await page.locator(".chat-location-card").click();
      await expect(page.getByTestId("location.view.close")).toBeVisible();
      await page.getByTestId("location.view.close").click();
      await expect(page.getByTestId("chat.input")).toHaveValue(
        "Independent text draft",
      );
      await page.screenshot({
        path: `${dir}/message-${width}-${language}.png`,
      });
      expect(errors).toEqual([]);
    });
test("location search empty, failure, retries, input editing and cancellation preserve the candidate", async ({
  page,
}) => {
  await locationFixture(page);
  await open(page);
  await page.getByTestId("location.search.open").click();
  await page.getByTestId("location.query").fill("sky");
  await page.evaluate(() => ((window as any).placesMode = "empty"));
  await page.getByTestId("location.search.submit").click();
  await expect(page.getByTestId("location.empty")).toBeVisible();
  await page.evaluate(() => ((window as any).placesMode = "error"));
  await page.getByTestId("location.search.submit").click();
  await expect(page.getByTestId("task.error")).toBeVisible();
  await page.evaluate(() => ((window as any).placesMode = "result"));
  await page.getByTestId("location.retry").click();
  await page.getByTestId("location.place.qa-point").click();
  await page.getByTestId("location.close").click();
  expect(
    await page.evaluate(
      () =>
        (window as any).chatDocument.roomChatByAccount?.[
          (window as any).chatDocument.session.userID
        ]?.locationSelections ?? {},
    ),
  ).toEqual({});
});
test("location gesture cancellation and lost capture never commit a moved point", async ({
  page,
}) => {
  await locationFixture(page);
  await open(page);
  await expect(page.locator(".location-map-image")).toBeVisible();
  const map = page.getByTestId("location.map"),
    box = (await map.boundingBox())!;
  await page.mouse.move(box.x + 100, box.y + 150);
  await page.mouse.down();
  await page.mouse.move(box.x + 145, box.y + 170);
  await map.dispatchEvent("pointercancel", {
    pointerId: 1,
    pointerType: "mouse",
  });
  await page.mouse.up();
  await expect(page.getByTestId("location.send")).toBeDisabled();
  await page.mouse.move(box.x + 110, box.y + 160);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + 190);
  await map.evaluate((el) => el.releasePointerCapture(1));
  await page.mouse.up();
  await expect(page.getByTestId("location.send")).toBeDisabled();
});
test("failed selection and failed join/send retain stable candidate and text; retry publishes once and restores modal isolation", async ({
  page,
}) => {
  await locationFixture(page);
  await page.getByTestId("chat.input").fill("Keep this text");
  await open(page);
  await page.getByTestId("location.search.open").click();
  await page.getByTestId("location.query").fill("QA");
  await page.getByTestId("location.search.submit").click();
  await page.getByTestId("location.place.qa-point").click();
  await page.evaluate(() => ((window as any).chatFail = true));
  await page.getByTestId("location.send").click();
  await expect(page.getByTestId("location.save.retry")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        (window as any).chatDocument.roomChats.messages.filter(
          (m: any) => m.kind === "location",
        ).length,
    ),
  ).toBe(0);
  await page.evaluate(() => ((window as any).chatFail = false));
  await page.getByTestId("location.save.retry").click();
  await expect(page.getByTestId("location.join.confirm")).toBeVisible();
  const id = await page.evaluate(() => {
    const d = (window as any).chatDocument;
    return d.roomChatByAccount[d.session.userID].locationSelections[
      "D2B00000-0000-4000-8000-000000000007"
    ].submissionID;
  });
  await page.evaluate(() => ((window as any).chatFail = true));
  await page.getByTestId("location.join.confirm").click();
  await expect(
    page.getByTestId("task.error"),
  ).toBeVisible();
  await page.evaluate(() => ((window as any).chatFail = false));
  await page.getByTestId("location.join.confirm").click();
  await expect(page.getByTestId("location.screen")).toHaveCount(0);
  expect(
    await page.evaluate((id) => {
      const d = (window as any).chatDocument;
      return d.roomChats.messages.filter((m: any) => m.id === id).length;
    }, id),
  ).toBe(1);
  await expect(page.getByTestId("chat.input")).toBeEnabled();
  await expect(page.getByTestId("chat.input")).toHaveValue("Keep this text");
  expect(
    await page
      .getByTestId("room.screen")
      .evaluate((el) =>
        [...el.children].some(
          (c) =>
            c.hasAttribute("inert") || c.getAttribute("aria-hidden") === "true",
        ),
      ),
  ).toBe(false);
});
test("saved location cold recovery does not acquire GPS; failing discard preserves the candidate", async ({
  page,
  context,
}) => {
  await locationFixture(page);
  await open(page);
  await page.getByTestId("location.search.open").click();
  await page.getByTestId("location.query").fill("QA");
  await page.getByTestId("location.search.submit").click();
  await page.getByTestId("location.place.qa-point").click();
  await page.getByTestId("location.send").click();
  await page.getByTestId("location.join.cancel").click();
  const saved = await page.evaluate(() => (window as any).chatDocument),
    cold = await context.newPage();
  await cold.clock.install();
  await locationFixture(cold, 375, "th", saved);
  await cold.getByTestId("location.continue").click();
  expect(
    await cold.evaluate(
      () =>
        (window as any).locationCalls.filter((c: any) => c.action === "current")
          .length,
    ),
  ).toBe(0);
  await expect(cold.getByTestId("location.send")).toBeEnabled();
  await cold.evaluate(() => ((window as any).chatFail = true));
  await cold.getByTestId("location.discard").click();
  await expect(cold.getByTestId("task.error")).toBeVisible();
  await expect(cold.getByTestId("location.screen")).toBeVisible();
  await cold.evaluate(() => ((window as any).chatFail = false));
  await cold.getByTestId("location.save.retry").click();
  await expect(cold.getByTestId("location.screen")).toHaveCount(0);
  await expect(cold.getByTestId("location.continue")).toHaveCount(0);
  await cold.close();
});
test("a fresh one-shot fix expires as current provenance while its selected coordinates remain usable", async ({
  page,
}) => {
  await page.clock.install();
  await locationFixture(page);
  await page.evaluate(() => ((window as any).locationMode = "fix"));
  await open(page);
  await expect(page.getByTestId("location.send")).toHaveText(
    "Send current location",
  );
  await page.clock.fastForward(31000);
  await expect(page.getByTestId("location.send")).toHaveText(
    "Send selected location",
  );
  await expect(page.getByTestId("location.send")).toBeEnabled();
  await page.getByTestId("location.close").click();
  expect(
    await page.evaluate(
      () =>
        (window as any).chatDocument.roomChats.messages.filter(
          (m: any) => m.kind === "location",
        ).length,
    ),
  ).toBe(0);
});
test("cold candidate interrupted send reconciles the same committed message without re-saving or duplicate sends", async ({
  page,
  context,
}) => {
 await page.clock.install();

  await locationFixture(page);
  await open(page);
  await page.getByTestId("location.search.open").click();
  await page.getByTestId("location.query").fill("QA");
  await page.getByTestId("location.search.submit").click();
  await page.getByTestId("location.place.qa-point").click();
  await page.getByTestId("location.send").click();
  await page.getByTestId("location.join.cancel").click();
  const saved = await page.evaluate(() => (window as any).chatDocument),
    cold = await context.newPage();
  await cold.clock.install();
  await locationFixture(cold, 375, "en", saved);
  await cold.getByTestId("location.continue").click();
  await cold.getByTestId("location.send").click();
  await cold.evaluate(() => ((window as any).locationHoldCommit = true));
  await cold.getByTestId("location.join.confirm").click();
  await expect
    .poll(() => cold.evaluate(() => (window as any).locationCommitHeld))
    .toBe(true);
  await expirePendingOperation(cold);
  await cold.evaluate(() => (window as any).locationReleaseCommit());
  await cold
    .getByRole("alertdialog")
    .getByRole("button", { name: en["feedback.checkSaved"], exact: true })
    .click();
  await expect(cold.getByTestId("location.screen")).toHaveCount(0);
  expect(
    await cold.evaluate(
      () =>
        (window as any).chatDocument.roomChats.messages.filter(
          (m: any) => m.kind === "location",
        ).length,
    ),
  ).toBe(1);
  await expect(cold.getByTestId("location.continue")).toHaveCount(0);
  await cold.close();
});
test('long Thai place data scrolls intact with the primary action and safe edges preserved on a small phone',async({page})=>{
 await locationFixture(page,320,'th');await open(page);await page.getByTestId('location.search.open').click();
 const title='สถานที่ใต้ท้องฟ้าที่เราแบ่งปัน '.repeat(4),address='ข้อมูลสถานที่ทดสอบเพื่อยืนยันการเลื่อนและการตัดบรรทัด '.repeat(7);
 await page.evaluate(({title,address})=>{(window as any).locationPlaceTitle=title;(window as any).locationPlaceAddress=address;},{title,address});
 await page.getByTestId('location.query').fill('ท้องฟ้า');await page.getByTestId('location.search.submit').click();await page.getByTestId('location.place.qa-point').click();
 await expect(page.locator('.location-copy strong')).toHaveText(title);await expect(page.locator('.location-copy p')).toHaveText(address);
 const box=await page.getByTestId('location.send').boundingBox();expect(box!.y+box!.height).toBeLessThanOrEqual(568);
 const copy=page.locator('.location-copy');expect(await copy.evaluate(e=>e.scrollHeight>e.clientHeight)).toBe(true);await copy.evaluate(e=>e.scrollTop=e.scrollHeight);expect(await copy.evaluate(e=>e.scrollTop)).toBeGreaterThan(0);
 expect(await page.getByTestId('location.screen').evaluate(e=>e.scrollWidth===e.clientWidth)).toBe(true);await page.screenshot({path:`${dir}/long-thai-place-320.png`});
});
test('background drops current provenance immediately, keeps the selected point and never reapplies a late pre-background fix',async({page})=>{
 await locationFixture(page);await page.evaluate(()=>(window as any).locationMode='fix');await open(page);await expect(page.getByTestId('location.send')).toHaveText(en['location.sendCurrent']);
 const coord=await page.locator('.location-copy p').textContent();
 await page.evaluate(()=>{let state='hidden';Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>state});document.dispatchEvent(new Event('visibilitychange'));state='visible';document.dispatchEvent(new Event('visibilitychange'));});
 await expect(page.getByTestId('location.send')).toHaveText(en['location.sendSelected']);await expect(page.locator('.location-copy p')).toHaveText(coord!);
 await page.evaluate(()=>(window as any).locationDeferredCurrent=true);await page.getByTestId('location.current').click();await expect.poll(()=>page.evaluate(()=>typeof (window as any).locationResolveFix)).toBe('function');
 await page.evaluate(()=>{let state='hidden';Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>state});document.dispatchEvent(new Event('visibilitychange'));state='visible';document.dispatchEvent(new Event('visibilitychange'));(window as any).locationResolveFix();});
 await expect(page.getByTestId('location.send')).toBeEnabled();await expect(page.getByTestId('location.send')).toHaveText(en['location.sendSelected']);await expect(page.locator('.location-copy p')).toHaveText(coord!);
 await page.getByTestId('location.close').click();await expect(page.getByTestId('location.continue')).toHaveCount(0);
});
test('cancelled system read keeps the point, ignores a late receipt and can explicitly retry',async({page})=>{
 await page.clock.install();

 await locationFixture(page);await page.evaluate(()=>(window as any).locationMode='fix');await open(page);await expect(page.getByTestId('location.send')).toHaveText(en['location.sendCurrent']);const coord=await page.locator('.location-copy p').textContent();
 await page.evaluate(()=>(window as any).locationDeferredCurrent=true);await page.getByTestId('location.current').click();await expect.poll(()=>page.evaluate(()=>typeof (window as any).locationResolveFix)).toBe('function');
 await expirePendingOperation(page);await page.evaluate(()=>(window as any).locationResolveFix());await expect(page.locator('.location-copy p')).toHaveText(coord!);await expect(page.getByTestId('location.send')).toBeEnabled();
 await page.evaluate(()=>(window as any).locationDeferredCurrent=false);await page.getByTestId('location.current').click();await expect(page.getByTestId('location.send')).toHaveText(en['location.sendCurrent']);await page.getByTestId('location.close').click();await expect(page.getByTestId('location.continue')).toHaveCount(0);
});
