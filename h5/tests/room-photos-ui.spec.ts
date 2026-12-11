import { expirePendingOperation } from "./task-feedback";
import { test, expect, type Page } from "./task-feedback";
import { roomPhotoFixture } from "./room-photo-fixture";
import { chatRoomID } from "./chat-fixture";
import qa from "./fixtures/platform.json" with { type: "json" };

const owner = qa.accountA;
const { photoID, operationID, text: words } = qa.roomPhotoPlatform;
const photoEditor = (page: Page) => page.getByTestId("chat.photo.editor");
const photoTile = (page: Page) => page.locator(".chat-message.photo .chat-photo");
const doc = (page: Page) => page.evaluate(() => (window as any).chatDocument);
const picks = (page: Page) => page.evaluate(() => (window as any).roomPhotoPickCount);

async function openPhoto(page: Page, source = "photos") {
  await page.getByTestId("chat.attachments").click();
  await page.getByTestId("chat." + source).click();
}

async function confirmRoomEntry(page: Page) {
  await expect(page.getByTestId("chat.join.confirm")).toBeVisible();
  await page.getByTestId("chat.join.confirm").click();
}

for (const width of [320, 375, 390, 430]) {
  for (const language of ["en", "th"]) {
    test(`room photo ${width} ${language}: picker sends directly and preserves text and viewer`, async ({page}, info) => {
      await roomPhotoFixture(page, width, language);
      await page.getByTestId("chat.prompt.close").click();
      const input = page.getByTestId("chat.input");
      await input.fill(words);
      await page.evaluate(() => { (window as any).holdRoomPicker = true; });
      await openPhoto(page);
      await expect(page.getByTestId("chat.join.confirm")).toBeVisible();
      expect(await picks(page)).toBe(0);

      await confirmRoomEntry(page);
      await expect.poll(() => page.evaluate(() => (window as any).roomPickerActive)).toBe(true);
      await expect(input).toBeDisabled();
      const pending = await doc(page);
      expect(pending.roomChatByAccount[owner].photoSelections).toBeUndefined();
      expect(pending.roomChats.messages.some((message: any) => message.kind === "photo")).toBe(false);
      expect(pending.roomDirectory.rooms.find((room: any) => room.id === chatRoomID).memberIDs).not.toContain(owner);

      await page.evaluate(() => (window as any).resolveRoomPicker(true));
      const image = photoTile(page);
      await expect(image.locator("img")).toBeVisible();
      await expect(photoEditor(page)).toHaveCount(0);
      await expect(page.getByTestId("chat.photo.continue")).toHaveCount(0);
      await expect(input).toHaveValue(words);
      const params = await page.evaluate(() => (window as any).lastRoomPhotoParams);
      expect(params).toMatchObject({ source: "library", limit: 1, maxDimension: 2048, maxBytes: 10000000 });

      const saved = await doc(page);
      const photos = saved.roomChats.messages.filter((message: any) => message.kind === "photo");
      expect(photos).toHaveLength(1);
      expect(photos[0]).toMatchObject({id:params.operationID, photoMediaIDs:[photoID]});
      expect(saved.roomChatByAccount[owner].photoSelections).toBeUndefined();
      expect(saved.roomChatByAccount[owner].drafts[chatRoomID].text).toBe(words);
      expect(saved.roomDirectory.rooms.find((room: any) => room.id === chatRoomID).memberIDs.filter((id: string) => id === owner)).toHaveLength(1);

      const geometry = (await image.boundingBox())!;
      expect(geometry.width).toBe(116);
      expect(geometry.height).toBe(150);
      if (width === 375) expect(geometry.x + geometry.width).toBe(304);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({path:info.outputPath("sent.png")});
      const offset = await page.getByTestId("chat.scroll").evaluate(element => element.scrollTop);
      await image.click();
      await expect(page.locator(".image-viewer > img")).toBeVisible();
      expect(await page.locator(".chat-header").evaluate(element => !!element.closest("[inert]"))).toBe(true);
      await page.locator(".image-close").click();
      await expect(page.locator(".image-viewer")).toHaveCount(0);
      expect(await page.getByTestId("chat.scroll").evaluate(element => element.scrollTop)).toBe(offset);
      await expect(input).toHaveValue(words);
    });
  }
}

test("join cancellation, picker cancellation and camera errors leave messages, membership and text intact", async ({page}) => {
  await roomPhotoFixture(page);
  const input = page.getByTestId("chat.input");
  await input.fill(words);
  const before = await doc(page);

  await openPhoto(page);
  await page.getByTestId("chat.join.cancel").click();
  expect(await picks(page)).toBe(0);

  await page.evaluate(() => { (window as any).cancelRoomPicker = true; });
  await page.getByTestId("chat.photos").click();
  await confirmRoomEntry(page);
  await expect.poll(() => picks(page)).toBe(1);
  await expect(input).toBeEnabled();

  await openPhoto(page, "camera");
  await confirmRoomEntry(page);
  await expect(page.getByTestId("task.error")).toBeVisible();
  await expect(photoEditor(page)).toHaveCount(0);
  await expect(input).toHaveValue(words);
  const after = await doc(page);
  expect(after.roomDirectory).toEqual(before.roomDirectory);
  expect(after.roomChats).toEqual(before.roomChats);
  expect(after.roomChatByAccount[owner].photoSelections).toBeUndefined();
});

test("a joined room sends a camera photo directly and releases bytes after a confirmed save failure", async ({page}) => {
  await roomPhotoFixture(page);
  const input = page.getByTestId("chat.input");
  await input.fill("First text");
  await page.getByTestId("chat.send").click();
  await confirmRoomEntry(page);
  await expect(input).toHaveValue("");
  await input.fill(words);
  await expect.poll(async () => (await doc(page)).roomChatByAccount[owner].drafts[chatRoomID]?.text).toBe(words);
  const before = await doc(page);

  await page.evaluate(() => {
    (window as any).roomCameraAvailable = true;
    (window as any).roomPhotoWriteFail = true;
  });
  await openPhoto(page, "camera");
  await expect(page.getByTestId("task.error")).toBeVisible();
  await expect(page.getByTestId("chat.join.confirm")).toHaveCount(0);
  expect((await doc(page)).roomChats).toEqual(before.roomChats);
  expect((await doc(page)).roomChatByAccount[owner].photoSelections).toBeUndefined();
  expect(await page.evaluate(() => (window as any).roomPhotoFiles)).toEqual([]);

  await page.evaluate(() => { (window as any).roomPhotoWriteFail = false; });
  await openPhoto(page, "camera");
  await expect(photoTile(page)).toHaveCount(1);
  await expect(photoEditor(page)).toHaveCount(0);
  await expect(input).toHaveValue(words);
  expect(await page.evaluate(() => (window as any).lastRoomPhotoParams.source)).toBe("camera");
});

test("a lost photo commit acknowledgement reconciles one saved message and keeps its file", async ({page}) => {
  await page.clock.install();
  await roomPhotoFixture(page);
  await page.getByTestId("chat.input").fill(words);
  await page.evaluate(() => { (window as any).holdRoomPhotoSend = true; });
  await openPhoto(page);
  await confirmRoomEntry(page);
  await expect.poll(() => page.evaluate(() => !!(window as any).releaseRoomPhotoCommit)).toBe(true);

  await expirePendingOperation(page);
  await page.getByRole("button", {name:"Check saved status", exact:true}).click();
  await expect(photoTile(page)).toHaveCount(1);
  await page.evaluate(() => (window as any).releaseRoomPhotoCommit());
  expect(await picks(page)).toBe(1);
  expect(await page.evaluate(() => (window as any).roomPhotoFiles.map((photo: any) => photo.id))).toEqual([photoID]);
  expect((await doc(page)).roomChatByAccount[owner].photoSelections).toBeUndefined();
  await expect(page.getByTestId("chat.input")).toHaveValue(words);
});

test("timing out the system picker cancels the operation without an unsent photo record", async ({page}) => {
  await page.clock.install();
  await roomPhotoFixture(page);
  await page.getByTestId("chat.input").fill(words);
  await page.evaluate(() => { (window as any).holdRoomPicker = true; });
  await openPhoto(page);
  await confirmRoomEntry(page);
  await expect.poll(() => page.evaluate(() => (window as any).roomPickerActive)).toBe(true);

  await expirePendingOperation(page, 600001);
  await page.getByRole("button", {name:"Check saved status", exact:true}).click();
  await expect(page.getByTestId("chat.input")).toBeEnabled();
  await expect(page.getByTestId("chat.input")).toHaveValue(words);
  expect((await doc(page)).roomChatByAccount[owner].photoSelections).toBeUndefined();
  expect(await page.evaluate(() => (window as any).roomPhotoCancelCount)).toBe(1);
  await expect(photoTile(page)).toHaveCount(0);
});

test("a legacy photo selection stays hidden and opening the conversation does not send it", async ({page, context}) => {
  await roomPhotoFixture(page);
  const saved = await doc(page);
  saved.roomChatByAccount = {
    [owner]: {drafts:{}, readIDs:{}, dismissedPrompts:[], photoSelections:{[chatRoomID]:{mediaOperationID:operationID, mediaID:photoID}}},
  };
  const next = await context.newPage();
  await roomPhotoFixture(next, 320, "th", saved, [{id:photoID, ownerID:owner, operationID}]);
  await expect(next.getByTestId("chat.input")).toBeEnabled();
  await expect(photoEditor(next)).toHaveCount(0);
  await expect(next.getByTestId("chat.photo.continue")).toHaveCount(0);
  expect(await picks(next)).toBe(0);
  expect((await doc(next)).roomChats.messages.some((message: any) => message.kind === "photo")).toBe(false);
});

test("the published photo can retry after a cold image failure", async ({page, browser, baseURL}) => {
  await roomPhotoFixture(page);
  await openPhoto(page);
  await confirmRoomEntry(page);
  await expect(photoTile(page).locator("img")).toBeVisible();
  const saved = await doc(page);
  const files = await page.evaluate(() => (window as any).roomPhotoFiles);

  const cold = await browser.newContext({baseURL});
  const next = await cold.newPage();
  await next.addInitScript(id => { (window as any).roomPhotoImageMissing = [id]; }, photoID);
  await roomPhotoFixture(next, 375, "en", saved, files);
  const tile = photoTile(next);
  await expect(tile.locator(".photo-unavailable")).toBeVisible();
  await tile.click();
  await expect(next.locator(".image-viewer > .photo-unavailable")).toBeVisible();
  await next.evaluate(() => { (window as any).roomPhotoImageMissing = []; });
  await next.locator(".photo-viewer-retry button").click();
  await expect(next.locator(".image-viewer > img")).toBeVisible();
  await next.locator(".image-close").click();
  await expect(tile.locator("img")).toBeVisible();
  await expect.poll(() => tile.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await cold.close();
});
