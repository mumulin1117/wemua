import { test, expect } from "@playwright/test";
import { BusinessRuntime, catalog } from "../src/business/runtime";
import { score } from "../src/business/rules";
import oracle from "./fixtures/mind-score-oracle.json" with { type: "json" };
import auth from "../src/data/local-auth.json" with { type: "json" };
import legacy from "./fixtures/legacy-seed.json" with { type: "json" };
import { installNativeFixture } from "./native-fixture";
import { MemoryPlatform } from "./memory-platform";
import { dayKey, millis } from "../src/business/rules";
import qa from "./fixtures/platform.json" with { type: "json" };
import { bridgeCall, guardBusinessRequest } from "../src/services/bridge";
import { emailKey, trimInput, validEmail } from "../src/business/rules";

function setup() {
  const platform = new MemoryPlatform(auth);
  const service = new BusinessRuntime(platform.call, auth, platform.clock);
  let current: any;
  const call = async (method: string, params: any = {}) =>
    (current = await service.execute(
      method,
      params,
      current?.account?.id ?? null,
    ));
  return { platform, service, call, current: () => current };
}
async function login(s: ReturnType<typeof setup>) {
  await s.call("bootstrap");
  await s.call("consent", { accepted: true });
  await s.call("login", { email: auth.email, password: auth.password });
}
async function register(s: ReturnType<typeof setup>) {
  await s.call("registration.begin", {
    email: qa.newEmail,
    password: qa.password,
  });
  await s.call("registration.verify", { code: qa.verificationCode });
  await s.call("registration.profile", {
    nickname: qa.nickname,
    avatarID: "sunny",
    adult: true,
  });
  await s.call("registration.mood", { mood: "quiet" });
  return s.call("registration.finish");
}

test("Vue scoring equals every original Swift answer pattern", () => {
  expect(oracle).toHaveLength(768);
  for (const row of oracle)
    expect(
      score(
        catalog.find((t) => t.id === row.testID)!,
        row.answers,
      ),
    ).toEqual({ scores: row.scores, dimension: row.dimension });
});
test("auth input whitespace matches Foundation without trimming passwords", () => {
  expect(emailKey("\u0085\u200B WEMUA@GMAIL.COM \u200B")).toBe(auth.email);
  expect(trimInput("\u200B New Sky\u0085")).toBe(qa.nickname);
  expect(validEmail("a\u0085b@example.com")).toBe(false);
  expect(trimInput("\uFEFFx")).toBe("\uFEFFx");
});
test("an existing malformed document is never treated as a fresh install", async () => {
  const s = setup();
  s.platform.revision = 1;
  s.platform.document = { broken: true } as any;
  await expect(s.call("bootstrap")).rejects.toThrow("load.failed");
  expect(s.platform.document).toEqual({ broken: true });
});
test("a cancelled dispatched write requires explicit reconciliation before another business intent", async () => {
  let complete!: () => void;
  (globalThis as any).window = {
    webkit: {
      messageHandlers: {
        wemua: {
          postMessage: (r: any) =>
            r.method === "storage.commit"
              ? new Promise((resolve) => {
                  complete = () => resolve({ id: r.id, ok: true, data: {} });
                })
              : Promise.resolve({ id: r.id, ok: true, data: {} }),
        },
      },
    },
  };
  const controller = new AbortController();
  const pending = bridgeCall("storage.commit", {}, null, controller.signal);
  await Promise.resolve();
  controller.abort();
  await expect(pending).rejects.toThrow("Aborted");
  expect(() => guardBusinessRequest("moment.like")).toThrow("h5.uncertain");
  expect(() => guardBusinessRequest("bootstrap")).not.toThrow();
  // A platform status/cancel may reconcile or stop capture while a previous
  // write is uncertain; neither authorizes another business mutation.
  await bridgeCall("audio.status", {}, null);
  await bridgeCall("audio.cancel", {}, null);
  await bridgeCall("location.status", {}, null);
  await bridgeCall("location.cancel", {}, null);
  expect(() => guardBusinessRequest("moment.like")).toThrow("h5.uncertain");
  await expect(bridgeCall("audio.capture", { action: "start" }, null)).rejects.toThrow("h5.uncertain");
  await expect(bridgeCall("audio.process", { preset: "weather-low-v1" }, null)).rejects.toThrow("h5.uncertain");
  await expect(bridgeCall("location.request", { action: "current" }, null)).rejects.toThrow("h5.uncertain");
  complete();
  await bridgeCall("storage.read", {}, null);
  expect(() => guardBusinessRequest("moment.like")).not.toThrow();
});
test("real Vue service bootstraps a legacy business document", async () => {
  let document: any = structuredClone(legacy);
  document.wemuaEULAAccepted = true;
  document.session = { userID: document.accounts[0].id };
  const service = new BusinessRuntime(
    async (method, p) => {
      if (method === "storage.commit") document = p.document;
      return {
        document: structuredClone(document),
        revision: "1",
        scopeID: document.accounts[0].id,
        environment: {
          languages: ["en"],
          timeZoneID: "Asia/Bangkok",
          now: 1800000000000,
        },
      };
    },
    auth,
    () => 1800000000000,
  );
  const state = await service.execute("bootstrap");
  expect(state.account?.nickname).toBe("Robin K.");
  expect(state.rooms).toHaveLength(7);
});
test("layout native fixture supplies a real service document", async () => {
  (globalThis as any).window = {};
  installNativeFixture();
  const w = (globalThis as any).window;
  w.installNativeFixture({
    account: {
      id: "room-qa-a",
      email: "x@y.com",
      nickname: "Room QA",
      avatarID: "cloud_friend",
      starterCharacterIDs: [],
      collectedCharacters: {},
    },
    language: "en",
    consent: true,
    route: "account",
    posts: [],
    rooms: [],
    topics: [],
    pending: null,
    mindRecords: {},
    navigation: {
      selectedTab: "plaza",
      directory: "room",
      feed: "forYou",
      stacks: { plaza: [{ page: "search" }] },
      offsets: {},
      search: {},
    },
    recommendationMetadata: { version: 1, tagsByRoomID: {} },
  });
  const service = new BusinessRuntime(async (method, p) => {
    const r = await w.webkit.messageHandlers.wemua.postMessage({
      id: "test",
      method,
      params: p,
    });
    return r.data;
  }, auth);
  expect((await service.execute("bootstrap")).account?.nickname).toBe(
    "Room QA",
  );
});

test("initial language, EULA binding, seed exactly once, removed seed never resurrects", async () => {
  const s = setup();
  s.platform.languages = ["zh-Hans", "th-TH", "en"];
  expect((await s.call("bootstrap")).language).toBe("zh-Hans");
  expect(s.current().route).toBe("welcome");
  expect(s.platform.document.accounts).toHaveLength(1);
  const first = structuredClone(s.platform.document.community);
  await s.call("bootstrap");
  expect(s.platform.document.community).toEqual(first);
  await s.call("consent", { accepted: true });
  expect(s.current().consent).toBe(true);
  await s.call("consent", { accepted: false });
  expect(s.current().consent).toBe(false);
  s.platform.document.accounts = [];
  await s.call("bootstrap");
  expect(s.platform.document.accounts).toHaveLength(0);
});
test("login errors distinguish absent, incorrect, required, and do not trim passwords", async () => {
  const s = setup();
  await s.call("bootstrap");
  await expect(
    s.call("login", { email: auth.email, password: auth.password }),
  ).rejects.toThrow("consent.required");
  await s.call("consent", { accepted: true });
  for (const [email, password, key] of [
    ["", auth.password, "email.required"],
    ["bad", auth.password, "email.invalid"],
    [auth.email, "", "password.required"],
    [qa.ui.missingEmail, auth.password, "account.missing"],
    [auth.email, auth.password + " ", "password.incorrect"],
  ])
    await expect(s.call("login", { email, password })).rejects.toThrow(key);
  expect(
    (
      await s.call("login", {
        email: " WEMUA@GMAIL.COM ",
        password: auth.password,
      })
    ).account?.id,
  ).toBe(qa.accountA);
});
test("register validation, fixed-code errors and persisted cooldown/expiry never reset", async () => {
  const s = setup();
  await login(s);
  await s.call("logout");
  await expect(
    s.call("registration.begin", {
      email: auth.email,
      password: auth.password,
    }),
  ).rejects.toThrow("register.emailExists");
  await expect(
    s.call("registration.begin", { email: "bad", password: auth.password }),
  ).rejects.toThrow("email.invalid");
  await expect(
    s.call("registration.begin", { email: qa.newEmail, password: "1234567" }),
  ).rejects.toThrow("register.passwordHint");
  await s.call("registration.begin", {
    email: qa.newEmail,
    password: auth.password,
  });
  const expires = s.current().pending.expiresAt,
    resend = s.current().pending.resendAt;
  await s.call("registration.codeDraft", { code: "12a345" });
  expect(s.current().pending.codeDraft).toBe("12345");
  await s.call("registration.suspend");
  await s.call("registration.open");
  await s.call("registration.begin", {
    email: qa.newEmail,
    password: auth.password,
  });
  expect(s.current().pending.expiresAt).toBe(expires);
  expect(s.current().pending.resendAt).toBe(resend);
  await expect(s.call("registration.verify", { code: "123" })).rejects.toThrow(
    "verify.incomplete",
  );
  await expect(
    s.call("registration.verify", { code: qa.ui.wrongCode }),
  ).rejects.toThrow("verify.incorrect");
  await expect(s.call("registration.resend")).rejects.toThrow(
    "verify.cooldown",
  );
  s.platform.time += 601000;
  await expect(
    s.call("registration.verify", { code: qa.verificationCode }),
  ).rejects.toThrow("verify.expired");
  await s.call("registration.resend");
  expect(s.current().pending.resendAt).toBe(s.platform.time + 60000);
});
test("profile, age, weather completion, starter rights and zero collection are separate", async () => {
  const s = setup();
  await login(s);
  await s.call("logout");
  await s.call("registration.begin", {
    email: qa.newEmail,
    password: auth.password,
  });
  await s.call("registration.verify", { code: qa.verificationCode });
  const userID = s.current().pending.id;
  await s.call("registration.verify", { code: qa.verificationCode });
  expect(s.platform.document.accounts).toHaveLength(2);
  expect(s.current().account).toBeNull();
  expect(s.current().pending.id).toBe(userID);
  for (const nickname of ["x", "x".repeat(21), "a\nb"])
    await expect(
      s.call("registration.profile", {
        nickname,
        avatarID: "sunny",
        adult: true,
      }),
    ).rejects.toThrow("profile.nicknameError");
  await expect(
    s.call("registration.profile", {
      nickname: qa.nickname,
      avatarID: "sunny",
      adult: false,
    }),
  ).rejects.toThrow("profile.adultError");
  await s.call("registration.profile", {
    nickname: " " + qa.nickname + " ",
    avatarID: "sunny",
    adult: true,
  });
  await expect(s.call("registration.finish")).rejects.toThrow();
  await s.call("registration.mood", { mood: "quiet" });
  await s.call("registration.finish");
  expect(s.current().account.starterCharacterIDs).toHaveLength(4);
  expect(s.current().account.collectedCharacters).toEqual({});
  expect(s.current().account.nickname).toBe(qa.nickname);
  expect(s.current().todayMood).toBe("quiet");
  await s.call("logout");
  await s.call("login", { email: qa.newEmail, password: auth.password });
  expect(s.current().account.starterCharacterIDs).toHaveLength(4);
});
test("registration cold recovery and incomplete login resume do not enter main navigation", async () => {
  const s = setup();
  await login(s);
  await s.call("logout");
  await s.call("registration.begin", {
    email: qa.newEmail,
    password: auth.password,
  });
  await s.call("registration.verify", { code: qa.verificationCode });
  await s.call("registration.profileDraft", {
    nickname: qa.nickname,
    avatarID: "rain",
    adult: true,
    scrollOffset: 73,
  });
  const reopened = new BusinessRuntime(s.platform.call, auth, s.platform.clock);
  const state = await reopened.execute("bootstrap");
  expect(state.route).toBe("verified");
  expect(state.account).toBeNull();
  expect(state.pending?.nickname).toBe(qa.nickname);
  expect(state.pending?.characterScrollOffset).toBe(73);
  await s.call("login", { email: qa.newEmail, password: auth.password });
  expect(s.current().account).toBeNull();
});
test("writes fail without success and can retry without resetting persisted data", async () => {
  const s = setup();
  await login(s);
  const before = structuredClone(s.platform.document);
  s.platform.failWrite = true;
  await expect(s.call("language", { language: "th" })).rejects.toThrow();
  await expect(s.call("logout")).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false;
  await s.call("language", { language: "th" });
  expect(s.current().language).toBe("th");
});
test("daily weather preserves original mood, fixed zone, midnight and DST", async () => {
  const s = setup();
  await login(s);
  await s.call("logout");
  await register(s);
  const id = s.current().account.id,
    a = s.platform.document.accounts.find((a) => a.id === id)!;
  const first = a.firstMoodAt;
  await s.call("weather.save", { mood: "sunny" });
  expect(s.current().account.avatarID).toBe("sunny");
  expect(a.firstMood).toBe("quiet");
  expect(a.firstMoodAt).toBe(first);
  s.platform.time += 86400000;
  await s.call("bootstrap");
  expect(s.current().todayMood).toBeNull();
  expect(dayKey(Date.parse("2026-03-08T06:59:59Z"), "America/New_York")).toBe(
    "2026-03-08",
  );
  expect(dayKey(Date.parse("2026-03-08T07:00:00Z"), "America/New_York")).toBe(
    "2026-03-08",
  );
  expect(dayKey(Date.parse("2026-01-01T17:00:00Z"), "Asia/Bangkok")).toBe(
    "2026-01-02",
  );
});
test("legacy first mood migrates at original timestamp once", async () => {
  const s = setup();
  await login(s);
  const a = s.platform.document.accounts[0];
  a.firstMood = "rainy";
  a.firstMoodAt = (s.platform.time - 86400000 - 978307200000) / 1000;
  delete s.platform.document.moodRecords;
  await s.call("bootstrap");
  expect(s.current().todayMood).toBeNull();
  expect(s.platform.document.moodRecords).toHaveLength(1);
  expect(s.platform.document.moodRecords![0].createdAt).toBe(a.firstMoodAt);
  await s.call("bootstrap");
  expect(s.platform.document.moodRecords).toHaveLength(1);
});
test("likes, replies, draft failure and idempotent retry persist across cold start", async () => {
  const s = setup();
  await login(s);
  const postID = s.current().posts[0].id,
    submissionID = crypto.randomUUID();
  await s.call("moment.like", { postID });
  expect(s.current().posts[0].liked).toBe(true);
  await s.call("moment.like", { postID });
  expect(s.current().posts[0].liked).toBe(false);
  await s.call("moment.draft", { postID, text: " keep me " });
  const before = s.current().posts[0].replies.length;
  s.platform.failWrite = true;
  await expect(
    s.call("moment.reply", { postID, text: " hello ", submissionID }),
  ).rejects.toThrow();
  expect(
    s.platform.document.community!.replyDrafts[qa.accountA + ":" + postID].text,
  ).toBe(" keep me ");
  s.platform.failWrite = false;
  await s.call("moment.reply", { postID, text: " hello ", submissionID });
  await s.call("moment.reply", { postID, text: " hello ", submissionID });
  expect(s.current().posts[0].replies).toHaveLength(before + 1);
  expect(s.current().posts[0].draft).toBeUndefined();
  const reopened = await new BusinessRuntime(
    s.platform.call,
    auth,
    s.platform.clock,
  ).execute("bootstrap");
  expect(reopened.posts[0].replies.at(-1)?.body.en).toBe("hello");
  for (const text of [" ", "x".repeat(501)])
    await expect(
      s.call("moment.reply", {
        postID,
        text,
        submissionID: crypto.randomUUID(),
      }),
    ).rejects.toThrow("moment.replyInvalid");
});
test("poll zero, one vote per account, expired, rounding and service-side validation", async () => {
  const s = setup();
  await login(s);
  const poll = s
    .current()
    .posts.find((p: any) => p.poll && p.poll.closesAt > s.platform.time);
  expect(poll.counts).toEqual([0, 0]);
  await s.call("moment.vote", { postID: poll.id, option: 0 });
  expect(
    s.current().posts.find((p: any) => p.id === poll.id).percentages,
  ).toEqual([100, 0]);
  await expect(
    s.call("moment.vote", { postID: poll.id, option: 1 }),
  ).rejects.toThrow("moment.alreadyVoted");
  const expired = s
    .current()
    .posts.find((p: any) => p.poll && p.poll.closesAt < s.platform.time);
  await expect(
    s.call("moment.vote", { postID: expired.id, option: 0 }),
  ).rejects.toThrow("moment.pollClosed");
  await s.call("logout");
  await register(s);
  await s.call("moment.vote", { postID: poll.id, option: 1 });
  expect(
    s.current().posts.find((p: any) => p.id === poll.id).percentages,
  ).toEqual([50, 50]);
});
test("启动从首页顶部进入，普通重读留在详情，写入失败可重试且保留草稿", async () => {
  const s = setup();
  await login(s);
  const postID = s.current().posts[0].id;
  await s.call("moment.draft", { postID, text: "My saved reply" });
  await s.call("mind.begin", { testID: catalog[0]!.id, restart: false });
  const navigation = {
    selectedTab: "plaza", directory: "group", feed: "following", circleLimit: 16,
    stacks: { plaza: [{page:"moment", id:postID}], me: [{page:"settings"}] },
    offsets: { "home:home::false:group:following": 300, "plaza:plaza::false": 45 },
    search: {plaza:"sun"},
  };
  await s.call("navigation.save", navigation);
  const before = structuredClone(s.platform.document);
  expect((await s.call("bootstrap")).navigation).toEqual(navigation);
  s.platform.failWrite = true;
  await expect(s.call("bootstrap", {appLaunch:true})).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false;
  const home = await s.call("bootstrap", {appLaunch:true});
  expect(home.navigation).toEqual({...navigation, selectedTab:"home", stacks:{}, offsets:{"plaza:plaza::false":45}});
  expect(home.posts.find((p:any) => p.id === postID).draft.text).toBe("My saved reply");
  expect(s.platform.document).toEqual({...before, h5NavigationByAccount:{...before.h5NavigationByAccount, [home.account.id]:home.navigation}});
  const revision = s.platform.revision;
  await s.call("bootstrap", {appLaunch:true});
  expect(s.platform.revision).toBe(revision);
});

test("旧版原生导航的用户冷启动进入首页，保留原搜索条件", async () => {
  const s = setup();
  await login(s);
  const owner = s.current().account.id;
  s.platform.document.navigationByAccount = {[owner]:{
    selectedTab:"messages", paths:{messages:["direct"]}, roomSearchByTab:{home:{query:"Cloud"}},
  }};
  const home = await s.call("bootstrap", {appLaunch:true});
  expect(home.navigation.selectedTab).toBe("home");
  expect(home.navigation.stacks).toEqual({});
  expect(home.navigation.search.home).toBe("Cloud");
});

test("A/B private drafts, tests and navigation isolate; public posts stay shared", async () => {
  const s = setup();
  await login(s);
  const postID = s.current().posts[0].id;
  await s.call("moment.draft", { postID, text: "A private" });
  await s.call("mind.begin", { testID: catalog[0].id, restart: false });
  await s.call("navigation.save", {
    selectedTab: "plaza",
    directory: "room",
    feed: "following",
    stacks: {},
    offsets: {},
    search: { plaza: "A query" },
  });
  await s.call("logout");
  await register(s);
  expect(s.current().posts[0].draft).toBeUndefined();
  expect(s.current().mindRecords).toEqual({});
  expect(
    Object.values(s.current().navigation.search).every((v) => v === ""),
  ).toBe(true);
  await s.call("logout");
  await s.call("login", { email: auth.email, password: auth.password });
  expect(s.current().posts[0].draft.text).toBe("A private");
  expect(s.current().mindRecords[catalog[0].id].active).toBeTruthy();
});
for (const testCase of catalog)
  test(`${testCase.id}: progress, restart, failed completion and exactly-once result`, async () => {
    const s = setup();
    await login(s);
    await s.call("mind.begin", { testID: testCase.id, restart: false });
    const attemptID = s.current().mindRecords[testCase.id].active.id,
      answers = Object.fromEntries(
        testCase.questions.map((q) => [q.id, q.options[0].id]),
      );
    await expect(
      s.call("mind.complete", { testID: testCase.id, attemptID }),
    ).rejects.toThrow();
    await s.call("mind.progress", {
      testID: testCase.id,
      attemptID,
      answers,
      questionIndex: 3,
    });
    s.platform.failWrite = true;
    await expect(
      s.call("mind.complete", { testID: testCase.id, attemptID }),
    ).rejects.toThrow();
    expect(
      s.platform.document.mindTests!.recordsByAccount[qa.accountA][testCase.id]
        .active,
    ).toBeTruthy();
    s.platform.failWrite = false;
    await s.call("mind.complete", { testID: testCase.id, attemptID });
    const previous = s.current().mindRecords[testCase.id].latest;
    await s.call("mind.complete", { testID: testCase.id, attemptID });
    expect(s.current().mindRecords[testCase.id].latest).toEqual(previous);
    await expect(
      s.call("mind.begin", { testID: testCase.id, restart: false }),
    ).rejects.toThrow();
    await s.call("mind.begin", { testID: testCase.id, restart: true });
    expect(s.current().mindRecords[testCase.id].latest).toEqual(previous);
    await s.call("language", { language: "th" });
    expect(s.current().mindRecords[testCase.id].latest.dimension).toBe("L");
  });
test("directory invalid/read errors are explicit without reseeding and stable real counts", async () => {
  const s = setup();
  await login(s);
  const before = structuredClone(s.platform.document.roomDirectory);
  await s.call("rooms.reload", { recommendations: true });
  expect(s.platform.document.roomDirectory).toEqual(before);
  expect(
    s.current().rooms.find((r: any) => r.id.endsWith("000000000007")).members,
  ).toBe(3);
  s.platform.document.roomDirectory!.version = 2;
  await expect(s.call("rooms.reload")).rejects.toThrow("rooms.loadFailed");
  expect(s.platform.document.roomDirectory!.version).toBe(2);
  s.platform.failRead = true;
  await expect(s.call("bootstrap")).rejects.toThrow();
});
test("invalid navigation, stale account and pre-dispatch abort cannot write", async () => {
  const s = setup();
  await login(s);
  const before = structuredClone(s.platform.document);
  await expect(
    s.call("navigation.save", { selectedTab: "bad" }),
  ).rejects.toThrow();
  await expect(
    s.service.execute("weather.save", { mood: "rainy" }, qa.accountB),
  ).rejects.toThrow("h5.staleAccount");
  const abort = new AbortController();
  abort.abort();
  await expect(
    s.service.execute(
      "weather.save",
      { mood: "rainy" },
      qa.accountA,
      abort.signal,
    ),
  ).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
});

test("queued intents and returned snapshots cannot mutate authoritative state", async () => {
  const s = setup();
  await login(s);
  const params = { mood: "rainy" };
  const pending = s.service.execute("weather.save", params, s.current().account.id);
  params.mood = "quiet";
  const result = await pending;
  expect(result.todayMood).toBe("rainy");
  result.account!.nickname = "View-only edit";
  result.tests[0].title.en = "View-only title";
  const fresh = await s.service.execute("bootstrap");
  expect(fresh.account!.nickname).not.toBe("View-only edit");
  expect(fresh.tests[0].title.en).not.toBe("View-only title");
});
