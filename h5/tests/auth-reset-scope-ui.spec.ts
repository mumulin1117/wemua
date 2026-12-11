import { test, expect } from "@playwright/test";
import { chatFixture, chatRoomID } from "./chat-fixture";
import { momentFixture } from "./moment-fixture";
import seed from "./fixtures/legacy-seed.json" with { type: "json" };

function documentFor(page?: string) {
  const document = structuredClone(seed) as any;
  document.h5NavigationByAccount = { [document.accounts[0].id]: { selectedTab: "me", directory: "room", feed: "forYou", stacks: page ? { me: [{ page }] } : {}, offsets: {}, search: {} } };
  return document;
}

for (const language of ["en", "th"]) {
  test(`scope preserves reply ${language}`, async ({ page }) => {
    await momentFixture(page, language, "text");
    await page.getByTestId("moment.reply").fill("Keep this reply draft");
    await page.getByTestId("navigation.back").click();
    await page.locator('[data-testid^="moment.open."]').first().click();
    await expect(page.getByTestId("moment.reply")).toHaveValue("Keep this reply draft");
  });

  test(`scope preserves room ${language}`, async ({ page }) => {
    await chatFixture(page, 375, language);
    await page.getByTestId("chat.input").fill("Keep this chat draft");
    await page.getByTestId("navigation.back").click();
    await page.getByTestId("room." + chatRoomID).click();
    await expect(page.getByTestId("chat.input")).toHaveValue("Keep this chat draft");
  });

  test(`scope preserves feedback ${language}`, async ({ page }) => {
    const document = documentFor("feedback");
    document.h5NavigationByAccount[document.accounts[0].id].stacks.me.unshift({ page: "settings" });
    await chatFixture(page, 375, language, document);
    await page.getByTestId("feedback.body").fill("Keep this feedback draft");
    await expect(page.getByTestId("feedback.later")).toBeEnabled();
    await page.getByTestId("feedback.later").click();
    await expect(page.getByTestId("feedback.sheet")).toHaveCount(0);
    await page.getByTestId("settings.feedback").click();
    await expect(page.getByTestId("feedback.body")).toHaveValue("Keep this feedback draft");
  });

  test(`scope preserves search ${language}`, async ({ page }) => {
    const document = documentFor("search");
    const nav = document.h5NavigationByAccount[document.accounts[0].id];
    nav.selectedTab = "plaza"; nav.stacks = { plaza: [{ page: "search" }] };
    await chatFixture(page, 375, language, document);
    await page.getByTestId("search.query").fill("cloud");
    await page.getByTestId("search.cancel").click();
    await page.getByTestId("plaza.search").click();
    await expect(page.getByTestId("search.query")).toHaveValue("cloud");
  });

  test(`scope preserves publishing ${language}`, async ({ page }) => {
    await chatFixture(page, 375, language, documentFor());
    await page.getByTestId("main.compose").click();
    await page.getByTestId("publish.body").fill("Keep this post draft");
    await page.getByTestId("navigation.back").click();
    await page.getByTestId("publish.saveDraft").click();
    await expect(page.getByTestId("compose.screen")).toHaveCount(0);
    await page.getByTestId("main.compose").click();
    await page.getByTestId("publish.continue").click();
    await expect(page.getByTestId("publish.body")).toHaveValue("Keep this post draft");
  });

  test(`scope preserves Mind Test ${language}`, async ({ page }) => {
    await chatFixture(page, 375, language, documentFor());
    await page.getByTestId("tab.plaza").click();
    await page.getByTestId("plaza.mindTest").click();
    const entry = page.locator('[data-testid^="mind.test."]').first();
    await entry.click();
    await page.getByTestId("mind.option.A").click();
    await page.getByTestId("navigation.back").click();
    await entry.click();
    await expect(page.getByTestId("mind.option.A")).toHaveAttribute("aria-pressed", "true");
  });

  test(`dismiss preserves chat data ${language}`, async ({ page }) => {
    await chatFixture(page, 375, language);
    await page.getByTestId("chat.attachments").click();
    await page.getByTestId("chat.expression").click();
    const before = await page.evaluate(() => (window as any).chatDocument);
    await page.mouse.click(14,22);
    await expect(page.getByTestId("expression.drawer")).toHaveCount(0);
    await expect(page.getByTestId("chat.input")).toBeVisible();
    const saved = await page.evaluate(() => (window as any).chatDocument);
    expect(saved.roomChats.messages).toEqual(before.roomChats.messages);
    expect(saved.roomDirectory).toEqual(before.roomDirectory);
  });
}
