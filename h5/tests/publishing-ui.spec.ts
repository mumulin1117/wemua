import { test, expect, type Page } from "@playwright/test";
import { installNativeFixture } from "./native-fixture";
import qa from "./fixtures/platform.json" with { type: "json" };
import path from "node:path";
async function setup(page: Page, width: number, language: string) {
  await page.setViewportSize({
    width,
    height:
      width === 320 ? 568 : width === 375 ? 667 : width === 390 ? 844 : 932,
  });
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(
    ({ language, qa }) => {
      (window as any).installNativeFixture({
        language,
        consent: true,
        route: "account",
        account: {
          id: qa.accountA,
          email: qa.email,
          nickname: qa.nickname,
          avatarID: "cloud_friend",
          starterCharacterIDs: [
            "sunny",
            "rain",
            "moon_dreamer",
            "cloud_friend",
          ],
          collectedCharacters: {},
        },
        rooms: [],
        topics: [],
        posts: [],
        mindRecords: {},
        navigation: {
          selectedTab: "plaza",
          directory: "group",
          feed: "following",
          stacks: {},
          offsets: { source: 123 },
          search: { plaza: "music" },
        },
      });
      const w = window as any,
        old = w.webkit.messageHandlers.wemua.postMessage;
      w.webkit.messageHandlers.wemua.postMessage = async (r: any) => {
        if (r.method === "storage.commit" && w.publishFail)
          return {
            id: r.id,
            ok: false,
            error: { code: "write", messageKey: "save.failed" },
          };
        const result = await old(r);
        if (result.data?.document) w.publishDocument = result.data.document;
        return result;
      };
    },
    { language, qa },
  );
  await page.goto("/");
  await page.getByTestId("main.compose").click();
  await expect(page.getByTestId("publish.body")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content: `:root{--safe-top:${width < 390 ? 20 : 62}px;--safe-bottom:${width < 390 ? 0 : 34}px}`,
  });
}
async function shot(page: Page, name: string) {
  // 对照图以转场结束后的稳定画面为准。
  await expect(page.locator('[class*="ios-"][class*="-active"]')).toHaveCount(0);
  await page.screenshot({
    path: path.resolve(
      "test-results/revalidation/p3a-publishing/web",
      name + ".png",
    ),
  });
}

test.describe("我的动态投票", () => {
  test.use({ hasTouch: true });

  test("发布者可在列表触摸投票，详情同步显示结果", async ({ page }) => {
    await setup(page, 375, "zh-Hans");
    await page.getByTestId("publish.mood").click();
    await page.getByTestId("weather.sunny").click();
    await page.getByTestId("publish.poll").click();
    await page.getByTestId("publish.question").fill("周末想做什么？");
    await page.getByTestId("publish.option.0").fill("散步");
    await page.getByTestId("publish.option.1").fill("看书");
    await page.getByTestId("publish.done").click();
    await page.getByTestId("publish.submit").click();
    await page.getByTestId("publish.mine").click();

    const postID = await page.evaluate(() => (window as any).publishDocument.community.posts[0].id);
    const list = page.getByTestId("myMoments.screen");
    const option = list.getByTestId(`poll.${postID}.1`);
    await expect(option).toBeEnabled();
    await option.tap();
    await expect(option).toHaveAttribute("aria-pressed", "true");
    await expect(option).toBeDisabled();
    await expect(option).toContainText("1 票");
    await expect(page.getByTestId("feedback.toast").locator("p")).toHaveText("投票成功");
    const votes = await page.evaluate(() => (window as any).publishDocument.community.votes);
    expect(votes).toEqual([{ postID, userID: qa.accountA, option: 1 }]);

    await list.getByTestId(`moment.open.${postID}`).tap();
    const detail = page.getByTestId("moment.screen");
    await expect(detail.getByTestId(`poll.${postID}.1`)).toHaveAttribute("aria-pressed", "true");
    await expect(detail.getByTestId(`poll.${postID}.0`)).toBeDisabled();
  });
});

for (const width of [320, 375, 390, 430])
  for (const language of ["en", "th"]) {
    test(`${width} ${language} publishing topic/poll/draft/keyboard closure`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await setup(page, width, language);
      const prefix = `${width}-${language}`;
      await shot(page, prefix + "-editor");
      await expect(page.getByTestId("publish.submit")).toBeDisabled();
      const body =
        language === "en"
          ? "A quiet little win under one sky."
          : "วันนี้มีความสุขเล็ก ๆ ใต้ท้องฟ้าเดียวกัน";
      await page.getByTestId("publish.body").fill(body);
      await page.getByTestId("publish.mood").click();
      await page.getByTestId("weather.quiet").click();
      await page.getByTestId("publish.topic").click();
      await page.getByTestId("publish.topic.books").click();
      await page.getByTestId("publish.done").click();
      await expect(page.getByTestId("publish.topic")).toContainText(
        language === "en" ? "Books" : "หนังสือ",
      );
      await page.getByTestId("publish.topic").click();
      await page.getByTestId("publish.topic.music").click();
      await page.getByTestId("navigation.back").click();
      await expect(page.getByTestId("publish.topic")).toContainText(
        language === "en" ? "Books" : "หนังสือ",
      );
      await page.getByTestId("publish.poll").click();
      await expect(page.getByTestId("publish.done")).toBeDisabled();
      await page
        .getByTestId("publish.question")
        .fill(
          language === "en"
            ? "What helps you slow down?"
            : "อะไรช่วยให้คุณผ่อนคลาย?",
        );
      await page
        .getByTestId("publish.option.0")
        .fill(language === "en" ? "Read" : "อ่านหนังสือ");
      await page
        .getByTestId("publish.option.1")
        .fill(language === "en" ? "Walk" : "เดินเล่น");
      await shot(page, prefix + "-poll");
      await page.getByTestId("publish.done").click();
      await expect(page.getByTestId("publish.submit")).toBeEnabled();
      await page.getByTestId("publish.body").focus();
      const full = page.viewportSize()!;
      await page.setViewportSize({
        width,
        height: Math.max(290, full.height - 330),
      });
      const header = page.locator(".compose-page:not([inert]) .page-header"),
        button = page.getByTestId("publish.submit");
      await expect
        .poll(async () => (await header.boundingBox())!.y)
        .toBeGreaterThanOrEqual(width < 390 ? 20 : 62);
      await expect(button).toBeInViewport();
      expect(
        await page
          .getByTestId("publish.body")
          .evaluate((e) => getComputedStyle(e).userSelect),
      ).toBe("text");
      expect(
        await page
          .getByTestId("publish.body")
          .evaluate((e) => getComputedStyle(e).outlineColor),
      ).toBe("rgb(175, 156, 255)");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await shot(page, prefix + "-keyboard");
      await page.setViewportSize(full);
      await page.getByTestId("navigation.back").click();
      await page.getByTestId("publish.keepEditing").click();
      await expect(page.getByTestId("publish.body")).toHaveValue(body);
      await page.getByTestId("navigation.back").click();
      await page.getByTestId("publish.saveDraft").click();
      await expect(page.getByTestId("plaza.screen")).toBeVisible();
      await page.getByTestId("main.compose").click();
      await page.getByTestId("publish.continue").click();
      await expect(page.getByTestId("publish.body")).toHaveValue(body);
      await page.getByTestId("publish.submit").click();
      await expect(page.getByTestId("publish.success")).toBeVisible();
      await shot(page, prefix + "-success");
      await page.getByTestId("publish.mine").click();
      await expect(page.getByTestId("myMoments.screen")).toContainText(body);
      const doc = await page.evaluate(() => (window as any).publishDocument);
      expect(doc.community.posts).toHaveLength(1);
      expect(doc.community.posts[0].body.en).toBe(body);
      expect(doc.community.posts[0].topicID).toBe("books");
      expect(doc.publishingByAccount[qa.accountA].draft).toBeUndefined();
      expect(errors).toEqual([]);
    });
  }
test("publishing write failure keeps input and retries once without false success", async ({
  page,
}) => {
  await setup(page, 375, "en");
  await page.getByTestId("publish.body").fill("Retry only once.");
  await page.getByTestId("publish.mood").click();
  await page.getByTestId("weather.sunny").click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as any).publishDocument.publishingByAccount?.[
            "4C35A53B-6D21-49B6-ACAF-659F58327D88"
          ]?.draft?.body,
      ),
    )
    .toBe("Retry only once.");
  await page.evaluate(() => ((window as any).publishFail = true));
  await page.getByTestId("publish.submit").click();
  await expect(page.getByTestId("task.error")).toBeVisible();
  await expect(page.getByTestId("publish.body")).toHaveValue(
    "Retry only once.",
  );
  await expect(page.getByTestId("publish.success")).toHaveCount(0);
  await shot(page, "375-en-write-failure");
  await page.evaluate(() => ((window as any).publishFail = false));
  await page.getByTestId("publish.submit").click();
  await expect(page.getByTestId("publish.success")).toBeVisible();
  expect(
    (await page.evaluate(() => (window as any).publishDocument.community.posts))
      .length,
  ).toBe(1);
});

test("375x812 English Lanhu comparable publishing states", async ({ page }) => {
  await setup(page, 375, "en");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addStyleTag({
    content: ":root{--safe-top:44px;--safe-bottom:34px}",
  });
  await page.getByTestId("publish.mood").click();
  await page.getByTestId("weather.cloudy").click();
  await shot(page, "compare-L61-editor");
  await page.getByTestId("publish.topic").click();
  await page.getByTestId("publish.topic.everyday_life").click();
  await shot(page, "compare-L60-topics");
  await page.getByTestId("publish.done").click();
  await page.getByTestId("publish.poll").click();
  await page.getByTestId("publish.question").fill(qa.ui.publishQuestion);
  await page.getByTestId("publish.option.0").fill(qa.ui.publishOptionA);
  await page.getByTestId("publish.option.1").fill(qa.ui.publishOptionB);
  await page.locator(".compose-page:not([inert])").click({ position: { x: 360, y: 90 } });
  await shot(page, "compare-L58-poll");
  await page.getByTestId("publish.done").click();
  await page.getByTestId("publish.body").fill("11111111111111111111");
  await page.locator(".compose-page:not([inert])").click({ position: { x: 360, y: 90 } });
  await shot(page, "compare-L76-attached-poll");
  await page.getByTestId("publish.submit").click();
  await expect(page.getByTestId("publish.success")).toBeVisible();
  await shot(page, "compare-L57-success");
});
