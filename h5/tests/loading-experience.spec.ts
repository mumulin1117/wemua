import { expect, test, type Page } from "@playwright/test";
import { installNativeFixture } from "./native-fixture";
import { momentFixture } from "./moment-fixture";
import { chatFixture } from "./chat-fixture";
import seed from "./fixtures/legacy-seed.json" with { type: "json" };
import { waitForPresentation } from "../src/composables/loadingTime";

async function auth(page: Page, registration: boolean) {
  await page.setViewportSize(registration ? {width:430,height:932} : {width:375,height:667});
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(() => {
    const host = window as any;
    host.installNativeFixture({ language: "en", route: "welcome", consent: true, rooms: [], posts: [] });
    const bridge = host.webkit.messageHandlers.wemua;
    const original = bridge.postMessage;
    host.credentialCalls = 0;
    bridge.postMessage = async (request: any) => {
      if (["vault.exists", "vault.verify"].includes(request.method)) host.credentialCalls++;
      if (request.method === "vault.verify")
        return { id: request.id, ok: true, data: { status: "missing" } };
      return original(request);
    };
  });
  await page.goto("/");
  await page.getByTestId(registration ? "welcome.create" : "welcome.login").click();
  const now = new Date();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(now.getTime() + 1000));
}

for (const mode of ["login", "register"]) {
  test(mode + " 即时校验、取消未派发操作、重复提交只执行一次", async ({page}, info) => {
    await auth(page, mode === "register");
    const submit = page.getByTestId(mode + ".submit");
    const click = () => submit.evaluate((button: HTMLButtonElement) => button.click());
    await click();
    await expect(page.getByTestId("feedback.toast")).toBeVisible();
    await expect(page.getByTestId("feedback.loading")).toHaveCount(0);
    await page.clock.runFor(2100);
    const fill = async () => {
      await page.getByTestId(mode + ".email").fill("loading@example.com");
      await page.getByTestId(mode + ".password").fill("valid pass");
    };
    await fill();
    await submit.scrollIntoViewIfNeeded();
    const bounds = (await submit.boundingBox())!;
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.down();
    await expect(submit).toHaveClass(/pressed/);
    await page.screenshot({ path: info.outputPath("pressed.png") });
    await page.mouse.up();
    await page.clock.runFor(160);
    await expect(page.getByTestId("feedback.loading")).toBeVisible();
    await expect(submit).toBeDisabled();
    await page.screenshot({ path: info.outputPath("submitting.png") });
    await page.getByTestId("navigation.back").evaluate((button: HTMLButtonElement) => button.click());
    await page.clock.runFor(500);
    await expect(page.getByTestId("welcome.login")).toBeVisible();
    expect(await page.evaluate(() => (window as any).credentialCalls)).toBe(0);
    await page.getByTestId(mode === "login" ? "welcome.login" : "welcome.create").evaluate((b: HTMLButtonElement) => b.click());
    await fill();
    await click();
    await click();
    await page.clock.runFor(390);
    expect(await page.evaluate(() => (window as any).credentialCalls)).toBe(0);
    await page.clock.runFor(15);
    await expect.poll(() => page.evaluate(() => (window as any).credentialCalls)).toBe(1);
    if (mode === "register") await expect(page.getByTestId("verify.submit")).toBeVisible();
    else await expect(page.getByTestId("feedback.toast")).toBeVisible();
    await expect(page.getByTestId("feedback.loading")).toHaveCount(0);
  });
}

for (const language of ["en", "th"]) {
  test(language + " 详情图片局部占位、失败、原位重试与关闭", async ({page}, info) => {
    await page.setViewportSize(language === "th" ? {width:430,height:932} : {width:375,height:667});
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const decode = HTMLImageElement.prototype.decode;
      let first = true;
      HTMLImageElement.prototype.decode = function () {
        if (first && this.closest(".detail-photo")) {
          first = false;
          return new Promise<void>((_, reject) => {
            (window as any).failDetailDecode = () => reject(new DOMException("QA", "EncodingError"));
          });
        }
        return decode.call(this);
      };
    });
    await momentFixture(page, language, "photo");
    const photo = page.locator(".detail-photo");
    await expect(photo).toHaveClass(/photo-loading/);
    await expect(page.getByTestId("feedback.loading")).toHaveCount(0);
    await expect(page.getByTestId("moment.reply")).toBeEnabled();
    await expect(page.getByTestId("navigation.back")).toBeEnabled();
    const before = await photo.boundingBox();
    await page.screenshot({ path: info.outputPath("photo-pending.png") });
    await page.evaluate(() => (window as any).failDetailDecode());
    await expect(photo).toHaveClass(/photo-failed/);
    await photo.click();
    await expect(photo).toHaveClass(/photo-ready/);
    expect(await photo.boundingBox()).toEqual(before);
    await photo.click();
    await expect(page.locator(".image-viewer")).toBeVisible();
    await page.locator(".image-close").click();
    await expect(page.locator(".replies .reply").first()).toBeAttached();
  });
}

test("已超时的读取直接完成，取消会终止尚未耗尽的展示时间", async () => {
  const controller = new AbortController();
  await waitForPresentation(performance.now() - 2000, controller.signal);
  const pending = waitForPresentation(performance.now() + 2000, controller.signal);
  controller.abort();
  await expect(pending).rejects.toMatchObject({ name: "AbortError" });
  await expect(waitForPresentation(0, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
});

for (const route of ["plaza", "messages", "moment"]) {
  test(route + " 退出后冷启动只显示已验证账号的首页骨架与首页内容", async ({page}, info) => {
    const doc: any = structuredClone(seed);
    const owner = doc.accounts[0].id;
    const postID = doc.community.posts[0].id;
    doc.h5NavigationByAccount = { [owner]: {
      selectedTab: route === "moment" ? "plaza" : route, directory: "room", feed: "forYou",
      offsets: {}, search: {}, stacks: route === "moment" ? { plaza: [{page: route, id: postID}] } : {},
    }};
    await chatFixture(page, 375, "th", doc, () => page.addInitScript(() => {
      const host = window as any;
      const bridge = host.webkit.messageHandlers.wemua;
      const original = bridge.postMessage;
      let waiting = true;
      bridge.postMessage = async (request: any) => {
        if (request.method === "storage.commit" && waiting) {
          waiting = false;
          await new Promise<void>(resolve => { host.finishBoot = resolve; });
        }
        return original(request);
      };
    }), true);
    const skeleton = page.getByTestId("home.skeleton");
    await expect(skeleton).toBeVisible();
    await expect(skeleton).toHaveAttribute("aria-label", "กำลังโหลด...");
    await expect(page.locator(".app-viewport")).toHaveAttribute("lang", "th");
    await expect(page.getByTestId("feedback.loading")).toHaveCount(0);
    await expect(page.locator(".restore-" + route)).toHaveCount(0);
    await page.screenshot({path: info.outputPath("cold-" + route + ".png")});
    await page.evaluate(() => (window as any).finishBoot());
    await expect(skeleton).toHaveCount(0);
    await expect(page.getByTestId("home.weather")).toBeVisible();
    await expect(page.getByTestId("tab.home")).toHaveAttribute("aria-current", "page");
  });
}
