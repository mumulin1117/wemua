import type { Document, RawAccount, RoomChatPrivate } from "./models";
import { isRoomVoiceEditing } from "./roomVoiceEditors";
import { isRoomVoiceSelection, roomVoiceIntent } from "./roomVoices";
import { count, requireRule, trimInput } from "./rules";
import { roomPhotoIntent, type PhotoProof } from "./roomPhotos";
import { isExpression, roomExpressionIntent } from "./roomExpressions";
import { isSharedLocation, roomLocationIntent } from "./roomLocations";
export const chatLimit = 500;
const uuid = (v: unknown) => {
  requireRule(
    typeof v === "string" &&
      /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(v),
    "chat.invalid",
  );
  return v.toUpperCase();
};
const validID = (v: unknown) =>
  typeof v === "string" && /^[\dA-F]{8}(-[\dA-F]{4}){3}-[\dA-F]{12}$/.test(v);
const record = (v: unknown): v is Record<string, any> =>
  !!v && typeof v === "object" && !Array.isArray(v);
/** Corrupt private state must remain recoverable, never silently reset. */
export function roomChatState(
  doc: Document,
  id: string,
): RoomChatPrivate | undefined {
  const map = doc.roomChatByAccount;
  requireRule(map === undefined || record(map), "chat.loadFailed");
  const state = map?.[id];
  if (state === undefined) return;
  requireRule(
    record(state) &&
      record(state.drafts) &&
      record(state.readIDs) &&
      Array.isArray(state.dismissedPrompts),
    "chat.loadFailed",
  );
  requireRule(
    state.photoSelections === undefined ||
      (record(state.photoSelections) &&
        Object.entries(state.photoSelections).every(
          ([room, selection]) =>
            validID(room) &&
            record(selection) &&
            validID(selection.mediaOperationID) &&
            (selection.mediaID === undefined || validID(selection.mediaID)),
        )),
    "chat.loadFailed",
  );
  requireRule(
    state.expressionSelections === undefined ||
      (record(state.expressionSelections) &&
        Object.entries(state.expressionSelections).every(
          ([room, selection]) =>
            validID(room) &&
            record(selection) &&
            validID(selection.submissionID) &&
            isExpression(selection.emojiID),
        )),
    "chat.loadFailed",
  );
  requireRule(state.voiceEditors === undefined || (record(state.voiceEditors) && Object.entries(state.voiceEditors).every(([room,s]) => validID(room) && isRoomVoiceEditing(s))), 'chat.loadFailed');
  requireRule(state.voiceSelections === undefined || (record(state.voiceSelections) && Object.entries(state.voiceSelections).every(([room, s]) => validID(room) && isRoomVoiceSelection(s))), 'chat.loadFailed');
  requireRule(state.locationSelections === undefined ||
    (record(state.locationSelections) && Object.entries(state.locationSelections).every(([room, selection]) =>
      validID(room) && record(selection) && Object.keys(selection).length === 2 &&
      validID(selection.submissionID) && isSharedLocation(selection.location))), 'chat.loadFailed');
  requireRule(
    Object.entries(state.drafts).every(
      ([room, draft]) =>
        validID(room) &&
        record(draft) &&
        typeof draft.text === "string" &&
        count(draft.text) <= 5000 &&
        validID(draft.submissionID),
    ),
    "chat.loadFailed",
  );
  requireRule(
    Object.entries(state.readIDs).every(
      ([room, ids]) =>
        validID(room) && Array.isArray(ids) && ids.every(validID),
    ) && state.dismissedPrompts.every(validID),
    "chat.loadFailed",
  );
  return state;
}
const own = (doc: Document, id: string): RoomChatPrivate =>
  roomChatState(doc, id) ??
  ((doc.roomChatByAccount ??= {})[id] = {
    drafts: {},
    readIDs: {},
    dismissedPrompts: [],
  });
/** Vue owns membership confirmation, validation, drafts, idempotency and read state. */
export function roomChatIntent(
  doc: Document,
  user: RawAccount,
  method: string,
  p: any,
  date: number,
  restricted: Set<string>,
  photoProof?: PhotoProof,
) {
  requireRule(p && typeof p === "object" && !Array.isArray(p), "chat.invalid");
  const roomID = uuid(p.roomID),
    room = doc.roomDirectory?.rooms.find((r) => r.id === roomID);
  requireRule(room, "rooms.missing");
  requireRule(
    doc.roomChats?.version === 1 && Array.isArray(doc.roomChats.messages),
    "chat.loadFailed",
  );
  const messages = doc.roomChats.messages;
  roomChatState(doc, user.id);
  if (method.startsWith("chat.voice.")) {
    const existing = roomChatState(doc, user.id), state = existing ?? { drafts: {}, readIDs: {}, dismissedPrompts: [] };
    const proof = roomVoiceIntent(doc, user, state, method, p, date);
    if (!existing && (Object.keys(state.voiceSelections ?? {}).length || Object.keys(state.voiceEditors ?? {}).length)) (doc.roomChatByAccount ??= {})[user.id] = state;
    return proof;
  }
  if (!messages.some(m => m.id === (p.submissionID ?? p.mediaOperationID)?.toUpperCase?.()))
    requireRule(!Object.values(doc.roomChatByAccount?.[user.id]?.voiceSelections ?? {}).some(s => s.submissionID === (p.submissionID ?? p.mediaOperationID)?.toUpperCase?.()) && !Object.values(doc.roomChatByAccount?.[user.id]?.voiceEditors ?? {}).some(s => s.id === (p.submissionID ?? p.mediaOperationID)?.toUpperCase?.()), 'chat.conflictingSubmission');
  if (method.startsWith("chat.location.")) {
    const existing = roomChatState(doc, user.id), state = existing ?? { drafts: {}, readIDs: {}, dismissedPrompts: [] };
    roomLocationIntent(doc, user, state, method, p, date);
    if (!existing && Object.keys(state.locationSelections ?? {}).length) (doc.roomChatByAccount ??= {})[user.id] = state;
    return;
  }
  if (method.startsWith("chat.expression.")) {
    const existing = roomChatState(doc, user.id),
      state = existing ?? { drafts: {}, readIDs: {}, dismissedPrompts: [] };
    roomExpressionIntent(doc, user, state, method, p, date);
    if (!existing && Object.keys(state.expressionSelections ?? {}).length)
      (doc.roomChatByAccount ??= {})[user.id] = state;
    return;
  }
  if (method.startsWith("chat.photo.")) {
    const existing = roomChatState(doc, user.id),
      state = existing ?? { drafts: {}, readIDs: {}, dismissedPrompts: [] };
    roomPhotoIntent(doc, user, state, method, p, date, photoProof);
    if (!existing && Object.keys(state.photoSelections ?? {}).length)
      (doc.roomChatByAccount ??= {})[user.id] = state;
    return;
  }
  if (method === "chat.draft") {
    requireRule(
      typeof p.text === "string" && count(p.text) <= 5000,
      "chat.invalid",
    );
    const id = uuid(p.submissionID),
      prior = doc.roomChatByAccount?.[user.id]?.drafts[roomID];
    const sent = messages.find((m) => m.id === id);
    if (sent) {
      requireRule(
        sent.authorID === user.id &&
          sent.roomID === roomID &&
          sent.kind === "text",
        "chat.conflictingSubmission",
      );
      return;
    }
    requireRule(!prior || prior.submissionID === id, "chat.staleDraft");
    requireRule(!Object.values(doc.roomChatByAccount?.[user.id]?.locationSelections ?? {}).some(s => s.submissionID === id), 'chat.conflictingSubmission');
    own(doc, user.id).drafts[roomID] = { text: p.text, submissionID: id };
    return;
  }
  if (method === "chat.send") {
    const id = uuid(p.submissionID);
    requireRule(
      typeof p.text === "string" && typeof p.confirmJoin === "boolean",
      "chat.invalid",
    );
    const text = trimInput(p.text);
    requireRule(
      count(text) > 0 && count(text) <= chatLimit,
      "chat.textInvalid",
    );
    const previous = messages.find((m) => m.id === id);
    if (previous) {
      requireRule(
        previous.authorID === user.id &&
          previous.roomID === roomID &&
          previous.kind === "text" &&
          previous.body.en === text &&
          previous.body.th === text,
        "chat.conflictingSubmission",
      );
      const draft = doc.roomChatByAccount?.[user.id]?.drafts[roomID];
      if (draft?.submissionID === id)
        delete doc.roomChatByAccount![user.id]!.drafts[roomID];
      return;
    }
    const draft = doc.roomChatByAccount?.[user.id]?.drafts[roomID];
    requireRule(!draft || draft.submissionID === id, "chat.staleDraft");
    requireRule(!Object.values(doc.roomChatByAccount?.[user.id]?.locationSelections ?? {}).some(s => s.submissionID === id), 'chat.conflictingSubmission');
    if (!room.memberIDs.includes(user.id)) {
      requireRule(p.confirmJoin, "chat.joinRequired");
      room.memberIDs.push(user.id);
    }
    messages.push({
      id,
      roomID,
      authorID: user.id,
      kind: "text",
      body: { en: text, th: text },
      createdAt: date,
    });
    const state = own(doc, user.id);
    delete state.drafts[roomID];
    return;
  }
  if (method === "chat.read") {
    // Browsing an unjoined directory entry does not create a read state or join.
    if (!room.memberIDs.includes(user.id)) return;
    requireRule(
      Array.isArray(p.messageIDs) && p.messageIDs.length <= 1000,
      "chat.invalid",
    );
    const ids = p.messageIDs.map(uuid);
    requireRule(
      ids.every((id: string) =>
        messages.some((m) => m.id === id && m.roomID === roomID),
      ),
      "chat.invalid",
    );
    const read = (own(doc, user.id).readIDs[roomID] ??= []);
    for (const id of ids) {
      const msg = messages.find((m) => m.id === id)!;
      if (!restricted.has(msg.authorID) && !read.includes(id)) read.push(id);
    }
    return;
  }
  if (method === "chat.dismissPrompt") {
    const dismissed = own(doc, user.id).dismissedPrompts;
    if (!dismissed.includes(roomID)) dismissed.push(roomID);
    return;
  }
  requireRule(false, "h5.invalidRequest");
}
