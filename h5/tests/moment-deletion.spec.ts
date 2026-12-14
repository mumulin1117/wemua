import { expect, test, type Page } from "@playwright/test";
import { BusinessRuntime } from "../src/business/runtime";
import type { Document } from "../src/business/models";
import type { Navigation } from "../src/services/state";
import auth from "../src/data/local-auth.json" with { type: "json" };
import en from "../src/locales/en.json" with { type: "json" };
import th from "../src/locales/th.json" with { type: "json" };
import zh from "../src/locales/zh-Hans.json" with { type: "json" };
import seed from "./fixtures/legacy-seed.json" with { type: "json" };
import { chatFixture } from "./chat-fixture";
import { MemoryPlatform } from "./memory-platform";

const ownPostID = "E3900000-0000-4000-8000-000000000001";
const ownReplyID = "E3900000-0000-4000-8000-000000000002";
const otherReplyID = "E3900000-0000-4000-8000-000000000003";
const dependentReplyID = "E3900000-0000-4000-8000-000000000004";
const pendingReplyID = "E3900000-0000-4000-8000-000000000005";
const ownReplyText = "A comment from my account";
const otherReplyText = "A comment from another account";

function fixture(selectedTab: Navigation["selectedTab"], stacks: Navigation["stacks"]) {
  const doc = structuredClone(seed) as unknown as Document;
  const ownerID = doc.accounts[0]!.id;
  const community = doc.community!;
  const otherPost = community.posts[0]!;
  const otherID = otherPost.authorID;
  const ownPost = { ...otherPost, id: ownPostID, authorID: ownerID };
  const createdAt = ownPost.createdAt + 1;
  community.posts.unshift(ownPost);
  community.replies.push(
    { id: ownReplyID, postID: otherPost.id, authorID: ownerID, body: { en: ownReplyText, th: ownReplyText }, createdAt },
    { id: otherReplyID, postID: otherPost.id, authorID: otherID, body: { en: otherReplyText, th: otherReplyText }, createdAt },
    { id: dependentReplyID, postID: ownPostID, authorID: otherID, body: { en: "Attached comment", th: "Attached comment" }, createdAt },
  );
  community.likes.push({ postID: ownPostID, userID: otherID }, { postID: otherPost.id, userID: ownerID });
  community.votes.push({ postID: ownPostID, userID: otherID, option: 1 });
  community.replyDrafts[`${otherID}:${ownPostID}`] = { text: "Open editor", submissionID: pendingReplyID };
  doc.session = { userID: ownerID };
  doc.wemuaEULAAccepted = true;
  doc.h5NavigationByAccount = { [ownerID]: { selectedTab, directory: "room", feed: "forYou", stacks, offsets: {}, search: {} } };
  return { doc, ownerID, otherPost, otherID };
}

async function stored(page: Page) {
  return page.evaluate(() => (window as Window & { chatDocument: Document }).chatDocument);
}

test("我的动态和广场已删除同一条动态，返回来源页并清理关联数据", async ({ page }) => {
  const { doc, ownerID, otherID, otherPost } = fixture("me", { plaza: [{ page: "moment", id: ownPostID }] });
  await chatFixture(page, 375, "en", doc);
  await expect(page.getByTestId(`moment.delete.${ownPostID}`)).toBeVisible();
  await page.getByTestId("me.moments").click();
  const list = page.getByTestId("myMoments.screen");
  await expect(list.getByTestId(`moment.delete.${ownPostID}`)).toBeVisible();
  await list.getByTestId(`moment.open.${ownPostID}`).click();
  await page.getByTestId("moment.screen").getByTestId(`moment.delete.${ownPostID}`).click();
  await expect(page.getByTestId("moment.deleteDialog")).toContainText(en["moment.deletePostDetails"]);
  await page.getByTestId("moment.deleteConfirm").click();
  await expect(page.getByTestId("feedback.toast")).toContainText(en["moment.postDeleted"]);
  await expect(list).toBeVisible();
  await expect(list.locator(".moment-card")).toHaveCount(0);
  const result = await stored(page);
  expect(result.community!.posts.some(post => post.id === ownPostID)).toBe(false);
  expect(result.community!.replies.map(reply => reply.id)).toContain(ownReplyID);
  expect(result.community!.replies.map(reply => reply.id)).not.toContain(dependentReplyID);
  expect(result.community!.likes).toEqual([{ postID: otherPost.id, userID: ownerID }]);
  expect(result.community!.votes.some(vote => vote.postID === ownPostID)).toBe(false);
  expect(result.community!.replyDrafts[`${otherID}:${ownPostID}`]).toBeUndefined();
  expect(result.h5NavigationByAccount?.[ownerID]?.stacks.plaza).toEqual([]);
  await list.getByTestId("navigation.back").click();
  await expect(page.getByTestId("me.moments").locator("strong")).toHaveText("0");
  await page.getByTestId("tab.plaza").click();
  await expect(page.getByTestId(`moment.open.${otherPost.id}`)).toBeVisible();
  await expect(page.getByTestId(`moment.open.${ownPostID}`)).toHaveCount(0);
});

test("删除本人评论可取消及失败重试，冷恢复后仍保留其他人的评论", async ({ page, context }) => {
  const otherPostID = seed.community.posts[0]!.id;
  const { doc } = fixture("plaza", { plaza: [{ page: "moment", id: otherPostID }] });
  await chatFixture(page, 320, "zh-Hans", doc);
  const deleteReply = page.getByTestId(`reply.delete.${ownReplyID}`);
  await expect(page.getByTestId(`moment.delete.${otherPostID}`)).toHaveCount(0);
  await expect(page.getByTestId(`reply.more.${otherReplyID}`)).toBeVisible();
  const editor = page.getByTestId("moment.reply");
  await editor.focus();
  await expect(editor).toBeFocused();
  await deleteReply.click();
  await expect(page.getByRole("alertdialog")).toHaveAccessibleName(zh["moment.deleteReply"]);
  await expect(page.getByTestId("moment.deleteCancel")).toBeFocused();
  await page.getByTestId("moment.deleteCancel").click();
  await expect(page.getByText(ownReplyText, { exact: true })).toBeVisible();
  await deleteReply.click();
  await page.evaluate(() => { (window as Window & { chatFail?: boolean }).chatFail = true; });
  await page.getByTestId("moment.deleteConfirm").click();
  await expect(page.getByTestId("feedback.toast")).toContainText(zh["save.failed"]);
  await expect(page.getByText(ownReplyText, { exact: true })).toBeVisible();
  await page.evaluate(() => { (window as Window & { chatFail?: boolean }).chatFail = false; });
  await page.getByTestId("moment.deleteConfirm").click();
  await expect(page.getByTestId("feedback.toast")).toContainText(zh["moment.replyDeleted"]);
  await expect(page.getByText(ownReplyText, { exact: true })).toHaveCount(0);
  const saved = await stored(page);
  expect(saved.community!.replies.find(reply => reply.id === ownReplyID)).toMatchObject({ deleted: true, body: { en: "", th: "" } });
  const cold = await context.newPage();
  try {
    await chatFixture(cold, 320, "th", saved);
    await expect(cold.getByTestId("moment.reply")).toBeVisible();
    await expect(cold.getByText(otherReplyText, { exact: true })).toBeVisible();
    await expect(cold.getByText(ownReplyText, { exact: true })).toHaveCount(0);
    await cold.getByTestId("navigation.back").click();
    await cold.getByTestId(`moment.delete.${ownPostID}`).click();
    await expect(cold.getByRole("alertdialog")).toHaveAccessibleName(th["moment.deletePost"]);
  } finally {
    await cold.close();
  }
});

test("业务层只允许删除本人内容，重试旧评论提交不会恢复已删除的正文", async () => {
  const { doc, ownerID, otherPost } = fixture("plaza", {});
  const platform = new MemoryPlatform(auth);
  platform.document = doc;
  const runtime = new BusinessRuntime(platform.call, auth, platform.clock);
  await runtime.execute("bootstrap");
  const before = structuredClone(platform.document.community!);
  await expect(runtime.execute("moment.delete", { postID: otherPost.id }, ownerID)).rejects.toThrow("moment.missing");
  await expect(runtime.execute("moment.deleteReply", { postID: otherPost.id, replyID: otherReplyID }, ownerID)).rejects.toThrow("moment.missing");
  await expect(runtime.execute("moment.deleteReply", { postID: ownPostID, replyID: ownReplyID }, ownerID)).rejects.toThrow("moment.missing");
  expect(platform.document.community).toEqual(before);
  const target = { postID: otherPost.id, replyID: ownReplyID };
  await runtime.execute("moment.deleteReply", target, ownerID);
  await runtime.execute("moment.deleteReply", target, ownerID);
  await expect(runtime.execute("moment.reply", {
    postID: otherPost.id, submissionID: ownReplyID, text: ownReplyText,
  }, ownerID)).rejects.toThrow("moment.missing");
  expect(platform.document.community!.replies.find(reply => reply.id === ownReplyID)).toMatchObject({ deleted: true, body: { en: "", th: "" } });
});
