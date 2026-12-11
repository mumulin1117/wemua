import { test, expect } from '@playwright/test';
import { BusinessRuntime } from '../src/business/runtime';
import { MemoryPlatform } from './memory-platform';
import { planAccountRemoval, applyAccountRemoval } from '../src/business/accountRemoval';
import auth from '../src/data/local-auth.json' with { type: 'json' };
import qa from './fixtures/room-location.json' with { type: 'json' };

async function setup() {
  const platform = new MemoryPlatform(auth), runtime = new BusinessRuntime(platform.call, auth, platform.clock);
  let state = await runtime.execute('bootstrap');
  const call = async (m: string, p: any = {}) => state = await runtime.execute(m, p, state.account?.id ?? null);
  await call('consent', { accepted: true }); await call('login', { email: auth.email, password: auth.password });
  const a = state.account!.id, params = { roomID: qa.roomID, submissionID: qa.submissionID, location: qa.location };
  return { platform, runtime, call, a, params, state: () => state,
    select: (p: any = {}) => call('chat.location.select', { ...params, ...p }),
    send: (confirmJoin = true, p: any = {}) => call('chat.location.send', { ...params, confirmJoin, ...p }),
    selection: () => platform.document.roomChatByAccount?.[a]?.locationSelections?.[qa.roomID] };
}
test('selection is private durable data, leaves membership/messages and other attachment drafts untouched', async () => {
  const s = await setup();
  await s.call('chat.draft', { roomID: qa.roomID, text: qa.text, submissionID: qa.textID });
  await s.call('chat.photo.begin', { roomID: qa.roomID, mediaOperationID: qa.photoID });
  await s.call('chat.expression.select', { roomID: qa.roomID, submissionID: qa.expressionID, emojiID: 'weather-expression-06' });
  const before = structuredClone(s.platform.document); await s.select();
  expect(s.platform.document.roomChats).toEqual(before.roomChats); expect(s.platform.document.roomDirectory).toEqual(before.roomDirectory);
  const cold = await new BusinessRuntime(s.platform.call, auth, s.platform.clock).execute('bootstrap');
  expect(cold.roomChat!.locationSelections![qa.roomID]).toEqual({ submissionID: qa.submissionID, location: qa.location });
  expect(cold.roomChat!.drafts[qa.roomID]!.text).toBe(qa.text); expect(cold.roomChat!.photoSelections![qa.roomID]!.mediaOperationID).toBe(qa.photoID);
  expect(cold.roomChat!.expressionSelections![qa.roomID]!.submissionID).toBe(qa.expressionID);
});
test('invalid coordinates, names, raw system/private fields and unknown intents cannot change data', async () => {
  const s = await setup(), before = structuredClone(s.platform.document);
  for (const location of [null, [], { ...qa.location, latitude: 91 }, { ...qa.location, longitude: -181 },
    { ...qa.location, latitude: '37' }, { ...qa.location, latitude: NaN }, { ...qa.location, title: 'x'.repeat(201) },
    { ...qa.location, address: '🌤️'.repeat(501) }, { ...qa.location, rawFix: qa.privateSentinel }, { ...qa.location, image: 'data:image/png;base64,QA' }])
    await expect(s.select({ location })).rejects.toThrow('chat.location.invalid');
  await expect(s.select({ token: qa.privateSentinel })).rejects.toThrow('chat.invalid');
  await expect(s.call('chat.location.fake', s.params)).rejects.toThrow('h5.invalidRequest');
  expect(s.platform.document).toEqual(before);
});
test('coordinate-only selection preserves empty actual names and does not invent translated place content', async () => {
  const s = await setup(), location = { ...qa.location, title: '', address: '' };
  await s.select({ location }); await s.send(true, { location });
  const row = s.state().roomChat!.messages.find(m => m.id === qa.submissionID)!;
  expect(row.location).toEqual(location); await s.call('language', { language: 'th' });
  expect(s.state().roomChat!.messages.find(m => m.id === qa.submissionID)).toEqual(row);
});
test('an explicitly selected zero coordinate is valid and is not mistaken for a missing GPS result', async () => {
  const s = await setup(), location = { latitude: 0, longitude: 0, title: '', address: '' };
  await s.select({ location }); await s.send(true, { location });
  expect(s.state().roomChat!.messages.find(m => m.id === qa.submissionID)!.location).toEqual(location);
});
test('replacement requires the current candidate ID and saves only after success; stale/discard cannot destroy a newer choice', async () => {
  const s = await setup(); await s.select();
  const next = { submissionID: qa.nextID, location: qa.nextLocation, replacesSubmissionID: qa.submissionID };
  await expect(s.select({ submissionID: qa.nextID, location: qa.nextLocation })).rejects.toThrow('chat.location.stale');
  await expect(s.select({ location: qa.nextLocation })).rejects.toThrow('chat.conflictingSubmission');
  s.platform.failWrite = true; await expect(s.select(next)).rejects.toThrow(); expect(s.selection()!.location).toEqual(qa.location);
  s.platform.failWrite = false; await s.select(next);
  await expect(s.call('chat.location.discard', { roomID: qa.roomID, submissionID: qa.submissionID })).rejects.toThrow('chat.location.stale');
  expect(s.selection()!.location).toEqual(qa.nextLocation);
  await expect(s.select()).rejects.toThrow('chat.location.stale');
});
test('join/send is atomic, save failure retains selection and draft; concurrent and later retries publish once', async () => {
  const s = await setup(); await s.call('chat.draft', { roomID: qa.roomID, text: qa.text, submissionID: qa.textID }); await s.select();
  await expect(s.send(false)).rejects.toThrow('chat.joinRequired'); const before = structuredClone(s.platform.document);
  s.platform.failWrite = true; await expect(s.send()).rejects.toThrow(); expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false; await Promise.all([s.send(), s.send()]);
  const row = s.platform.document.roomChats!.messages.find(m => m.id === qa.submissionID)!;
  expect(row).toMatchObject({ id: qa.submissionID, kind: 'location', authorID: s.a, location: qa.location });
  expect(Object.keys(row).sort()).toEqual(['id', 'roomID', 'authorID', 'kind', 'location', 'createdAt'].sort());
  expect(s.platform.document.roomChats!.messages.filter(m => m.id === qa.submissionID)).toHaveLength(1);
  expect(s.platform.document.roomDirectory!.rooms.find(r => r.id === qa.roomID)!.memberIDs.filter(id => id === s.a)).toHaveLength(1);
  expect(s.selection()).toBeUndefined(); expect(s.state().roomChat!.drafts[qa.roomID]!.text).toBe(qa.text);
  await s.select({ submissionID: qa.nextID, location: qa.nextLocation }); await s.send();
  expect(s.selection()!.submissionID).toBe(qa.nextID);
  await expect(s.send(true, { location: qa.nextLocation })).rejects.toThrow('chat.conflictingSubmission');
  expect(s.state().roomChat!.conversations.find(c => c.roomID === qa.roomID)!.latestID).toBe(qa.submissionID);
});
test('discard is explicit, failing discard preserves candidate, and send without selection or conflicting ID fails', async () => {
  const s = await setup(); await expect(s.send()).rejects.toThrow('chat.location.stale'); await s.select();
  const before = structuredClone(s.platform.document); s.platform.failWrite = true;
  await expect(s.call('chat.location.discard', { roomID: qa.roomID, submissionID: qa.submissionID })).rejects.toThrow(); expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false; await s.call('chat.location.discard', { roomID: qa.roomID, submissionID: qa.submissionID });
  expect(s.selection()).toBeUndefined(); expect(s.platform.document.roomChats).toEqual(before.roomChats); expect(s.platform.document.roomDirectory).toEqual(before.roomDirectory);
});
test('location reserves its stable ID against text/photo/expression/other-room candidates in both directions', async () => {
  const s = await setup(); await s.select();
  for (const [m, p] of [
    ['chat.draft', { roomID: qa.roomID, submissionID: qa.submissionID, text: qa.text }],
    ['chat.send', { roomID: qa.roomID, submissionID: qa.submissionID, text: qa.text, confirmJoin: true }],
    ['chat.photo.begin', { roomID: qa.roomID, mediaOperationID: qa.submissionID }],
    ['chat.expression.select', { roomID: qa.roomID, submissionID: qa.submissionID, emojiID: 'weather-expression-06' }],
    ['chat.location.select', { ...s.params, roomID: qa.otherRoomID }],
  ] as [string, any][]) await expect(s.call(m, p)).rejects.toThrow('chat.conflictingSubmission');
  await s.call('chat.draft', { roomID: qa.roomID, submissionID: qa.textID, text: qa.text });
  await s.call('chat.photo.begin', { roomID: qa.roomID, mediaOperationID: qa.photoID });
  await s.call('chat.expression.select', { roomID: qa.roomID, submissionID: qa.expressionID, emojiID: 'weather-expression-06' });
  for (const submissionID of [qa.textID, qa.photoID, qa.expressionID])
    await expect(s.select({ submissionID, replacesSubmissionID: qa.submissionID })).rejects.toThrow('chat.conflictingSubmission');
});
test('corrupt private or public coordinates produce an explicit load failure and never silently reset data', async () => {
  const s = await setup(); await s.select();
  s.platform.document.roomChatByAccount![s.a]!.locationSelections![qa.roomID]!.location.latitude = 999;
  const before = structuredClone(s.platform.document); await s.call('bootstrap'); expect(s.state().roomChatError).toBe(true); expect(s.platform.document).toEqual(before);
  await expect(s.send()).rejects.toThrow('chat.loadFailed');
  delete s.platform.document.roomChatByAccount![s.a]!.locationSelections![qa.roomID];
  s.platform.document.roomChats!.messages.push({ id: qa.submissionID, roomID: qa.roomID, authorID: s.a, kind: 'location', createdAt: 800000000, location: { ...qa.location, latitude: 999 } });
  const publicBefore = structuredClone(s.platform.document); await s.call('bootstrap');
  expect(s.state().roomChatError).toBe(true); expect(s.platform.document).toEqual(publicBefore);
});
test('accounts own private candidates independently; block hides the public location, language preserves IDs and removal keeps the other owner', async () => {
  const s = await setup(); await s.select(); await s.send(); await s.select({ submissionID: qa.nextID, location: qa.nextLocation });
  const privateA = structuredClone(s.platform.document.roomChatByAccount![s.a]); await s.call('logout');
  await s.call('registration.begin', { email: qa.otherEmail, password: auth.password }); await s.call('registration.verify', { code: auth.verificationCode });
  await s.call('registration.profile', { nickname: 'Other Sky', avatarID: 'rain', adult: true }); await s.call('registration.mood', { mood: 'quiet' }); await s.call('registration.finish');
  const b = s.state().account!.id; expect(s.state().roomChat!.locationSelections).toEqual({});
  expect(s.state().roomChat!.messages.find(m => m.id === qa.submissionID)!.location).toEqual(qa.location); expect(s.state().roomChat!.conversations).toEqual([]);
  await expect(s.select()).rejects.toThrow('chat.conflictingSubmission');
  await s.select({ submissionID: qa.otherID, location: qa.nextLocation }); await s.call('safety.block', { userID: s.a });
  expect(s.state().roomChat!.messages.find(m => m.id === qa.submissionID)).toBeUndefined();
  expect(s.platform.document.roomChatByAccount![s.a]).toEqual(privateA);
  const privateB = structuredClone(s.platform.document.roomChatByAccount![b]);
  const result = applyAccountRemoval(s.platform.document, planAccountRemoval([s.platform.document], s.platform.document.accounts.find(a => a.id === s.a)!));
  expect(result.roomChats!.messages.some(m => m.authorID === s.a)).toBe(false); expect(result.roomChatByAccount?.[s.a]).toBeUndefined(); expect(result.roomChatByAccount![b]).toEqual(privateB);
});
