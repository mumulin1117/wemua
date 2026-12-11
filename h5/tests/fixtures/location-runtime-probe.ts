// Dedicated temporary WK harness: the actual Vue business service and production Bridge, no memory transport.
import { BusinessRuntime } from '../../src/business/runtime';
import { bridgeCall } from '../../src/services/bridge';
import auth from '../../src/data/local-auth.json' with { type: 'json' };
import qa from './room-location.json' with { type: 'json' };

(window as any).runRoomLocationRuntimeProbe = async (phase: string, config: any) => {
  let runtime = new BusinessRuntime(bridgeCall, auth), state = await runtime.execute('bootstrap');
  const call = async (method: string, params: any = {}) => state = await runtime.execute(method, params, state.account?.id ?? null);
  const check = (value: unknown, detail: string) => { if (!value) throw new Error('Location runtime QA: ' + detail); };
  const params = { roomID: qa.roomID, submissionID: qa.submissionID, location: qa.location };
  if (phase === 'select') {
    check(state.account?.id === config.ownerID && !state.roomChatError, 'fixture owner and chats must load');
    const count = state.roomChat!.messages.length;
    await call('chat.draft', { roomID: qa.roomID, text: qa.text, submissionID: state.roomChat!.drafts[qa.roomID]?.submissionID ?? qa.textID });
    await call('chat.location.select', params);
    runtime = new BusinessRuntime(bridgeCall, auth); state = await runtime.execute('bootstrap');
    check(state.roomChat?.locationSelections?.[qa.roomID]?.submissionID === qa.submissionID, 'candidate must survive a new runtime and real native read');
    check(state.roomChat!.messages.length === count && !state.rooms.find(r => r.id === qa.roomID)!.joined, 'selection cannot join or send');
    return { phase, candidate: state.roomChat!.locationSelections![qa.roomID], draft: state.roomChat!.drafts[qa.roomID], count, joined: false };
  }
  if (phase === 'send') {
    let refusal = '';
    try { await call('chat.location.send', { ...params, confirmJoin: false }); } catch (e: any) { refusal = e.key ?? e.message; }
    check(refusal === 'chat.joinRequired', 'explicit first-join confirmation');
    await call('chat.location.send', { ...params, confirmJoin: true });
    await call('chat.location.send', { ...params, confirmJoin: true });
    await call('chat.location.select', { ...params, submissionID: qa.nextID, location: qa.nextLocation });
    await call('chat.location.send', { ...params, confirmJoin: true });
    await call('language', { language: 'th' });
    check(state.roomChat!.messages.filter(m => m.id === qa.submissionID).length === 1, 'one immutable message');
    check(state.roomChat!.locationSelections![qa.roomID]!.submissionID === qa.nextID, 'old send must preserve new candidate');
    return { phase, refusal, message: state.roomChat!.messages.find(m => m.id === qa.submissionID), candidate: state.roomChat!.locationSelections![qa.roomID], draft: state.roomChat!.drafts[qa.roomID], joined: state.rooms.find(r => r.id === qa.roomID)!.joined };
  }
  if (phase === 'other') {
    await call('logout'); await call('login', { email: config.otherEmail, password: auth.password });
    check(!Object.keys(state.roomChat!.locationSelections!).length, 'other private selection cannot be read');
    const publicMessage = state.roomChat!.messages.find(m => m.id === qa.submissionID);
    check(publicMessage?.location?.latitude === qa.location.latitude, 'shared explicit public location is visible');
    await call('chat.location.select', { ...params, submissionID: qa.otherID, location: qa.nextLocation });
    await call('chat.location.send', { ...params, submissionID: qa.otherID, location: qa.nextLocation, confirmJoin: true });
    await call('chat.read', { roomID: qa.roomID, messageIDs: [qa.submissionID] });
    await call('chat.location.select', { ...params, submissionID: qa.otherCandidateID });
    await call('safety.block', { userID: config.ownerID });
    const hidden = state.roomChat!.messages.find(m => m.id === qa.submissionID)!;
    check(hidden.hidden && hidden.location === undefined && hidden.name === undefined, 'block strips coordinates and identity');
    return { phase, ownerID: state.account!.id, hidden, ownMessageID: qa.otherID, privateCandidate: state.roomChat!.locationSelections![qa.roomID] };
  }
  if (phase === 'remove') {
    await call('logout'); await call('login', { email: auth.email, password: auth.password });
    await call('deletion.begin', { operationID: qa.removalID, password: auth.password, confirmed: true });
    check(state.ownershipRemoval?.phase === 'cleanup', 'durable removal begins');
    await call('deletion.continue', { operationID: qa.removalID }); await call('deletion.ack', { operationID: qa.removalID });
    await call('login', { email: config.otherEmail, password: auth.password });
    check(!state.roomChat!.messages.some(m => m.authorID === config.ownerID), 'deleted owner messages disappear');
    check(state.roomChat!.messages.some(m => m.id === qa.otherID && m.location), 'other public message remains');
    check(state.roomChat!.locationSelections![qa.roomID]!.submissionID === qa.otherCandidateID, 'other private candidate remains');
    return { phase, loggedInOwnerID: state.account!.id, remainingLocationIDs: state.roomChat!.messages.filter(m => m.kind === 'location').map(m => m.id), privateCandidate: state.roomChat!.locationSelections![qa.roomID] };
  }
  throw new Error('Unknown QA phase');
};
