import type { Catalog, Directory } from "./models";
import { BridgeError } from "../services/bridge";
import type { LocalText, Navigation } from "../services/state";
// 旧演示数据以 en 保存原文，th 为译文；真实输入在两栏相同，兼容仅有泰文的内容。
export function originalText(value: LocalText | string | null | undefined): string {
  if (typeof value === "string") return value;
  return value?.en || value?.th || "";
}

export const starters = ["moon_dreamer", "rain", "sunny", "cloud_friend"];
export const moods = ["sunny", "cloudy", "rainy", "quiet"];
export const version = "mind-test-v1";
export const appleEpoch = 978307200000;
export const millis = (date: number) => date * 1000 + appleEpoch;
export const nativeDate = (date: number) => (date - appleEpoch) / 1000;
export const count = (value: string) =>
  [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value)]
    .length;
export function requireRule(ok: unknown, key = "save.failed"): asserts ok {
  if (!ok) throw new BridgeError(key);
}
// Preserve Foundation whitespacesAndNewlines, including NEL / ZERO WIDTH SPACE.
export const trimInput = (value: string) =>
  value.replace(
    /^[\u0009-\u000D\u0020\u0085\u00A0\u1680\u2000-\u200B\u2028\u2029\u202F\u205F\u3000]+|[\u0009-\u000D\u0020\u0085\u00A0\u1680\u2000-\u200B\u2028\u2029\u202F\u205F\u3000]+$/g,
    "",
  );
export const emailKey = (email: string) => trimInput(email).toLowerCase();
export const validEmail = (email: string) =>
  /^[^\p{White_Space}@]+@[^\p{White_Space}@]+\.[^\p{White_Space}@]+$/u.test(
    email,
  );
export function validateCredentials(email: string, password: string, registration: boolean) {
  if (!registration) requireRule(email, "email.required");
  requireRule(validEmail(email), "email.invalid");
  if (registration) requireRule(count(password) >= 8, "register.passwordHint");
  else requireRule(password, "password.required");
}
export function dayKey(date: number, zone: string) {
  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      calendar: "gregory",
      numberingSystem: "latn",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  }
  const parts = Object.fromEntries(
    fmt.formatToParts(new Date(date)).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}
export function score(test: Catalog[number], answers: Record<string, string>) {
  requireRule(Object.keys(answers).length === test.questions.length);
  const scores = { L: 0, Q: 0, S: 0, P: 0 };
  const choices = test.questions.map((q) => {
    const option = q.options.find((o) => o.id === answers[q.id]);
    requireRule(option);
    const key = (["L", "Q", "S", "P"] as const)[
      ["A", "B", "C", "D"].indexOf(option.letter)
    ];
    requireRule(key);
    scores[key]++;
    return key;
  });
  const high = Math.max(...Object.values(scores));
  return {
    scores,
    dimension: choices.reverse().find((k) => scores[k] === high)!,
  };
}
export function validateDirectory(d: Directory | undefined) {
  requireRule(
    d &&
      d.version === 1 &&
      new Set(d.rooms.map((r) => r.id)).size === d.rooms.length &&
      new Set(d.topics.map((t) => t.id)).size === d.topics.length,
    "rooms.loadFailed",
  );
  const ids = new Set(d.topics.map((t) => t.id));
  requireRule(
    d.rooms.every(
      (r) =>
        new Set(r.memberIDs).size === r.memberIDs.length &&
        r.topicIDs.every((id) => ids.has(id)) &&
        r.title.en &&
        r.title.th,
    ),
    "rooms.loadFailed",
  );
  return d;
}
const maxScrollOffsets = 200;
const maxScrollPosition = 1_000_000;
export const maxNavigationDepth = 20;

export function boundedScrollOffsets(nav: Navigation): Navigation["offsets"] {
  const entries = Object.entries(nav.offsets ?? {}).filter(([, value]) => Number.isFinite(value));
  if (entries.length > maxScrollOffsets) {
    const openPages = new Set<string>();
    for (const [tab, stack] of Object.entries(nav.stacks)) {
      for (const route of stack) openPages.add([tab, route.page, route.id ?? "", route.all ?? false].join(":"));
    }
    function priority([key, value]: [string, number]) {
      if (value <= 0) return 0;
      const [tab, page] = key.split(":", 2);
      if (tab === page || openPages.has(key)) return 2;
      return 1;
    }
    // 达到容量时，先清理顶部位置和已离开的详情，保留各 Tab 及返回路径的滚动位置。
    entries.sort((left, right) => priority(left) - priority(right));
  }
  const bounded: Navigation["offsets"] = {};
  for (const [key, value] of entries.slice(-maxScrollOffsets)) {
    bounded[key] = Math.max(0, Math.min(value, maxScrollPosition));
  }
  return bounded;
}

export function validateNavigation(nav: Navigation) {
  const tabs = ["home", "plaza", "messages", "me"];
  const pages = [
    "compose",
    "myMoments",
    "myFollowing",
    "myFollowers",
    "myFriends",
    "profile",
    "profileEdit",
    "notifications",
    "systemMessages",
    "feedback",
    "direct",
    "video",
    "wallet",
    'skySecrets','skyDraw','skyChosen','skyExtra','skyInsufficient','skyReveal','skyResult','skyCollection','skyCharacter','skyRules','skyAvatars',
    "report",
    "blockedUsers",
    "deleteAccount",
    ...tabs,
    "weather",
    "settings",
    "terms",
    "privacy",
    "moment",
    "search",
    "room",
    "mindTests",
    "mindQuestions",
    "mindRooms",
  ];
  requireRule(
    nav &&
      tabs.includes(nav.selectedTab) &&
      ["room", "group"].includes(nav.directory) &&
      ["forYou", "following"].includes(nav.feed) &&
      Object.entries(nav.stacks).every(
        ([k, v]) =>
          tabs.includes(k) &&
          Array.isArray(v) &&
          v.length <= maxNavigationDepth &&
            v.every((r) => pages.includes(r.page) && count(r.id ?? "") <= 100 &&
              (r.page !== 'video' || /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(r.id ?? '')) &&
            (r.page !== 'report' || (['user','post','reply','room'].includes(r.targetKind ?? '') &&
              /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(r.targetID ?? '') &&
              /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(r.id ?? '')))),
      ) &&
      (nav.circleLimit === undefined || (Number.isInteger(nav.circleLimit) && nav.circleLimit >= 8 && nav.circleLimit <= 1_000_000 && nav.circleLimit % 8 === 0)) &&
      Object.keys(nav.offsets).length <= maxScrollOffsets &&
      Object.values(nav.offsets).every(
        (n) => Number.isFinite(n) && n >= 0 && n <= maxScrollPosition,
      ) &&
      Object.entries(nav.search).every(
        ([k, v]) => tabs.includes(k) && count(v ?? "") <= 500,
      ),
    "h5.invalidRequest",
  );
}
export function legacyNavigation(old: any = {}): Navigation {
  const nav: Navigation = {
    selectedTab: old.selectedTab ?? "home",
    directory: old.directory ?? "room",
    feed: old.feed ?? "forYou",
    stacks: {},
    offsets: {},
    search: {},
  };
  for (const tab of ["home", "plaza", "messages", "me"] as const) {
    nav.search[tab] = old.roomSearchByTab?.[tab]?.query ?? "";
    nav.stacks[tab] = (old.paths?.[tab] ?? []).map((page: string) => ({
      page,
      id:
        page === "moment"
          ? old.momentByTab?.[tab]
          : page === "room"
            ? old.roomByTab?.[tab]
            : page === "mindQuestions"
              ? old.mindTestID
              : page === "mindRooms"
                ? old.mindRoomsTestID
                : undefined,
      all: page === "mindRooms" ? old.mindBrowseAll : undefined,
    }));
    const from =
      tab === "home"
        ? `home.${nav.directory}${nav.feed === "following" ? ".following" : ""}`
        : tab;
    const to = `${tab}:${tab}::false${tab === "home" ? `:${nav.directory}:${nav.feed}` : ""}`;
    if (old.scrollOffsets?.[from] !== undefined)
      nav.offsets[to] = old.scrollOffsets[from];
  }
  return nav;
}
