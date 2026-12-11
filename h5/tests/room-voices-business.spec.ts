import { test, expect } from '@playwright/test';
import { BusinessRuntime } from '../src/business/runtime';
import { MemoryPlatform } from './memory-platform';
import { applyAccountRemoval, planAccountRemoval } from '../src/business/accountRemoval';
import auth from '../src/data/local-auth.json' with { type: 'json' };
import qa from './fixtures/room-voice.json' with { type: 'json' };
async function setup() {
  const platform = new MemoryPlatform(auth), runtime = new BusinessRuntime(platform.call, auth, platform.clock);
  let state = await runtime.execute('bootstrap');
  const call = async (method: string, p: any = {}) => state = await runtime.execute(method, p, state.account?.id ?? null);
  await call('consent', { accepted: true }); await call('login', auth);
  const a = state.account!.id;
  for (const id of [qa.rawID, qa.processedID, qa.otherRawID]) platform.media.set(id, { ownerID: a, id, mime: 'audio/mp4', bytes: 20000, duration: qa.duration, sampleRate: 24000, channels: 1 });
  const voice = { rawMediaID: qa.rawID, processedMediaID: qa.processedID, mediaID: qa.processedID, duration: qa.duration, disguise: true };
  const params = { roomID: qa.roomID, submissionID: qa.submissionID, voice };
  return { platform, call, a, voice, params, state: () => state,
    select: (p: any = {}) => call('chat.voice.select', { ...params, ...p }),
    send: (p: any = {}) => call('chat.voice.send', { ...params, confirmJoin: true, ...p }),
    selection: () => platform.document.roomChatByAccount?.[a]?.voiceSelections?.[qa.roomID] };
}
test('room candidate cold-restores privately without joining or changing independent drafts', async () => {
  const s = await setup();
  await s.call('chat.draft', { roomID: qa.roomID, text: qa.text, submissionID: qa.textID });
  await s.call('chat.photo.begin', { roomID: qa.roomID, mediaOperationID: qa.photoID });
  await s.call('chat.expression.select', { roomID: qa.roomID, submissionID: qa.expressionID, emojiID: 'weather-expression-06' });
  const before = structuredClone(s.platform.document); await s.select();
  expect(s.platform.document.roomChats).toEqual(before.roomChats); expect(s.platform.document.roomDirectory).toEqual(before.roomDirectory);
  const cold = await new BusinessRuntime(s.platform.call, auth, s.platform.clock).execute('bootstrap');
  expect(cold.roomChat!.voiceSelections![qa.roomID]).toEqual({ submissionID: qa.submissionID, voice: s.voice });
  for (const key of ['drafts','photoSelections','expressionSelections'] as const) expect(cold.roomChat![key]).toEqual(before.roomChatByAccount![s.a]![key]);
});
test('atomic join/send failure retains candidate and text; concurrent/replayed send publishes selected file once', async () => {
  const s = await setup(); await s.call('chat.draft', { roomID: qa.roomID, text: qa.text, submissionID: qa.textID }); await s.select();
  await expect(s.send({ confirmJoin: false })).rejects.toThrow('chat.joinRequired');
  const before = structuredClone(s.platform.document); s.platform.failWrite = true; await expect(s.send()).rejects.toThrow(); expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false; await Promise.all([s.send(), s.send()]);
  const rows = s.platform.document.roomChats!.messages.filter(m => m.id === qa.submissionID); expect(rows).toHaveLength(1);
  expect(rows[0]).toEqual({ id: qa.submissionID, roomID: qa.roomID, authorID: s.a, kind: 'voice', voice: { mediaID: qa.processedID, duration: qa.duration, disguise: true }, createdAt: expect.any(Number) });
  expect(JSON.stringify(rows)).not.toContain(qa.rawID); expect(s.selection()).toBeUndefined(); expect(s.state().roomChat!.drafts[qa.roomID]!.text).toBe(qa.text);
  expect(s.platform.document.roomDirectory!.rooms.find(r => r.id === qa.roomID)!.memberIDs.filter(id => id === s.a)).toHaveLength(1);
  await s.select({ submissionID: qa.nextID }); await s.send(); expect(s.selection()!.submissionID).toBe(qa.nextID);
  expect(s.state().roomChat!.conversations.find(c => c.roomID === qa.roomID)!.latestID).toBe(qa.submissionID);
  await expect(s.send({ voice: { ...s.voice, disguise: false, mediaID: qa.rawID } })).rejects.toThrow('chat.conflictingSubmission');
});
test('actual owned AAC metadata is verified before select and again before send; missing source still allows explicit discard', async () => {
  const s = await setup(), original = { ...s.platform.media.get(qa.processedID)! }, before = structuredClone(s.platform.document);
  for (const patch of [{ ownerID: 'foreign' }, { mime: 'image/jpeg' }, { duration: 61 }, { duration: 3 }, { duration: NaN }, { bytes: 20971521 }, { bytes: 0 }, { sampleRate: 1 }, { channels: 3 }]) {
    s.platform.media.set(qa.processedID, { ...original, ...patch }); await expect(s.select()).rejects.toThrow(); expect(s.platform.document).toEqual(before);
  }
  s.platform.media.set(qa.processedID, original); await s.select(); const selected = structuredClone(s.platform.document);
  s.platform.media.delete(qa.rawID); await expect(s.send()).rejects.toThrow('voice.missing'); expect(s.platform.document).toEqual(selected);
  await s.call('chat.voice.discard', { roomID: qa.roomID, submissionID: qa.submissionID }); expect(s.selection()).toBeUndefined();
});
test('1/60 boundaries pass; spoofed duration, raw outside range, malformed or private fields fail without writes', async () => {
  for (const duration of [1, 60]) {
    const s = await setup(); for (const id of [qa.rawID, qa.processedID]) s.platform.media.get(id)!.duration = duration;
    await s.select({ voice: { ...s.voice, duration } }); await s.send({ voice: { ...s.voice, duration } });
  }
  const s = await setup(), before = structuredClone(s.platform.document);
  for (const voice of [null, {}, { ...s.voice, duration: 0.99 }, { ...s.voice, duration: 60.01 }, { ...s.voice, rawMediaID: '../x' },
    { ...s.voice, disguise: false }, { ...s.voice, mediaID: qa.rawID }, { ...s.voice, voiceEditor: qa.privateSentinel }])
    await expect(s.select({ voice })).rejects.toThrow('voice.invalid');
  s.platform.media.get(qa.rawID)!.duration = 61; await expect(s.select()).rejects.toThrow('voice.invalid');
  await expect(s.select({ token: qa.privateSentinel })).rejects.toThrow('chat.invalid');
  await expect(s.call('chat.voice.fake', s.params)).rejects.toThrow('h5.invalidRequest'); expect(s.platform.document).toEqual(before);
});
test('explicit replacement/discard preserves originals on failure and rejects late stale operations', async () => {
  const s = await setup(); await s.select();
  await expect(s.select({ submissionID: qa.nextID })).rejects.toThrow('chat.voice.stale');
  await expect(s.select({ voice: { ...s.voice, disguise: false, mediaID: qa.rawID } })).rejects.toThrow('chat.conflictingSubmission');
  const next = { submissionID: qa.nextID, replacesSubmissionID: qa.submissionID };
  const before = structuredClone(s.platform.document); s.platform.failWrite = true; await expect(s.select(next)).rejects.toThrow(); expect(s.platform.document).toEqual(before);
  await expect(s.call('chat.voice.discard', { roomID: qa.roomID, submissionID: qa.submissionID })).rejects.toThrow(); expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false; await s.select(next);
  await expect(s.call('chat.voice.discard', { roomID: qa.roomID, submissionID: qa.submissionID })).rejects.toThrow('chat.voice.stale'); expect(s.selection()!.submissionID).toBe(qa.nextID);
  await s.call('chat.voice.discard', { roomID: qa.roomID, submissionID: qa.nextID }); expect(s.selection()).toBeUndefined();
  await expect(s.send()).rejects.toThrow('chat.voice.stale');
});
test('voice reserves stable IDs against text/photo/expression/location/other-room candidates in both directions', async () => {
  const s = await setup(); await s.select();
  const operations: [string, any][] = [
    ['chat.draft', { text: qa.text }], ['chat.send', { text: qa.text, confirmJoin: true }],
    ['chat.photo.begin', { mediaOperationID: qa.submissionID }], ['chat.expression.select', { emojiID: 'weather-expression-06' }],
    ['chat.location.select', { location: { latitude: 0, longitude: 0, title: '', address: '' } }],
    ['chat.voice.select', { roomID: qa.otherRoomID, voice: s.voice }],
  ];
  for (const [m, p] of operations) await expect(s.call(m, { roomID: qa.roomID, submissionID: qa.submissionID, ...p })).rejects.toThrow('chat.conflictingSubmission');
  for (const [method, fields] of operations.slice(0, 5).filter(([m]) => m !== 'chat.send')) {
    const other = await setup(), submissionID = qa.nextID;
    await other.call(method, { roomID: qa.roomID, submissionID, ...fields, ...(method === 'chat.photo.begin' ? { mediaOperationID: submissionID } : {}) });
    await expect(other.select({ submissionID })).rejects.toThrow('chat.conflictingSubmission');
  }
});
test('corrupt private/public voice fails explicitly and never silently resets original data', async () => {
  const s = await setup(); await s.select(); s.selection()!.voice.duration = 999;
  const before = structuredClone(s.platform.document); await s.call('bootstrap'); expect(s.state().roomChatError).toBe(true); await expect(s.send()).rejects.toThrow('chat.loadFailed'); expect(s.platform.document).toEqual(before);
  delete s.platform.document.roomChatByAccount![s.a]!.voiceSelections![qa.roomID];
  s.platform.document.roomChats!.messages.push({ id: qa.submissionID, roomID: qa.roomID, authorID: s.a, kind: 'voice', createdAt: 800000000, voice: { mediaID: qa.processedID, duration: qa.duration, disguise: true, rawMediaID: qa.rawID } as any });
  const publicBefore = structuredClone(s.platform.document); await s.call('bootstrap'); expect(s.state().roomChatError).toBe(true); expect(s.platform.document).toEqual(publicBefore);
});
test('A/B private candidates, hidden blocked messages, language IDs and removal ownership remain isolated', async () => {
  const s = await setup(); await s.select(); await s.send(); await s.select({ submissionID: qa.nextID }); const privateA = structuredClone(s.platform.document.roomChatByAccount![s.a]);
  await s.call('logout'); await s.call('registration.begin', { email: qa.otherEmail, password: auth.password }); await s.call('registration.verify', { code: auth.verificationCode });
  await s.call('registration.profile', { nickname: 'Voice Sky', avatarID: 'rain', adult: true }); await s.call('registration.mood', { mood: 'quiet' }); await s.call('registration.finish');
  const b = s.state().account!.id; expect(s.state().roomChat!.voiceSelections).toEqual({});
  expect(s.state().roomChat!.messages.find(m => m.id === qa.submissionID)!.voice).toEqual({ mediaID: qa.processedID, duration: qa.duration, disguise: true });
  await expect(s.select({ submissionID: qa.otherID })).rejects.toThrow('voice.missing');
  s.platform.media.set(qa.otherRawID, { ...s.platform.media.get(qa.otherRawID)!, ownerID: b });
  const bVoice = { rawMediaID: qa.otherRawID, mediaID: qa.otherRawID, duration: qa.duration, disguise: false };
  await s.select({ submissionID: qa.otherID, voice: bVoice }); await s.call('language', { language: 'th' }); expect(s.state().roomChat!.voiceSelections![qa.roomID]!.voice).toEqual(bVoice);
  await s.call('safety.block', { userID: s.a }); expect(s.state().roomChat!.messages.find(m => m.id === qa.submissionID)).toBeUndefined();
  expect(s.platform.document.roomChatByAccount![s.a]).toEqual(privateA);
  const privateB = structuredClone(s.platform.document.roomChatByAccount![b]);
  const result = applyAccountRemoval(s.platform.document, planAccountRemoval([s.platform.document], s.platform.document.accounts.find(a => a.id === s.a)!));
  expect(result.roomChats!.messages.some(m => m.authorID === s.a)).toBe(false); expect(result.roomChatByAccount?.[s.a]).toBeUndefined(); expect(result.roomChatByAccount![b]).toEqual(privateB);
});

test('private room editor cold-restores operation and revision without altering confirmed voice or main publishing draft', async () => {
 const s=await setup();await s.select();await s.call('publishing.open');const main=structuredClone(s.platform.document.publishingByAccount);
 await s.call('chat.voice.openEditor',{roomID:qa.roomID,editorID:qa.otherID});
 await s.call('chat.voice.saveEditor',{roomID:qa.roomID,editorID:qa.otherID,revision:0,editor:{captureID:qa.textID,capturePending:true,disguiseRequested:false,useProcessed:false}});
 const cold=await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('bootstrap');expect(cold.roomChat!.voiceEditors![qa.roomID]!.editor.capturePending).toBe(true);
 expect(cold.roomChat!.voiceSelections![qa.roomID]!.voice).toEqual(s.voice);expect(s.platform.document.publishingByAccount).toEqual(main);
 await expect(s.send()).rejects.toThrow('voice.finishFirst');await expect(s.select()).rejects.toThrow('voice.finishFirst');
 await expect(s.call('chat.voice.useEditor',{roomID:qa.roomID,editorID:qa.otherID,revision:1,submissionID:qa.nextID,replacesSubmissionID:qa.submissionID})).rejects.toThrow('voice.finishFirst');
});
test('ready editor use derives the exact attachment, rejects pending receipt, atomically replaces then leaves newer editor on old retry',async()=>{
 const s=await setup();await s.select();const p={roomID:qa.roomID,editorID:qa.otherID};await s.call('chat.voice.openEditor',p);
 const editor={captureID:qa.textID,rawMediaID:qa.rawID,rawDuration:qa.duration,disguiseRequested:false,useProcessed:false};await s.call('chat.voice.saveEditor',{...p,revision:0,editor});
 const use={...p,revision:1,submissionID:qa.nextID,replacesSubmissionID:qa.submissionID};
 s.platform.audioReceipts.set(qa.textID,{captureID:qa.textID,contextID:qa.otherID,state:'ready'});await expect(s.call('chat.voice.useEditor',use)).rejects.toThrow('voice.finishFirst');
 s.platform.audioReceipts.clear();const before=structuredClone(s.platform.document);s.platform.failWrite=true;await expect(s.call('chat.voice.useEditor',use)).rejects.toThrow();expect(s.platform.document).toEqual(before);
 s.platform.failWrite=false;await s.call('chat.voice.useEditor',use);expect(s.selection()!.voice).toEqual({rawMediaID:qa.rawID,mediaID:qa.rawID,duration:qa.duration,disguise:false});expect(s.state().roomChat!.voiceEditors?.[qa.roomID]).toBeUndefined();
 await s.call('chat.voice.openEditor',{roomID:qa.roomID,editorID:qa.expressionID});await s.call('chat.voice.useEditor',use);expect(s.state().roomChat!.voiceEditors![qa.roomID]!.id).toBe(qa.expressionID);
});
test('editor writes reject stale revision, forged metadata, null/malformed editor and unsafe cross-kind IDs',async()=>{
 const s=await setup(),p={roomID:qa.roomID,editorID:qa.otherID};await s.call('chat.voice.openEditor',p);const before=structuredClone(s.platform.document);
 for(const editor of [null,{capturePending:true,disguiseRequested:false,useProcessed:false},{rawMediaID:qa.rawID,rawDuration:10,disguiseRequested:false,useProcessed:false},{disguiseRequested:false,useProcessed:false,token:'secret'}])await expect(s.call('chat.voice.saveEditor',{...p,revision:0,editor})).rejects.toThrow();
 await expect(s.call('chat.voice.saveEditor',{...p,revision:1,editor:{disguiseRequested:false,useProcessed:false}})).rejects.toThrow('chat.voice.stale');expect(s.platform.document).toEqual(before);
 await expect(s.call('chat.photo.begin',{roomID:qa.roomID,mediaOperationID:qa.otherID})).rejects.toThrow('chat.conflictingSubmission');
 await expect(s.select({submissionID:qa.otherID})).rejects.toThrow('voice.finishFirst');
});
test('editor explicit discard cancels owned operation, failed commit retains editor and confirmed candidate; successful retry preserves other drafts',async()=>{
 const s=await setup();await s.select();const p={roomID:qa.roomID,editorID:qa.otherID};await s.call('chat.voice.openEditor',p);
 await s.call('chat.voice.saveEditor',{...p,revision:0,editor:{captureID:qa.textID,capturePending:true,disguiseRequested:false,useProcessed:false}});
 s.platform.audioReceipts.set(qa.textID,{captureID:qa.textID,contextID:qa.otherID,state:'recording'});
 const before=structuredClone(s.platform.document);s.platform.failWrite=true;await expect(s.call('chat.voice.discardEditor',{...p,revision:1})).rejects.toThrow();expect(s.platform.document).toEqual(before);
 s.platform.failWrite=false;await s.call('chat.voice.discardEditor',{...p,revision:1});expect(s.state().roomChat!.voiceEditors?.[qa.roomID]).toBeUndefined();expect(s.selection()!.voice).toEqual(s.voice);await s.send();
});

test('pending capture cannot be forged ready with old audio or forgotten active jobs; a matching native ready receipt is required before acknowledgement',async()=>{
 const s=await setup(),p={roomID:qa.roomID,editorID:qa.otherID};await s.call('chat.voice.openEditor',p);
 const pending={captureID:qa.textID,capturePending:true,rawMediaID:qa.rawID,rawDuration:qa.duration,disguiseRequested:false,useProcessed:false};
 await s.call('chat.voice.saveEditor',{...p,revision:0,editor:pending});
 const completed={...pending,capturePending:false},before=structuredClone(s.platform.document);
 await expect(s.call('chat.voice.saveEditor',{...p,revision:1,editor:completed})).rejects.toThrow('voice.finishFirst');expect(s.platform.document).toEqual(before);
 s.platform.audioReceipts.set(qa.textID,{contextID:qa.otherID,captureID:qa.textID,state:'recording'});
 await expect(s.call('chat.voice.saveEditor',{...p,revision:1,editor:{...completed,captureID:undefined}})).rejects.toThrow('voice.finishFirst');
 s.platform.audioReceipts.set(qa.textID,{contextID:qa.otherID,captureID:qa.textID,state:'ready',file:{id:qa.otherRawID}});
 await expect(s.call('chat.voice.saveEditor',{...p,revision:1,editor:completed})).rejects.toThrow('voice.finishFirst');
 await s.call('chat.voice.saveEditor',{...p,revision:1,editor:{...completed,rawMediaID:qa.otherRawID}});
 await expect(s.call('chat.voice.useEditor',{...p,revision:2,submissionID:qa.nextID})).rejects.toThrow('voice.finishFirst');
 s.platform.audioReceipts.clear();s.platform.audioReceipts.set(qa.photoID,{contextID:qa.otherID,captureID:qa.photoID,state:'processing'});
 await expect(s.call('chat.voice.useEditor',{...p,revision:2,submissionID:qa.nextID})).rejects.toThrow('voice.finishFirst');
 s.platform.audioReceipts.clear();await s.call('chat.voice.useEditor',{...p,revision:2,submissionID:qa.nextID});expect(s.selection()!.voice.mediaID).toBe(qa.otherRawID);
});

test('使用录音一次提交入房与消息，失败和回执重放保留正确编辑器', async () => {
  const s = await setup(), roomID = qa.otherRoomID, editorID = qa.textID;
  const editor = {rawMediaID: qa.rawID, rawDuration: qa.duration, disguiseRequested: false, useProcessed: false};
  const voice = {rawMediaID: qa.rawID, mediaID: qa.rawID, duration: qa.duration, disguise: false};
  const room = () => s.platform.document.roomDirectory!.rooms.find(entry => entry.id === roomID)!;
  await s.call('chat.voice.openEditor', {roomID, editorID});
  await s.call('chat.voice.saveEditor', {roomID, editorID, revision: 0, editor});
  const params = {roomID, editorID, revision: 1, submissionID: qa.submissionID, voice};
  const send = () => s.call('chat.voice.sendEditor', params);
  const before = structuredClone(s.platform.document);
  await expect(s.call('chat.voice.sendEditor', {...params, roomID: qa.roomID})).rejects.toThrow();
  s.platform.failWrite = true;
  await expect(send()).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
  s.platform.failWrite = false;
  await Promise.all([send(), send()]);
  expect(room().memberIDs.filter(id => id === s.a)).toHaveLength(1);
  expect(s.platform.document.roomChats!.messages.filter(row => row.id === qa.submissionID)).toHaveLength(1);
  await s.call('chat.voice.openEditor', {roomID, editorID: qa.nextID});
  await send();
  expect(s.platform.document.roomChatByAccount![s.a]!.voiceEditors![roomID]!.id).toBe(qa.nextID);
});
