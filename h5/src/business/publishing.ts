import {photoPolicy} from "./photoPolicy";
import topics from "../data/moment-topics.json" with { type: "json" };
import { requestID } from "../services/bridge";
import {
  count,
  dayKey,
  millis,
  moods,
  requireRule,
  trimInput,
  validateNavigation,
} from "./rules";
import type {
  Document,
  RawAccount,
  PublishingDraft,
  PublishingRecord,
  PollFields,
} from "./models";
import type { Navigation } from "../services/state";
export const momentTopics = topics;
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const tabs = ["home", "plaza", "messages", "me"] as const;
const id = () => requestID().toUpperCase();
const bounded = (value: unknown, max: number) => {
  requireRule(
    typeof value === "string" && count(value) <= max,
    "publishing.invalidDraft",
  );
  return value as string;
};
function pollFields(value: any): PollFields | null {
  if (value === null) return null;
  requireRule(
    value && Array.isArray(value.options) && value.options.length === 2,
    "publishing.pollInvalid",
  );
  return {
    question: bounded(value.question, 1000),
    options: [bounded(value.options[0], 1000), bounded(value.options[1], 1000)],
  };
}
export function validPoll(poll: PollFields | null) {
  return (
    !!poll &&
    !!trimInput(poll.question) &&
    count(trimInput(poll.question)) <= 100 &&
    poll.options.every((v) => !!trimInput(v) && count(trimInput(v)) <= 50) &&
    trimInput(poll.options[0])
      .normalize("NFKC")
      .replace(/\s+/gu, " ")
      .toLowerCase() !==
      trimInput(poll.options[1])
        .normalize("NFKC")
        .replace(/\s+/gu, " ")
        .toLowerCase()
  );
}
export function canPublish(
  draft: Pick<PublishingDraft, "body" | "poll" | "mood" | "photoMediaIDs">,
  options: { requireMood?: boolean } = {},
) {
  return (
    count(draft.body) <= 500 &&
    (options.requireMood === false || !!draft.mood) &&
    ((draft.photoMediaIDs?.length??0) <= photoPolicy.maxCount && new Set(draft.photoMediaIDs??[]).size === (draft.photoMediaIDs?.length??0)) &&
    !(draft.poll && draft.photoMediaIDs?.length) &&
    (draft.poll ? validPoll(draft.poll) : !!trimInput(draft.body) || !!draft.photoMediaIDs?.length)
  );
}
function newDraft(
  doc: Document,
  user: RawAccount,
  now: number,
): PublishingDraft {
  const nav = doc.h5NavigationByAccount?.[user.id];
  const mood =
    doc.moodRecords
      ?.filter(
        (r) =>
          r.userID === user.id &&
          r.dayKey === dayKey(millis(now), user.timeZoneID),
      )
      .at(-1)?.mood ?? null;
  return {
    id: id(),
    submissionID: id(),
    revision: 0,
    sourceTab: nav?.selectedTab ?? "home",
    body: "",
    mood,
    photoMediaIDs: [],
    topicID: null,
    topicEditorID: null,
    poll: null,
    pollEditor: null,
    editorPage: "main",
    topicQuery: "",
    createdAt: now,
    updatedAt: now,
  };
}
function returnNavigation(
  doc: Document,
  user: RawAccount,
  source: PublishingDraft["sourceTab"],
  mine = false,
) {
  const nav: Navigation = clone(
    doc.h5NavigationByAccount?.[user.id] ?? {
      selectedTab: source,
      directory: "room",
      feed: "forYou",
      stacks: {},
      offsets: {},
      search: {},
    },
  );
  for (const tab of tabs)
    if (nav.stacks[tab])
      nav.stacks[tab] = nav.stacks[tab]!.filter((r) => r.page !== "compose");
  nav.selectedTab = mine ? "me" : source;
  if (mine) nav.stacks.me = [{ page: "myMoments" }];
  validateNavigation(nav);
  (doc.h5NavigationByAccount ??= {})[user.id] = nav;
}
/** All product rules run before one storage commit; no animation or view callback creates posts. */
export function publishingIntent(
  doc: Document,
  user: RawAccount,
  method: string,
  p: any,
  now: number,
) {
  const records = (doc.publishingByAccount ??= {}),
    record: PublishingRecord = (records[user.id] ??= {});
  if (method === "publishing.open") {
    if (!record.draft && !record.receipt)
      record.draft = newDraft(doc, user, now);
    return;
  }
  if (method === "publishing.finish") {
    requireRule(p.destination === "mine" || p.destination === "source");
    if (!record.receipt) return;
    returnNavigation(
      doc,
      user,
      record.receipt.sourceTab,
      p.destination === "mine",
    );
    delete record.receipt;
    return;
  }
  if (method === "publishing.submit") {
    const existing = doc.community!.posts.find(
      (post) =>
        post.submissionID === p.submissionID && post.authorID === user.id,
    );
    if (existing) {
      requireRule(
        !record.draft || record.draft.id === p.draftID,
        "publishing.stale",
      );
      record.receipt ??= {
        draftID: p.draftID,
        submissionID: p.submissionID,
        postID: existing.id,
        sourceTab: record.draft?.sourceTab ?? "home",
        createdAt: existing.createdAt,
      };
      if (record.draft?.id === p.draftID) delete record.draft;
      return;
    }
  }
  const draft = record.draft;
  requireRule(draft && draft.id === p.draftID, "publishing.stale");
  if (method === "publishing.restart") {
    record.draft = newDraft(doc, user, now);
    return;
  }
  if (method === "publishing.leave") {
    requireRule(typeof p.discard === "boolean");
    returnNavigation(doc, user, draft.sourceTab);
    if (p.discard) delete record.draft;
    return;
  }
  if (method === "publishing.save") {
    requireRule(p.revision === draft.revision, "publishing.stale");
    const f = p.fields;
    requireRule(
      f &&
        Object.keys(f).every((k) =>
          [
            "body",
            "mood",
            "topicID",
            "photoMediaIDs",
            "voiceDraft",
            "voiceEditor",
            "topicEditorID",
            "poll",
            "pollEditor",
            "editorPage",
            "topicQuery",
          ].includes(k),
        ),
      "publishing.invalidDraft",
    );
    requireRule(f.mood === null || moods.includes(f.mood), "mood.required");
    requireRule(
      f.topicID === null || topics.some((t) => t.id === f.topicID),
      "publishing.topicMissing",
    );
    requireRule(
      f.topicEditorID === null || topics.some((t) => t.id === f.topicEditorID),
      "publishing.topicMissing",
    );
    requireRule(["main", "topic", "poll"].includes(f.editorPage) && f.voiceDraft == null && f.voiceEditor == null, "publishing.invalidDraft");
    const photoMediaIDs = f.photoMediaIDs ?? draft.photoMediaIDs ?? [];
    requireRule(Array.isArray(photoMediaIDs) && photoMediaIDs.length<=photoPolicy.maxCount && photoMediaIDs.every((id:unknown)=>typeof id==='string'&&/^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/.test(id)) && new Set(photoMediaIDs).size===photoMediaIDs.length,"media.photoLimit");
    requireRule(!(photoMediaIDs.length && f.poll), "media.mutuallyExclusive");
    const next = {
      photoMediaIDs: [...photoMediaIDs],
      body: bounded(f.body, 10000),
      mood: f.mood,
      topicID: f.topicID,
      topicEditorID: f.topicEditorID,
      poll: pollFields(f.poll),
      pollEditor: pollFields(f.pollEditor),
      editorPage: f.editorPage,
      topicQuery: bounded(f.topicQuery, 500),
    };
    if (
      Object.entries(next).some(
        ([key, value]) =>
          JSON.stringify(draft[key as keyof PublishingDraft]) !==
          JSON.stringify(value),
      )
    )
      Object.assign(draft, next, {
        revision: draft.revision + 1,
        updatedAt: now,
      });
    return;
  }
  if (method === "publishing.submit") {
    requireRule(
      draft.submissionID === p.submissionID && p.revision === draft.revision,
      "publishing.stale",
    );
    requireRule(count(draft.body) <= 500, "publishing.bodyLimit");
    requireRule((draft.photoMediaIDs?.length??0)<=photoPolicy.maxCount && new Set(draft.photoMediaIDs??[]).size===(draft.photoMediaIDs?.length??0),"media.photoLimit");
    requireRule(!(draft.poll && draft.photoMediaIDs?.length), "media.mutuallyExclusive");
    requireRule(draft.mood, "mood.required");
    requireRule(
      draft.poll ? validPoll(draft.poll) : !!trimInput(draft.body) || !!draft.photoMediaIDs?.length,
      draft.poll ? "publishing.pollInvalid" : "publishing.empty",
    );
    requireRule(
      !draft.topicID || topics.some((t) => t.id === draft.topicID),
      "publishing.topicMissing",
    );
    const poll = draft.poll
      ? {
          question: {
            en: trimInput(draft.poll.question),
            th: trimInput(draft.poll.question),
          },
          options: draft.poll.options.map((v) => ({
            en: trimInput(v),
            th: trimInput(v),
          })),
          closesAt: now + 86400,
        }
      : undefined;
    const postID = draft.submissionID;
    doc.community!.posts.unshift({
      id: postID,
      submissionID: draft.submissionID,
      authorID: user.id,
      body: { en: draft.body, th: draft.body },
      mood: draft.mood,
      topicID: draft.topicID ?? undefined,
      createdAt: now,
      photoAssets: [],
      photoMediaIDs: clone(draft.photoMediaIDs??[]),
      poll,
    });
    record.receipt = {
      postID,
      draftID: draft.id,
      submissionID: draft.submissionID,
      sourceTab: draft.sourceTab,
      createdAt: now,
    };
    delete record.draft;
    return;
  }
  requireRule(false, "h5.unsupported");
}
