import { test, expect, type Page } from "@playwright/test";
import { installNativeFixture } from "./native-fixture";
import qa from "./fixtures/platform.json" with { type: "json" };
import en from "../src/locales/en.json" with { type: "json" };
import th from "../src/locales/th.json" with { type: "json" };

async function setup(page: Page, language: string, width: number, document?: unknown) {
  await page.setViewportSize({ width, height: width === 320 ? 568 : width === 375 ? 667 : 932 });
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(({ qa, language, document }) => {
    const w = window as any;
    w.installNativeFixture({
      language, consent: true, route: "account", document, appLaunch: true,
      account: { id: qa.accountA, email: qa.email, nickname: qa.nickname, avatarID: "cloud_friend", starterCharacterIDs: ["sunny", "rain", "moon_dreamer", "cloud_friend"], collectedCharacters: {} },
      rooms: [], topics: [], posts: [], mindRecords: {},
      navigation: { selectedTab: "home", directory: "group", feed: "following", stacks: {}, offsets: {}, search: {} },
    });
    const native = w.webkit.messageHandlers.wemua.postMessage;
    w.webkit.messageHandlers.wemua.postMessage = async (request: any) => {
      if (request.method === "storage.commit" && w.failSystemNavigation) {
        w.failSystemNavigation = false;
        return { id: request.id, ok: false, error: { code: "write", messageKey: "save.failed" } };
      }
      const result = await native(request);
      if (result.data?.document) w.systemDocument = structuredClone(result.data.document);
      return result;
    };
  }, { qa, language, document });
  await page.goto("/");
}

for (const language of ["en", "th"]) {
  for (const width of [320, 375, 390, 430]) {
    test(`${language} ${width}: 首页仅保留通知入口，系统消息空态与返回/冷恢复正常`, async ({ page }, info) => {
      const words = language === "th" ? th : en;
      await setup(page, language, width);
      await expect(page.locator(".root-heading button")).toHaveCount(1);
      await expect(page.locator(".root-heading .small-avatar")).toHaveCount(0);
      await expect(page.getByTestId("tab.me")).toBeVisible();
      await page.getByTestId("home.notifications").click();
      await expect(page.getByRole("heading", { name: words["systemMessages.title"], exact: true })).toBeVisible();
      await expect(page.getByTestId("systemMessages.empty")).toHaveText(words["systemMessages.empty"]);
      await expect(page.locator(".tabbar")).toHaveCount(0);
      const header = await page.locator(".page-header").boundingBox();
      const back = await page.getByTestId("navigation.back").boundingBox();
      expect(header!.y).toBeGreaterThanOrEqual(0);
      expect(back!.width).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath("system-messages-empty.png") });
      const saved = await page.evaluate(() => (window as any).systemDocument);
      await page.getByTestId("navigation.back").click();
      await expect(page.getByTestId("tab.home")).toHaveAttribute("aria-current", "page");
      await expect(page.getByTestId("home.feed.following")).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByTestId("home.group")).toHaveClass(/selected/);
      // 同一份已保存数据在新窗口从首页打开，用户仍可主动进入通知页。
      const cold = await page.context().newPage();
      try {
        await setup(cold, language, width, saved);
        await expect(cold.getByTestId("home.weather")).toBeVisible();
        await expect(cold.getByTestId("systemMessages.empty")).toHaveCount(0);
        await cold.getByTestId("home.notifications").click();
        await expect(cold.getByTestId("systemMessages.empty")).toHaveText(words["systemMessages.empty"]);
        await cold.getByTestId("navigation.back").click();
        await expect(cold.getByTestId("home.notifications")).toBeVisible();
      } finally {
        await cold.close();
      }
    });
  }
}

test("系统消息导航保存失败时留在首页，重试后才进入", async ({ page }) => {
  await setup(page, "en", 375);
  await expect(page.getByTestId("home.notifications")).toBeVisible();
  await page.evaluate(() => { (window as any).failSystemNavigation = true; });
  await page.getByTestId("home.notifications").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByTestId("systemMessages.screen")).toHaveCount(0);
  await page.getByTestId("home.notifications").click();
  await expect(page.getByTestId("systemMessages.empty")).toBeVisible();
});
