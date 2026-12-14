import { showToast } from "./feedback";
import type { PublishingRecord } from "../business/models";
import {avatarAsset} from '../business/characters';
import { computed, shallowRef, ref } from "vue";
import en from "../locales/en.json";
import th from "../locales/th.json";
import zhHans from "../locales/zh-Hans.json";
import { preferredLanguage, type Language } from "../locales/language";
import { simplifiedChinese } from "../locales/catalog";
import assets from "../generated/assets.json";
import { bridgeCall } from "./bridge";
import { BusinessRuntime } from "../business/runtime";
import authURL from "../data/local-auth.json?url";
let runtime: Promise<BusinessRuntime> | undefined;
function business() {
  return (runtime ??= fetch(authURL)
    .then((response) => {
      if (!response.ok) throw new Error("Local auth resource unavailable");
      return response.json();
    })
    .then((auth) => new BusinessRuntime(bridgeCall, auth))
    .catch((error) => {
      runtime = undefined;
      throw error;
    }));
}
export { originalText } from "../business/rules";
export type { Language } from "../locales/language";
export type LocalText = { en: string; th: string };
export type Mood = "sunny" | "cloudy" | "rainy" | "quiet";
export const contentTabs = ["home", "plaza", "messages", "me"] as const;
export type Tab = (typeof contentTabs)[number];
export type SafetySubject = {
  kind: "user" | "post" | "reply";
  id: string;
  userID: string;
  name: string;
};
export type Route = {
  page: string;
  id?: string;
  all?: boolean;
  targetKind?: SafetySubject["kind"] | "room";
  targetID?: string;
};
export type Navigation = {
  circleLimit?: number;
  selectedTab: Tab;
  directory: "room" | "group";
  feed: "forYou" | "following";
  stacks: Partial<Record<Tab, Route[]>>;
  offsets: Record<string, number>;
  search: Partial<Record<Tab, string>>;
};
export type Pending = {
  id: string;
  email: string;
  stage: string;
  codeDraft: string;
  nickname: string;
  avatarID: string;
  adult: boolean;
  characterScrollOffset?: number;
  mood: Mood | null;
  resendAt: number;
  expiresAt: number;
};
export type Account = {
  id: string;
  email: string;
  nickname: string;
  avatarID: string;
  avatar: string;
  starterCharacterIDs: string[];
  collectedCharacters: Record<string, number>;
  timeZoneID: string;
  interestIDs: string[];
  publicProfile?: {bio:string;interestIDs:string[];revision:number;operationID:string};
  notificationPreferences?: import('../business/notificationPreferences').NotificationFlags;
  notificationPreferencesError?: boolean;
  feedback?: ReturnType<typeof import('../business/feedback').feedbackSnapshot>;
  feedbackError?: boolean;
};
export type Reply = {
  id: string;
  authorID: string;
  authorName: string;
  avatar: string;
  body: LocalText;
  createdAt: number;
};
export type Post = {
  demoSurface?: "home" | "plaza" | "profile";
  id: string;
  authorID: string;
  authorName: string;
  avatar: string;
  characterAsset?: string;
  createdAt: number;
  mood: Mood;
  body: LocalText;
  topicID?: string;
  topic?: LocalText;
  photoAssets: string[];
  photoMediaIDs?: string[];
  poll?: { question: LocalText; options: LocalText[]; closesAt: number };
  liked: boolean;
  likeCount: number;
  vote: number | null;
  counts: number[];
  percentages: number[];
  following: boolean;
  replies: Reply[];
  draft?: { text: string; submissionID: string };
};
export type Room = {
  id: string;
  kind: "room" | "group";
  title: LocalText;
  summary: LocalText;
  mood: Mood;
  backgroundAsset: string;
  weatherAsset: string;
  topicIDs: string[];
  members: number;
  joined?: boolean;
};
export type RoomTopic = { id: string; title: LocalText };
export type RecommendationMetadata = {
  version: number;
  tagsByRoomID: Record<string, string[]>;
};
export type Test = {
  id: string;
  title: LocalText;
  questions: {
    id: string;
    text: LocalText;
    options: { id: string; letter: string; text: LocalText }[];
  }[];
};
export type Attempt = {
  id: string;
  testID: string;
  version: string;
  answers: Record<string, string>;
  questionIndex: number;
};
export type Result = {
  attemptID: string;
  dimension: "L" | "Q" | "S" | "P";
  answers: Record<string, string>;
  completedAt: number;
  scores: Record<string, number>;
};
export type MindRecord = { active?: Attempt; latest?: Result };
export type Snapshot = {
  route: string;
  ownershipRemoval?: { operationID: string; phase: "cleanup" | "complete" };
  publishing?: PublishingRecord;
  safety?: {
    blockedUsers: {
      id: string;
      name: string;
      avatar: string;
      characterAsset: string;
      createdAt: number;
    }[];
    reports: import("../business/socialSafety").ReportRecord[];
  };
  now: number;
  language: Language;
  consent: boolean;
  account: Account | null;
  pending: Pending | null;
  emailDraft: string;
  todayMood?: Mood | null;
  navigation: Navigation | null;
  profiles?: import("../business/connections").ProfileConnection[];
  profileError?: boolean;
  skySecrets?: ReturnType<typeof import('../business/skySecrets').skySecretsSnapshot>;
  skySecretsError?: boolean;
  purchases?: ReturnType<typeof import('../business/purchases').purchaseSnapshot>;
  purchasesError?: boolean;
  direct?: ReturnType<typeof import('../business/directMessages').directSnapshot>;
  directError?: boolean;
  posts: Post[];
  rooms: Room[];
  roomChat?: {
    messages: {
      id: string;
      roomID: string;
      authorID: string;
      kind: "text" | "photo" | "expression" | "location" | "voice";
      voice?: import("../business/voicePolicy").PublishedVoice;
      emojiID?: string;
      location?: import("../business/models").SharedLocation;
      own: boolean;
      hidden: boolean;
      body?: LocalText;
      photoMediaIDs?: string[];
      name?: string;
      avatar?: string;
      createdAt: number;
    }[];
    drafts: Record<string, { text: string; submissionID: string }>;
    photoSelections?: Record<
      string,
      import("../business/models").RoomPhotoSelection
    >;
    expressionSelections?: Record<
      string,
      { emojiID: string; submissionID: string }
    >;
    locationSelections?: Record<string, import("../business/models").RoomLocationSelection>;
    voiceSelections?: Record<string, import("../business/models").RoomVoiceSelection>;
    voiceEditors?: Record<string, import("../business/models").RoomVoiceEditing>;
    dismissedPrompts: string[];
    conversations: {
      roomID: string;
      unread: number;
      latestID?: string;
      updatedAt: number;
    }[];
  };
  roomChatError?: boolean;
  roomError?: boolean;
  topics: RoomTopic[];
  recommendationMetadata?: RecommendationMetadata | null;
  tests: Test[];
  mindRecords: Record<string, MindRecord>;
  dimensions: Record<string, { title: LocalText; detail: LocalText }>;
};
export const snapshot = shallowRef<Snapshot | null>(null);
export const navigationRefresh = shallowRef<{ afterBlock: boolean }>();
export const restoringLanguage = ref<Language>();
export const language = computed<Language>(
  () =>
    snapshot.value?.language ??
    restoringLanguage.value ??
    preferredLanguage(navigator.languages),
);
const dictionaries: Record<Language, Record<string, string>> = { en, th, "zh-Hans": zhHans };
export function t(key: string, ...args: (string | number)[]) {
  let value = dictionaries[language.value][key] ?? dictionaries.en[key] ?? key;
  for (const arg of args) value = value.replace(/%[ds@]/, String(arg));
  return value;
}
export function local(value: LocalText | undefined) {
  if (!value) return "";
  if (language.value === "zh-Hans") return simplifiedChinese(value.en) || value.en || value.th;
  return value[language.value] ?? "";
}
/** Compact character portrait variant used by private conversations. Existing
 * post/reply weather glyph variants remain unchanged. */
export function characterPortrait(characterID:string,fallback='AvatarCloud') {
  return ['sunny','rain','moon_dreamer','cloud_friend','aurora_muse','eclipse_prince','frost_empress'].includes(characterID)?avatarAsset(characterID):fallback;
}
export function image(id: string) {
  if (/^media:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))
    return `./media/${id.slice(6).toUpperCase()}.jpg`;
  return (assets as Record<string, string>)[id] ?? "";
}
export function setSnapshot(next: Snapshot) {
  snapshot.value = next;
  document.documentElement.lang = next.language;
}
export const purchaseSyncError=ref('');
export async function request(
  method: string,
  params: unknown = {},
  signal?: AbortSignal,
  onRestoringRoute?: (page: string, preferredLanguage: Language) => void,
) {
  const next = await (
    await business()
  ).execute(method, params, snapshot.value?.account?.id ?? null, signal, onRestoringRoute);
  if (!signal?.aborted) {
    const previous = snapshot.value;
    let afterBlock = false;
    if (previous?.account && previous.account.id === next.account?.id && next.safety?.blockedUsers.length) {
      const previousBlocks = new Set(previous.safety?.blockedUsers.map(person => person.id));
      afterBlock = next.safety.blockedUsers.some(person => !previousBlocks.has(person.id));
    }
    setSnapshot(next);
    // 只在权威业务操作完成后提示成功，购买意图和待批准状态不等于到账。
    if (method === "login" && next.account) {
      showToast("feedback.loginSuccess", "success");
    } else if (method === "moment.vote") {
      showToast("feedback.voteSuccess", "success");
    } else if (method === "moment.reply") {
      showToast("moment.replyPosted", "success");
    } else if (method === "moment.delete" || method === "moment.deleteReply") {
      showToast(method === "moment.delete" ? "moment.postDeleted" : "moment.replyDeleted", "success");
    } else if (method === "safety.report") {
      showToast("safety.submitted", "success");
    } else if (["weather.save", "profile.save", "notifications.set", "characters.use", "publishing.submit"].includes(method)) {
      showToast("feedback.saved", "success");
    }

    if (afterBlock || ["bootstrap", "moment.delete", "safety.report", "publishing.leave", "publishing.finish"].includes(method))
      navigationRefresh.value = {afterBlock};
  }
  return next;
}
