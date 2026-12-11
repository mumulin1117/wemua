import { expect, test } from "@playwright/test";
import { chatFixture } from "./chat-fixture";
import legacy from "./fixtures/legacy-seed.json" with { type: "json" };
import fixture from "./fixtures/voice.json" with { type: "json" };
import en from "../src/locales/en.json" with { type: "json" };
import th from "../src/locales/th.json" with { type: "json" };

test("旧语音编辑草稿回到文字编辑，录音入口已下架", async ({ page }) => {
  const doc = structuredClone(legacy) as any;
  const owner = doc.accounts[0].id;
  doc.h5NavigationByAccount = {
    [owner]: { selectedTab: "home", directory: "room", feed: "forYou", stacks: {}, offsets: {}, search: {} },
  };
  doc.publishingByAccount = {
    [owner]: {
      draft: {
        id: fixture.contextID,
        submissionID: "D7F00000-0000-4000-8000-000000000032",
        revision: 0,
        body: fixture.body,
        mood: "quiet",
        photoMediaIDs: [],
        voiceDraft: { rawMediaID: fixture.rawID, mediaID: fixture.rawID, duration: fixture.duration, disguise: false },
        topicID: null,
        topicEditorID: null,
        topicQuery: "",
        poll: null,
        pollEditor: null,
        editorPage: "voice",
        createdAt: 0,
        updatedAt: 0,
        sourceTab: "home",
      },
    },
  };
  await chatFixture(page, 375, "en", doc);
  await page.getByTestId("main.compose").click();
  await page.getByTestId("publish.continue").click();
  await expect(page.getByTestId("publish.body")).toHaveValue(fixture.body);
  await expect(page.getByTestId("publish.voice")).toHaveCount(0);
  await expect(page.getByTestId("voice.screen")).toHaveCount(0);
  await expect(page.getByTestId("publish.photo")).toBeVisible();
  await expect(page.getByTestId("publish.poll")).toBeVisible();
  await page.getByTestId("publish.submit").click();
  await expect(page.getByTestId("publish.success")).toBeVisible();
  const saved = await page.evaluate(() => (window as any).chatDocument.community.posts);
  const post = saved.find((post: any) => post.id === "D7F00000-0000-4000-8000-000000000032");
  expect(post.body.en).toBe(fixture.body);
  expect(post).not.toHaveProperty("voice");
});

for (const [width, language, words] of [[320, "en", en], [430, "th", th]] as const) {
  test(`Circle ${width} ${language} 点击四周留白进入对应详情，拖动不打开`, async ({ page }) => {
    const doc = structuredClone(legacy) as any;
    const owner = doc.accounts[0].id;
    const postID = "D7F00000-0000-4000-8000-000000000033";
    doc.community.posts.unshift({
      id: postID,
      authorID: owner,
      body: { en: "", th: "" },
      mood: "quiet",
      createdAt: 999999999,
      photoAssets: [],
      voice: { mediaID: fixture.rawID, duration: fixture.duration, disguise: false },
    });
    doc.h5NavigationByAccount = {
      [owner]: { selectedTab: "plaza", directory: "room", feed: "forYou", stacks: {}, offsets: {}, search: {} },
    };
    await page.emulateMedia({ reducedMotion: "reduce" });
    await chatFixture(page, width, language, doc);
    const card = page.locator(".moment-card").filter({ has: page.getByTestId("moment.open." + postID) });
    await expect(card).toHaveCount(1);
    await card.scrollIntoViewIfNeeded();
    const edge = await card.boundingBox();
    if (!edge) throw new Error("Circle card missing");
    await page.mouse.move(edge.x + 4, edge.y + edge.height / 2);
    await page.mouse.down();
    await page.mouse.move(edge.x + 28, edge.y + edge.height / 2, { steps: 3 });
    await page.mouse.up();
    await expect(card).toBeVisible();
    await expect(page.getByTestId("moment.reply")).toHaveCount(0);

    for (const [horizontal, vertical] of [[0, 0.5], [1, 0.5], [0.5, 0], [0.5, 1]]) {
      await card.scrollIntoViewIfNeeded();
      const bounds = await card.boundingBox();
      if (!bounds) throw new Error("Circle card missing after return");
      const x = bounds.x + 4 + horizontal * (bounds.width - 8);
      const y = bounds.y + 4 + vertical * (bounds.height - 8);
      expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.classList.contains("moment-card-background"), { x, y })).toBe(true);
      await page.mouse.click(x, y);
      await expect(page.locator(".moment-card.detail .post-body")).toHaveText(words["moment.noText"]);
      await expect(page.locator(".moment-card.detail .voice-note")).toHaveCount(0);
      await page.getByTestId("navigation.back").click();
      await expect(page.getByTestId("moment.open." + postID)).toBeVisible();
    }
    await card.getByTestId("moment.like." + postID).click();
    await expect(card.getByTestId("moment.like." + postID)).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("moment.reply")).toHaveCount(0);
  });
}
