import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import { installNativeFixture } from "./native-fixture";
const catalog = JSON.parse(
  fs.readFileSync(
    new URL("../src/data/mind-catalog.json", import.meta.url),
    "utf8",
  ),
);
const account = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "layout@example.com",
  nickname: "A little sky",
  avatarID: "cloud_friend",
  avatar: "AvatarCloud",
  starterCharacterIDs: ["sunny", "rain", "moon_dreamer", "cloud_friend"],
  collectedCharacters: {},
  timeZoneID: "Asia/Bangkok",
  interestIDs: [],
};
const errorsByPage = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  errorsByPage.set(page, errors);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
});
test.afterEach(async ({ page }) =>
  expect(errorsByPage.get(page) ?? []).toEqual([]),
);
async function fixture(page: Page, language: string, stage: string) {
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(
    ({ language, stage, account, catalog }) => {
      const auth = [
        "welcome",
        "login",
        "form",
        "code",
        "verified",
        "profile",
        "weather",
        "eula",
      ];
      const roots = ["home", "plaza", "messages", "me"];
      const initial = ["login", "eula"].includes(stage) ? "welcome" : stage;
      const roomID = "D2B00000-0000-4000-8000-000000000004",
        postID = "D2000000-0000-4000-8000-000000000010";
      const data: any = {
        language,
        consent: stage !== "eula",
        route: auth.includes(stage) ? initial : "account",
        now: Date.now(),
        account: auth.includes(stage) ? null : account,
        pending: {
          id: "00000000-0000-4000-8000-000000000002",
          email: "layout@example.com",
          stage: initial,
          codeDraft: "",
          nickname: "",
          avatarID: "moon_dreamer",
          adult: false,
          mood: null,
          resendAt: Date.now() + 60000,
          expiresAt: Date.now() + 600000,
        },
        emailDraft: "",
        todayMood: null,
        rooms: [
          {
            id: roomID,
            kind: "room",
            title: {
              en: "A Place to Share Your Clouds",
              th: "พื้นที่แบ่งปันเมฆในใจ",
            },
            summary: {
              en: "Find a little understanding together.",
              th: "มาร่วมแบ่งปันความเข้าใจเล็ก ๆ ไปด้วยกัน",
            },
            mood: "cloudy",
            backgroundAsset: "RoomStars",
            weatherAsset: "RoomCloud",
            topicIDs: ["quiet_moments"],
            members: 2,
          },
        ],
        recommendationMetadata: {
          version: 1,
          tagsByRoomID: { [roomID]: ["thoughtful_talk"] },
        },
        topics: [
          {
            id: "quiet_moments",
            title: { en: "Quiet moments", th: "ช่วงเวลาเงียบสงบ" },
          },
        ],
        posts: [],
        tests: catalog,
        mindRecords: {},
        dimensions: {
          L: {
            title: { en: "The gentle listener", th: "ผู้ฟังที่อ่อนโยน" },
            detail: {
              en: "You give people room to be themselves.",
              th: "คุณเปิดพื้นที่ให้คนอื่นเป็นตัวเอง ความสงบของคุณช่วยให้บทสนทนาเปิดกว้าง สบายใจ และไม่เร่งรีบ",
            },
          },
        },
        navigation: {
          selectedTab: roots.includes(stage) ? stage : "plaza",
          directory: "room",
          feed: "forYou",
          stacks: {},
          offsets: {},
          search: {},
        },
      };
      const base = {
        id: postID,
        authorID: "D2000000-0000-4000-8000-000000000001",
        authorName: "Layout Sky",
        avatar: "AvatarCloud",
        createdAt: Date.now() - 600000,
        mood: "cloudy",
        body: {
          en: "A little sky and a shared moment. ".repeat(10),
          th: "พื้นที่เล็ก ๆ ให้แบ่งปันความรู้สึกและช่วงเวลาดี ๆ ด้วยกัน ".repeat(
            8,
          ),
        },
        photoAssets: [],
        liked: false,
        likeCount: 0,
        vote: null,
        counts: [0, 0],
        percentages: [0, 0],
        following: false,
        replies: [],
      };
      data.posts = [
        base,
        {
          ...base,
          id: "D2000000-0000-4000-8000-000000000011",
          photoAssets: ["MomentDemoPhoto"],
        },
        {
          ...base,
          id: "D2000000-0000-4000-8000-000000000012",
          poll: {
            question: {
              en: "How should I recharge this weekend?",
              th: "สุดสัปดาห์นี้จะเติมพลังอย่างไรดี?",
            },
            options: [
              { en: "A quiet day at home", th: "พักผ่อนเงียบ ๆ ที่บ้าน" },
              { en: "A walk with a friend", th: "เดินเล่นกับเพื่อน" },
            ],
            closesAt: Date.now() + 86400000,
          },
        },
      ];
      if (["mindQuestions", "mindResult"].includes(stage)) {
        data.navigation.stacks.plaza = [
          { page: "mindTests" },
          { page: "mindQuestions", id: catalog[0].id },
        ];
        data.mindRecords[catalog[0].id] =
          stage === "mindResult"
            ? {
                latest: {
                  attemptID: "00000000-0000-4000-8000-000000000003",
                  dimension: "L",
                  answers: {},
                  scores: { L: 4, Q: 0, S: 0, P: 0 },
                  completedAt: Date.now(),
                },
              }
            : {
                active: {
                  id: "00000000-0000-4000-8000-000000000003",
                  testID: catalog[0].id,
                  version: "mind-test-v1",
                  answers: {},
                  questionIndex: 0,
                },
              };
      } else if (!auth.includes(stage) && !roots.includes(stage)) {
        const target = ["searchResults", "searchEmpty"].includes(stage)
          ? "search"
          : stage === "momentPoll"
            ? "moment"
            : stage;
        data.navigation.stacks.plaza = [
          {
            page: target,
            id:
              target === "room"
                ? roomID
                : target === "moment"
                  ? stage === "momentPoll"
                    ? data.posts[2].id
                    : postID
                  : target === "mindRooms"
                    ? catalog[0].id
                    : undefined,
          },
        ];
        if (stage === "searchResults") data.navigation.search.plaza = "clouds";
        if (stage === "searchEmpty") data.navigation.search.plaza = "unknown";
      }
      if (stage === "mindRooms")
        data.mindRecords[catalog[0].id] = {
          latest: {
            dimension: "L",
            attemptID: "layout-result",
            answers: {},
            scores: { L: 4, Q: 0, S: 0, P: 0 },
            completedAt: data.now,
          },
        };
      (window as any).installNativeFixture(data);
    },
    { language, stage, account, catalog },
  );
  await page.goto("/");
  if (stage === "login") {
    // This suite audits layout. Use the supported keyboard route so a host
    // mouse-coordinate failure does not masquerade as a login layout failure.
    // Pointer behaviour remains covered by its separate gesture/device gates.
    await page.getByTestId("welcome.login").focus();
    await page.keyboard.press("Enter");
  }
  // EULA 展示时底页应为 inert。量取布局前只等上一页离场完成。
  if (stage === "login") await expect(page.getByTestId("login.email")).toBeVisible();
  await expect(page.locator(".page")).toHaveCount(1);
  await expect(page.locator(".page")).toBeVisible();
  await page.addStyleTag({
    content:
      ":root{--safe-top:" +
      (await page.evaluate(() =>
        innerWidth >= 390 ? 62 : innerWidth >= 375 ? 44 : 20,
      )) +
      "px;--safe-bottom:" +
      (await page.evaluate(() => (innerWidth >= 375 ? 34 : 0))) +
      "px}",
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}
const stages = [
  "welcome",
  "eula",
  "login",
  "form",
  "code",
  "verified",
  "profile",
  "weather",
  "home",
  "plaza",
  "messages",
  "me",
  "settings",
  "terms",
  "privacy",
  "moment",
  "momentPoll",
  "room",
  "search",
  "searchResults",
  "searchEmpty",
  "mindTests",
  "mindQuestions",
  "mindResult",
  "mindRooms",
];
for (const width of [320, 375, 390, 430])
  for (const language of ["en", "th"])
    for (const stage of stages) {
      test(`${width} ${language} ${stage}: local layout and reachable controls`, async ({
        page,
      }, info) => {
        await page.setViewportSize({
          width,
          height:
            width === 320
              ? 568
              : width === 390
                ? 844
                : width === 430
                  ? 932
                  : 812,
        });
        await fixture(page, language, stage);
        if (stage === "mindTests" || stage === "mindQuestions") {
          const mind = page.locator(".mind-content");
          await expect(mind.getByTestId("navigation.back")).toBeVisible();
          await expect(mind.getByTestId("mind.restart")).toHaveCount(0);
          await expect(mind.locator(".page-header button")).toHaveCount(1);
          const header = mind.locator(".page-header");
          const hasTrailingAction = await header.evaluate(element => {
            const box = element.getBoundingClientRect();
            return !!document.elementFromPoint(box.right - 20, box.top + box.height / 2)?.closest("button");
          });
          expect(hasTrailingAction).toBe(false);
        }
        if (stage === "login") await expect(page.getByRole("button", { name: "EULA", exact: true })).toHaveCount(0);
        if (stage === "welcome") await expect(page.getByRole("button", { name: "EULA", exact: true })).toBeVisible();
        const metrics = await page.evaluate(() => ({
          document: document.documentElement.scrollWidth,
          pages: Array.from(document.querySelectorAll(".page")).map((e) => ({
            width: e.clientWidth,
            scroll: e.scrollWidth,
          })),
        }));
        expect(metrics.document).toBeLessThanOrEqual(width);
        for (const p of metrics.pages)
          expect(p.scroll).toBeLessThanOrEqual(p.width + 1);
        expect(
          await page
            .locator("img")
            .evaluateAll((images) =>
              images
                .filter(
                  (i) =>
                    !(i as HTMLImageElement).complete ||
                    (i as HTMLImageElement).naturalWidth === 0,
                )
                .map((i) => i.getAttribute("src")),
            ),
        ).toEqual([]);
        await page.screenshot({ path: info.outputPath(stage + ".png") });
      });
    }
test("native bridge missing fails visibly without creating an account", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText(
    "inside the Wemua iOS app",
  );
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});
test("pointer move, cancel and lost capture never activate; a real tap activates once", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 1000 });
  await fixture(page, "en", "welcome");
  const target = page.getByTestId("welcome.login");
  await target.scrollIntoViewIfNeeded();
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 20, box.y + box.height / 2);
  await page.mouse.up();
  await expect(page.getByTestId("login.submit")).toHaveCount(0);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await target.dispatchEvent("pointercancel", { pointerId: 1 });
  await page.mouse.up();
  await expect(page.getByTestId("login.submit")).toHaveCount(0);
  await page.mouse.down();
  await target.evaluate((e) => {
    if (e.hasPointerCapture(1)) e.releasePointerCapture(1);
  });
  await page.mouse.up();
  await expect(page.getByTestId("login.submit")).toHaveCount(0);
  await target.click();
  await expect(page.getByTestId("login.submit")).toBeVisible();
});
test("inputs retain selection and editing; images and ordinary text selection disabled", async ({
  page,
}) => {
  await fixture(page, "en", "login");
  const field = page.locator("#auth-password");
  await field.fill("sample editable text");
  await field.evaluate((e) => (e as HTMLInputElement).setSelectionRange(0, 4));
  expect(
    await field.evaluate((e) => (e as HTMLInputElement).selectionEnd),
  ).toBe(4);
  expect(await field.evaluate((e) => getComputedStyle(e).userSelect)).toBe(
    "text",
  );
  expect(
    await page
      .locator(".auth-cloud")
      .evaluate((e) => (getComputedStyle(e) as any).webkitUserDrag),
  ).toBe("none");
  expect(
    await page.locator("h2").evaluate((e) => getComputedStyle(e).userSelect),
  ).toBe("none");
});

test.describe("登录与注册密码显示切换", () => {
  test.use({ hasTouch: true });
  const languages = [
    { locale: "en", show: "Show password", hide: "Hide password" },
    { locale: "th", show: "แสดงรหัสผ่าน", hide: "ซ่อนรหัสผ่าน" },
    { locale: "zh-Hans", show: "显示密码", hide: "隐藏密码" },
  ];
  for (const { locale, show, hide } of languages) {
    for (const mode of ["login", "register"]) {
      test(`${mode} ${locale} 保留密码、焦点和选区`, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 568 });
        await fixture(page, locale, mode === "login" ? "login" : "form");
        const input = page.getByTestId(`${mode}.password`);
        const toggle = page.getByTestId("auth.password.toggle");
        const value = "sample password";

        await expect(input).toHaveAttribute("type", "password");
        await expect(input).toHaveAttribute(
          "autocomplete",
          mode === "login" ? "current-password" : "new-password",
        );
        await expect(toggle).toHaveAccessibleName(show);
        const fieldBox = (await input.boundingBox())!;
        const toggleBox = (await toggle.boundingBox())!;
        expect(toggleBox.x).toBeGreaterThanOrEqual(fieldBox.x + fieldBox.width - 1);
        expect(toggleBox.width).toBeGreaterThanOrEqual(44);

        await input.fill(value);
        await input.evaluate((element: HTMLInputElement) => {
          element.setSelectionRange(2, 6, "backward");
        });
        await toggle.tap();
        await expect(input).toHaveAttribute("type", "text");
        await expect(input).toHaveValue(value);
        await expect(input).toBeFocused();
        await expect(toggle).toHaveAccessibleName(hide);
        expect(await input.evaluate((element: HTMLInputElement) => [
          element.selectionStart, element.selectionEnd, element.selectionDirection,
        ])).toEqual([2, 6, "backward"]);

        await toggle.press("Space");
        await expect(input).toHaveAttribute("type", "password");
        await expect(input).toHaveValue(value);
        await expect(toggle).toHaveAccessibleName(show);
        await expect(page.getByTestId("feedback.toast")).toHaveCount(0);
      });
    }
  }
});

test("reactive answer DTO crosses native-style marshalling and advances", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await fixture(page, "en", "mindQuestions");
  const next = page.getByTestId("mind.next");
  await expect(next).toBeDisabled();
  await page.getByTestId("mind.option.A").click();
  await expect(next).toBeEnabled();
  await next.click();
  await expect(page.locator(".question-notebook .notebook-tag")).toHaveText(
    "2/4",
  );
  await expect(next).toBeDisabled();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("Mind Test result offers a usable restart confirmation for the current test", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await fixture(page, "en", "mindResult");
  const result = page.getByRole("dialog");
  const restart = result.getByRole("button", { name: "Restart a test", exact: true });
  await restart.click();
  const cancel = page.getByTestId("mind.restart.cancel");
  await expect(cancel).toBeInViewport();
  await cancel.click({ timeout: 3000 });
  await expect(result).toBeVisible();
  await restart.click();
  await page.getByTestId("mind.restart.confirm").click({ timeout: 3000 });
  await expect(page.getByTestId("mind.option.A")).toBeVisible();
  await expect(page.getByTestId("mind.next")).toBeDisabled();
});

test("adult checkbox and policy links have separate touch targets", async ({
  page,
}) => {
  await page.setViewportSize({ width: 430, height: 932 });
  await fixture(page, "en", "profile");
  const checkbox = page.getByTestId("profile.adult");
  await checkbox.check();
  await expect(checkbox).toBeChecked();
  await page
    .locator(".adult-declaration")
    .getByRole("button", { name: "privacy policy", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Privacy Policy", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(checkbox).toBeChecked();
});

test("a button preserves editable focus through pointerdown and submits on pointerup", async ({page}) => {
  await page.setViewportSize({width:375,height:1000});
  await fixture(page,"en","login");
  // The actual DOM input IDs are used by labels and retain normal text editing.
  const input=page.locator("#auth-email");
  await input.focus();
  const button=page.getByTestId("login.submit");
  const box=(await button.boundingBox())!;
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();
  await expect(input).toBeFocused();
  await page.mouse.up();
  await expect(page.getByRole("alert")).toContainText("Enter your email");
});

for (const width of [320, 375, 390, 430]) {
  for (const language of ["en", "th"]) {
    test(`welcome EULA links ${width} ${language}: documents preserve consent and pending navigation`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 812 });
      await fixture(page, language, "eula");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect.poll(async () => {
        const bounds = (await dialog.boundingBox())!;
        return Math.abs(bounds.height - page.viewportSize()!.height * 0.75);
      }).toBeLessThan(1);
      // 面板落定后才与原稿比较底边，入场中的位置另有转场测试。
      await expect(page.locator('.eula-mask.ios-sheet-enter-active')).toHaveCount(0);
      const modalBounds = (await dialog.boundingBox())!;
      expect(Math.abs(modalBounds.y + modalBounds.height - page.viewportSize()!.height)).toBeLessThan(1);
      const links = (await page.locator(".eula-legal-links").boundingBox())!;
      const buttons = (await page.locator(".legal-sheet .sheet-actions").boundingBox())!;
      expect(links.y + links.height).toBeLessThanOrEqual(buttons.y);
      await expect(page.locator(".legal-sheet .sheet-close")).toBeVisible();
      for (const [linkID, buttonID] of [["privacy", "cancel"], ["terms", "agree"]]) {
        const link = (await page.getByTestId(`eula.${linkID}`).boundingBox())!;
        const button = (await page.getByTestId(`eula.${buttonID}`).boundingBox())!;
        expect(Math.abs(link.x + link.width / 2 - button.x - button.width / 2)).toBeLessThan(1);
      }
      for (const document of ["terms", "privacy"]) {
        const link = page.getByTestId(`eula.${document}`);
        const box = (await link.boundingBox())!;
        expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
        await link.click();
        await expect(page.locator('.legal-text-frame [class*="-active"]')).toHaveCount(0);
        await expect(page.getByTestId("eula.document")).toBeVisible();
        await expect(page.locator(".legal-sheet .sheet-close")).toHaveCount(0);
        await expect(page.getByTestId("eula.documentBack")).toBeVisible();
        await expect(page.getByTestId("eula.agree")).toHaveCount(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await page.screenshot({ path: info.outputPath(`${document}.png`) });
        await page.getByTestId("eula.documentBack").click();
        await expect(page.locator(".legal-sheet .sheet-close")).toBeVisible();
        await expect(link).toBeFocused();
        await expect(page.locator('.legal-text-frame [class*="-active"]')).toHaveCount(0);
      }
      await page.screenshot({ path: info.outputPath("eula.png") });
      await page.getByTestId("eula.cancel").click();
      await expect(dialog).toHaveCount(0);
      await expect(page.getByTestId("welcome.consent")).toHaveCount(0);
      await expect(page.locator(".welcome-legal, .welcome-consent")).toHaveCount(0);
      await page.screenshot({ path: info.outputPath("welcome.png") });
      await page.getByTestId("welcome.create").click();
      await expect(dialog).toBeVisible();
      await page.getByTestId("eula.cancel").click();
      await expect(page.getByTestId("register.email")).toHaveCount(0);
      await page.getByTestId("welcome.login").click();
      await expect(dialog).toBeVisible();
      await page.getByTestId("eula.privacy").click();
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("eula.agree")).toBeVisible();
      await page.getByTestId("eula.agree").click();
      await expect(page.getByTestId("login.email")).toBeVisible();
      await page.getByTestId("navigation.back").click();
      await page.getByTestId("welcome.login").click();
      await expect(page.getByTestId("login.email")).toBeVisible();
      await expect(dialog).toHaveCount(0);
    });
  }
}

for (const width of [320, 375, 390, 430]) {
  for (const language of ["en", "th"]) {
    test(`unified feedback ${width} ${language}: placeholders, error expiry and buttonless loading`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 812 });
      await fixture(page, language, "login");
      await expect(page.getByTestId("login.email")).toHaveAttribute("placeholder", language === "en" ? "Enter your email" : "กรอกอีเมลของคุณ");
      await expect(page.getByTestId("login.password")).toHaveAttribute("placeholder", language === "en" ? "Enter your password" : "กรอกรหัสผ่านของคุณ");
      await page.getByTestId("login.password").fill("keep-this-password");
      await page.getByTestId("login.submit").click();
      const toast = page.getByTestId("feedback.toast");
      await expect(toast).toBeVisible();
      await expect(toast.getByRole("button")).toHaveCount(0);
      await expect(page.getByTestId("login.password")).toHaveValue("keep-this-password");
      const box = (await toast.boundingBox())!;
      expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(1);
      expect(Math.abs(box.y + box.height / 2 - page.viewportSize()!.height / 2)).toBeLessThan(35);
      await page.screenshot({ path: info.outputPath("error.png") });
      await expect(toast).toHaveCount(0, { timeout: 3000 });
      await page.getByTestId("login.submit").click();
      await expect(toast).toBeVisible();
      await page.getByTestId("navigation.back").click();
      await expect(toast).toHaveCount(0);
      await page.getByRole("button", { name: "EULA", exact: true }).click();
      await page.evaluate(() => {
        const w = window as any;
        const handler = w.webkit.messageHandlers.wemua;
        const original = handler.postMessage.bind(handler);
        w.feedbackWrites = 0;
        handler.postMessage = async (message: any) => {
          if (message.method === "storage.commit") {
            w.feedbackWrites++;
            await new Promise<void>((resolve) => { w.finishFeedbackWrite = resolve; });
          }
          return original(message);
        };
      });
      await page.getByTestId("eula.agree").click();
      const loading = page.getByTestId("feedback.loading");
      await expect(loading).toBeVisible();
      await expect(loading).toHaveText(language === "en" ? "Loading..." : "กำลังโหลด...");
      await expect(loading.getByRole("button")).toHaveCount(0);
      await expect(page.locator(".cancel-task")).toHaveCount(0);
      await expect(page.getByTestId("eula.agree")).toBeDisabled();
      await page.screenshot({ path: info.outputPath("loading.png") });
      await page.evaluate(() => (window as any).finishFeedbackWrite());
      await expect(loading).toHaveCount(0);
      expect(await page.evaluate(() => (window as any).feedbackWrites)).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}

test("unified feedback success follows saved weather, expires and respects Reduce Motion", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 812 });
  await fixture(page, "en", "home");
  await page.getByTestId("home.weather").click();
  await page.locator(".weather-option").first().click();
  await page.getByTestId("weather.save").click();
  const toast = page.getByTestId("feedback.toast");
  await expect(toast).toHaveClass(/success/);
  await expect(toast).toContainText("Saved successfully");
  await expect(toast.getByRole("button")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("success.png") });
  await expect(page.getByTestId("home.weather")).toBeVisible();
  await expect(toast).toHaveCount(0, { timeout: 3000 });
});

test("unified feedback replaces timers and keeps unknown-write recovery on the page", async ({ page }, info) => {
  await fixture(page, "en", "login");
  await page.getByTestId("login.submit").click();
  await expect(page.getByTestId("feedback.toast")).toBeVisible();
  await page.waitForTimeout(1200);
  await page.getByTestId("login.submit").click();
  await page.waitForTimeout(1000);
  await expect(page.getByTestId("feedback.toast")).toBeVisible();
  await expect(page.getByTestId("feedback.toast")).toHaveCount(0, { timeout: 2500 });
  await page.getByTestId("navigation.back").click();
  await page.getByRole("button", { name: "EULA", exact: true }).click();
  await page.evaluate(() => {
    const handler = (window as any).webkit.messageHandlers.wemua;
    const original = handler.postMessage.bind(handler);
    handler.postMessage = (message: any) => {
      if (message.method === "storage.commit") throw new Error("QA transport lost its write response");
      return original(message);
    };
  });
  await page.getByTestId("eula.agree").click();
  await expect(page.getByTestId("feedback.toast")).toContainText("could not be confirmed");
  await page.screenshot({ path: info.outputPath("unknown-write.png") });
  await expect(page.getByTestId("feedback.toast")).toHaveCount(0, { timeout: 3000 });
  const recovery = page.getByRole("button", { name: "Check saved status", exact: true });
  await expect(recovery).toBeVisible();
  await recovery.click();
  await expect(page.getByTestId("eula.agree")).toBeEnabled();
});

test("unified feedback loading remains centered in a short viewport without an empty navigation banner", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await fixture(page, "th", "home");
  await page.evaluate(() => {
    const w = window as any;
    const handler = w.webkit.messageHandlers.wemua;
    const original = handler.postMessage.bind(handler);
    handler.postMessage = async (message: any) => {
      if (message.method === "storage.commit") await new Promise<void>((resolve) => { w.finishNavigationWrite = resolve; });
      return original(message);
    };
  });
  await page.getByTestId("home.weather").click();
  await expect(page.getByTestId("feedback.loading")).toBeVisible();
  await expect(page.locator(".navigation-status")).toHaveCount(0);
  await page.setViewportSize({ width: 375, height: 360 });
  const spinner = page.locator(".feedback-spinner");
  expect(await spinner.evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
  await expect.poll(async () => {
    const box = (await page.getByTestId("feedback.loading").boundingBox())!;
    return Math.abs(box.y + box.height / 2 - 180);
  }).toBeLessThan(35);
  await page.screenshot({ path: info.outputPath("short-viewport-loading.png") });
  await page.evaluate(() => (window as any).finishNavigationWrite());
  await expect(page.getByTestId("feedback.loading")).toHaveCount(0);
  await expect(page.getByTestId("weather.save")).toBeVisible();
});

for (const { language, placeholder } of [
  { language: "en", placeholder: "you@example.com" },
  { language: "th", placeholder: "กรอกอีเมลของคุณ" },
  { language: "zh-Hans", placeholder: "请输入邮箱地址" },
]) {
  test(`注册邮箱占位符随语言显示 ${language}`, async ({ page }) => {
    await fixture(page, language, "form");
    await expect(page.getByTestId("register.email")).toHaveAttribute("placeholder", placeholder);
  });
}

for (const language of ["en", "th"]) {
  test(`EULA registration guard ${language}: accept saves before opening form`, async ({ page }) => {
    await fixture(page, language, "eula");
    await page.getByTestId("eula.cancel").click();
    await page.getByTestId("welcome.create").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByTestId("eula.agree").click();
    await expect(page.getByTestId("register.email")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
}

for (const width of [320, 375, 390, 430]) {
  for (const language of ["en", "th"]) {
    test(`registration login link ${width} ${language}: opens login and resets registration email`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 812 });
      await fixture(page, language, "form");
      await page.getByTestId("register.email").fill("keep-my-email@example.com");
      await page.getByTestId("register.login").click();
      await expect(page.getByTestId("login.email")).toBeVisible();
      await expect(page.getByTestId("register.email")).toHaveCount(0);
      await page.screenshot({ path: info.outputPath("login.png") });
      await page.getByTestId("navigation.back").click();
      await page.getByTestId("welcome.create").click();
      await expect(page.getByTestId("register.email")).toHaveValue("");
    });
  }
}

test("registration login link stays on form after a failed save and supports retry", async ({ page }) => {
  await fixture(page, "en", "form");
  await page.evaluate(() => {
    const w = window as any;
    const handler = w.webkit.messageHandlers.wemua;
    const original = handler.postMessage.bind(handler);
    w.failSuspend = true;
    handler.postMessage = (message: any) => {
      if (w.failSuspend && message.method === "storage.commit") return { id: message.id, ok: false, error: { code: "write", messageKey: "save.failed" } };
      return original(message);
    };
  });
  await page.getByTestId("register.login").click();
  await expect(page.getByTestId("register.email")).toBeVisible();
  await expect(page.getByTestId("feedback.toast")).toContainText("could not be saved");
  await expect(page.getByTestId("login.email")).toHaveCount(0);
  await page.evaluate(() => { (window as any).failSuspend = false; });
  await page.getByTestId("register.login").click();
  await expect(page.getByTestId("login.email")).toBeVisible();
});

for (const language of ["en", "th"]) {
  test(`back reset registration ${language}: returning to welcome clears the email`, async ({ page }) => {
    await fixture(page, language, "form");
    await page.getByTestId("register.email").fill("reset-this@example.com");
    await page.getByTestId("register.password").fill("a-password-to-discard");
    await page.getByTestId("navigation.back").click();
    await expect(page.getByTestId("welcome.create")).toBeVisible();
    await page.getByTestId("welcome.create").click();
    await expect(page.getByTestId("register.email")).toHaveValue("");
    await expect(page.getByTestId("register.password")).toHaveValue("");
    await page.getByTestId("register.login").click();
    await page.getByTestId("login.email").fill("discard-login@example.com");
    await page.getByTestId("login.password").fill("discard-password");
    await page.getByRole("button", {name: language === "en" ? "Back" : "กลับ", exact: true}).click();
    await page.getByTestId("welcome.login").click();
    await expect(page.getByTestId("login.email")).toHaveValue("");
    await expect(page.getByTestId("login.password")).toHaveValue("");
  });
}
