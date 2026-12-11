import type { Document, RawAccount, RoomChatPrivate, RoomVoiceSelection } from './models';
import { requireRule } from './rules';
import { roomVoiceEditorIntent } from './roomVoiceEditors';
import type { VoiceEditor } from './voicePolicy';
import { voiceAttachment, type VoiceAttachment } from './voicePolicy';
const id = (v: unknown) => {
  requireRule(typeof v === 'string' && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(v), 'chat.invalid');
  return v.toUpperCase();
};
const sameVoice = (a: VoiceAttachment, b: VoiceAttachment) => a.rawMediaID === b.rawMediaID && a.processedMediaID === b.processedMediaID &&
  a.mediaID === b.mediaID && a.duration === b.duration && a.disguise === b.disguise;
export function isRoomVoiceSelection(value: unknown): value is RoomVoiceSelection {
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const v = value as RoomVoiceSelection;
    return Object.keys(v).length === 2 && Object.keys(v).every(k => ['submissionID', 'voice'].includes(k)) &&
      id(v.submissionID) === v.submissionID && !!voiceAttachment(v.voice);
  } catch { return false; }
}
/** Confirmed attachment only. Recording/editor orchestration is a separate subsequent UI dependency. */
export function roomVoiceIntent(doc: Document, user: RawAccount, state: RoomChatPrivate, method: string, p: any, date: number): VoiceAttachment | VoiceEditor | undefined {
  if (method === 'chat.voice.sendEditor') {
    const { voice, ...editorParams } = p;
    const roomID = id(p.roomID), submissionID = id(p.submissionID);
    requireRule(doc.roomDirectory?.rooms.find(room => room.id === roomID)?.kind === 'room', 'chat.invalid');
    // 同一事务内从编辑器取用录音并发送。重放交给 send 核对已有消息，避免消耗新的编辑器。
    if (!doc.roomChats!.messages.some(message => message.id === submissionID)) {
      roomVoiceEditorIntent(doc, user, state, 'chat.voice.useEditor', editorParams, date, roomVoiceIntent);
    }
    return roomVoiceIntent(doc, user, state, 'chat.voice.send', {roomID, submissionID, voice, confirmJoin: true}, date);
  }
  if (['chat.voice.openEditor','chat.voice.saveEditor','chat.voice.useEditor','chat.voice.discardEditor'].includes(method))
    return roomVoiceEditorIntent(doc,user,state,method,p,date,roomVoiceIntent);
  requireRule(['chat.voice.select', 'chat.voice.send', 'chat.voice.discard'].includes(method), 'h5.invalidRequest');
  const allowed = method === 'chat.voice.select' ? ['roomID', 'submissionID', 'voice', 'replacesSubmissionID'] :
    method === 'chat.voice.send' ? ['roomID', 'submissionID', 'voice', 'confirmJoin'] : ['roomID', 'submissionID'];
  requireRule(Object.keys(p).every(k => allowed.includes(k)), 'chat.invalid');
  const submissionID = id(p.submissionID), roomID = id(p.roomID), room = doc.roomDirectory!.rooms.find(r => r.id === roomID)!;
  const selection = state.voiceSelections?.[roomID], previous = doc.roomChats!.messages.find(m => m.id === submissionID);
  const voice = method === 'chat.voice.discard' ? null : voiceAttachment(p.voice);
  if (method !== 'chat.voice.discard') requireRule(voice, 'voice.invalid');
  if (method === 'chat.voice.send') requireRule(typeof p.confirmJoin === 'boolean', 'chat.invalid');
  const replaces = p.replacesSubmissionID === undefined ? undefined : id(p.replacesSubmissionID);
  if (previous) {
    requireRule(previous.authorID === user.id && previous.roomID === roomID && previous.kind === 'voice', 'chat.conflictingSubmission');
    requireRule(method !== 'chat.voice.discard', 'chat.voice.alreadySent');
    requireRule(previous.voice.mediaID === voice!.mediaID && previous.voice.duration === voice!.duration && previous.voice.disguise === voice!.disguise, 'chat.conflictingSubmission');
    return; // Public receipt deliberately lacks private source IDs; retry never adopts supplied private references.
  }
  requireRule(!state.voiceEditors?.[roomID] || method === 'chat.voice.discard', 'voice.finishFirst');
  requireRule(!Object.values(state.voiceEditors ?? {}).some(s => s.id === submissionID), 'chat.conflictingSubmission');
  requireRule(!Object.entries(state.voiceSelections ?? {}).some(([r, s]) => r !== roomID && s.submissionID === submissionID) &&
    !Object.values(state.drafts).some(s => s.submissionID === submissionID) &&
    !Object.values(state.photoSelections ?? {}).some(s => s.mediaOperationID === submissionID) &&
    !Object.values(state.expressionSelections ?? {}).some(s => s.submissionID === submissionID) &&
    !Object.values(state.locationSelections ?? {}).some(s => s.submissionID === submissionID), 'chat.conflictingSubmission');
  if (method === 'chat.voice.select') {
    if (selection?.submissionID === submissionID) requireRule(sameVoice(selection.voice, voice!), 'chat.conflictingSubmission');
    else requireRule(selection ? replaces === selection.submissionID : replaces === undefined, 'chat.voice.stale');
    (state.voiceSelections ??= {})[roomID] = { submissionID, voice: voice! };
    return voice!; // Runtime must inspect every actual owned file before committing even an unchanged selection.
  }
  requireRule(selection?.submissionID === submissionID, 'chat.voice.stale');
  if (method === 'chat.voice.discard') { delete state.voiceSelections![roomID]; return; }
  requireRule(sameVoice(selection.voice, voice!), 'chat.voice.stale');
  if (!room.memberIDs.includes(user.id)) { requireRule(p.confirmJoin, 'chat.joinRequired'); room.memberIDs.push(user.id); }
  doc.roomChats!.messages.push({ id: submissionID, roomID, authorID: user.id, kind: 'voice',
    voice: { mediaID: selection.voice.mediaID, duration: selection.voice.duration, disguise: selection.voice.disguise }, createdAt: date });
  delete state.voiceSelections![roomID];
  return voice!;
}
