import type { Document, RawAccount, RoomChatPrivate } from "./models";
import { photoPolicy } from "./photoPolicy";
import { requireRule } from "./rules";
import { containsSubmissionID } from "./submissionIDs";
export const roomPhotoPolicy = { ...photoPolicy, maxCount: 1 } as const;
export type PhotoProof = {
  items: any[];
  missingIDs?: string[];
  status?: string;
};
const uuid = (v: unknown) => {
  requireRule(
    typeof v === "string" &&
      /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(v),
    "chat.invalid",
  );
  return v.toUpperCase();
};
export function roomPhotoContext(doc: Document, user: RawAccount, p: any, fromPicker = false) {
  requireRule(p && typeof p === "object" && !Array.isArray(p), "chat.invalid");
  const roomID = uuid(p.roomID),
    operationID = uuid(p.mediaOperationID),
    room = doc.roomDirectory?.rooms.find((r) => r.id === roomID);
  requireRule(room, "rooms.missing");
  requireRule(
    doc.roomChats?.version === 1 && Array.isArray(doc.roomChats.messages),
    "chat.loadFailed",
  );
  const state = doc.roomChatByAccount?.[user.id],
    selection = state?.photoSelections?.[roomID],
    previous = doc.roomChats.messages.find((m) => m.id === operationID);
  requireRule(!Object.values(doc.directByAccount?.[user.id]?.photoSelections ?? {}).some(s=>s.mediaOperationID===operationID)&&!doc.directMessages?.messages.some(m=>m.id===operationID),'chat.conflictingSubmission');
  if (previous)
    requireRule(
      previous.authorID === user.id &&
        previous.roomID === roomID &&
        previous.kind === "photo",
      "chat.conflictingSubmission",
    );
  // 先核对已发送的消息，避免旧请求重试影响新的照片操作。
  else {
    requireRule(!Object.values(state?.locationSelections ?? {}).some(s => s.submissionID === operationID), 'chat.conflictingSubmission');
    requireRule(
      fromPicker || !selection || selection.mediaOperationID === operationID,
      "chat.photo.stale",
    );
    requireRule(
      !Object.entries(state?.photoSelections ?? {}).some(
        ([id, s]) => id !== roomID && s.mediaOperationID === operationID,
      ),
      "chat.photo.stale",
    );
  }
  return { roomID, operationID, room, selection, previous };
}
export function validatedSinglePhoto(proof: PhotoProof | undefined, id?: string) {
  requireRule(
    proof &&
      Array.isArray(proof.items) &&
      proof.items.length > 0 &&
      !proof.missingIDs?.length,
    "media.missing",
  );
  requireRule(proof.items.length === 1, "chat.photo.single");
  const f = proof.items[0];
  requireRule(
    f &&
      uuid(f.id) == f.id &&
      (!id || f.id === id) &&
      f.mime === "image/jpeg" &&
      Number.isInteger(f.width) &&
      Number.isInteger(f.height) &&
      f.width > 0 &&
      f.height > 0 &&
      Math.max(f.width, f.height) <= roomPhotoPolicy.maxDimension &&
      Number.isInteger(f.bytes) &&
      f.bytes > 0 &&
      f.bytes <= roomPhotoPolicy.maxBytes,
    "media.missing",
  );
  return f.id as string;
}
export function validateSelectedPhoto(proof: PhotoProof | undefined, mediaID: string) {
  requireRule(proof?.status !== "picking", "chat.photo.picking");
  requireRule(proof?.status === "idle" && Array.isArray(proof.missingIDs), "media.missing");
  validatedSinglePhoto(proof, mediaID);
}

/** 已选照片直接发布，继续兼容从旧版本保存的候选记录。 */
export function roomPhotoIntent(
  doc: Document,
  user: RawAccount,
  state: RoomChatPrivate,
  method: string,
  p: any,
  date: number,
  proof?: PhotoProof,
) {
  const fromPicker = method === "chat.photo.sendSelected";
  const { roomID, operationID, room, selection, previous } = roomPhotoContext(
    doc,
    user,
    p,
    fromPicker,
  );
  if (method === "chat.photo.begin") {
    if (previous) return;
    requireRule(
      !Object.values(state.drafts).some((d) => d.submissionID === operationID),
      "chat.conflictingSubmission",
    );
    (state.photoSelections ??= {})[roomID] ??= {
      mediaOperationID: operationID,
    };
    return;
  }
  if (method === "chat.photo.cancel") {
    requireRule(!previous, "chat.photo.alreadySent");
    if (state.photoSelections) delete state.photoSelections[roomID];
    return;
  }
  if (method === "chat.photo.resolve") {
    if (previous) return;
    requireRule(selection, "chat.photo.stale");
    requireRule(
      proof &&
        ["idle", "picking"].includes(proof.status ?? "") &&
        Array.isArray(proof.items) &&
        Array.isArray(proof.missingIDs),
      "media.missing",
    );
    requireRule(proof.status !== "picking", "chat.photo.picking");
    requireRule(proof.missingIDs.length === 0, "media.missing");
    if (proof.items.length === 0) {
      requireRule(!selection.mediaID, "media.missing");
      delete state.photoSelections![roomID];
      return;
    }
    selection.mediaID = validatedSinglePhoto(proof, selection.mediaID);
    return;
  }
  if (method === "chat.photo.send" || fromPicker) {
    if (fromPicker) requireRule(Object.keys(p).length === 4, "chat.invalid");
    const mediaID = uuid(p.mediaID);
    requireRule(typeof p.confirmJoin === "boolean", "chat.invalid");
    if (previous) {
      requireRule(
        previous.kind === "photo" &&
          previous.photoMediaIDs.length === 1 &&
          previous.photoMediaIDs[0] === mediaID,
        "chat.conflictingSubmission",
      );
      return;
    }
    if (fromPicker) {
      requireRule(
        !containsSubmissionID(state, operationID) &&
          !containsSubmissionID(doc.directByAccount?.[user.id], operationID) &&
          !containsSubmissionID(doc.publishingByAccount?.[user.id], operationID),
        "chat.conflictingSubmission",
      );
      validateSelectedPhoto(proof, mediaID);
    } else {
      requireRule(selection?.mediaID === mediaID, "chat.photo.stale");
      validatedSinglePhoto(proof, mediaID);
    }
    if (!room.memberIDs.includes(user.id)) {
      requireRule(p.confirmJoin, "chat.joinRequired");
      room.memberIDs.push(user.id);
    }
    doc.roomChats!.messages.push({
      id: operationID,
      roomID,
      authorID: user.id,
      kind: "photo",
      photoMediaIDs: [mediaID],
      createdAt: date,
    });
    if (!fromPicker) delete state.photoSelections![roomID];
    return;
  }
  requireRule(false, "h5.invalidRequest");
}
