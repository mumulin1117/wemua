// Test-only actual BusinessRuntime + production Bridge. AAC is fixture audio, never system microphone input.
import { BusinessRuntime } from '../../src/business/runtime';
import { bridgeCall } from '../../src/services/bridge';
import auth from '../../src/data/local-auth.json' with { type: 'json' };
import qa from './room-voice.json' with { type: 'json' };
(window as any).runRoomVoiceRuntimeProbe = async (phase: string, config: any) => {
  let runtime = new BusinessRuntime(bridgeCall, auth), state = await runtime.execute('bootstrap');
  const call = async (method: string, params: any = {}) => state = await runtime.execute(method, params, state.account?.id ?? null);
  const check = (v: unknown, detail: string) => { if (!v) throw new Error('Room voice runtime QA: ' + detail); };
  const voice = { rawMediaID: config.rawID, processedMediaID: config.processedID, mediaID: config.processedID, duration: config.duration, disguise: true };
  const params = { roomID: qa.roomID, submissionID: qa.submissionID, voice };
  if (phase === 'select') {
    check(state.account?.id === config.ownerID && !state.roomChatError, 'owner and chat load');
    const count = state.roomChat!.messages.length;
    await call('chat.voice.select', params);
    runtime = new BusinessRuntime(bridgeCall, auth); state = await runtime.execute('bootstrap');
    check(state.roomChat?.voiceSelections?.[qa.roomID]?.voice.rawMediaID === config.rawID, 'private candidate survives actual storage reload');
    check(state.roomChat!.messages.length === count && !state.rooms.find(r => r.id === qa.roomID)!.joined, 'candidate cannot join/send');
    return { phase, count, privateCandidate: true, reloaded: true, joined: false };
  }
  if (phase === 'send') {
    let refusal = ''; try { await call('chat.voice.send', { ...params, confirmJoin: false }); } catch (e: any) { refusal = e.key ?? e.message; }
    check(refusal === 'chat.joinRequired', 'explicit confirmation');
    await call('chat.voice.send', { ...params, confirmJoin: true }); await call('chat.voice.send', { ...params, confirmJoin: true });
    await call('chat.voice.select', { ...params, submissionID: qa.nextID }); await call('chat.voice.send', { ...params, confirmJoin: true });
    await call('language', { language: 'th' });
    const rows = state.roomChat!.messages.filter(m => m.id === qa.submissionID);
    check(rows.length === 1 && JSON.stringify(rows).indexOf(config.rawID) < 0 && rows[0]!.voice?.mediaID === config.processedID, 'one selected-only public row');
    check(state.roomChat!.voiceSelections![qa.roomID]!.submissionID === qa.nextID, 'new candidate survives replay');
    return { phase, refusal, publicMessage: rows[0], newerPrivateCandidatePreserved: true };
  }
  if (phase === 'other') {
    await call('logout'); await call('login', { email: config.otherEmail, password: auth.password });
    check(Object.keys(state.roomChat!.voiceSelections!).length === 0, 'other private candidate inaccessible');
    const row = state.roomChat!.messages.find(m => m.id === qa.submissionID)!;
    check(row.voice?.mediaID === config.processedID && Object.keys(row.voice).length === 3, 'only selected public voice visible');
    await call('safety.block', { userID: config.ownerID });
    const hidden = state.roomChat!.messages.find(m => m.id === qa.submissionID)!;
    check(hidden.hidden && !hidden.voice && !hidden.name, 'block strips voice and identity');
    return { phase, otherPrivateCandidates: 0, publicSelectedOnly: true, hidden };
  }
  throw new Error('Unknown phase');
};
