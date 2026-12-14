import { test, expect } from "@playwright/test";
import { chatFixture, chatRoomID } from "./chat-fixture";
import en from "../src/locales/en.json" with { type: "json" };
import th from "../src/locales/th.json" with { type: "json" };
for (const width of [320, 375, 390, 430])
  for (const language of ["en", "th"])
    test(`room chat ${width} ${language}: original components, local slices and contained input`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await chatFixture(page, width, language);
      await expect(page.getByTestId("chat.input")).toBeVisible();
      await expect(page.getByTestId("chat.send")).toBeDisabled();
      expect(await page.locator(".chat-message").count()).toBe(2);
      const geometry = await page.evaluate(() => {
        const screen = document.querySelector(".chat-page")!,
          header = document.querySelector(".chat-header")!,
          editor = document.querySelector(".chat-composer")!;
        return {
          width: screen.clientWidth,
          scroll: screen.scrollWidth,
          header: header.getBoundingClientRect().top,
          editorBottom: editor.getBoundingClientRect().bottom,
          height: innerHeight,
          images: Array.from(screen.querySelectorAll("img")).every(
            (i) => i.complete && i.naturalWidth > 0,
          ),
        };
      });
      expect(geometry.scroll).toBeLessThanOrEqual(width);
      expect(geometry.header).toBeGreaterThanOrEqual(width === 320 ? 20 : 44);
      expect(geometry.editorBottom).toBeLessThanOrEqual(geometry.height);
      expect(geometry.images).toBe(true);
      if (width === 375) {
        const anchors = await page.evaluate(() => ({
          back: document.querySelector(".chat-nav img")!.getBoundingClientRect()
            .left,
          more: document
            .querySelector(".chat-nav:last-child img")!
            .getBoundingClientRect().left,
          field: document
            .querySelector(".chat-composer textarea")!
            .getBoundingClientRect().left,
          send: document
            .querySelector(".chat-send img")!
            .getBoundingClientRect().left,
        }));
        expect(anchors).toEqual({
          back: 15,
          more: 326,
          field: 15,
          send: 309,
        });
      }
      await page.screenshot({
        path: `test-results/revalidation/p4a-room-chat/ui/chat-base-${width}-${language}.png`,
      });
      await page
        .getByTestId("chat.input")
        .fill(
          language === "en"
            ? "A little sky today."
            : "วันนี้มีเรื่องดี ๆ เล็กน้อย",
        );
      await expect(page.getByTestId("chat.send")).toBeEnabled();
      await page.getByTestId("chat.attachments").click();
      await expect(page.getByTestId("chat.tray")).toBeVisible();
      await page.screenshot({
        path: `test-results/revalidation/p4a-room-chat/ui/chat-tray-${width}-${language}.png`,
      });
      expect(
        await page
          .getByTestId("chat.tray")
          .locator("img")
          .evaluateAll((images) =>
            images.every(
              (image) =>
                (image as HTMLImageElement).complete &&
                (image as HTMLImageElement).naturalWidth > 0,
            ),
          ),
      ).toBe(true);
      await page.getByTestId("chat.location").click();
      await expect(page.getByTestId("location.screen")).toBeVisible();
      await expect(page.getByTestId("location.send")).toBeDisabled();
      await page.getByTestId("location.close").click();
      await expect(page.getByTestId("chat.input")).not.toHaveValue("");
      await page.getByTestId("chat.input").focus();
      await expect(page.getByTestId("chat.tray")).toHaveCount(0);
      const dir = "test-results/revalidation/p4a-room-chat/ui";
      await page.screenshot({
        path: `${dir}/chat-${width}-${language}.png`,
      });
      expect(errors).toEqual([]);
    });
test("first send can cancel without joining, failed write keeps text, retry sends once and inbox uses the same room", async ({
  page,
}) => {
  await chatFixture(page);
  const input = page.getByTestId("chat.input");
  await input.fill("A shared little moment");
  await page.getByTestId("chat.send").click();
  await expect(page.getByTestId("chat.join.confirm")).toBeVisible();
  expect(
    await page
      .getByTestId("navigation.back")
      .evaluate((el) => !!el.closest("[inert]")),
  ).toBe(true);
  await page.getByTestId("chat.join.cancel").click();
  await expect(input).toHaveValue("A shared little moment");
  const before = await page.evaluate((roomID) => {
    const d = (window as any).chatDocument;
    return {
      members: d.roomDirectory.rooms.find((r: any) => r.id === roomID).memberIDs
        .length,
      messages: d.roomChats.messages.length,
    };
  }, chatRoomID);
  await page.getByTestId("chat.send").click();
  await page.evaluate(() => ((window as any).chatFail = true));
  await page.getByTestId("chat.join.confirm").click();
  await expect(page.getByRole("alert").last()).toBeVisible();
  await expect(input).toHaveValue("A shared little moment");
  expect(
    await page.evaluate(
      () => (window as any).chatDocument.roomChats.messages.length,
    ),
  ).toBe(before.messages);
  await page.evaluate(() => ((window as any).chatFail = false));
  await page.getByTestId("chat.join.confirm").click();
  await expect(input).toHaveValue("");
  const after = await page.evaluate((roomID) => {
    const d = (window as any).chatDocument;
    return {
      members: d.roomDirectory.rooms.find((r: any) => r.id === roomID).memberIDs
        .length,
      messages: d.roomChats.messages.length,
    };
  }, chatRoomID);
  expect(after).toEqual({
    members: before.members + 1,
    messages: before.messages + 1,
  });
  await expect(page.locator(".chat-message.own .chat-bubble")).toHaveText(
    "A shared little moment",
  );
  await page.getByTestId("navigation.back").click();
  await page.getByTestId("tab.messages").click();
  await expect(page.getByTestId("conversation." + chatRoomID)).toContainText(
    "A shared little moment",
  );
  await page.getByTestId("conversation." + chatRoomID).click();
  await expect(page.locator(".chat-message.own")).toHaveCount(1);
});
test("input persists independently from route snapshots, survives cold load and cannot send oversize text", async ({
  page,
}) => {
  await chatFixture(page);
  await page.getByTestId("chat.input").fill("🌤️".repeat(501));
  await expect(page.getByTestId("chat.send")).toBeDisabled();
  await expect(page.locator(".chat-limit")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        (id) =>
          (window as any).chatDocument.roomChatByAccount[
            (window as any).chatDocument.session.userID
          ].drafts[id].text,
        chatRoomID,
      ),
    )
    .toBe("🌤️".repeat(501));
  const document = await page.evaluate(() => (window as any).chatDocument);
  const next = await page.context().newPage();
  await chatFixture(next, 320, "th", document);
  await expect(next.getByTestId("chat.input")).toHaveValue("🌤️".repeat(501));
  await expect(next.getByTestId("chat.send")).toBeDisabled();
  await next.close();
});
test("room sender profile resolves the report target, block folds identity and does not remove membership", async ({
  page,
}) => {
  await chatFixture(page);
  const sender = page.locator(".chat-message:not(.own) .chat-avatar").first();
  const author = await sender.getAttribute("data-testid");
  await sender.click();
  await page.getByTestId("profile.more").click();
  await expect(page.getByTestId("safety.report.open")).toBeVisible();
  await page.getByTestId("safety.report.open").click();
  await expect(page.getByTestId("report.screen")).toBeVisible();
  await expect(page.locator(".report-form")).toBeVisible();
  await page.getByTestId("report.screen").getByTestId("navigation.back").click();
  await page.getByTestId("profile.more").click();
  await page.getByTestId("safety.block.open").click();
  await page.getByTestId("safety.block.confirm").click();
  await expect(page.getByTestId("safety.menu")).toHaveCount(0);
  await expect(page.getByTestId("profile.page")).toHaveCount(0);
  await expect(page.getByTestId("chat.input")).toBeVisible();
  await expect(page.locator(".chat-hidden")).toHaveCount(0);
  await expect(page.getByTestId(author!)).toHaveCount(0);
});

test("failed draft blocks leaving and retries captured input before navigation", async ({
  page,
}) => {
  await chatFixture(page);
  await page.evaluate(() => ((window as any).chatFail = true));
  await page
    .getByTestId("chat.input")
    .fill("Keep this draft when saving fails");
  await expect(page.getByTestId("task.error")).toBeVisible();
  await page.getByTestId("navigation.back").click();
  await expect(page.getByTestId("chat.input")).toHaveValue(
    "Keep this draft when saving fails",
  );
  await page.evaluate(() => ((window as any).chatFail = false));
  await page.getByTestId("navigation.back").click();
  await expect(page.getByTestId("home.screen")).toBeVisible();
  expect(
    await page.evaluate((id) => {
      const d = (window as any).chatDocument;
      return d.roomChatByAccount[d.session.userID].drafts[id].text;
    }, chatRoomID),
  ).toBe("Keep this draft when saving fails");
});
test("smaller visible viewport keeps header, editor and send visible without panning the document", async ({
  page,
}) => {
  await chatFixture(page, 320, "th");
  await page.setViewportSize({ width: 320, height: 360 });
  await page.getByTestId("chat.input").fill("A smaller visible area");
  await page.getByTestId("chat.input").focus();
  const g = await page.evaluate(() => ({
    top: document.querySelector(".chat-header")!.getBoundingClientRect().top,
    bottom: document.querySelector(".chat-composer")!.getBoundingClientRect()
      .bottom,
    height: innerHeight,
    outerScroll: document.querySelector(".chat-page")!.scrollTop,
    documentScroll: scrollY,
    font: getComputedStyle(document.querySelector(".chat-bubble")!).fontWeight,
  }));
  expect(g.top).toBeGreaterThanOrEqual(20);
  expect(g.bottom).toBeLessThanOrEqual(g.height);
  expect(g.outerScroll).toBe(0);
  expect(g.documentScroll).toBe(0);
  expect(g.font).toBe("400");
  await page.getByTestId("chat.send").click();
  await expect(page.getByTestId("chat.join.confirm")).toBeInViewport();
  await expect(page.getByTestId("chat.join.cancel")).toBeInViewport();
});
test("drag off send does not submit; blank tap dismisses while a scroll drag keeps editing", async ({
  page,
}) => {
  await chatFixture(page);
  const input = page.getByTestId("chat.input");
  await input.fill("One careful touch");
  await input.focus();
  const point = await page.getByTestId("chat.send").boundingBox();
  await page.mouse.move(point!.x + 22, point!.y + 22);
  await page.mouse.down();
  await page.mouse.move(point!.x - 70, point!.y + 22, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByTestId("chat.join.confirm")).toHaveCount(0);
  await input.focus();
  const box = await page.getByTestId("chat.scroll").boundingBox();
  await page.mouse.move(box!.x + 3, box!.y + box!.height - 20);
  await page.mouse.down();
  await page.mouse.move(box!.x + 3, box!.y + 30, { steps: 5 });
  await page.mouse.up();
  await expect(input).toBeFocused();
  await page.mouse.click(box!.x + 3, box!.y + box!.height - 20);
  await expect(input).not.toBeFocused();
});

test("276px keyboard area keeps multiline input and send above the edge after draft-save failure", async ({
  page,
}) => {
  await chatFixture(page, 320, "th");
  await page.setViewportSize({ width: 320, height: 276 });
  await page.evaluate(() => ((window as any).chatFail = true));
  await page.getByTestId("chat.input").fill("A small sky ".repeat(20));
  await expect(page.getByTestId("task.error")).toBeVisible();
  const box = await page.getByTestId("chat.input").boundingBox(),
    send = await page.getByTestId("chat.send").boundingBox();
  await page.screenshot({
    path: "test-results/revalidation/p4a-room-chat/ui/short-viewport-failure.png",
  });
  expect(box!.y + box!.height).toBeLessThanOrEqual(276);
  expect(send!.y + send!.height).toBeLessThanOrEqual(276);
});

test("conversation starter closes only after saving and stays closed after a cold view", async ({
  page,
}) => {
  await chatFixture(page);
  await page.evaluate(() => ((window as any).chatFail = true));
  await page.getByTestId("chat.prompt.close").click();
  await expect(page.getByTestId("task.error")).toBeVisible();
  await expect(page.getByTestId("chat.prompt")).toBeVisible();
  await page.evaluate(() => ((window as any).chatFail = false));
  await page.getByTestId("chat.prompt.close").click();
  await expect(page.getByTestId("chat.prompt")).toHaveCount(0);
  const saved = await page.evaluate(() => (window as any).chatDocument),
    cold = await page.context().newPage();
  await chatFixture(cold, 375, "th", saved);
  await expect(cold.getByTestId("chat.prompt")).toHaveCount(0);
  await expect(cold.getByTestId("chat.input")).toBeVisible();
  await cold.close();
});

for (const [language, width] of [["en", 375], ["th", 430]] as const) {
  test(`群聊头像按发言人 ID 打开主页并返回原群聊 ${language}`, async ({page}) => {
    await chatFixture(page, width, language);
    const room = page.getByTestId("room.screen");
    const before = await page.evaluate(() => (window as any).chatDocument);
    const roomTitle = before.roomDirectory.rooms.find((item: { id: string }) => item.id === chatRoomID).title[language];
    const buttons = room.locator(".chat-avatar:enabled");
    const draft = "เก็บไว้ในแชต ☁️";
    await page.getByTestId("chat.input").fill(draft);
    for (const index of [0, 1]) {
      const avatar = buttons.nth(index);
      const senderID = (await avatar.getAttribute("data-testid"))!.slice("chat.author.".length);
      const author = before.community.authors.find((person: {id: string}) => person.id === senderID);
      await avatar.click();
      const profile = page.getByTestId("profile.page");
      await expect(profile.getByTestId("profile.name")).toHaveText(author.name.en);
      await expect(page.getByTestId("safety.menu")).toHaveCount(0);
      const saved = await page.evaluate(() => (window as any).chatDocument);
      expect(saved.h5NavigationByAccount[saved.session.userID].stacks.home.at(-1)).toEqual({page:"profile",id:senderID});
      await profile.getByTestId("navigation.back").click();
      await expect(room.getByTestId("chat.input")).toHaveValue(draft);
      await expect(room.locator(".chat-heading h1")).toHaveText(roomTitle);
    }
    const after = await page.evaluate(() => (window as any).chatDocument);
    expect(after.community.follows).toEqual(before.community.follows);
    expect(after.roomDirectory).toEqual(before.roomDirectory);
    expect(after.roomChats).toEqual(before.roomChats);
  });
}
