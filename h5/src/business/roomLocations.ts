import type { Document, RawAccount, RoomChatPrivate, SharedLocation } from './models';
import { count, requireRule } from './rules';

const idPattern = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i;
const uuid = (v: unknown): string => {
  requireRule(typeof v === 'string' && idPattern.test(v), 'chat.invalid');
  return v.toUpperCase();
};
/** Strict shape prevents raw system receipts/accuracy, image data or extra private fields being published. */
export function isSharedLocation(v: unknown): v is SharedLocation {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const p = v as Record<string, unknown>;
  return Object.keys(p).length === 4 &&
    Object.keys(p).every(k => ['latitude', 'longitude', 'title', 'address'].includes(k)) &&
    typeof p.latitude === 'number' && Number.isFinite(p.latitude) && Math.abs(p.latitude) <= 90 &&
    typeof p.longitude === 'number' && Number.isFinite(p.longitude) && Math.abs(p.longitude) <= 180 &&
    typeof p.title === 'string' && count(p.title) <= 200 &&
    typeof p.address === 'string' && count(p.address) <= 500;
}
export const sameLocation = (a: SharedLocation, b: SharedLocation) =>
  a.latitude === b.latitude && a.longitude === b.longitude && a.title === b.title && a.address === b.address;

/** Vue owns private selection, explicit replacement, join confirmation and atomic idempotent publication. */
export function roomLocationIntent(doc: Document, user: RawAccount, state: RoomChatPrivate, method: string, p: any, date: number) {
  requireRule(['chat.location.select', 'chat.location.send', 'chat.location.discard'].includes(method), 'h5.invalidRequest');
  const allowed = method === 'chat.location.select' ? ['roomID', 'submissionID', 'location', 'replacesSubmissionID'] :
    method === 'chat.location.send' ? ['roomID', 'submissionID', 'location', 'confirmJoin'] : ['roomID', 'submissionID'];
  requireRule(Object.keys(p).every(k => allowed.includes(k)), 'chat.invalid');
  const id = uuid(p.submissionID), roomID = uuid(p.roomID), room = doc.roomDirectory!.rooms.find(r => r.id === roomID)!;
  const selected = state.locationSelections?.[roomID], previous = doc.roomChats!.messages.find(m => m.id === id);
  const location = p.location as SharedLocation;
  if (method !== 'chat.location.discard') requireRule(isSharedLocation(location), 'chat.location.invalid');
  if (method === 'chat.location.send') requireRule(typeof p.confirmJoin === 'boolean', 'chat.invalid');
  const replaces = p.replacesSubmissionID === undefined ? undefined : uuid(p.replacesSubmissionID);
  if (previous) {
    requireRule(previous.authorID === user.id && previous.roomID === roomID && previous.kind === 'location', 'chat.conflictingSubmission');
    requireRule(method !== 'chat.location.discard', 'chat.location.alreadySent');
    requireRule(previous.kind === 'location' && sameLocation(previous.location, location), 'chat.conflictingSubmission');
    return; // Replayed success never erases or changes a newer pending selection.
  }
  requireRule(!Object.entries(state.locationSelections ?? {}).some(([r, s]) => r !== roomID && s.submissionID === id) &&
    !Object.values(state.drafts).some(s => s.submissionID === id) &&
    !Object.values(state.photoSelections ?? {}).some(s => s.mediaOperationID === id) &&
    !Object.values(state.expressionSelections ?? {}).some(s => s.submissionID === id), 'chat.conflictingSubmission');
  if (method === 'chat.location.select') {
    if (selected?.submissionID === id) {
      requireRule(sameLocation(selected.location, location), 'chat.conflictingSubmission');
      return;
    }
    requireRule(selected ? replaces === selected.submissionID : replaces === undefined, 'chat.location.stale');
    (state.locationSelections ??= {})[roomID] = { submissionID: id, location: { latitude: location.latitude, longitude: location.longitude, title: location.title, address: location.address } };
    return;
  }
  requireRule(selected?.submissionID === id, 'chat.location.stale');
  if (method === 'chat.location.discard') {
    delete state.locationSelections![roomID]; return;
  }
  requireRule(sameLocation(selected.location, location), 'chat.location.stale');
  if (!room.memberIDs.includes(user.id)) {
    requireRule(p.confirmJoin, 'chat.joinRequired'); room.memberIDs.push(user.id);
  }
  doc.roomChats!.messages.push({ id, roomID, authorID: user.id, kind: 'location', location: { ...selected.location }, createdAt: date });
  delete state.locationSelections![roomID];
}
