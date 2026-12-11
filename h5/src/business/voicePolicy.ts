import { requireRule } from './rules';
export const voicePolicy = { minDuration: 1, maxDuration: 60, preset: 'weather-low-v1' } as const;
export type VoiceAttachment = { rawMediaID: string; processedMediaID?: string; mediaID: string; duration: number; disguise: boolean };
export type PublishedVoice = Pick<VoiceAttachment, 'mediaID' | 'duration' | 'disguise'>;
export type VoiceEditor = {
  capturePending?: boolean; captureID?: string; processID?: string; rawMediaID?: string; processedMediaID?: string;
  rawDuration?: number; processedDuration?: number; disguiseRequested: boolean; useProcessed: boolean;
};
const uuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/.test(v);
const duration = (v: unknown, minimum: number, maximum: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= minimum && v <= maximum;
export const validVoice = (v: VoiceAttachment | null | undefined) => !!v && uuid(v.rawMediaID) && uuid(v.mediaID) &&
  duration(v.duration, voicePolicy.minDuration, voicePolicy.maxDuration) && typeof v.disguise === 'boolean' &&
  (v.processedMediaID === undefined || uuid(v.processedMediaID)) &&
  (v.disguise ? !!v.processedMediaID && v.processedMediaID === v.mediaID && v.mediaID !== v.rawMediaID : v.mediaID === v.rawMediaID);
export function voiceAttachment(value: unknown): VoiceAttachment | null {
  if (value == null) return null;
  const v = value as VoiceAttachment;
  requireRule(typeof value === 'object' && Object.keys(v).every(k => ['rawMediaID','processedMediaID','mediaID','duration','disguise'].includes(k)) && validVoice(v), 'voice.invalid');
  return JSON.parse(JSON.stringify(v));
}
export function voiceEditor(value: unknown): VoiceEditor | null {
  if (value == null) return null;
  const v = value as VoiceEditor;
  requireRule(typeof value === 'object' && Object.keys(v).every(k => ['capturePending','captureID','processID','rawMediaID','processedMediaID','rawDuration','processedDuration','disguiseRequested','useProcessed'].includes(k)) &&
    ['captureID','processID','rawMediaID','processedMediaID'].every(k => v[k as keyof VoiceEditor] === undefined || uuid(v[k as keyof VoiceEditor])) &&
    (v.capturePending === undefined || typeof v.capturePending === 'boolean') &&
    (!v.capturePending || !!v.captureID) &&
    typeof v.disguiseRequested === 'boolean' && typeof v.useProcessed === 'boolean' &&
    (v.rawMediaID ? duration(v.rawDuration, Number.MIN_VALUE, 120) : v.rawDuration === undefined) &&
    (v.processedMediaID ? !!v.rawMediaID && v.processedMediaID !== v.rawMediaID && duration(v.processedDuration, Number.MIN_VALUE, 120) : v.processedDuration === undefined) &&
    (!v.useProcessed || !!v.processedMediaID), 'voice.invalid');
  return JSON.parse(JSON.stringify(v));
}
export function selectedVoice(editor: VoiceEditor): VoiceAttachment | null {
  if (!editor.rawMediaID || editor.capturePending) return null;
  const value = { rawMediaID: editor.rawMediaID, processedMediaID: editor.processedMediaID,
    mediaID: editor.useProcessed ? editor.processedMediaID! : editor.rawMediaID,
    duration: (editor.useProcessed ? editor.processedDuration : editor.rawDuration)!, disguise: editor.useProcessed };
  return validVoice(value) && editor.disguiseRequested === editor.useProcessed ? value : null;
}
/** Public payload never carries recording IDs, original/alternative files or editor state. */
export function isPublishedVoice(value: unknown): value is PublishedVoice {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const v = value as PublishedVoice;
  return Object.keys(v).length === 3 && Object.keys(v).every(k => ['mediaID','duration','disguise'].includes(k)) &&
    uuid(v.mediaID) && duration(v.duration, voicePolicy.minDuration, voicePolicy.maxDuration) && typeof v.disguise === 'boolean';
}
export function voiceMediaIDs(value?: VoiceAttachment | VoiceEditor | null): string[] {
  return [...new Set([value?.rawMediaID, value?.processedMediaID, value && 'mediaID' in value ? value.mediaID : undefined].filter((v): v is string => !!v))];
}

export type VoiceEditing={id:string;revision:number;editor:VoiceEditor};
/** Shared persisted editor shape for publishing/chat integrations. */
export function isVoiceEditing(value:unknown):value is VoiceEditing {
 try {const v=value as VoiceEditing;return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===3&&Object.keys(v).every(k=>['id','revision','editor'].includes(k))&&uuid(v.id)&&Number.isSafeInteger(v.revision)&&v.revision>=0&&!!voiceEditor(v.editor);}catch{return false;}
}
