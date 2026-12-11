import { test, expect, type Page } from "@playwright/test";
import { installNativeFixture } from "./native-fixture";
import demo from "../src/data/demo.json" with { type: "json" };

const posts = [demo.community.posts[0]!, demo.community.posts[3]!];

async function setup(page: Page, language: string, width: number) {
  await page.setViewportSize({ width, height: width === 320 ? 568 : width === 375 ? 667 : 932 });
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(({ demo, posts, language }) => {
    const w = window as any;
    w.installNativeFixture({
      language, route: "account", consent: true, account: demo.account,
      posts: posts.map((post, index) => ({
        ...post, createdAt: Date.now() - index * 1000,
        authorName: index === 0 ? "Followed Cloud" : "Other Sky",
        avatar: "AvatarCloud", following: index === 0,
      })),
      rooms: demo.roomDirectory.rooms.slice(0, 1).map(room => ({
        ...room, weatherAsset: "RoomSun", members: 0,
      })),
      topics: demo.roomDirectory.topics,
      mindRecords: {},
      navigation: {
        selectedTab: "home", directory: "room", feed: "forYou",
        stacks: {}, offsets: {}, search: {},
      },
    });
    const native = w.webkit.messageHandlers.wemua.postMessage;
    w.webkit.messageHandlers.wemua.postMessage = async (request: any) => {
      if (request.method === "storage.commit" && w.failFeedSave) {
        w.failFeedSave = false;
        return { id: request.id, ok: false, error: { code: "write", messageKey: "save.failed" } };
      }
      return native(request);
    };
  }, { demo, posts, language });
  await page.goto("/");
}

for (const language of ["en", "th"]) {
  for (const width of [320, 375, 390, 430]) {
    test(`${language} ${width}: 分类与真实关注同步，设计稿分层圆角及双行标题`, async ({ page }, info) => {
      await setup(page, language, width);
      const cards = page.locator(".home-moments .moment-preview");
      await expect(cards.first()).toBeVisible();
      await expect(cards).toHaveCount(2);
      await expect(page.getByTestId("home.feed.forYou")).toHaveAttribute("aria-pressed", "true");
      await expect(cards.first()).toHaveCSS("border-radius", "15px");
      await expect(page.locator(".room-card").first()).toHaveCSS("border-radius", "15px");
      for (const filter of ["forYou", "following"]) {
        if (filter === "following") await page.getByTestId("home.feed.following").click();
        const geometry = await cards.first().evaluate(element => {
          const card = element.getBoundingClientRect();
          const cover = element.querySelector<HTMLElement>(".preview-cover")!;
          const frame = cover.getBoundingClientRect();
          const image = cover.querySelector("img")!;
          const title = element.querySelector<HTMLElement>(".preview-title-text")!;
          const titleBlock = element.querySelector<HTMLElement>(".preview-title")!;
          const titleFrame = titleBlock.getBoundingClientRect();
          return {
            left: frame.left - card.left,
            right: card.right - frame.right,
            top: frame.top - card.top,
            height: frame.height,
            radius: getComputedStyle(cover).borderRadius,
            imageHeight: image.getBoundingClientRect().height,
            fit: getComputedStyle(image).objectFit,
            cardHeight: card.height,
            coverWidth: frame.width,
            coverColor: getComputedStyle(cover).backgroundColor,
            background: getComputedStyle(element).backgroundImage,
            titleBlockHeight: titleFrame.height,
            titleBlockWidth: titleFrame.width,
            titleRadius: getComputedStyle(titleBlock).borderRadius,
            coverTitleGap: titleFrame.top - frame.bottom,
            bottom: card.bottom - titleFrame.bottom,
            titleHeight: title.getBoundingClientRect().height,
            titleScrollHeight: title.scrollHeight,
            clamp: getComputedStyle(title).webkitLineClamp,
          };
        });
        expect(geometry.left).toBe(5);
        expect(geometry.right).toBe(5);
        expect(geometry.top).toBe(8);
        expect(geometry.height).toBe(162);
        expect(geometry.cardHeight).toBe(236);
        expect(geometry.coverWidth).toBe(155);
        expect(geometry.coverColor).toBe('rgb(79, 201, 245)');
        expect(geometry.background).toContain('linear-gradient');
        expect(geometry.background).not.toContain('url(');
        expect(geometry.titleBlockHeight).toBe(51);
        expect(geometry.titleBlockWidth).toBe(155);
        expect(geometry.titleRadius).toBe('10px');
        expect(geometry.coverTitleGap).toBe(7);
        expect(geometry.bottom).toBe(8);
        expect(geometry.imageHeight).toBe(162);
        expect(geometry.radius).toBe("10px");
        expect(geometry.fit).toBe("cover");
        expect(geometry.titleHeight).toBeLessThanOrEqual(36);
        expect(geometry.titleScrollHeight).toBeGreaterThan(geometry.titleHeight);
        expect(geometry.clamp).toBe("2");
        await page.screenshot({ path: info.outputPath(filter + "-cover.png") });
      }
      await expect(cards).toHaveCount(1);
      await expect(page.getByTestId("moment.open." + posts[0]!.id)).toBeVisible();
      await expect(page.getByTestId("home.feed.following")).toHaveAttribute("aria-pressed", "true");
      await page.screenshot({ path: info.outputPath("following.png") });
      await page.getByTestId("tab.plaza").click();
      await expect(page.locator(".moment-card").first()).toHaveCSS("border-radius", "15px");
      // 通过真实关注命令取消唯一关注，返回首页后应显示空态。
      await page.getByTestId("moment.follow." + posts[0]!.id).click();
      await page.getByTestId("tab.home").click();
      await expect(page.getByTestId("home.feed.empty")).toBeVisible();
      await expect(cards).toHaveCount(0);
      await page.getByTestId("home.feed.empty").getByRole("button").click();
      await expect(cards).toHaveCount(2);
      await expect(page.getByTestId("home.feed.forYou")).toHaveAttribute("aria-pressed", "true");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}

test("分类保存失败不提前切换，重试后正确显示关注数据", async ({ page }) => {
  await setup(page, "en", 375);
  await expect(page.locator(".moment-preview")).toHaveCount(2);
  await page.evaluate(() => { (window as any).failFeedSave = true; });
  await page.getByTestId("home.feed.following").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByTestId("home.feed.forYou")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".moment-preview")).toHaveCount(2);
  await page.getByTestId("home.feed.following").click();
  await expect(page.locator(".moment-preview")).toHaveCount(1);
});
