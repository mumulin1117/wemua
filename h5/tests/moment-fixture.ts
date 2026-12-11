import { expect, type Page } from "@playwright/test";
import { installNativeFixture } from "./native-fixture";
import demo from "../src/data/demo.json" with { type: "json" };
import qa from "./fixtures/platform.json" with { type: "json" };
export async function momentFixture(page: Page, language: string, kind: "text" | "photo" | "poll") {
  const poll = kind === "poll";
  const source = demo.community.posts[kind === "photo" ? 1 : poll ? 2 : 0];
  const post = {
    ...source,
    createdAt: Date.now() - 600000,
    authorName: demo.community.authors.find(author => author.id === source.authorID)!.name.en,
    avatar: "AvatarCloud",
    replies: Array.from({ length: 10 }, (_, i) => ({
      id: `10000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
      authorID: demo.community.authors[1].id,
      authorName: demo.community.authors[1].name.en,
      avatar: "ReplySunny",
      body: {
        en: "A little support and a shared moment. ".repeat(4),
        th: "พื้นที่เล็ก ๆ ให้แบ่งปันความรู้สึกและช่วงเวลาดี ๆ ด้วยกัน ".repeat(
          4,
        ),
      },
      createdAt: Date.now(),
    })),
    poll: poll
      ? { ...(source as any).poll, closesAt: Date.now() + 86400000 }
      : undefined,
  };
  const snapshot = {
    language,
    route: "account",
    consent: true,
    account: {
      id: qa.accountA,
      email: qa.email,
      nickname: qa.nickname,
      avatarID: "cloud_friend",
      starterCharacterIDs: ["sunny", "rain", "moon_dreamer", "cloud_friend"],
      collectedCharacters: {},
    },
    posts: [post],
    rooms: [],
    topics: [],
    tests: [],
    mindRecords: {},
    navigation: {
      selectedTab: "plaza",
      directory: "room",
      feed: "forYou",
      stacks: { plaza: [{ page: "moment", id: source.id }] },
      offsets: {},
      search: {},
    },
  };
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(
    (s) => (window as any).installNativeFixture(s),
    snapshot,
  );
  // 详情正文可先于照片就绪，慢图测试不等待所有子资源的 load。
  await page.goto("/", {waitUntil: "domcontentloaded"});
  await expect(page.getByTestId("moment.reply")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}
