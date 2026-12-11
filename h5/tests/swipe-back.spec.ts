import { expect, test, type Page } from "@playwright/test";
import { chatFixture } from "./chat-fixture";
import { installNativeFixture } from "./native-fixture";
import seed from "./fixtures/legacy-seed.json" with { type: "json" };
import type { Document } from "../src/business/models";

async function startOnHome(page: Page) {
  const document = structuredClone(seed) as unknown as Document;
  document.h5NavigationByAccount = {
    [document.accounts[0]!.id]: { selectedTab: "home", directory: "room", feed: "forYou", stacks: {}, offsets: {}, search: {} },
  };
  await chatFixture(page, 375, "en", document);
}

type Point = [number, number];
async function swipe(
  page: Page,
  points: Point[] = [[8, 180], [42, 182], [125, 185]],
  end: "touchend" | "touchcancel" = "touchend",
) {
  return page.evaluate(({ points, end }) => {
    const [x, y] = points[0]!;
    const target = document.elementFromPoint(x, y);
    if (!target) throw new Error("触摸起点不在页面内");

    // 桌面 WebKit 的 Touch 构造器不可用，事件字段按触屏数据传入。
    const touch = ([clientX, clientY]: Point) => ({ identifier: 1, target, clientX, clientY });
    const dispatch = (name: string, touches: ReturnType<typeof touch>[], changedTouches: ReturnType<typeof touch>[]) => {
      const event = new Event(name, { bubbles: true, cancelable: true });
      Object.defineProperties(event, { touches: { value: touches }, changedTouches: { value: changedTouches } });
      return !target.dispatchEvent(event);
    };
    dispatch("touchstart", [touch(points[0]!)], [touch(points[0]!)]);
    const moves = points.slice(1).map(point => dispatch("touchmove", [touch(point)], [touch(point)]));
    const finished = dispatch(end, [], [touch(points.at(-1)!)]);
    return { moves, finished };
  }, { points, end });
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("左缘右滑逐级返回，竖滑、短滑和取消手势留在当前页", async ({ page }) => {
  await startOnHome(page);
  await page.getByTestId("tab.me").click();
  await page.getByTestId("account.settings").click();
  await page.getByTestId("settings.notifications").click();
  const notifications = page.getByTestId("notifications.page");
  await expect(notifications).toBeVisible();
  await expect(notifications.getByTestId("navigation.back")).toBeEnabled();

  expect(await swipe(page, [[95, 180], [130, 181], [205, 185]])).toEqual({ moves: [false, false], finished: false });
  expect(await swipe(page, [[8, 180], [12, 220], [125, 225]])).toEqual({ moves: [false, false], finished: false });
  expect((await swipe(page, [[8, 180], [35, 182], [54, 184]])).finished).toBe(false);
  expect((await swipe(page, undefined, "touchcancel")).finished).toBe(false);
  await expect(notifications).toBeVisible();

  expect(await swipe(page)).toEqual({ moves: [true, true], finished: true });
  await expect(notifications).toHaveCount(0);
  await expect(page.getByTestId("settings.notifications")).toBeVisible();

  await page.getByTestId("settings.logout").click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  expect((await swipe(page)).finished).toBe(false);
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect((await swipe(page)).finished).toBe(true);
  await expect(page.getByTestId("tab.me")).toHaveAttribute("aria-current", "page");
  expect((await swipe(page)).finished).toBe(false);
  await expect(page.getByTestId("account.settings")).toBeVisible();
});

test("编辑动态时侧滑沿用原有的草稿保存提示", async ({ page }) => {
  await startOnHome(page);
  await page.getByTestId("main.compose").click();
  const draft = "Keep this draft when going back.";
  await page.getByTestId("publish.body").fill(draft);
  expect((await swipe(page)).finished).toBe(true);
  await expect(page.getByTestId("publish.saveDraft")).toBeVisible();
  await page.getByTestId("publish.saveDraft").click();
  await expect(page.getByTestId("compose.screen")).toHaveCount(0);
  await page.getByTestId("main.compose").click();
  await page.getByTestId("publish.continue").click();
  await expect(page.getByTestId("publish.body")).toHaveValue(draft);
});

test("登录页面可以侧滑返回，重新打开时已清空密码", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(() => {
    (window as any).installNativeFixture({ language: "en", route: "welcome", consent: true, rooms: [], posts: [] });
  });
  await page.goto("/");
  const login = page.getByTestId("welcome.login");
  await login.click();
  const password = page.getByTestId("login.password");
  await password.fill("sample password");
  expect((await swipe(page)).finished).toBe(true);
  await expect(login).toBeVisible();
  await login.click();
  await expect(password).toHaveValue("");
});
