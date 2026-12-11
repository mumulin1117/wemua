import type { Page } from "@playwright/test";
import { installNativeFixture } from "./native-fixture";
import legacy from "./fixtures/legacy-seed.json" with { type: "json" };
export const chatRoomID = "D2B00000-0000-4000-8000-000000000007";
export async function chatFixture(
  page: Page,
  width = 375,
  language = "en",
  saved?: any,
  prepare?: () => Promise<void>,
  appLaunch = false,
) {
  const doc: any = JSON.parse(
    JSON.stringify(saved ?? legacy, (key, value) =>
      ["passwordHash", "salt", "token"].includes(key) ? undefined : value,
    ),
  );
  const id = doc.accounts[0].id;
  doc.session = { userID: id };
  doc.wemuaEULAAccepted = true;
  doc.wemuaPreferredLanguage = language;
  doc.h5NavigationByAccount ??= {};
  if (!saved)
    doc.h5NavigationByAccount[id] = {
      selectedTab: "home",
      directory: "group",
      feed: "forYou",
      stacks: { home: [{ page: "room", id: chatRoomID }] },
      offsets: {},
      search: {},
    };
  await page.setViewportSize({
    width,
    height:
      width === 320 ? 568 : width === 375 ? 812 : width === 390 ? 844 : 932,
  });
  // Model the WK safe area before the first restored route is laid out. Setting
  // it only after goto() can clamp a saved offset against a shorter zero-inset
  // page, then add space without restoring that offset again.
  await page.addInitScript(({top,bottom})=>{
    const apply=()=>{if(!document.documentElement)return false;document.documentElement.style.setProperty('--safe-top',top+'px');document.documentElement.style.setProperty('--safe-bottom',bottom+'px');return true;};
    if(!apply()){const observer=new MutationObserver(()=>{if(apply())observer.disconnect();});observer.observe(document,{childList:true,subtree:true});}
  },{top:width===320?20:width===375?44:width===390?47:59,bottom:width===320?0:34});
  await page.addInitScript(installNativeFixture);
  await page.addInitScript(
    ({ doc, language, appLaunch }) => {
      const w = window as any;
      w.installNativeFixture({
        language,
        route: "account",
        consent: true,
        document: doc, appLaunch,
        posts: [],
        rooms: [],
        topics: [],
      });
      const base = w.webkit.messageHandlers.wemua.postMessage;
      w.webkit.messageHandlers.wemua.postMessage = async (r: any) => {
        if (r.method === "storage.commit" && w.chatFail)
          return {
            id: r.id,
            ok: false,
            error: { code: "fixture", messageKey: "save.failed" },
          };
        const result = await base(r);
        if (result.data?.document)
          w.chatDocument = structuredClone(result.data.document);
        return result;
      };
    },
    { doc, language, appLaunch },
  );
  await prepare?.();
  await page.goto("/");
  await page.evaluate(
    ({ top, bottom }) => {
      document.documentElement.style.setProperty("--safe-top", top + "px");
      document.documentElement.style.setProperty(
        "--safe-bottom",
        bottom + "px",
      );
    },
    {
      top: width === 320 ? 20 : width === 375 ? 44 : width === 390 ? 47 : 59,
      bottom: width === 320 ? 0 : 34,
    },
  );
  await page.evaluate(() => document.fonts.ready);
}
