import { test, expect } from "@playwright/test";
import { chatFixture, chatRoomID } from "./chat-fixture";
import { installVoicePlatform } from "./voice-fixture";
import voice from "./fixtures/room-voice.json" with { type: "json" };
import en from "../src/locales/en.json" with { type: "json" };
import legacy from "./fixtures/legacy-seed.json" with { type: "json" };

const audioRoomID = "D2B00000-0000-4000-8000-000000000001";

for (const width of [320, 375, 390, 430]) {
  for (const language of ["en", "th"]) {
    test(`${width} ${language}: 群聊没有语音输入，文字和附件继续可用`, async ({ page }, info) => {
      await chatFixture(page, width, language, undefined, () => installVoicePlatform(page, "chatDocument"));
      await expect(page.getByTestId("chat.input")).toBeVisible();
      await expect(page.getByTestId("chat.voice")).toHaveCount(0);
      await expect(page.getByTestId("chat.voice.continue")).toHaveCount(0);
      await expect(page.getByTestId("voice.screen")).toHaveCount(0);
      await page.getByTestId("chat.input").fill(language === "en" ? "Keep sharing in words." : "แบ่งปันความรู้สึกผ่านข้อความ");
      await expect(page.getByTestId("chat.send")).toBeEnabled();
      await page.getByTestId("chat.attachments").click();
      await expect(page.getByTestId("chat.tray")).toBeVisible();
      await expect(page.locator(".chat-mic")).toHaveCount(0);
      expect(await page.evaluate(() => (window as any).voiceStarts)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath("room-without-voice-input.png") });
    });
  }
}

for (const width of [320, 375, 390, 430]) {
  for (const language of ["en", "th"]) {
    test(`${width} ${language}: Audio Room 点击使用录音即发送，首次入房与发送一同保存`, async ({ page }, info) => {
      const saved: any = structuredClone(legacy);
      const ownerID = saved.accounts[0].id;
      saved.h5NavigationByAccount = { [ownerID]: {
        selectedTab: "home", directory: "room", feed: "forYou",
        stacks: { home: [{ page: "room", id: audioRoomID }] }, offsets: {}, search: {},
      } };
      await chatFixture(page, width, language, saved, () => installVoicePlatform(page, "chatDocument"));
      await page.getByTestId("chat.input").fill("Independent room text draft.");
      await page.getByTestId("chat.voice").click();
      await expect(page.getByTestId("voice.screen")).toBeVisible();
      await page.getByTestId("voice.start").click();
      await page.getByTestId("voice.stop").click();
      await expect(page.getByTestId("voice.use")).toBeEnabled();
      const read = () => page.evaluate(() => structuredClone((window as any).chatDocument));
      const before = await read();
      const members = before.roomDirectory.rooms.find((room: any) => room.id === audioRoomID).memberIDs;
      expect(members).not.toContain(ownerID);
      if (width === 375 && language === "en") {
        await page.evaluate(() => { (window as any).chatFail = true; });
        await page.getByTestId("voice.use").click();
        await expect(page.getByTestId("task.error")).toBeVisible();
        const failed = await read();
        expect(failed.roomChats).toEqual(before.roomChats);
        expect(failed.roomDirectory).toEqual(before.roomDirectory);
        expect(failed.roomChatByAccount[ownerID]).toEqual(before.roomChatByAccount[ownerID]);
        await page.evaluate(() => { (window as any).chatFail = false; });
      }
      if (width === 390 && language === "en") {
        // 模拟消息已落盘但回执丢失，只重读已保存结果。
        await page.evaluate(() => {
          const handler = (window as any).webkit.messageHandlers.wemua;
          const original = handler.postMessage;
          handler.postMessage = async (request: any) => {
            const result = await original(request);
            if (request.method === "storage.commit" && result.ok &&
                request.params.document.roomChats.messages.some((row: any) => row.kind === "voice")) {
              handler.postMessage = original;
              throw new Error("QA lost commit reply");
            }
            return result;
          };
        });
      }
      await page.getByTestId("voice.use").click();
      if (width === 390 && language === "en") {
        await page.getByRole("button", {name: en["feedback.checkSaved"], exact: true}).click();
      }
      await expect(page.getByTestId("chat.voice.editor")).toHaveCount(0);
      await expect(page.locator(".chat-content > .voice-note")).toBeVisible();
      const after = await page.evaluate(() => (window as any).chatDocument);
      expect(after.roomChats.messages.filter((message: any) => message.roomID === audioRoomID && message.kind === "voice")).toHaveLength(1);
      expect(after.roomChatByAccount[ownerID].drafts[audioRoomID].text).toBe("Independent room text draft.");
      expect(after.roomDirectory.rooms.find((room: any) => room.id === audioRoomID).memberIDs.filter((id: string) => id === ownerID)).toHaveLength(1);
      expect(after.roomChatByAccount[ownerID].voiceEditors?.[audioRoomID]).toBeUndefined();
      expect(after.roomChatByAccount[ownerID].voiceSelections?.[audioRoomID]).toBeUndefined();
      expect(await page.evaluate(() => (window as any).voiceStarts)).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath("audio-room-voice-sent.png") });
    });
  }
}

test("历史语音消息仍可播放，未发送语音候选保留且不显示恢复入口", async ({ page }) => {
  await chatFixture(page, 375, "en", undefined, () => installVoicePlatform(page, "chatDocument"));
  await expect(page.getByTestId("chat.input")).toBeVisible();
  const saved = await page.evaluate(() => structuredClone((window as any).chatDocument));
  const ownerID = saved.accounts[0].id;
  const candidate = { submissionID: voice.nextID, voice: { rawMediaID: voice.rawID, mediaID: voice.rawID, duration: voice.duration, disguise: false } };
  saved.roomChatByAccount ??= {};
  saved.roomChatByAccount[ownerID] ??= { drafts: {}, readIDs: {}, dismissedPrompts: [] };
  saved.roomChatByAccount[ownerID].voiceSelections = { [chatRoomID]: candidate };
  saved.roomChats ??= { version: 1, messages: [] };
  saved.roomChats.messages.push({
    id: voice.submissionID, roomID: chatRoomID, authorID: ownerID, kind: "voice",
    voice: { mediaID: voice.processedID, duration: voice.duration, disguise: true },
    createdAt: (Date.now() - 978307200000) / 1000,
  });
  const current = await page.context().newPage();
  try {
    const files = [voice.rawID, voice.processedID].map(id => ({ id, duration: voice.duration, bytes: 20000, mime: "audio/mp4", sampleRate: 24000, channels: 1 }));
    await chatFixture(current, 375, "en", saved, () => installVoicePlatform(current, "chatDocument", files));
    await expect(current.getByTestId("chat.voice")).toHaveCount(0);
    await expect(current.getByTestId("chat.voice.continue")).toHaveCount(0);
    const note = current.locator(".chat-content > .voice-note");
    await expect(note).toBeVisible();
    await note.getByRole("button").first().click();
    await expect(note).toContainText(en["voice.playing"]);
    const after = await current.evaluate(() => (window as any).chatDocument);
    expect(after.roomChatByAccount[ownerID].voiceSelections[chatRoomID]).toEqual(candidate);
    expect(after.roomChats.messages).toEqual(saved.roomChats.messages);
    expect(await current.evaluate(() => (window as any).voiceStarts)).toBe(0);
  } finally {
    await current.close();
  }
});
