import { expect, test, type Page } from "@playwright/test";
import { chatFixture } from "./chat-fixture";
import { installNativeFixture } from "./native-fixture";
import seed from "./fixtures/legacy-seed.json" with { type: "json" };

async function enterHome(page: Page, width: number, language: string, slow = false) {
  const doc: any = structuredClone(seed);
  doc.h5NavigationByAccount = {
    [doc.accounts[0].id]: {selectedTab:"home", directory:"room", feed:"forYou", offsets:{}, stacks:{}, search:{}},
  };
  const start = new Date();
  await page.clock.install({time:start});
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await chatFixture(page, width, language, doc, () => page.addInitScript(hold => {
    const qa = window as any;
    const bridge = qa.webkit.messageHandlers.wemua;
    const send = bridge.postMessage;
    bridge.postMessage = async (request: any) => {
      if (hold && request.method === "storage.commit") {
        hold = false;
        await new Promise<void>(resolve => { qa.releaseHomeRead = resolve; });
      }
      return send(request);
    };
  }, slow));
}

for (const language of ["en","th"]) for (const width of [320,375,390,430]) {
  test(`${language} ${width} 四个 Tab 首次一秒骨架、扫光、安全区与回页`, async ({page}, info) => {
    const reduced = language === "th";
    await page.emulateMedia({reducedMotion:reduced ? "reduce" : "no-preference"});
    await enterHome(page,width,language);
    const skeleton = page.getByTestId("home.skeleton");
    await expect(skeleton).toBeVisible();
    await expect(skeleton).toHaveAccessibleName(reduced ? "กำลังโหลด..." : "Loading...");
    await expect(page.getByTestId("home.screen")).toHaveJSProperty("inert",true);
    const weather = skeleton.locator(".weather-shape");
    const cssAnimation = await weather.evaluate(el => getComputedStyle(el,"::after").animationName);
    if (reduced) expect(cssAnimation).toBe("none");
    else expect(cssAnimation).toContain("tab-sheen");
    const shape = await weather.boundingBox();
    const preview = await skeleton.locator(".card-shape").first().boundingBox();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(await page.getByTestId("tab.plaza").evaluate(button => {
      const r = button.getBoundingClientRect();
      return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("button") === button;
    })).toBe(true);
    await page.screenshot({path:info.outputPath("home-skeleton.png")});
    await page.clock.runFor(999);
    await expect(skeleton).toBeVisible();
    await page.clock.runFor(1);
    await expect(skeleton).toHaveCount(0);
    await expect(page.getByTestId("home.weather")).toBeVisible();
    expect(await page.getByTestId("home.weather").boundingBox()).toEqual(shape);
    expect(await page.locator(".moment-preview").first().boundingBox()).toEqual(preview);
    for (const tab of ["plaza", "messages", "me"]) {
      await page.getByTestId("tab." + tab).evaluate((b:HTMLButtonElement)=>b.click());
      const loading = page.getByTestId(tab + ".skeleton");
      const content = page.getByTestId(tab + ".screen");
      await expect(loading).toBeVisible();
      await expect(loading).toHaveAccessibleName(reduced ? "กำลังโหลด..." : "Loading...");
      await expect(content).toHaveJSProperty("inert", true);
      const animation = await loading.locator(".sheen").first().evaluate(el => getComputedStyle(el,"::after").animationName);
      if (reduced) expect(animation).toBe("none");
      else expect(animation).toContain("tab-sheen");
      expect(await loading.evaluate(el => el.scrollWidth <= innerWidth)).toBe(true);
      await page.clock.runFor(450);
      await page.screenshot({path:info.outputPath(tab + "-skeleton.png")});
      await page.clock.runFor(549);
      await expect(loading).toBeVisible();
      await page.clock.runFor(1);
      await expect(loading).toHaveCount(0);
      await expect(content).toBeVisible();
      await expect(content).toHaveJSProperty("inert",false);
    }
    for (const tab of ["plaza", "messages", "me"]) {
      await page.getByTestId("tab." + tab).evaluate((b:HTMLButtonElement)=>b.click());
      await expect(page.getByTestId(tab + ".screen")).toBeVisible();
      await expect(page.getByTestId(tab + ".skeleton")).toHaveCount(0);
    }
    await page.getByTestId("tab.home").evaluate((b:HTMLButtonElement)=>b.click());
    await expect(page.getByTestId("home.weather")).toBeVisible();
    await expect(skeleton).toHaveCount(0);
  });
}

test("慢冷启动先显示首页骨架，账号快照就绪后直接交付",async ({page})=>{
  await enterHome(page,375,"en",true);
  await page.waitForFunction(()=>typeof (window as any).releaseHomeRead==="function",null,{polling:10});
  await page.clock.runFor(180);
  const skeleton=page.getByTestId("home.skeleton");
  await expect(skeleton).toBeVisible();
  await expect(page.locator(".app-viewport")).toHaveAttribute("data-startup-ready", "true");
  await expect(page.getByTestId("home.screen")).toHaveCount(0);
  await expect(page.getByTestId("feedback.loading")).toHaveCount(0);
  await page.clock.runFor(1050);
  await page.evaluate(()=>(window as any).releaseHomeRead());
  await expect(page.getByTestId("home.weather")).toBeVisible();
  await expect(skeleton).toHaveCount(0);
});

test("未登录冷启动等欢迎页就绪后才交接启动图", async ({ page }) => {
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(seedDocument => {
    const qa = window as any;
    const document = structuredClone(seedDocument);
    delete (document as { session?: unknown }).session;
    document.wemuaEULAAccepted = true;
    qa.installNativeFixture({ document, language: "en", route: "welcome", consent: true, appLaunch: true, rooms: [], posts: [] });
    const bridge = qa.webkit.messageHandlers.wemua;
    const send = bridge.postMessage;
    let firstRead = true;
    bridge.postMessage = async (request: { method: string }) => {
      if (firstRead && request.method === "storage.read") {
        firstRead = false;
        await new Promise<void>(resolve => { qa.releaseStartupRead = resolve; });
      }
      return send(request);
    };
  }, seed);
  await page.goto("/");
  await page.waitForFunction(() => typeof (window as any).releaseStartupRead === "function");

  const viewport = page.locator(".app-viewport");
  await expect(viewport).toHaveAttribute("data-startup-ready", "false");
  await expect(page.getByTestId("welcome.login")).toHaveCount(0);
  await page.evaluate(() => (window as any).releaseStartupRead());
  await expect(viewport).toHaveAttribute("data-startup-ready", "true");
  await page.getByTestId("welcome.login").click();
  await expect(page.getByTestId("login.email")).toBeVisible();
});

test("骨架展示时可点真实 Tab 离开，返回不再等待",async ({page})=>{
  await enterHome(page,430,"en");
  await expect(page.getByTestId("home.skeleton")).toBeVisible();
  await page.getByTestId("tab.messages").click();
  await expect(page.getByTestId("messages.skeleton")).toBeVisible();
  await expect(page.getByTestId("home.skeleton")).toHaveCount(0);
  await page.clock.runFor(300);
  await page.getByTestId("tab.plaza").click();
  await expect(page.getByTestId("plaza.skeleton")).toBeVisible();
  await page.clock.runFor(700);
  await expect(page.getByTestId("plaza.skeleton")).toBeVisible();
  await page.getByTestId("tab.messages").click();
  await expect(page.getByTestId("messages.screen")).toBeVisible();
  await page.getByTestId("tab.home").click();
  await expect(page.getByTestId("home.weather")).toBeVisible();
  await expect(page.getByTestId("home.skeleton")).toHaveCount(0);
});

for (const mode of ["login","registration"]) {
  test(mode + " 成功进入账号后首次展示骨架",async ({page})=>{
    const document: any = structuredClone(seed);
    const user = document.accounts[0];
    delete document.session;
    document.wemuaEULAAccepted = true;
    document.wemuaPreferredLanguage = "en";
    document.h5NavigationByAccount = { [user.id]: {selectedTab:"me",directory:"room",feed:"forYou",stacks:{me:[{page:"settings"}]},offsets:{},search:{}} };
    if (mode === "registration") {
      user.firstMoodCompleted = false;
      document.pendingRegistration = {
        email:user.email, nickname:user.nickname, avatarID:user.avatarID, credentialRef:user.credentialRef,
        verifiedUserID:user.id, adultDeclaration:true, stage:"weather", resumeOnLaunch:true,
      };
    }
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.addInitScript(installNativeFixture);
    await page.addInitScript(({doc, owner})=>{
      const qa=window as any;
      qa.installNativeFixture({document:doc, language:"en", route:"welcome", consent:true, rooms:[], posts:[]});
      const bridge=qa.webkit.messageHandlers.wemua;
      const send=bridge.postMessage;
      bridge.postMessage=(r:any)=>r.method==="vault.verify"
        ? Promise.resolve({id:r.id,ok:true,data:{status:"verified",userID:owner}}) : send(r);
    },{doc:document,owner:user.id});
    await page.goto("/");
    const skeleton=page.getByTestId("home.skeleton");
    await expect(skeleton).toHaveCount(0);
    if(mode==="registration"){
      await page.getByTestId("weather.sunny").click();
      await page.getByTestId("weather.enter").click();
    } else {
      await page.getByTestId("welcome.login").click();
      await page.getByTestId("login.email").fill(user.email);
      await page.getByTestId("login.password").fill("qa-password");
      await page.getByTestId("login.submit").click();
    }
    await expect(skeleton).toBeVisible();
    await expect(page.getByTestId("home.weather")).toBeVisible();
    await expect(skeleton).toHaveCount(0);
  });
}
