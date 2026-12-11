import { expirePendingOperation } from "./task-feedback";
import { test, expect, type Page } from "./task-feedback";
import { installNativeFixture } from "./native-fixture";
import oracle from "./fixtures/room-oracle.json" with { type: "json" };
import {
  normalizedRoomQuery,
  searchRooms,
  recommendedRooms,
} from "../src/services/rooms";
import type { Room, Snapshot, Language, Result } from "../src/services/state";

// Expected IDs were produced by the previous Swift implementation, before removal.
const rooms = oracle.directory.rooms as unknown as Room[];
test("retired Bridge query limit still counts user-visible characters", () => {
  expect(() =>
    searchRooms("ก้".repeat(500), rooms, oracle.directory.topics),
  ).not.toThrow();
  expect(() =>
    searchRooms("ก้".repeat(501), rooms, oracle.directory.topics),
  ).toThrow("rooms.loadFailed");
  expect(() =>
    searchRooms("👩‍🌾".repeat(500), rooms, oracle.directory.topics),
  ).not.toThrow();
  expect(() =>
    searchRooms(" ".repeat(501), rooms, oracle.directory.topics),
  ).toThrow("rooms.loadFailed");
});
function data(
  language: Language = "en",
  dimension: Result["dimension"] = "L",
): Snapshot {
  return {
    route: "account",
    now: 1_800_000_000_000,
    language,
    consent: true,
    account: {
      id: "room-qa-a",
      email: "room-qa@example.com",
      nickname: "Room QA",
      avatarID: "cloud_friend",
      avatar: "AvatarCloud",
      starterCharacterIDs: [],
      collectedCharacters: {},
      timeZoneID: "Asia/Bangkok",
      interestIDs: [],
    },
    pending: null,
    emailDraft: "",
    todayMood: null,
    posts: [],
    navigation: {
      selectedTab: "plaza",
      directory: "room",
      feed: "forYou",
      stacks: { plaza: [{ page: "search" }] },
      offsets: {},
      search: {},
    },
    rooms: rooms.map((r) => ({
      ...r,
      weatherAsset: {
        sunny: "RoomSun",
        cloudy: "RoomCloud",
        rainy: "RoomRain",
        quiet: "RoomMoon",
      }[r.mood],
      members: 2,
    })),
    topics: oracle.directory.topics,
    recommendationMetadata: oracle.metadata,
    tests: [
      {
        id: "conversation_style",
        title: { en: "Room QA", th: "ทดสอบ" },
        questions: [],
      },
    ],
    mindRecords: {
      conversation_style: {
        latest: {
          attemptID: "room-qa-attempt",
          dimension,
          answers: {},
          scores: {},
          completedAt: 1_800_000_000_000,
        },
      },
    },
    dimensions: {},
  };
}
for (const row of oracle.searches)
  test(`Swift parity search ${JSON.stringify(row.query)}`, () => {
    expect(normalizedRoomQuery(row.query)).toBe(row.normalized);
    expect(
      searchRooms(row.query, rooms, oracle.directory.topics).map((r) => r.id),
    ).toEqual(row.ids);
  });
for (const row of oracle.recommendations)
  test(`Swift parity recommendation ${row.dimension} ${JSON.stringify(row.interests)}`, () => {
    const source = data("en", row.dimension as Result["dimension"]);
    source.account!.interestIDs = row.interests;
    const before = JSON.stringify(source);
    expect(
      recommendedRooms(source, "conversation_style").map((r) => r.id),
    ).toEqual(row.ids);
    expect(JSON.stringify(source)).toBe(before);
  });
test("empty metadata, browse-all, invalid metadata/result/test and account isolation", () => {
  const a = data();
  a.recommendationMetadata = { version: 1, tagsByRoomID: {} };
  expect(recommendedRooms(a, "conversation_style")).toEqual([]);
  expect(
    recommendedRooms(a, "conversation_style", true).map((r) => r.id),
  ).toEqual(rooms.map((r) => r.id).sort());
  for (const change of [
    (s: Snapshot) => {
      s.recommendationMetadata = { version: 2, tagsByRoomID: {} };
    },
    (s: Snapshot) => {
      s.recommendationMetadata = null;
    },
    (s: Snapshot) => {
      s.mindRecords = {};
    },
    (s: Snapshot) => {
      s.account = null;
    },
  ]) {
    const b = data();
    change(b);
    expect(() => recommendedRooms(b, "conversation_style")).toThrow();
  }
  expect(() => recommendedRooms(data(), "missing-test")).toThrow();
  expect(recommendedRooms(data("th"), "conversation_style")).toEqual(
    recommendedRooms(data("en"), "conversation_style"),
  );
});

async function fixture(
  page: Page,
  snapshot: Snapshot,
  fail = false,
  delay = false,
) {
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(
    ({ snapshot, fail, delay }) => {
      const qa = window as any;
      qa.roomMessages = [];
      qa.roomFail = fail;
      qa.roomDelay = delay;
      qa.installNativeFixture(snapshot);
    },
    { snapshot, fail, delay },
  );
  await page.goto("/");
}
const cards = (page: Page) => page.locator(".room-list .room-card");
test("简体中文可以搜索话题、房间名称和简介", async ({ page }) => {
  await fixture(page, data("zh-Hans"));
  await page.getByTestId("search.topic.small_steps").click();
  await expect(page.getByTestId("search.query")).toHaveValue("一点点进步");
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toContainText("小步前进俱乐部");

  const query = page.getByTestId("search.query");
  await query.fill("聊聊心里的云");
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first().locator(".room-summary")).toHaveText("在这里互相倾听，找到一点理解。");

  await query.fill("暖心的举动");
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first().locator(".room-info strong")).toHaveText("生活里的小美好");
});
for (const width of [320, 375, 390, 430])
  for (const language of ["en", "th"] as const) {
    test(`${width} ${language}: Vue search, clear, no match, shared room and return`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 812 });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await fixture(page, data(language));
      const query = page.getByTestId("search.query");
      await expect(query).toBeVisible();
      await query.fill("  SMALL   STEPS CLUB \n"); // single-line input removes the newline
      await expect(cards(page)).toHaveCount(1);
      await expect(cards(page).first()).toHaveAttribute(
        "data-testid",
        "room." + oracle.searches[0].ids[0],
      );
      await page.screenshot({ path: info.outputPath("search-results.png") });
      await cards(page).first().click();
      await expect(page.getByTestId("room.screen")).toBeVisible();
      await page.getByTestId("room.screen").getByTestId("navigation.back").click();
      await expect(query).toHaveValue("  SMALL   STEPS CLUB ");
      await query.fill("ช่วงเวลาเงียบสงบ");
      await expect(cards(page)).toHaveCount(4);
      await query.fill("thoughtful_talk");
      await expect(cards(page)).toHaveCount(0);
      await expect(page.locator(".room-empty")).toBeVisible();
      await page.screenshot({ path: info.outputPath("search-empty.png") });
      await page.getByTestId("search.clear").click();
      await expect(query).toHaveValue("");
      await page.locator(".search-topics button").first().click();
      await expect(cards(page)).toHaveCount(1);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      expect(
        await page.evaluate(() =>
          (window as any).roomMessages.filter((m: string) =>
            ["rooms.search", "mind.recommend"].includes(m),
          ),
        ),
      ).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
for (const dimension of ["L", "Q", "S", "P"] as const)
  test(`Vue ${dimension} recommendation uses native metadata and stable room IDs`, async ({
    page,
  }, info) => {
    const s = data("en", dimension);
    s.navigation!.stacks.plaza = [
      { page: "mindTests" },
      { page: "mindRooms", id: "conversation_style" },
    ];
    await fixture(page, s);
    const expected = oracle.recommendations.find(
      (r) => r.dimension === dimension && !r.interests.length,
    )!.ids;
    await expect(cards(page)).toHaveCount(expected.length);
    expect(
      await cards(page).evaluateAll((es) =>
        es.map((e) => e.getAttribute("data-testid")!.slice(5)),
      ),
    ).toEqual(expected);
    await page.screenshot({
      path: info.outputPath("recommendation-" + dimension + ".png"),
    });
  });
test("failed directory read keeps query and retry recovers without native search", async ({
  page,
}) => {
  const s = data();
  s.navigation!.search.plaza = "small steps";
  await fixture(page, s, true);
  await expect(page.getByRole("alert")).toContainText("could not be loaded");
  await expect(page.getByTestId("search.query")).toHaveValue("small steps");
  await page.evaluate(() => {
    (window as any).roomFail = false;
  });
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(cards(page)).toHaveCount(1);
});
test("leaving a pending read clears buttonless loading; a late completion cannot alter the next page", async ({
  page,
}) => {
  await fixture(page, data(), false, true);
  await expect(page.getByTestId("feedback.loading")).toBeVisible();
  await expect(page.getByTestId("feedback.loading").getByRole("button")).toHaveCount(0);
  await page.getByTestId("navigation.back").click();
  await expect(page.getByTestId("plaza.screen")).toBeVisible();
  await page.evaluate(() => {
    (window as any).releaseRoomRead();
  });
  await expect(page.getByTestId("plaza.screen")).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

for (const width of [320, 375, 390, 430])
  for (const language of ["en", "th"] as const)
    test(`${width} ${language}: H2 focus, real topic chips and empty keyboard action`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width, height: 812 });
      await fixture(page, data(language));
      // Match the annotation's status-bar space without drawing a fake system bar.
      await page.evaluate(() =>
        document.documentElement.style.setProperty("--safe-top", "44px"),
      );
      const query = page.getByTestId("search.query");
      await query.focus();
      expect(
        await query.evaluate((e) => getComputedStyle(e).outlineStyle),
      ).toBe("none");
      expect(
        await page
          .locator(".search-field")
          .evaluate((e) => getComputedStyle(e).outlineColor),
      ).toBe("rgb(175, 156, 255)");
      await page.screenshot({ path: info.outputPath("L46-input.png") });
      await query.fill("Small steps club");
      await expect(cards(page)).toHaveCount(1);
      await page.getByTestId("search.feeling.quiet_moments").click();
      await expect(query).toHaveValue(
        language === "en" ? "Quiet moments" : "ช่วงเวลาเงียบสงบ",
      );
      await expect(cards(page)).toHaveCount(4);
      await page.getByTestId("search.feeling.small_wins").click();
      await expect(cards(page)).toHaveCount(2);
      await query.fill("small steps club");
      await query.blur();
      await page.screenshot({ path: info.outputPath("L45-results.png") });
      await query.fill("moon picnic");
      await query.blur();
      await page.screenshot({ path: info.outputPath("L44-empty.png") });
      await query.focus();
      // Native already resizes WKWebView. Emulate only that viewport reduction,
      // actual system-keyboard acceptance remains in XCUITest.
      await page.setViewportSize({ width, height: 350 });
      await expect(page.locator("html")).toHaveAttribute(
        "data-keyboard",
        "true",
      );
      const action = page.getByTestId("search.emptyAction");
      const b = await action.boundingBox();
      expect(b!.y).toBeGreaterThan(100);
      expect(b!.y + b!.height).toBeLessThanOrEqual(350);
      await expect(query).toBeInViewport({ ratio: 1 });
      await expect(page.getByTestId("search.cancel")).toBeInViewport({
        ratio: 1,
      });
      await page.screenshot({
        path: info.outputPath("L44-keyboard-viewport.png"),
      });
      const copy = page.locator(".room-empty-copy");
      await copy.dispatchEvent("pointerdown", {
        pointerId: 71,
        isPrimary: true,
        button: 0,
        clientX: 100,
        clientY: 200,
      });
      await copy.dispatchEvent("pointermove", {
        pointerId: 71,
        isPrimary: true,
        clientX: 100,
        clientY: 170,
      });
      await copy.dispatchEvent("pointerup", {
        pointerId: 71,
        isPrimary: true,
        clientX: 100,
        clientY: 170,
      });
      await expect(query).toBeFocused();
      await copy.dispatchEvent("pointerdown", {
        pointerId: 72,
        isPrimary: true,
        button: 0,
        clientX: 100,
        clientY: 200,
      });
      await copy.dispatchEvent("pointercancel", {
        pointerId: 72,
        isPrimary: true,
      });
      await copy.dispatchEvent("pointerup", {
        pointerId: 72,
        isPrimary: true,
        clientX: 100,
        clientY: 200,
      });
      await expect(query).toBeFocused();

      await page
        .locator(".room-empty-copy")
        .evaluate((e) => (e.scrollTop = e.scrollHeight));
      await expect(page.locator(".room-empty p")).toBeInViewport({ ratio: 1 });
      await expect(action).toBeInViewport({ ratio: 1 });
      await action.click();
      await expect(query).toHaveValue("");
      await query.focus();
      await expect(query).toBeFocused();
      await page.locator(".search-title").click();
      await expect(query).not.toBeFocused();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      // A translated title changes display only; IDs/order still come from the catalogue.
      await page.getByTestId("search.topic.small_steps").click();
      await expect(cards(page)).toHaveCount(1);
    });

test("H2 directory scroller restores the source offset after opening a room", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 400 });
  await fixture(page, data());
  await page.getByTestId("search.query").fill("quiet moments");
  await expect(page.locator(".cancel-task")).toHaveCount(0);
  const scroll = page.locator(".rooms-scroll");
  await scroll.evaluate((e) => (e.scrollTop = e.scrollHeight));
  const offset = await scroll.evaluate((e) => e.scrollTop);
  expect(offset).toBeGreaterThan(0);
  await cards(page).last().click();
  await expect(page.getByTestId("room.screen")).toBeVisible();
  await page.getByTestId("room.screen").getByTestId("navigation.back").click();
  await expect
    .poll(() => page.locator(".rooms-scroll").evaluate((e) => e.scrollTop))
    .toBeCloseTo(offset, 0);
});

test("H2 375px annotation anchors preserve L44/L45 geometry", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await fixture(page, data());
  await page.evaluate(async () => {
    document.documentElement.style.setProperty("--safe-top", "44px");
    await document.fonts.ready;
  });
  const query = page.getByTestId("search.query");
  await query.fill("small steps club");
  await expect(page.locator(".cancel-task")).toHaveCount(0);
  async function box(selector: string, expected: Record<string, number>) {
    const b = await page.locator(selector).boundingBox();
    for (const [key, value] of Object.entries(expected))
      expect(
        b![key as keyof typeof b] as number,
        selector + " " + key,
      ).toBeCloseTo(value, 0);
  }
  expect(
    await query.evaluate((e) => getComputedStyle(e, "::placeholder").color),
  ).toBe("rgb(165, 166, 185)");
  await box(".search-field", { x: 15, y: 108, width: 280, height: 46 });
  await box(".search-title", { y: 184, height: 24 });
  await box(".result-count", { y: 224, height: 18 });
  await box(".room-card", { x: 15, y: 258, width: 345, height: 126 });
  await box(".room-weather", { x: 30, y: 268, width: 62, height: 62 });
  await box(".room-info strong", { x: 102, y: 276, height: 24 });
  await box(".room-kind", { y: 273, height: 21 });
  await box(".room-summary", { x: 30, y: 337, height: 36 });
  await box(".another-feeling h2", { y: 400, height: 21 });
  await box(".feeling-chips", { y: 437, height: 34 });
  await query.fill("moon picnic");
  await box(".room-empty-copy > img", {
    x: 127.5,
    y: 240,
    width: 120,
    height: 120,
  });
  await box(".room-empty h2", { y: 376, height: 30 });
  await box(".room-empty p", { x: 20, y: 422, height: 40 });
  await box('[data-testid="search.emptyAction"]', {
    x: 22,
    y: 478,
    width: 331,
    height: 54,
  });
});

for (const width of [320, 375, 390, 430])
  for (const language of ["en", "th"] as const)
    test(`${width} ${language}: search controls accept edge taps without moving their artwork`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width, height: 812 });
      await fixture(page, data(language));
      const query = page.getByTestId("search.query");
      await query.fill("small steps club");
      await expect(page.locator(".cancel-task")).toHaveCount(0);
      const clear = page.getByTestId("search.clear");
      const icon = (await clear.locator("img").boundingBox())!;
      // Tap outside the 14px artwork, within the intended touch target.
      await page.mouse.click(icon.x + icon.width + 6, icon.y + icon.height / 2);
      await expect(query).toHaveValue("");
      await query.fill("small steps club");
      const quiet = page.getByTestId("search.feeling.quiet_moments");
      const chip = (await quiet.boundingBox())!;
      const row = (await page.locator(".feeling-chips").boundingBox())!;
      // The top 5px of the 44px touch target are outside the 34px painted chip.
      await page.mouse.click(chip.x + chip.width / 2, row.y - 3);
      await expect(query).toHaveValue(
        language === "en" ? "Quiet moments" : "ช่วงเวลาเงียบสงบ",
      );
      await expect(cards(page)).toHaveCount(4);
      const clearTarget = (await clear.boundingBox())!;
      expect(clearTarget.width).toBeGreaterThanOrEqual(44);
      expect(clearTarget.height).toBeGreaterThanOrEqual(44);
      expect(chip.height).toBeGreaterThanOrEqual(44);
      await page.screenshot({ path: info.outputPath("edge-tap-results.png") });
    });
