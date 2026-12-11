import { requireRule } from './rules';
import { voiceMediaIDs, type VoiceAttachment, type VoiceEditor } from './voicePolicy';
/** Actual owned AAC metadata from media.inspect; Vue owns product eligibility. */
export function validateAudioProof(voices: (VoiceAttachment | VoiceEditor | null | undefined)[], result: any) {
  const ids = [...new Set(voices.flatMap(voiceMediaIDs))];
  requireRule(Array.isArray(result?.items) && result.items.length === ids.length && result.items.every((item: any, index: number) =>
    item && item.id === ids[index] && item.mime === 'audio/mp4' && Number.isFinite(item.duration) && item.duration > 0 && item.duration <= 120 &&
    item.bytes > 0 && item.bytes <= 20_971_520 && item.sampleRate >= 8000 && item.sampleRate <= 192000 && [1, 2].includes(item.channels)), 'voice.missing');
  for (const v of voices) {
    if (!v) continue;
    for (const id of voiceMediaIDs(v)) {
      const actual = result.items.find((item: any) => item.id === id)!;
      const expected = 'mediaID' in v ? v.mediaID === id ? v.duration : undefined : v.rawMediaID === id ? v.rawDuration : v.processedDuration;
      requireRule(expected === undefined || Math.abs(actual.duration - expected) < 0.001, 'voice.invalid');
      if ('mediaID' in v) requireRule(actual.duration >= 1 && actual.duration <= 60, 'voice.invalid');
    }
  }
}
