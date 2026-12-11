import type { Document, RawAccount, RoomChatPrivate, RoomVoiceEditing } from './models';
import { requireRule } from './rules';
import { voiceEditor, selectedVoice, type VoiceAttachment, type VoiceEditor } from './voicePolicy';
const uuid = (v: unknown): string => { requireRule(typeof v === 'string' && /^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/.test(v), 'chat.invalid'); return v; };
export {isVoiceEditing as isRoomVoiceEditing} from './voicePolicy';
/** Room editor and confirmed attachment are distinct; no native business or transient navigation owns them. */
export function roomVoiceEditorIntent(doc: Document, user: RawAccount, state: RoomChatPrivate, method: string, p: any, date: number,
  select: (d: Document, u: RawAccount, s: RoomChatPrivate, m: string, p: any, t: number) => VoiceAttachment | VoiceEditor | undefined) {
  const allowed = method === 'chat.voice.openEditor' ? ['roomID','editorID'] : method === 'chat.voice.saveEditor' ? ['roomID','editorID','revision','editor'] :
    method === 'chat.voice.useEditor' ? ['roomID','editorID','revision','submissionID','replacesSubmissionID'] : ['roomID','editorID','revision'];
  requireRule(Object.keys(p).every(k => allowed.includes(k)), 'chat.invalid');
  const roomID = uuid(p.roomID.toUpperCase()), editorID = uuid(p.editorID), current = state.voiceEditors?.[roomID];
  if (method === 'chat.voice.openEditor') {
    if (current) { requireRule(current.id === editorID, 'chat.voice.stale'); return; }
    requireRule(!doc.roomChats!.messages.some(m => m.id === editorID) && !Object.values(state.voiceEditors ?? {}).some(v => v.id === editorID) &&
      !Object.values(state.voiceSelections ?? {}).some(v => v.submissionID === editorID) && !Object.values(state.drafts).some(v => v.submissionID === editorID) &&
      !Object.values(state.photoSelections ?? {}).some(v => v.mediaOperationID === editorID) && !Object.values(state.expressionSelections ?? {}).some(v => v.submissionID === editorID) &&
      !Object.values(state.locationSelections ?? {}).some(v => v.submissionID === editorID), 'chat.conflictingSubmission');
    (state.voiceEditors ??= {})[roomID] = { id: editorID, revision: 0, editor: { disguiseRequested: false, useProcessed: false } };
    return;
  }
  // An uncertain old use may be retried after success; it cannot erase a newer editor.
  if (method === 'chat.voice.useEditor' && state.voiceSelections?.[roomID]?.submissionID === p.submissionID) return;
  requireRule(current?.id === editorID && Number.isSafeInteger(p.revision) && current.revision === p.revision, 'chat.voice.stale');
  if (method === 'chat.voice.discardEditor') { delete state.voiceEditors![roomID]; if (!Object.keys(state.voiceEditors!).length) delete state.voiceEditors; return; }
  if (method === 'chat.voice.saveEditor') {
    const value = voiceEditor(p.editor); requireRule(value, 'voice.invalid');
    requireRule(current.revision < Number.MAX_SAFE_INTEGER, 'chat.voice.stale');
    current.editor = value; current.revision++; return value;
  }
  const voice = selectedVoice(current.editor); requireRule(voice, 'voice.finishFirst');
  delete state.voiceEditors![roomID];
  if (!Object.keys(state.voiceEditors!).length) delete state.voiceEditors;
  return select(doc,user,state,'chat.voice.select',{roomID,submissionID:p.submissionID,voice,...(p.replacesSubmissionID === undefined ? {} : {replacesSubmissionID:p.replacesSubmissionID})},date);
}
