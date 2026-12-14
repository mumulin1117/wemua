import { appendFeedDemos, feedDemoPresentation, isRetiredPhoto } from './feedDemos';
import { connectionProfiles, followIntent, videoEntryIntent } from './connections';
import {accountNickname, saveProfile} from './profileEditor';
import {notificationPreferences,setNotificationPreference} from './notificationPreferences';
import {feedbackIntent,feedbackSnapshot} from './feedback';
import {skySecretsIntent,skySecretsSnapshot,secureDrawTicket,useCharacter} from './skySecrets';
import {purchaseIntent,purchaseSnapshot} from './purchases';
import {avatarAsset as avatar,characterBodyAsset} from './characters';
import {directVoiceIntent} from './directVoices';
import {directExpressionIntent} from './directExpressions';
import {directLocationIntent} from './directLocations';
import { directIntent, directSnapshot } from './directMessages';
import { directPhotoContext, directPhotoIntent } from './directPhotos';
import { validateAudioProof } from './audioProof';
import { isPublishedVoice } from './voicePolicy';
import { isExpression } from "./roomExpressions";
import { isSharedLocation } from "./roomLocations";
import { photoPolicy } from "./photoPolicy";
import { isLanguage, preferredLanguage, type Language } from "../locales/language";
import { prepareAccountRemoval } from "./accountRemoval";
import { roomChatIntent, roomChatState } from "./roomChat";
import { roomPhotoContext, type PhotoProof } from "./roomPhotos";
import { voiceMediaIDs } from "./voicePolicy";
import { matchesReport, safetyIntent, restrictedUserIDs } from "./socialSafety";
import { publishingIntent, momentTopics } from "./publishing";
import demo from "../data/demo.json" with { type: "json" };
import chatDemo from "../data/room-chat-demo.json" with { type: "json" };
import catalogData from "../data/mind-catalog.json" with { type: "json" };
import dimensions from "../data/mind-dimensions.json" with { type: "json" };
import { BridgeError, requestID, guardBusinessRequest } from "../services/bridge";
import type { Snapshot, Mood, Navigation } from "../services/state";
import type {
  Catalog,
  Document,
  Envelope,
  RawAccount,
  RawPending,
  RawRecord,
  Transport,
} from "./models";
import {
  appleEpoch,
  boundedScrollOffsets,
  count,
  dayKey,
  emailKey,
  legacyNavigation,
  millis,
  moods,
  nativeDate,
  originalText,
  requireRule,
  score,
  starters,
  trimInput,
  validateCredentials,
  validateDirectory,
  validateNavigation,
  version,
} from "./rules";

export type LocalAuth = {
  email: string;
  password: string;
  verificationCode: string;
};
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const uuid = () => requestID().toUpperCase();
const weather = (id: Mood) =>
  ({
    sunny: "RoomSun",
    cloudy: "RoomCloud",
    rainy: "RoomRain",
    quiet: "RoomMoon",
  })[id];
export const catalog = catalogData as Catalog;

/** One serialized business service, shared by every Vue page. No business writes
 * are performed by a view or a native product-specific Bridge command. */
export class BusinessRuntime {
  private envelope!: Envelope;
  private doc!: Document;
  private tail: Promise<unknown> = Promise.resolve();
  private financialClocks=new Map<string,{wall:number;mono:number}>();
  constructor(
    private transport: Transport,
    private auth: LocalAuth,
    private clock = Date.now,
    private drawTicket=secureDrawTicket,
    private monotonicClock=()=>performance.now(),
  ) {}
  private financialNow(account:RawAccount){
    const wall=this.clock(),mono=this.monotonicClock(),old=this.financialClocks.get(account.id);
    requireRule(Number.isFinite(wall)&&Number.isFinite(mono),'secrets.clockFailed');
    const observed=this.doc.skySecretsByAccount?.[account.id]?.observedAt;
    const result=Math.max(wall,typeof observed==='number'&&Number.isFinite(observed)?millis(observed):wall,old?old.wall+Math.max(0,mono-old.mono):wall);
    this.financialClocks.set(account.id,{wall:result,mono});return result;
  }
  private async call(method: string, params: unknown, signal?: AbortSignal) {
    return this.transport(
      method,
      params,
      this.envelope?.scopeID ?? null,
      signal,
    );
  }
  private async verifyVoiceEditorTransition(editor:{id:string;revision:number;editor:import('./voicePolicy').VoiceEditor}|undefined,method:string,p:any,signal?:AbortSignal) {
        const current = editor;
        if (current && current.id === p.editorID && current.revision === p.revision) {
          const ids = [...new Set([current.editor.captureID,current.editor.processID].filter((v): v is string => !!v))];
          if (method.endsWith('.useEditor') || method.endsWith('.sendEditor')) {
            const result = await this.call('audio.status', {}, signal);
            requireRule(Array.isArray(result.receipts) && !result.receipts.some((r: any) => r.contextID === current.id), 'voice.finishFirst');
          } else if (method.endsWith('.saveEditor')) {
            if (current.editor.capturePending && !p.editor.capturePending) {
              const result = await this.call('audio.status', {}, signal);
              requireRule(Array.isArray(result.receipts), 'voice.finishFirst');
              if (p.editor.captureID === current.editor.captureID) {
                // The pending bit cannot be cleared by reusing an old owned file.
                // A ready native receipt must attest this capture's new raw file.
                requireRule(result.receipts.some((r: any) => r.contextID === current.id && r.captureID === current.editor.captureID &&
                  r.state === 'ready' && !r.sourceMediaID && r.file?.id === p.editor.rawMediaID), 'voice.finishFirst');
              } else {
                requireRule(p.editor.captureID === undefined && p.editor.processID === undefined &&
                  !result.receipts.some((r: any) => r.contextID === current.id), 'voice.finishFirst');
              }
            }
          } else {
            // Stop producers before removing their private claim. Already-saved
            // completions are acknowledged; they remain pinned until commit.
            for (const captureID of ids) {
              await this.call('audio.cancel', {captureID}, signal);
              try { await this.call('audio.receipt', {captureID,action:'discard'}, signal); }
              catch (e) {
                if (!(e instanceof BridgeError) || e.key !== 'audio.alreadySaved') throw e;
                await this.call('audio.receipt', {captureID,action:'ack'}, signal);
              }
            }
          }
        }
  }
  private async read(signal?: AbortSignal, registrationEmail?: string) {
    this.envelope = await this.call(
      "storage.read",
      registrationEmail === undefined ? {} : { registrationEmail },
      signal,
    );
    this.doc = clone(this.envelope.document);
  }
  private async save(signal?: AbortSignal) {
    const drafts = (this.doc.registrationDrafts ??= {});
    const pending = this.doc.pendingRegistration;
    if (pending) drafts[pending.email] = clone(pending);
    for (const user of this.doc.accounts)
      if (user.profileCompleted && user.firstMoodCompleted)
        delete drafts[user.email];
    this.envelope = await this.call(
      "storage.commit",
      {
        document: this.doc,
        revision: this.envelope.revision,
        scopeID: this.envelope.scopeID,
      },
      signal,
    );
    this.doc = clone(this.envelope.document);
  }
  private account() {
    return !this.envelope.ownershipRemoval && this.doc.wemuaEULAAccepted
      ? this.doc.accounts?.find(
          (a) =>
            a.id === this.doc.session?.userID &&
            a.profileCompleted &&
            a.firstMoodCompleted,
        )
      : undefined;
  }
  private user() {
    const user = this.account();
    requireRule(user, "account.missing");
    return user;
  }
  private prepareTestAccount() {
    const owner = this.account();
    if (owner?.id === demo.account.id && owner.email === this.auth.email) {
      owner.nickname = accountNickname(owner);
      this.doc.testFriendsInstalled = true;
    }
  }
  private pending() {
    const p = this.doc.pendingRegistration;
    requireRule(p);
    return p;
  }
  private date() {
    return nativeDate(this.clock());
  }
  private challenge() {
    return this.doc.verificationChallenges?.[this.pending().email];
  }
  private consent() {
    requireRule(this.doc.wemuaEULAAccepted, "consent.required");
  }
  private fromAccount(a: RawAccount): RawPending {
    return {
      id: uuid(),
      email: a.email,
      credentialRef: a.credentialRef,
      stage: a.profileCompleted ? "weather" : "profile",
      resumeOnLaunch: true,
      codeDraft: "",
      verifiedUserID: a.id,
      nickname: a.nickname,
      avatarID: starters.includes(a.avatarID) ? a.avatarID : starters[0],
      adultDeclaration: a.adultDeclaration,
      selectedMood: a.firstMood,
      characterScrollOffset: 0,
    };
  }
  private newChallenge() {
    const date = this.date();
    return {
      id: uuid(),
      issuedAt: date,
      expiresAt: date + 600,
      resendAvailableAt: date + 60,
    };
  }
  private upsertMood(mood: Mood, user: RawAccount, at = this.date()) {
    const records = (this.doc.moodRecords ??= []),
      key = dayKey(millis(at), user.timeZoneID);
    const record = records.find(
      (r) => r.userID === user.id && r.dayKey === key,
    );
    if (record) {
      record.mood = mood;
      record.updatedAt = at;
    } else
      records.push({
        id: uuid(),
        userID: user.id,
        dayKey: key,
        timeZoneID: user.timeZoneID,
        mood,
        createdAt: at,
        updatedAt: at,
      });
  }
  private startAtHome(ownerID: string) {
    const saved = this.doc.h5NavigationByAccount?.[ownerID];
    const legacy = this.doc.navigationByAccount?.[ownerID];
    if (!saved && !legacy) return;

    const nav = saved ?? legacyNavigation(legacy);
    // 冷启动从首页顶部开始；保留筛选、分页和搜索偏好，草稿由各业务单独持久化。
    const homeOffsets = Object.keys(nav.offsets).filter(key => key.startsWith("home:home:"));
    const hasOpenPages = Object.values(nav.stacks).some(stack => stack?.length);
    if (nav.selectedTab === "home" && !hasOpenPages && !homeOffsets.some(key => nav.offsets[key])) return;
    nav.selectedTab = "home";
    nav.stacks = {};
    for (const key of homeOffsets) delete nav.offsets[key];
    (this.doc.h5NavigationByAccount ??= {})[ownerID] = nav;
  }
  private async initialize(signal?: AbortSignal, appLaunch = false) {
    const before = JSON.stringify(this.doc);
    if (this.doc.schemaVersion === undefined) {
      requireRule(this.envelope.exists === false, "load.failed");
      this.doc = {
        ...this.doc,
        schemaVersion: 1,
        wemuaEULAAccepted: false,
        seedInitialized: false,
        accounts: [],
        wemuaPreferredLanguage: preferredLanguage(this.envelope.environment.languages),
      };
    }
    requireRule(
      this.doc.schemaVersion === 1 &&
        isLanguage(this.doc.wemuaPreferredLanguage),
      "load.failed",
    );
    if (!this.doc.seedInitialized) {
      requireRule(
        !this.doc.accounts.some((a) => a.id === demo.account.id),
        "load.failed",
      );
      const ref = await this.call(
        "vault.prepare",
        { key: this.auth.email, password: this.auth.password },
        signal,
      );
      this.doc.accounts.push({
        ...clone(demo.account),
        email: this.auth.email,
        credentialRef: ref.credentialRef,
        timeZoneID: this.envelope.environment.timeZoneID,
      } as RawAccount);
      this.doc.seedInitialized = true;
    }
    this.doc.moodRecords ??= [];
    // Lazily migrate an authenticated legacy account at its original day only.
    for (const a of this.doc.accounts)
      if (
        a.profileCompleted &&
        a.firstMoodCompleted &&
        a.firstMood &&
        a.firstMoodAt !== undefined &&
        !this.doc.moodRecords.some(
          (r) =>
            r.userID === a.id &&
            r.dayKey === dayKey(millis(a.firstMoodAt!), a.timeZoneID),
        )
      )
        this.upsertMood(a.firstMood, a, a.firstMoodAt);
    if (!this.doc.community) {
      this.doc.community = clone(demo.community) as Document["community"];
      const shift = this.date() - demo.referenceTime;
      for (const p of this.doc.community!.posts) {
        p.createdAt += shift;
        if (p.poll) p.poll.closesAt += shift;
      }
      for (const r of this.doc.community!.replies) r.createdAt += shift;
    }
    appendFeedDemos(this.doc);
    this.doc.roomDirectory ??= clone(
      demo.roomDirectory,
    ) as Document["roomDirectory"];
    if (!this.doc.roomChats) {
      // A damaged directory must remain a recoverable room error, not make
      // bootstrap crash or permanently seed an empty discussion table.
      try {
        const directory = validateDirectory(this.doc.roomDirectory);
        // A legacy community may intentionally have no demo identities. Seed
        // only its actual independent demo speakers; never resurrect authors
        // or impersonate an account whose ID collides with a demo identity.
        const accountIDs = new Set(this.doc.accounts.map(a => a.id));
        const speakers = new Set((this.doc.community?.authors ?? []).map(a => a.id).filter(id => !accountIDs.has(id)));
        this.doc.roomChats = {
          version: 1,
          messages: chatDemo.messages
            .filter((m) =>
              speakers.has(m.authorID) && directory.rooms.some(
                (r) => r.id === m.roomID && r.memberIDs.includes(m.authorID),
              ),
            )
            .map((m) => ({
              id: m.id,
              roomID: m.roomID,
              authorID: m.authorID,
              kind: "text",
              body: clone(m.body),
              createdAt: this.date() + m.offsetSeconds,
            })),
        };
      } catch {
        /* Keep the missing table untouched until the directory recovers. */
      }
    }
    this.doc.mindRoomMetadata ??= clone(demo.mindRoomMetadata);
    if (this.doc.session && !this.account()) {
      const a = this.doc.accounts.find(
        (a) => a.id === this.doc.session?.userID,
      );
      delete this.doc.session;
      if (a?.email) this.doc.pendingRegistration = this.fromAccount(a);
    }
    const owner = this.account();
    if (appLaunch && owner) this.startAtHome(owner.id);
    this.prepareTestAccount();
    if (before !== JSON.stringify(this.doc)) await this.save(signal);
  }
  execute(
    method: string,
    params: any = {},
    expectedAccountID: string | null = null,
    signal?: AbortSignal,
    onRestoringRoute?: (page: string, preferredLanguage: Language) => void,
  ): Promise<Snapshot> {
    // Preserve the former JSON Bridge boundary: queued intents and rendered DTOs
    // must not share mutable references with the authoritative business state.
    params = clone(params);
    const run = this.tail
      .catch(() => {})
      .then(async () => {
        if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
        guardBusinessRequest(method);
        await this.read(signal);
        // A durable removal takes precedence over every login/onboarding route.
        // Never initialize demos or mutate a partly cleared document on boot.
        if (this.envelope.ownershipRemoval) {
          if (method !== "bootstrap")
            await this.removeAccount(method, params, signal);
          return clone(this.snapshot());
        }
        requireRule(
          method === "bootstrap" ||
            expectedAccountID === (this.account()?.id ?? null),
          "h5.staleAccount",
        );
        if (method.startsWith("deletion."))
          await this.removeAccount(method, params, signal);
        else if (method === "bootstrap") {
          // 首次受保护读取已确认账号。只提前提供页面类型，公开内容仍由完整快照交付。
          const owner = onRestoringRoute && this.account();
          const appLaunch = params.appLaunch === true;
          if (owner && onRestoringRoute && this.doc.schemaVersion === 1 && isLanguage(this.doc.wemuaPreferredLanguage)) {
            let page = "home";
            if (!appLaunch) {
              const nav = this.doc.h5NavigationByAccount?.[owner.id] ?? legacyNavigation(this.doc.navigationByAccount?.[owner.id]);
              page = nav.stacks?.[nav.selectedTab]?.at(-1)?.page ?? nav.selectedTab;
            }
            onRestoringRoute(page, this.doc.wemuaPreferredLanguage);
          }
          await this.initialize(signal, appLaunch);
        }
        else {
          const before = JSON.stringify(this.doc);
          await this.apply(method, params, signal);
          if (!["rooms.reload","purchase.recover","purchase.abandon"].includes(method) && before !== JSON.stringify(this.doc))
            await this.save(signal);
        }
        return clone(this.snapshot());
      });
    this.tail = run;
    return run;
  }
  private async removeAccount(method: string, p: any, signal?: AbortSignal) {
    const progress = this.envelope.ownershipRemoval;
    requireRule(
      ["deletion.begin", "deletion.continue", "deletion.ack"].includes(method),
      "deletion.inProgress",
    );
    requireRule(
      typeof p.operationID === "string" &&
        /^[\dA-F]{8}(?:-[\dA-F]{4}){3}-[\dA-F]{12}$/.test(p.operationID),
      "deletion.invalid",
    );
    const allowed =
      method === "deletion.begin"
        ? ["operationID", "password", "confirmed"]
        : ["operationID"];
    requireRule(
      Object.keys(p).every((k) => allowed.includes(k)),
      "deletion.invalid",
    );
    if (progress) {
      requireRule(progress.operationID === p.operationID, "deletion.invalid");
      if (method === "deletion.begin") return; // reconcile the same accepted operation
      requireRule(
        method !== "deletion.ack" || progress.phase === "complete",
        "deletion.inProgress",
      );
    } else {
      requireRule(method === "deletion.begin", "deletion.invalid");
      const owner = this.user();
      requireRule(p.confirmed === true, "deletion.confirmRequired");
      requireRule(
        typeof p.password === "string" && p.password.length <= 10000,
        "deletion.invalid",
      );
      requireRule(p.password.length > 0, "password.required");
      // Validate the current Vue-owned graph before authorizing any write. The
      // platform applies this same schema over private rows and old backups.
      prepareAccountRemoval(this.doc, owner);
      const verified = await this.call(
        "vault.verify",
        {
          key: owner.email,
          password: p.password,
          purpose: "removeOwnership",
          operationID: p.operationID,
        },
        signal,
      );
      requireRule(
        verified.status === "verified" && verified.userID === owner.id,
        "password.incorrect",
      );
    }
    this.envelope = await this.call(
      "storage.commit",
      {
        revision: this.envelope.revision,
        scopeID: this.envelope.scopeID,
        ownershipRemoval: {
          action: method.slice("deletion.".length),
          operationID: p.operationID,
          schemaVersion: 1,
        },
      },
      signal,
    );
    this.doc = clone(this.envelope.document);
  }
  private async apply(method: string, p: any, signal?: AbortSignal) {
    const d = this.doc;
    const text = (key: string, limit = 10_000) => {
      requireRule(
        typeof p[key] === "string" && count(p[key]) <= limit,
        "h5.invalidRequest",
      );
      return p[key] as string;
    };
    const id = (key: string) => {
      const value = text(key, 100);
      requireRule(
        /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value),
        "h5.invalidRequest",
      );
      return value.toUpperCase();
    };
    const boolean = (key: string) => {
      requireRule(typeof p[key] === "boolean", "h5.invalidRequest");
      return p[key] as boolean;
    };
    const mood = () => {
      const m = text("mood");
      requireRule(moods.includes(m));
      return m as Mood;
    };
    switch (method) {
      case "consent":
        d.wemuaEULAAccepted = boolean("accepted");
        if (d.wemuaEULAAccepted) d.eulaVersion = "2026-11-02";
        else {
          delete d.eulaVersion;
          delete d.session;
        }
        return;
      case "language": {
        const lang = text("language");
        requireRule(isLanguage(lang), "h5.invalidRequest");
        d.wemuaPreferredLanguage = lang;
        return;
      }
      case "login": {
        const email = emailKey(text("email")),
          password = text("password");
        validateCredentials(email, password, false);
        this.consent();
        const result = await this.call(
          "vault.verify",
          { key: email, password },
          signal,
        );
        requireRule(result.status !== "missing", "account.missing");
        requireRule(result.status === "verified", "password.incorrect");
        await this.read(signal);
        const a = this.doc.accounts.find((a) => a.id === result.userID);
        requireRule(a);
        if (a.profileCompleted && a.firstMoodCompleted) {
          this.doc.session = { userID: a.id };
          this.startAtHome(a.id);
          delete this.doc.pendingRegistration;
          this.doc.registrationFormActive = false;
          this.prepareTestAccount();
        } else {
          delete this.doc.session;
          this.doc.pendingRegistration = clone(
            this.doc.pendingRegistration?.verifiedUserID === a.id
              ? this.doc.pendingRegistration
              : (this.doc.registrationDrafts?.[email] ?? this.fromAccount(a)),
          );
          this.doc.pendingRegistration.resumeOnLaunch = true;
        }
        return;
      }
      case "logout": {
        const user = this.account();
        if (user) {
          delete d.navigationByAccount?.[user.id];
          delete d.h5NavigationByAccount?.[user.id];
        }
        delete d.session;
        return;
      }
      case "registration.open":
        if (d.pendingRegistration) d.pendingRegistration.resumeOnLaunch = true;
        else d.registrationFormActive = true;
        delete d.session;
        return;
      case "registration.email":
        d.registrationEmailDraft = text("email", 500);
        return;
      case "registration.begin": {
        this.consent();
        const email = emailKey(text("email")),
          password = text("password");
        validateCredentials(email, password, true);
        requireRule(
          !(await this.call("vault.exists", { key: email }, signal)).exists,
          "register.emailExists",
        );
        await this.read(signal, email);
        const current = this.doc,
          challenges = (current.verificationChallenges ??= {});
        challenges[email] ??= this.newChallenge();
        const prior =
          current.pendingRegistration?.email === email
            ? current.pendingRegistration
            : current.registrationDrafts?.[email];
        const ref = await this.call(
          "vault.prepare",
          { key: email, password },
          signal,
        );
        current.pendingRegistration =
          prior && !prior.verifiedUserID
            ? {
                ...prior,
                credentialRef: ref.credentialRef,
                stage: "code",
                resumeOnLaunch: true,
              }
            : {
                id: uuid(),
                email,
                credentialRef: ref.credentialRef,
                stage: "code",
                resumeOnLaunch: true,
                codeDraft: "",
                nickname: "",
                avatarID: starters[0],
                adultDeclaration: false,
                characterScrollOffset: 0,
              };
        current.registrationEmailDraft = email;
        current.registrationFormActive = false;
        delete current.session;
        return;
      }
      case "registration.codeDraft": {
        const pending = this.pending();
        requireRule(!pending.verifiedUserID);
        pending.codeDraft = text("code", 6)
          .replace(/[^0-9]/g, "")
          .slice(0, 6);
        return;
      }
      case "registration.resend": {
        const pending = this.pending();
        requireRule(!pending.verifiedUserID);
        requireRule(
          (this.challenge()?.resendAvailableAt ?? -Infinity) <= this.date(),
          "verify.cooldown",
        );
        (d.verificationChallenges ??= {})[pending.email] = this.newChallenge();
        pending.codeDraft = "";
        return;
      }
      case "registration.verify": {
        const pending = this.pending();
        if (pending.verifiedUserID) return;
        this.consent();
        const code = text("code", 6);
        requireRule(/^[0-9]{6}$/.test(code), "verify.incomplete");
        requireRule(
          (this.challenge()?.expiresAt ?? -Infinity) > this.date(),
          "verify.expired",
        );
        requireRule(code === this.auth.verificationCode, "verify.incorrect");
        requireRule(
          !(await this.call("vault.exists", { key: pending.email }, signal))
            .exists,
          "register.emailExists",
        );
        const userID = uuid();
        d.accounts.push({
          id: userID,
          email: pending.email,
          credentialRef: pending.credentialRef,
          nickname: "",
          avatarID: pending.avatarID,
          starterCharacterIDs: [],
          collectedCharacters: {},
          timeZoneID: this.envelope.environment.timeZoneID,
          profileCompleted: false,
          firstMoodCompleted: false,
          adultDeclaration: false,
          emailVerifiedAt: this.date(),
        });
        pending.verifiedUserID = userID;
        pending.stage = "verified";
        pending.resumeOnLaunch = true;
        pending.codeDraft = "";
        delete d.session;
        return;
      }
      case "registration.leave": {
        const page = text("page");
        requireRule(["form", "code", "verified", "profile", "weather"].includes(page));
        const pending = d.pendingRegistration;
        if (page === "form") d.registrationEmailDraft = "";
        if (pending) {
          if (page === "code") pending.codeDraft = "";
          if (page === "profile") {
            const saved = d.accounts.find(a => a.id === pending.verifiedUserID && a.profileCompleted);
            pending.nickname = saved?.nickname ?? "";
            pending.avatarID = saved?.avatarID ?? "moon_dreamer";
            pending.adultDeclaration = saved?.adultDeclaration ?? false;
            pending.characterScrollOffset = 0;
          }
          if (page === "weather") delete pending.selectedMood;
          const previousStage: Record<string, string> = { code: "form", profile: "verified", weather: "profile" };
          if (previousStage[page]) pending.stage = previousStage[page];
          pending.resumeOnLaunch = page !== "form" && page !== "verified";
        }
        d.registrationFormActive = page === "code";
        return;
      }
      case "registration.suspend":
        if (d.pendingRegistration) d.pendingRegistration.resumeOnLaunch = false;
        d.registrationFormActive = false;
        return;
      case "registration.stage": {
        const pending = this.pending(),
          stage = text("stage");
        requireRule(
          ["form", "code", "verified", "profile", "weather"].includes(stage),
          "h5.invalidRequest",
        );
        if (["form", "code"].includes(stage))
          requireRule(!pending.verifiedUserID);
        else {
          const a = d.accounts.find((a) => a.id === pending.verifiedUserID);
          requireRule(a);
          if (stage === "weather") requireRule(a.profileCompleted);
        }
        pending.stage = stage;
        pending.resumeOnLaunch = true;
        return;
      }
      case "registration.profileDraft":
      case "registration.profile": {
        const pending = this.pending(),
          a = d.accounts.find((a) => a.id === pending.verifiedUserID);
        requireRule(a);
        const name = text("nickname", 1000),
          avatarID = text("avatarID"),
          adult = boolean("adult");
        requireRule(starters.includes(avatarID));
        if (method === "registration.profile") {
          const clean = trimInput(name);
          requireRule(
            count(clean) >= 2 &&
              count(clean) <= 20 &&
              !/[\p{Cc}\p{Cf}]/u.test(clean),
            "profile.nicknameError",
          );
          requireRule(adult, "profile.adultError");
          this.consent();
          a.nickname = clean;
          a.avatarID = avatarID;
          a.adultDeclaration = true;
          a.profileCompleted = true;
          pending.stage = "weather";
          pending.nickname = clean;
        } else pending.nickname = name;
        pending.avatarID = avatarID;
        pending.adultDeclaration = adult;
        if (p.scrollOffset !== undefined) {
          requireRule(Number.isFinite(p.scrollOffset), "h5.invalidRequest");
          pending.characterScrollOffset = Math.max(0, p.scrollOffset);
        }
        return;
      }
      case "registration.mood": {
        const pending = this.pending();
        requireRule(pending.verifiedUserID);
        pending.selectedMood = mood();
        return;
      }
      case "registration.finish": {
        const pending = this.pending(),
          a = d.accounts.find((a) => a.id === pending.verifiedUserID);
        this.consent();
        requireRule(
          a &&
            a.profileCompleted &&
            a.adultDeclaration &&
            pending.adultDeclaration &&
            trimInput(pending.nickname) === a.nickname &&
            pending.avatarID === a.avatarID,
        );
        requireRule(pending.selectedMood);
        a.firstMood = pending.selectedMood;
        a.firstMoodAt = this.date();
        a.firstMoodCompleted = true;
        a.starterCharacterIDs = [...starters];
        this.upsertMood(a.firstMood, a);
        d.session = { userID: a.id };
        this.startAtHome(a.id);
        delete d.pendingRegistration;
        delete d.registrationEmailDraft;
        d.registrationFormActive = false;
        return;
      }
    }
    const user = this.user();
    if(method==='notifications.set'){setNotificationPreference(user,p);return;}
    if(method.startsWith('feedback.')){feedbackIntent(user,method,p,this.date());return;}
    if(method==='characters.use'){useCharacter(d,user,p);return;}
    if(['purchase.recover','purchase.abandon'].includes(method)){
      requireRule(p && typeof p === 'object' && !Array.isArray(p), 'purchase.invalid');
      const generalRecovery = method === 'purchase.recover' && Object.keys(p).length === 0;
      const targetedRequest = Object.keys(p).length === 1 && Object.hasOwn(p, 'intentID') &&
        typeof p.intentID === 'string' && /^[\dA-F]{8}(-[\dA-F]{4}){3}-[\dA-F]{12}$/.test(p.intentID);
      requireRule(generalRecovery || targetedRequest, 'purchase.invalid');
      await this.call(method==='purchase.recover'?'iap.recover':'iap.abandon',p,signal);
      // Trust only the next scoped storage envelope, never caller-supplied
      // outcome fields or a response that raced an account switch.
      await this.read(signal);requireRule(this.account()?.id===user.id,'h5.staleAccount');
      requireRule(!this.envelope.purchaseResultsError,'purchase.loadFailed');
      purchaseSnapshot(this.doc,user.id,this.envelope.purchaseResults);return;
    }
    if(method.startsWith('purchase.')){requireRule(!this.envelope.purchaseResultsError,'purchase.loadFailed');purchaseIntent(d,user,method,p,this.clock(),this.envelope.purchaseResults);return;}
    if(method.startsWith('secrets.')){skySecretsIntent(d,user,method,p,this.financialNow(user),this.drawTicket);return;}
    if(method.startsWith('direct.location.')){
      directLocationIntent(d,user,method,p,this.date(),this.envelope.unavailableUserIDs);return;
    }
    if (method.startsWith('direct.expression.')) {
      directExpressionIntent(d,user,method,p,this.date(),this.envelope.unavailableUserIDs);return;
    }
    if (method.startsWith('direct.voice.')) {
      const current=d.directByAccount?.[user.id]?.voiceEditors?.[p.conversationID];
      const previous=current?clone(current):undefined;
      const audio=directVoiceIntent(d,user,method,p,this.date(),this.envelope.unavailableUserIDs);
      if (['direct.voice.useEditor','direct.voice.sendEditor','direct.voice.saveEditor','direct.voice.discardEditor'].includes(method)) await this.verifyVoiceEditorTransition(previous,method,p,signal);
      if(audio)validateAudioProof([audio],await this.call('media.inspect',{ids:voiceMediaIDs(audio)},signal));
      return;
    }
    if (method.startsWith('direct.photo.')) {
      const context=directPhotoContext(d,user,method,p,this.envelope.unavailableUserIDs);
      let proof:PhotoProof|undefined;
      if(!context.previous){
        if(method==='direct.photo.sendSelected'||method==='direct.photo.resolve'&&context.selection)proof=await this.call('media.inspect',{operationID:context.operationID},signal);
        if(method==='direct.photo.cancel'&&context.selection)await this.call('media.cancel',{operationID:context.operationID},signal);
        if(method==='direct.photo.send'&&context.selection?.mediaID)proof=await this.call('media.inspect',{ids:[context.selection.mediaID]},signal);
      }
      directPhotoIntent(d,user,method,p,this.date(),proof,this.envelope.unavailableUserIDs);return;
    }
    if (method.startsWith('direct.')) {
      directIntent(d,user,method,p,this.date(),this.envelope.unavailableUserIDs);
      return;
    }
    if (method === 'profile.save') { saveProfile(user,p); return; }
    if (method === "connections.video") {
      videoEntryIntent(d, user, p, this.envelope.unavailableUserIDs);
      return;
    }
    if (method === "connections.follow") {
      followIntent(d, user, p, this.envelope.unavailableUserIDs);
      return;
    }
    if (method.startsWith("chat.")) {
      let proof: PhotoProof | undefined;
      if (
        ["chat.photo.resolve", "chat.photo.cancel", "chat.photo.send", "chat.photo.sendSelected"].includes(
          method,
        )
      ) {
        roomChatState(d, user.id);
        const fromPicker = method === "chat.photo.sendSelected";
        const context = roomPhotoContext(d, user, p, fromPicker);
        if (!context.previous) {
          if (fromPicker || (method === "chat.photo.resolve" && context.selection))
            proof = await this.call(
              "media.inspect",
              { operationID: context.operationID },
              signal,
            );
          if (method === "chat.photo.cancel" && context.selection)
            await this.call(
              "media.cancel",
              { operationID: context.operationID },
              signal,
            );
          if (method === "chat.photo.send" && context.selection?.mediaID)
            proof = await this.call(
              "media.inspect",
              { ids: [context.selection.mediaID] },
              signal,
            );
        }
      }
      const previousEditor = ['chat.voice.useEditor','chat.voice.sendEditor','chat.voice.discardEditor','chat.voice.saveEditor'].includes(method)
        ? roomChatState(d,user.id)?.voiceEditors?.[typeof p.roomID === 'string' ? p.roomID.toUpperCase() : ''] : undefined;
      const currentEditor = previousEditor ? clone(previousEditor) : undefined;
      const audio = roomChatIntent(
        d,
        user,
        method,
        p,
        this.date(),
        restrictedUserIDs(d, user.id, this.envelope.unavailableUserIDs),
        proof,
      );
      if (['chat.voice.useEditor','chat.voice.sendEditor','chat.voice.discardEditor','chat.voice.saveEditor'].includes(method)) await this.verifyVoiceEditorTransition(currentEditor,method,p,signal);
      if (audio) validateAudioProof([audio], await this.call('media.inspect', { ids: voiceMediaIDs(audio) }, signal));
      return;
    }
    if (method.startsWith("publishing.")) {
      const draft = d.publishingByAccount?.[user.id]?.draft,
        previousIDs = draft?.photoMediaIDs ?? [];
      const alreadyPublished = d.community!.posts.some(
        (post) =>
          post.submissionID === p.submissionID && post.authorID === user.id,
      );
      publishingIntent(d, user, method, p, this.date());
      const ids =
        method === "publishing.save"
          ? (
              d.publishingByAccount?.[user.id]?.draft?.photoMediaIDs ?? []
            ).filter((id) => !previousIDs.includes(id))
          : method === "publishing.submit" && !alreadyPublished
            ? previousIDs
            : [];
      if (ids.length) {
        const result = await this.call("media.inspect", { ids }, signal);
        requireRule(
          Array.isArray(result.items) &&
            result.items.length === ids.length &&
            result.items.every(
              (item: any, index: number) =>
                item.id === ids[index] &&
                item.width > 0 &&
                item.height > 0 &&
                Math.max(item.width, item.height) <= photoPolicy.maxDimension &&
                item.bytes > 0 &&
                item.bytes <= photoPolicy.maxBytes &&
                item.mime === "image/jpeg",
            ),
          "media.missing",
        );
      }
      return;
    }
    if (method === "weather.save") {
      this.upsertMood(mood(), user);
      return;
    }
    if (method === "navigation.save") {
      validateNavigation(p as Navigation);
      (d.h5NavigationByAccount ??= {})[user.id] = clone(p);
      return;
    }
    if (method === "rooms.reload") {
      validateDirectory(d.roomDirectory);
      if (p.recommendations)
        requireRule(d.mindRoomMetadata?.version === 1, "rooms.loadFailed");
      return;
    }
    if (method.startsWith("safety.")) {
      safetyIntent(
        d,
        user,
        method,
        p,
        this.date(),
        this.envelope.unavailableUserIDs,
      );
      return;
    }
    if (method.startsWith("moment.")) {
      const community = d.community!,
        postID = id("postID"),
        post = community.posts.find((p) => p.id === postID);
      if (method === "moment.delete") {
        if (!post) return;
        requireRule(post.authorID === user.id, "moment.missing");
        community.posts = community.posts.filter(item => item.id !== postID);
        community.replies = community.replies.filter(reply => reply.postID !== postID);
        community.likes = community.likes.filter(like => like.postID !== postID);
        community.votes = community.votes.filter(vote => vote.postID !== postID);
        for (const key of Object.keys(community.replyDrafts)) {
          if (key.endsWith(":" + postID)) delete community.replyDrafts[key];
        }
        const publishing = d.publishingByAccount?.[user.id];
        if (publishing?.receipt?.postID === postID) delete publishing.receipt;
        const navigation = d.h5NavigationByAccount?.[user.id] ?? legacyNavigation(d.navigationByAccount?.[user.id]);
        for (const tab of Object.keys(navigation.stacks) as (keyof Navigation["stacks"])[]) {
          const stack = navigation.stacks[tab];
          if (!stack?.some(route => route.page === "moment" && route.id === postID)) continue;
          navigation.stacks[tab] = stack.filter(route => route.page !== "moment" || route.id !== postID);
          (d.h5NavigationByAccount ??= {})[user.id] = navigation;
        }
        return;
      }
      if (method === "moment.deleteReply") {
        const replyID = id("replyID");
        const reply = community.replies.find(item => item.id === replyID);
        if (!reply) return;
        requireRule(reply.authorID === user.id && reply.postID === postID, "moment.missing");
        if (reply.deleted) return;
        // 清除实际正文，并保留提交 ID，防止迟到的发送重试恢复评论。
        reply.body = { en: "", th: "" };
        reply.deleted = true;
        return;
      }
      requireRule(post);
      requireRule(
        !restrictedUserIDs(d, user.id, this.envelope.unavailableUserIDs).has(
          post.authorID,
        ),
        "safety.unavailable",
      );
      if (method === "moment.like") {
        const index = community.likes.findIndex(
          (l) => l.postID === postID && l.userID === user.id,
        );
        if (index >= 0) community.likes.splice(index, 1);
        else community.likes.push({ postID, userID: user.id });
        return;
      }
      const key = user.id + ":" + postID;
      if (method === "moment.draft") {
        const body = text("text", 5000);
        community.replyDrafts[key] = {
          text: body,
          submissionID: community.replyDrafts[key]?.submissionID ?? uuid(),
        };
        return;
      }
      if (method === "moment.reply") {
        const submissionID = id("submissionID"),
          previous = community.replies.find((r) => r.id === submissionID);
        if (previous) {
          requireRule(
            previous.authorID === user.id && previous.postID === postID,
            "moment.replyInvalid",
          );
          requireRule(!previous.deleted, "moment.missing");
          return;
        }
        const body = trimInput(text("text", 5000));
        requireRule(body && count(body) <= 500, "moment.replyInvalid");
        community.replies.push({
          id: submissionID,
          postID,
          authorID: user.id,
          body: { en: body, th: body },
          createdAt: this.date(),
        });
        delete community.replyDrafts[key];
        return;
      }
      if (method === "moment.vote") {
        requireRule(
          post.poll &&
            post.poll.options.length === 2 &&
            Number.isInteger(p.option) &&
            [0, 1].includes(p.option),
        );
        requireRule(
          !community.votes.some(
            (v) => v.postID === postID && v.userID === user.id,
          ),
          "moment.alreadyVoted",
        );
        requireRule(this.date() < post.poll.closesAt, "moment.pollClosed");
        community.votes.push({ postID, userID: user.id, option: p.option });
        return;
      }
    }
    if (method.startsWith("mind.")) {
      const testID = text("testID", 100),
        test = catalog.find((t) => t.id === testID);
      requireRule(test);
      const records = ((d.mindTests ??= {
          recordsByAccount: {},
        }).recordsByAccount[user.id] ??= {}),
        record: RawRecord = records[testID] ?? {};
      if (method === "mind.begin") {
        if (!boolean("restart") && record.active) {
          requireRule(record.active.version === version);
          return;
        }
        requireRule(p.restart || !record.latest);
        records[testID] = {
          ...record,
          active: {
            id: uuid(),
            userID: user.id,
            testID,
            version,
            answers: {},
            questionIndex: 0,
            createdAt: this.date(),
            updatedAt: this.date(),
          },
        };
        return;
      }
      const attemptID = id("attemptID");
      if (method === "mind.complete" && record.latest?.attemptID === attemptID)
        return;
      const attempt = record.active;
      requireRule(
        attempt &&
          attempt.id === attemptID &&
          attempt.userID === user.id &&
          attempt.version === version,
      );
      if (method === "mind.progress") {
        requireRule(
          p.answers &&
            typeof p.answers === "object" &&
            !Array.isArray(p.answers) &&
            Number.isInteger(p.questionIndex) &&
            p.questionIndex >= 0 &&
            p.questionIndex < 4 &&
            Object.entries(p.answers).every(([q, a]) =>
              test.questions.some(
                (v) => v.id === q && v.options.some((o) => o.id === a),
              ),
            ),
        );
        if (
          JSON.stringify(attempt.answers) !== JSON.stringify(p.answers) ||
          attempt.questionIndex !== p.questionIndex
        ) {
          attempt.answers = clone(p.answers);
          attempt.questionIndex = p.questionIndex;
          attempt.updatedAt = this.date();
        }
        records[testID] = record;
        return;
      }
      if (method === "mind.complete") {
        const result = score(test, attempt.answers);
        records[testID] = {
          latest: {
            attemptID,
            userID: user.id,
            testID,
            version,
            answers: clone(attempt.answers),
            ...result,
            completedAt: this.date(),
          },
        };
        return;
      }
    }
    requireRule(false, "h5.unsupported");
  }
  private snapshot(): Snapshot {
    const d = this.doc,
      a = this.account(),
      pending = d.pendingRegistration,
      challenge = pending
        ? d.verificationChallenges?.[pending.email]
        : undefined;
    const result: Snapshot = {
      route: this.envelope.ownershipRemoval
        ? "accountRemoval"
        : !d.wemuaEULAAccepted
          ? "welcome"
          : pending?.resumeOnLaunch
            ? pending.stage
            : d.registrationFormActive
              ? "form"
              : a
                ? "account"
                : "welcome",
      now: this.clock(),
      language: d.wemuaPreferredLanguage,
      consent: d.wemuaEULAAccepted,
      account: null,
      pending: pending
        ? {
            id: pending.id,
            email: pending.email,
            stage: pending.stage,
            codeDraft: pending.codeDraft,
            nickname: pending.nickname,
            avatarID: pending.avatarID,
            adult: pending.adultDeclaration,
            characterScrollOffset: pending.characterScrollOffset,
            mood: pending.selectedMood ?? null,
            resendAt: challenge ? millis(challenge.resendAvailableAt) : 0,
            expiresAt: challenge ? millis(challenge.expiresAt) : 0,
          }
        : null,
      emailDraft: d.registrationEmailDraft ?? "",
      navigation: null,
      posts: [],
      rooms: [],
      topics: [],
      tests: [],
      mindRecords: {},
      dimensions: {},
    };
    if (this.envelope.ownershipRemoval) {
      result.ownershipRemoval = clone(this.envelope.ownershipRemoval);
      result.pending = null;
      result.emailDraft = "";
      return result;
    }
    if (!a) return result;
    result.account = {
      id: a.id,
      email: a.email,
      nickname: a.nickname,
      avatarID: a.avatarID,
      avatar: avatar(a.avatarID),
      starterCharacterIDs: a.starterCharacterIDs,
      collectedCharacters: a.collectedCharacters,
      timeZoneID: a.timeZoneID,
      interestIDs: a.publicProfile?.interestIDs ?? a.interestIDs ?? [],
      publicProfile: a.publicProfile ? clone(a.publicProfile) : undefined,
    };
    try{result.account.notificationPreferences=notificationPreferences(a);}
    catch{result.account.notificationPreferencesError=true;}
    try{result.account.feedback=feedbackSnapshot(a);}catch{result.account.feedbackError=true;}
    if(d.skySecretsByAccount!==undefined||d.coinCreditsByAccount!==undefined){
      try{result.skySecrets=skySecretsSnapshot(d,a,this.financialNow(a));}
      catch{result.skySecretsError=true;}
    }
    if(d.purchaseIntentsByAccount!==undefined){
      try{requireRule(!this.envelope.purchaseResultsError,'purchase.loadFailed');result.purchases=purchaseSnapshot(d,a.id,this.envelope.purchaseResults);}
      catch{result.purchasesError=true;}
    }
    result.todayMood =
      d.moodRecords
        ?.filter(
          (r) =>
            r.userID === a.id &&
            r.dayKey === dayKey(this.clock(), a.timeZoneID),
        )
        .at(-1)?.mood ?? null;
    const navigation =
      d.h5NavigationByAccount?.[a.id] ??
      legacyNavigation(d.navigationByAccount?.[a.id]);
    const reports = d.socialSafetyByAccount?.[a.id]?.reports ?? [];
    const stacks = Object.fromEntries(Object.entries(navigation.stacks).map(([tab, routes]) => [
      tab,
      routes?.filter(route => route.page !== "report" || !reports.some(report => matchesReport(route, report))),
    ]));
    result.navigation = { ...navigation, stacks, offsets: boundedScrollOffsets(navigation) };
    const c = d.community!;
    const restricted = restrictedUserIDs(
      d,
      a.id,
      this.envelope.unavailableUserIDs,
    );
    try { result.profiles = connectionProfiles(d, a.id, this.envelope.unavailableUserIDs); }
    catch { result.profiles = []; result.profileError = true; }
    try { result.direct = directSnapshot(d,a.id,this.envelope.unavailableUserIDs); }
    catch { result.directError = true; }
    const author = (id: string) => {
      const account = d.accounts.find((a) => a.id === id),
        demo = c.authors.find((a) => a.id === id);
      return {
        name:
          account ? accountNickname(account) : (originalText(demo?.name) || "Wemua"),
        avatar: account
          ? avatar(account.avatarID)
          : (demo?.avatarAsset ?? "AvatarCloud"),
        character: account?.avatarID ?? demo?.characterID ?? "cloud_friend",
      };
    };
    const publishing = d.publishingByAccount?.[a.id];
    result.publishing = publishing ? clone(publishing) : {};
    if (result.publishing.draft) {
      result.publishing.draft.createdAt = millis(
        result.publishing.draft.createdAt,
      );
      result.publishing.draft.updatedAt = millis(
        result.publishing.draft.updatedAt,
      );
    }
    if (result.publishing.receipt)
      result.publishing.receipt.createdAt = millis(
        result.publishing.receipt.createdAt,
      );
    const safety = d.socialSafetyByAccount?.[a.id];
    result.safety = {
      blockedUsers: (safety?.blocks ?? []).map((b) => ({
        id: b.userID,
        name: author(b.userID).name,
        avatar: author(b.userID).avatar,
        characterAsset:characterBodyAsset(author(b.userID).character),
        createdAt: millis(b.createdAt),
      })),
      reports: clone(safety?.reports ?? []).map((r) => ({
        ...r,
        createdAt: millis(r.createdAt),
      })),
    };
    result.posts = [...c.posts]
      .filter((p) => !restricted.has(p.authorID) && !isRetiredPhoto(p, d))
      .sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id))
      .map((p) => {
        const { voice: _voice, ...moment } = p;
        const who = author(p.authorID),
          votes = c.votes.filter((v) => v.postID === p.id),
          counts = [0, 1].map(
            (i) => votes.filter((v) => v.option === i).length,
          ),
          total = counts[0] + counts[1],
          first = total ? Math.round((counts[0] * 100) / total) : 0;
        return {
          ...moment,
          ...feedDemoPresentation(p, d),
          createdAt: millis(p.createdAt),
          topic: momentTopics.find((t) => t.id === p.topicID)?.title ?? p.topic,
          authorName: who.name,
          avatar: who.avatar,
          characterAsset:characterBodyAsset(who.character),
          poll: p.poll
            ? { ...p.poll, closesAt: millis(p.poll.closesAt) }
            : undefined,
          liked: c.likes.some((l) => l.postID === p.id && l.userID === a.id),
          likeCount: c.likes.filter((l) => l.postID === p.id).length,
          vote: votes.find((v) => v.userID === a.id)?.option ?? null,
          counts,
          percentages: total ? [first, 100 - first] : [0, 0],
          following: result.profiles?.find(profile => profile.id === p.authorID)?.following ?? false,
          replies: c.replies
            .filter((r) => r.postID === p.id && !r.deleted && !restricted.has(r.authorID))
            .sort((a, b) => a.createdAt - b.createdAt)
            .map((r) => ({
              ...r,
              createdAt: millis(r.createdAt),
              authorName: author(r.authorID).name,
              avatar: author(r.authorID).avatar,
            })),
          draft: c.replyDrafts[a.id + ":" + p.id],
        };
      });
    try {
      const directory = validateDirectory(d.roomDirectory),
        known = new Set([
          ...d.accounts.map((a) => a.id),
          ...c.authors.map((a) => a.id),
        ]);
      result.rooms = directory.rooms.map((r) => ({
        ...r,
        joined: r.memberIDs.includes(a.id),
        members: new Set(r.memberIDs.filter((id) => known.has(id))).size,
        weatherAsset: weather(r.mood),
      }));
      result.roomError = false;
    } catch {
      result.roomError = true;
    }
    result.topics = d.roomDirectory?.topics ?? [];
    try {
      const chats = d.roomChats;
      requireRule(
        chats?.version === 1 && Array.isArray(chats.messages),
        "chat.loadFailed",
      );
      requireRule(
        new Set(chats.messages.map((m) => m.id)).size ===
          chats.messages.length &&
          chats.messages.every(
            (m) =>
              typeof m.id === "string" &&
              typeof m.roomID === "string" &&
              typeof m.authorID === "string" &&
              Number.isFinite(m.createdAt) &&
              ((m.kind === "text" &&
                typeof m.body?.en === "string" &&
                typeof m.body?.th === "string") ||
                (m.kind === "photo" &&
                  Array.isArray(m.photoMediaIDs) &&
                  m.photoMediaIDs.length === 1 &&
                  m.photoMediaIDs.every(
                    (id) =>
                      typeof id === "string" &&
                      /^[\dA-F]{8}(-[\dA-F]{4}){3}-[\dA-F]{12}$/.test(id),
                  )) ||
                (m.kind === "expression" && isExpression(m.emojiID)) ||
                (m.kind === "location" && isSharedLocation(m.location)) ||
                (m.kind === "voice" && isPublishedVoice(m.voice))),
          ),
        "chat.loadFailed",
      );
      const own = roomChatState(d, a.id);
      const messages = [...chats.messages]
        .filter((m) => !restricted.has(m.authorID) && result.rooms.some((r) => r.id === m.roomID))
        .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id))
        .map((m) => ({
          id: m.id,
          roomID: m.roomID,
          authorID: m.authorID,
          kind: m.kind,
          own: m.authorID === a.id,
          hidden: false,
          createdAt: millis(m.createdAt),
          ...(m.kind === "text"
                  ? { body: m.body }
                  : m.kind === "expression"
                    ? { emojiID: m.emojiID }
                    : m.kind === "voice"
                      ? { voice: clone(m.voice) }
                    : m.kind === "location"
                      ? { location: clone(m.location) }
                    : { photoMediaIDs: clone(m.photoMediaIDs) }),
          name: author(m.authorID).name,
          avatar: avatar(author(m.authorID).character),
        }));
      result.roomChat = {
        messages,
        drafts: clone(own?.drafts ?? {}),
        photoSelections: clone(own?.photoSelections ?? {}),
        expressionSelections: clone(own?.expressionSelections ?? {}),
        locationSelections: clone(own?.locationSelections ?? {}),
        voiceSelections: clone(own?.voiceSelections ?? {}),
        voiceEditors: clone(own?.voiceEditors ?? {}),
        dismissedPrompts: clone(own?.dismissedPrompts ?? []),
        conversations: result.rooms
          .filter((r) => r.joined)
          .map((r) => {
            const rows = messages.filter((m) => m.roomID === r.id && !m.hidden),
              last = rows.at(-1),
              read = own?.readIDs[r.id] ?? [];
            return {
              roomID: r.id,
              unread: rows.filter((m) => !m.own && !read.includes(m.id)).length,
              latestID: last?.id,
              updatedAt: last?.createdAt ?? 0,
            };
          })
          .sort(
            (a, b) =>
              b.updatedAt - a.updatedAt || a.roomID.localeCompare(b.roomID),
          ),
      };
      result.roomChatError = false;
    } catch {
      result.roomChatError = true;
    }
    result.recommendationMetadata = d.mindRoomMetadata ?? null;
    result.tests = catalog;
    result.dimensions = dimensions;
    result.mindRecords = Object.fromEntries(
      Object.entries(d.mindTests?.recordsByAccount[a.id] ?? {}).map(
        ([key, r]) => [
          key,
          {
            ...r,
            latest: r.latest
              ? { ...r.latest, completedAt: millis(r.latest.completedAt) }
              : undefined,
          },
        ],
      ),
    );
    return result;
  }
}
