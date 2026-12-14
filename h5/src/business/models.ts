import type {
  LocalText,
  Mood,
  Navigation,
  Test,
  Result,
} from "../services/state";
import type {
  VoiceAttachment,
  VoiceEditor,
  PublishedVoice,
} from "./voicePolicy";
import type { SafetyRecord } from "./socialSafety";
import type { Language } from "../locales/language";
export type Credential = { credentialRef?: string };
export type RawAccount = Credential & {
  id: string;
  email: string;
  nickname: string;
  avatarID: string;
  starterCharacterIDs: string[];
  collectedCharacters: Record<string, number>;
  timeZoneID: string;
  profileCompleted: boolean;
  firstMoodCompleted: boolean;
  adultDeclaration: boolean;
  emailVerifiedAt?: number;
  firstMood?: Mood;
  firstMoodAt?: number;
  interestIDs?: string[];
  publicProfile?: {bio:string;interestIDs:string[];revision:number;operationID:string};
  notificationPreferences?: import('./notificationPreferences').NotificationPreferences;
  feedback?: import('./feedback').FeedbackRecord;
};
export type RawPending = Credential & {
  id: string;
  email: string;
  stage: string;
  resumeOnLaunch: boolean;
  codeDraft: string;
  verifiedUserID?: string;
  nickname: string;
  avatarID: string;
  adultDeclaration: boolean;
  selectedMood?: Mood;
  characterScrollOffset: number;
};
export type Challenge = {
  id: string;
  issuedAt: number;
  expiresAt: number;
  resendAvailableAt: number;
};
export type RawPost = {
  id: string;
  submissionID?: string;
  topicID?: string;
  authorID: string;
  createdAt: number;
  mood: Mood;
  body: LocalText;
  topic?: LocalText;
  photoAssets: string[];
  photoMediaIDs?: string[];
  voice?: PublishedVoice;
  poll?: { question: LocalText; options: LocalText[]; closesAt: number };
};
export type PollFields = { question: string; options: [string, string] };
export type PublishingDraft = {
  id: string;
  submissionID: string;
  revision: number;
  sourceTab: "home" | "plaza" | "messages" | "me";
  body: string;
  mood: Mood | null;
  photoMediaIDs?: string[];
  voiceDraft?: VoiceAttachment | null;
  voiceEditor?: VoiceEditor | null;
  topicID: string | null;
  topicEditorID: string | null;
  poll: PollFields | null;
  pollEditor: PollFields | null;
  editorPage: "main" | "topic" | "poll" | "voice";
  topicQuery: string;
  createdAt: number;
  updatedAt: number;
};
export type PublishingRecord = {
  draft?: PublishingDraft;
  receipt?: {
    draftID: string;
    submissionID: string;
    postID: string;
    sourceTab: PublishingDraft["sourceTab"];
    createdAt: number;
  };
};
export type RawReply = {
  id: string;
  postID: string;
  authorID: string;
  body: LocalText;
  createdAt: number;
  deleted?: true;
};
export type Community = {
  feedAuthorsInstalled?: boolean;
  authors: {
    id: string;
    name: LocalText;
    avatarAsset: string;
    characterID: string;
  }[];
  posts: RawPost[];
  likes: { postID: string; userID: string }[];
  votes: { postID: string; userID: string; option: number }[];
  replies: RawReply[];
  follows: { userID: string; authorID: string }[];
  replyDrafts: Record<string, { text: string; submissionID: string }>;
};
export type Directory = {
  version: number;
  topics: { id: string; title: LocalText }[];
  rooms: {
    id: string;
    kind: "room" | "group";
    title: LocalText;
    summary: LocalText;
    mood: Mood;
    backgroundAsset: string;
    topicIDs: string[];
    memberIDs: string[];
  }[];
};
export type RoomMessage = {
  id: string;
  roomID: string;
  authorID: string;
  createdAt: number;
} & (
  | { kind: "text"; body: LocalText; photoMediaIDs?: never; emojiID?: never }
  | { kind: "photo"; photoMediaIDs: string[]; body?: never; emojiID?: never }
  | { kind: "expression"; emojiID: string; body?: never; photoMediaIDs?: never }
  | { kind: "voice"; voice: PublishedVoice; body?: never; photoMediaIDs?: never; emojiID?: never }
  | { kind: "location"; location: SharedLocation; body?: never; photoMediaIDs?: never; emojiID?: never }
);
/** Explicitly selected public place only; system accuracy/context/map pixels are not message data. */
export type SharedLocation = { latitude: number; longitude: number; title: string; address: string };
export type RoomLocationSelection = { submissionID: string; location: SharedLocation };
export type RoomVoiceEditing = { id: string; revision: number; editor: VoiceEditor };
export type RoomVoiceSelection = { submissionID: string; voice: VoiceAttachment };
export type RoomPhotoSelection = { mediaOperationID: string; mediaID?: string };
export type RoomChatPrivate = {
  drafts: Record<string, { text: string; submissionID: string }>;
  readIDs: Record<string, string[]>;
  dismissedPrompts: string[];
  photoSelections?: Record<string, RoomPhotoSelection>;
  expressionSelections?: Record<
    string,
    { emojiID: string; submissionID: string }
  >;
  locationSelections?: Record<string, RoomLocationSelection>;
  voiceSelections?: Record<string, RoomVoiceSelection>;
  voiceEditors?: Record<string, RoomVoiceEditing>;
};
export type RawAttempt = {
  id: string;
  userID: string;
  testID: string;
  version: string;
  answers: Record<string, string>;
  questionIndex: number;
  createdAt: number;
  updatedAt: number;
};
export type RawResult = Result & {
  userID: string;
  testID: string;
  version: string;
};
export type RawRecord = { active?: RawAttempt; latest?: RawResult };
export type Document = {
  schemaVersion: number;
  wemuaEULAAccepted: boolean;
  wemuaPreferredLanguage: Language;
  eulaVersion?: string;
  seedInitialized: boolean;
  testFriendsInstalled?: boolean;
  accounts: RawAccount[];
  session?: { userID: string };
  pendingRegistration?: RawPending;
  verificationChallenges?: Record<string, Challenge>;
  registrationEmailDraft?: string;
  registrationFormActive?: boolean;
  registrationDrafts?: Record<string, RawPending>;
  roomDirectory?: Directory;
  community?: Community;
  moodRecords?: {
    id: string;
    userID: string;
    dayKey: string;
    timeZoneID: string;
    mood: Mood;
    createdAt: number;
    updatedAt: number;
  }[];
  mindTests?: { recordsByAccount: Record<string, Record<string, RawRecord>> };
  mindRoomMetadata?: {
    version: number;
    tagsByRoomID: Record<string, string[]>;
  };
  navigationByAccount?: Record<string, any>;
  h5NavigationByAccount?: Record<string, Navigation>;
  publishingByAccount?: Record<string, PublishingRecord>;
  socialSafetyByAccount?: Record<string, SafetyRecord>;
  roomChats?: { version: 1; messages: RoomMessage[] };
  roomChatByAccount?: Record<string, RoomChatPrivate>;
  directMessages?: import('./directMessages').DirectState;
  directByAccount?: Record<string, import('./directMessages').DirectPrivate>;
  skySecretsByAccount?: Record<string, import('./skySecrets').SkySecretsRecord>;
  coinCreditsByAccount?: Record<string, import('./skySecrets').CoinCredit[]>;
  purchaseIntentsByAccount?: Record<string, import('./purchases').PurchaseRecord>;
};
export type Envelope = {
  exists: boolean;
  document: Document;
  revision: string;
  scopeID: string | null;
  // Privacy-only envelope projection; never persisted or allowed as a mutation.
  unavailableUserIDs?: string[];
  purchaseResults?:import('./purchases').PurchaseResults;
  purchaseResultsError?:boolean;
  ownershipRemoval?: { operationID: string; phase: "cleanup" | "complete" };
  environment: { languages: string[]; timeZoneID: string; now: number };
};
export type Transport = (
  method: string,
  params: any,
  scopeID: string | null,
  signal?: AbortSignal,
) => Promise<any>;
export type Catalog = Test[];
