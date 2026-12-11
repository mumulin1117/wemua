import { test, expect } from "@playwright/test";
import { installNativeFixture } from "./native-fixture";
import qa from "./fixtures/platform.json" with { type: "json" };

for (const language of ["en", "th"]) {
  for (const width of [320, 375, 390, 430]) {
    test(`${language} ${width}: 首页切换 Circle，Connection 测试返回来源`, async ({ page }) => {
      await page.setViewportSize({ width, height: width <= 375 ? 667 : 932 });
      await page.addInitScript(installNativeFixture);
      await page.addInitScript(({ qa, language }) => {
        (window as any).installNativeFixture({
          language,
          consent: true,
          route: "account",
          account: {
            id: qa.accountA,
            email: qa.email,
            nickname: qa.nickname,
            avatarID: "cloud_friend",
            starterCharacterIDs: ["sunny", "rain", "moon_dreamer", "cloud_friend"],
            collectedCharacters: {},
          },
          rooms: [], topics: [], posts: [], mindRecords: {},
          navigation: {
            selectedTab: "home", directory: "room", feed: "forYou",
            stacks: {}, offsets: {}, search: {},
          },
        });
      }, { qa, language });
      await page.goto("/");
      await page.getByTestId("home.findPeople").click();
      await expect(page.getByTestId("tab.plaza")).toHaveAttribute("aria-current", "page");
      await expect(page.getByTestId("plaza.mindTest")).toBeVisible();
      await page.getByTestId("tab.messages").click();
      const banner = page.getByTestId("messages.mindTest");
      await expect(banner).toBeVisible();
      const slot = (await banner.locator(".question-banner-art").boundingBox())!;
      const art = (await banner.locator("img").boundingBox())!;
      const copy = (await banner.locator(".question-banner-copy").boundingBox())!;
      expect(art.width).toBeCloseTo(slot.width + 10, 1);
      expect(art.height).toBeCloseTo(slot.height + 10, 1);
      expect(art.x).toBeCloseTo(slot.x - 20, 1);
      expect(art.y + art.height / 2).toBeCloseTo(slot.y + slot.height / 2, 1);
      expect(art.x + art.width).toBeLessThanOrEqual(copy.x);
      await banner.click();
      await expect(page.locator(".mind-list")).toBeVisible();
      await expect(page.locator(".mind-list button")).toHaveCount(3);
      await expect(page.locator(".tabbar")).toHaveCount(0);
      await page.screenshot({ path: test.info().outputPath("mind-test.png") });
      await page.getByTestId("navigation.back").click();
      await expect(page.getByTestId("tab.messages")).toHaveAttribute("aria-current", "page");
      await expect(page.getByTestId("messages.mindTest")).toBeVisible();
      await page.getByTestId("tab.home").click();
      await expect(page.getByTestId("home.findPeople")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
}
