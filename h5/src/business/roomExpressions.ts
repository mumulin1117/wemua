import catalog from "../generated/expressions.json" with { type: "json" };
import type { Document, RawAccount, RoomChatPrivate } from "./models";
import { requireRule } from "./rules";
export const expressions = catalog;
export const isExpression = (id: unknown): id is string =>
  typeof id === "string" && catalog.some((e) => e.id === id);
export function roomExpressionIntent(
  doc: Document,
  user: RawAccount,
  state: RoomChatPrivate,
  method: string,
  p: any,
  date: number,
) {
  requireRule(['chat.expression.select','chat.expression.send','chat.expression.post','chat.expression.discard'].includes(method),'h5.invalidRequest');
  requireRule(
    typeof p.submissionID === "string" &&
      /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(p.submissionID),
    "chat.invalid",
  );
  const id = p.submissionID.toUpperCase(),
    roomID = p.roomID.toUpperCase(),
    room = doc.roomDirectory!.rooms.find((r) => r.id === roomID)!;
  requireRule(isExpression(p.emojiID), "expression.invalid");
  const selection = state.expressionSelections?.[roomID],
    previous = doc.roomChats!.messages.find((m) => m.id === id);
  if (previous) {
    requireRule(
      previous.authorID === user.id &&
        previous.roomID === roomID &&
        previous.kind === "expression" &&
        previous.emojiID === p.emojiID,
      "chat.conflictingSubmission",
    );
    requireRule(method !== "chat.expression.discard", "expression.alreadySent");
    return; // Late retries never erase a newer candidate.
  }
  const immediate = method === "chat.expression.post";
  requireRule(
    !selection || (immediate && selection.submissionID !== id) ||
      (selection.submissionID === id && selection.emojiID === p.emojiID),
    "expression.stale",
  );
  requireRule(
    !Object.entries(state.expressionSelections ?? {}).some(
      ([r, s]) => r !== roomID && s.submissionID === id,
    ) &&
      !Object.values(state.drafts).some((s) => s.submissionID === id) &&
      !Object.values(state.photoSelections ?? {}).some(
        (s) => s.mediaOperationID === id,
      ) && !Object.values(state.locationSelections ?? {}).some(s => s.submissionID === id),
    "chat.conflictingSubmission",
  );
  if (method === "chat.expression.select") {
    (state.expressionSelections ??= {})[roomID] ??= {
      submissionID: id,
      emojiID: p.emojiID,
    };
    return;
  }
  if (method === "chat.expression.discard") {
    if (state.expressionSelections) delete state.expressionSelections[roomID];
    return;
  }
  if (immediate || method === "chat.expression.send") {
    requireRule(immediate || selection, "expression.stale");
    requireRule(typeof p.confirmJoin === "boolean", "chat.invalid");
    if (!room.memberIDs.includes(user.id)) {
      requireRule(p.confirmJoin, "chat.joinRequired");
      room.memberIDs.push(user.id);
    }
    doc.roomChats!.messages.push({
      id,
      roomID,
      authorID: user.id,
      kind: "expression",
      emojiID: p.emojiID,
      createdAt: date,
    });
    if (selection?.submissionID === id) delete state.expressionSelections![roomID];
    return;
  }
  requireRule(false, "h5.invalidRequest");
}
