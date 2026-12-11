import { expirePendingOperation } from "./task-feedback";
import {test,expect,type Page} from "./task-feedback";
import {chatFixture} from './chat-fixture';
import {installVoicePlatform} from './voice-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import demo from '../src/data/demo.json' with {type:'json'};
import f from './fixtures/direct-messages.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
const cid=f.conversationAB,owner=seed.accounts[0]!.id,peer=demo.community.authors[1]!.id;
const directory=process.env.WEMUA_DIRECT_VOICE_EVIDENCE_DIR??'test-results/revalidation/p4h-direct-voice/ui/web';
function document(){const d:any=structuredClone(seed),[leftUserID,rightUserID]=[owner,peer].sort();d.directMessages={version:1,conversations:[{id:cid,leftUserID,rightUserID,createdAt:820000000}],messages:[]};d.h5NavigationByAccount={[owner]:{selectedTab:'messages',directory:'room',feed:'forYou',stacks:{messages:[{page:'direct',id:cid}]},offsets:{},search:{}}};return d;}
async function setup(page:Page,width=375,language='en',doc=document(),files:any[]=[]){await chatFixture(page,width,language,doc,()=>installVoicePlatform(page,'chatDocument',files));await expect(page.getByTestId('direct.page')).toBeVisible();}
const state=(page:Page)=>page.evaluate(()=>structuredClone((window as any).chatDocument));
const open=async(page:Page)=>{await page.getByTestId('direct.voice').click();await expect(page.getByTestId('voice.screen')).toBeVisible();};
async function record(page:Page){await open(page);await page.getByTestId('voice.start').click();await page.getByTestId('voice.stop').click();await expect(page.getByTestId('voice.use')).toBeEnabled();}
// 旧版本在“使用录音”后留下已选附件；升级后仍能恢复或丢弃。
function legacySelection(doc: any) {
 const id = 'E7400000-0000-4000-8000-000000000005';
 const voice = { rawMediaID: id, mediaID: id, duration: 1.5, disguise: false };
 doc.directByAccount ??= {};
 const own = doc.directByAccount[owner] ??= { drafts: {}, readIDs: {}, dismissedPrompts: [] };
 own.voiceSelections = {[cid]: {submissionID: 'E7400000-0000-4000-8000-000000000001', voice}};
 return {id, duration: 1.5, bytes: 20000, mime: 'audio/mp4', sampleRate: 24000, channels: 1};
}
for(const width of [320,375,390,430])for(const language of ['en','th'])test(`direct voice ${width} ${language}: shared recorder, selected-only send, preserved text, player and inbox`,async({page})=>{
 await setup(page,width,language);const words=language==='en'?en:th;await page.getByTestId('direct.input').fill(f.privateA);const before=await state(page);
 await open(page);expect(await page.getByTestId('direct.title').evaluate(e=>!!e.closest('[inert]'))).toBe(true);await page.screenshot({path:`${directory}/${width}-${language}-idle.png`});
 await page.getByTestId('voice.start').click();await page.evaluate(()=>(window as any).advanceVoice(24));await expect(page.getByTestId('voice.time')).toHaveText('00:24');await page.screenshot({path:`${directory}/${width}-${language}-recording.png`});
 await page.getByTestId('voice.stop').click();await expect(page.getByTestId('voice.use')).toBeEnabled();await page.getByTestId('voice.disguise').click();await expect(page.getByTestId('voice.use')).toBeEnabled();await page.screenshot({path:`${directory}/${width}-${language}-preview.png`});
 await page.getByTestId('voice.use').click();await expect(page.getByTestId('chat.voice.editor')).toHaveCount(0);
 await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);
 const current=await state(page),row=current.directMessages.messages[0];expect(current.directMessages.messages).toHaveLength(1);expect(Object.keys(row.voice).sort()).toEqual(['disguise','duration','mediaID']);expect(row.kind).toBe('voice');expect(current.directByAccount[owner].drafts[cid].text).toBe(f.privateA);expect(current.roomDirectory).toEqual(before.roomDirectory);
 const note=page.getByTestId('direct.message.'+row.id).locator('.voice-note');await expect(note).toBeVisible();await expect(note.locator('.voice-note-play')).toBeEnabled();await expect(note).toContainText(words['voice.tapListen']);await expect(note.locator('strong')).toHaveCSS('font-size','14px');const box=(await note.boundingBox())!;expect(box.x).toBeGreaterThanOrEqual(15);expect(box.x+box.width).toBeLessThanOrEqual(width-15);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`${directory}/${width}-${language}-sent.png`});
 await note.locator('.voice-note-play').click();await expect(note).toContainText(words['voice.playing']);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await expect(note).toContainText(words['voice.tapListen']);await page.getByTestId('navigation.back').click();await expect(page.getByTestId('conversation.'+cid)).toContainText(words['voice.note']);
});
test('变声处理保持语音预览的位置，取消后可以继续使用录音', async ({page}) => {
 await setup(page, 320, 'en');
 await record(page);
 const recorder = page.getByTestId('voice.screen');
 const disguise = page.getByTestId('voice.disguise');
 const use = page.getByTestId('voice.use');
 const geometry = () => recorder.evaluate(element => {
  const scroll = element.querySelector('.voice-scroll')!;
  const footer = element.querySelector('.voice-footer')!;
  return {
   scrollTop: scroll.scrollTop,
   scrollHeight: scroll.clientHeight,
   footerTop: footer.getBoundingClientRect().top,
   footerHeight: footer.getBoundingClientRect().height,
  };
 });
 await disguise.scrollIntoViewIfNeeded();
 const preview = await geometry();
 await page.evaluate(() => { (window as any).holdVoiceProcess = true; });
 await disguise.click();
 await expect.poll(() => page.evaluate(() => (window as any).voiceProcesses)).toBe(1);
 await expect(recorder.locator('h1')).toHaveText(en['voice.listenTitle'], {timeout: 2000});
 await expect(page.getByTestId('voice.status')).toHaveText(en['voice.processing']);
 await expect(use).toBeVisible();
 await expect(use).toBeDisabled();
 await expect(page.getByTestId('voice.stop')).toHaveCount(0);
 await expect(page.getByTestId('feedback.loading')).toHaveCount(0);
 expect(await geometry()).toEqual(preview);

 await page.getByTestId('voice.cancel').click();
 await expect(disguise).toHaveAttribute('aria-checked', 'false');
 await expect(use).toBeEnabled();
 expect((await state(page)).directMessages.messages).toHaveLength(0);

 await page.evaluate(() => { (window as any).holdVoiceProcess = false; });
 await disguise.click();
 await expect(disguise).toHaveAttribute('aria-checked', 'true');
 await expect(use).toBeEnabled();
 await use.click();
 await expect(recorder).toHaveCount(0);
 const saved = await state(page);
 expect(saved.directMessages.messages).toHaveLength(1);
 expect(saved.directMessages.messages[0].voice.disguise).toBe(true);
});

test('private voice save/use/send failures retain input and the exact attachment until retry succeeds',async({page})=>{
 await setup(page);await page.getByTestId('direct.input').fill(f.privateA);await open(page);await page.getByTestId('voice.start').click();await page.evaluate(()=>(window as any).failVoiceSave=true);await page.getByTestId('voice.stop').click();await expect(page.getByTestId('voice.retry')).toBeVisible();expect(await page.evaluate(()=>(window as any).voiceAcks)).toBe(0);await page.evaluate(()=>(window as any).failVoiceSave=false);await page.getByTestId('voice.retry').click();await expect(page.getByTestId('voice.use')).toBeEnabled();expect(await page.evaluate(()=>(window as any).voiceStarts)).toBe(1);
 const before = await state(page);
 await page.evaluate(()=>(window as any).chatFail=true);
 await page.getByTestId('voice.use').click();
 await expect(page.getByTestId('task.error')).toBeVisible();
 expect((await state(page)).directByAccount).toEqual(before.directByAccount);
 expect((await state(page)).directMessages).toEqual(before.directMessages);
 await page.evaluate(()=>(window as any).chatFail=false);
 await page.getByTestId('voice.use').click();
 await expect(page.getByTestId('chat.voice.editor')).toHaveCount(0);
 expect((await state(page)).directMessages.messages).toHaveLength(1);
 await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);
});
test('cold private editor/candidate resumes without recording again, discard preserves text and prior selected clip',async({page})=>{
 const oldDoc = document(), file = legacySelection(oldDoc);
 await setup(page,375,'en',oldDoc,[file]);await page.getByTestId('direct.input').fill(f.privateA);await page.getByTestId('direct.voice.continue').click();await page.getByTestId('chat.voice.record').click();await page.evaluate(()=>(window as any).voicePermissionDenied=true);await page.getByTestId('voice.start').click();await expect(page.getByTestId('voice.retry')).toBeVisible();await page.getByTestId('voice.screen').getByTestId('navigation.back').click();await page.getByTestId('chat.voice.keep').click();const saved=await state(page),files=await page.evaluate(()=>[...(window as any).voiceFiles.values()]);const p=await page.context().newPage();
 try{await setup(p,320,'th',saved,files);await p.getByTestId('direct.voice.continue').click();await expect(p.getByTestId('voice.screen')).toBeVisible();expect(await p.evaluate(()=>(window as any).voiceStarts)).toBe(0);await p.getByTestId('voice.screen').getByTestId('navigation.back').click();await expect(p.getByTestId('chat.voice.send')).toBeDisabled();await p.getByTestId('chat.voice.discardRecording').click();await expect(p.getByTestId('chat.voice.send')).toBeEnabled();await p.getByTestId('chat.voice.discard').click();await p.getByTestId('chat.voice.keep').click();await expect(p.getByTestId('direct.input')).toHaveValue(f.privateA);expect((await state(p)).directMessages.messages).toEqual([]);}finally{await p.close();}
});
test("timed-out text save requires reconciliation before explicit recorder cancellation",async({page})=>{
 await page.clock.install();

 await setup(page);await page.evaluate(()=>(window as any).holdRoomTextSave=true);await page.getByTestId('direct.input').fill(f.privateA);await expect.poll(()=>page.evaluate(()=>typeof (window as any).releaseRoomTextWrite)).toBe('function');await page.getByTestId('direct.voice').click();await expirePendingOperation(page);await page.evaluate(()=>(window as any).releaseRoomTextWrite());await expect(page.getByTestId('chat.voice.editor')).toHaveCount(0);await page.getByRole('button',{name:en['feedback.checkSaved'],exact:true}).click();await open(page);await page.evaluate(()=>(window as any).holdVoiceEditorSave=true);await page.getByTestId('voice.start').click();await expect.poll(()=>page.evaluate(()=>typeof (window as any).releaseVoiceEditorWrite)).toBe('function');await page.getByTestId('voice.cancel').click();await page.evaluate(()=>(window as any).releaseVoiceEditorWrite());await expect(page.getByTestId('chat.voice.editor')).toHaveCount(0);expect(await page.evaluate(()=>(window as any).voiceStarts)).toBe(0);await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);
});
test('拉黑后隐藏语音会话；原有录音和未发送的旧附件仍保留',async({page})=>{
 await setup(page);await record(page);await page.getByTestId('voice.use').click();
 await expect(page.getByTestId('chat.voice.editor')).toHaveCount(0);
 const doc=await state(page);
 const files=await page.evaluate(()=>[...(window as any).voiceFiles.values()]);
 files.push(legacySelection(doc));
 doc.socialSafetyByAccount={[owner]:{blocks:[{userID:peer,createdAt:820000000}],reports:[]}};
 const p=await page.context().newPage();
 try {
  await chatFixture(p,375,'en',doc,()=>installVoicePlatform(p,'chatDocument',files));
  await expect.poll(()=>p.evaluate(()=>!!(window as any).chatDocument)).toBe(true);
  await expect(p.getByTestId('direct.voice')).toHaveCount(0);
  await expect(p.locator('.direct-message .voice-note')).toHaveCount(0);
  expect((await state(p)).directMessages).toEqual(doc.directMessages);
  expect((await state(p)).directByAccount[owner].voiceSelections).toEqual(doc.directByAccount[owner].voiceSelections);
 } finally {await p.close();}
});
test('private note failure retries a fresh scoped native URL without changing the saved message',async({page})=>{
 await setup(page);await record(page);const failedURLs:string[]=[];
 await page.route('**/media/*.m4a*',route=>{failedURLs.push(route.request().url());return route.abort();});await page.getByTestId('voice.use').click();
 const note=page.locator('.direct-message .voice-note'),before=await state(page);await expect(note.locator('[role=alert]')).toBeVisible();expect(failedURLs.length).toBeGreaterThan(0);const first=new URL(failedURLs.at(-1)!);expect(first.searchParams.get('account')).toBe(owner);expect(first.searchParams.get('attempt')).toBe('0');
 await page.unroute('**/media/*.m4a*');const retries:string[]=[];await page.route('**/media/*.m4a*',route=>{retries.push(route.request().url());return route.fulfill({status:200,headers:{'Cache-Control':'no-store'},contentType:'audio/mp4',body:Buffer.from(qa.audioProbe.sourceBase64,'base64')});});
 await note.getByRole('button',{name:'Try again',exact:true}).click();await expect(note).toContainText(en['voice.playing']);const retried=new URL(retries.at(-1)!);expect(retried.searchParams.get('attempt')).toBe('1');expect(retried.searchParams.get('view')).toBe(first.searchParams.get('view'));expect(retried.searchParams.get('account')).toBe(owner);expect(retried.href).not.toBe(first.href);expect((await state(page)).directMessages).toEqual(before.directMessages);
});
test('cancelled/lost touch capture never opens a private recorder or asks native permission',async({page})=>{
 await setup(page);const button=page.getByTestId('direct.voice');
 for(const type of ['pointercancel','lostpointercapture']){
  await button.dispatchEvent('pointerdown',{pointerId:7,isPrimary:true,pointerType:'touch',button:0,buttons:1,clientX:30,clientY:740});
  await button.dispatchEvent(type,{pointerId:7,isPrimary:true,pointerType:'touch'});
  await button.dispatchEvent('pointerup',{pointerId:7,isPrimary:true,pointerType:'touch',button:0,buttons:0,clientX:30,clientY:740});
 }
 await expect(page.getByTestId('chat.voice.editor')).toHaveCount(0);expect(await page.evaluate(()=>(window as any).voiceStarts)).toBe(0);expect((await state(page)).directMessages.messages).toEqual([]);
});
test('loading a private note can be cancelled and a late AAC response cannot resume playback',async({page})=>{
 await setup(page);await record(page);const routes:any[]=[];await page.route('**/media/*.m4a*',route=>{routes.push(route);});await page.getByTestId('voice.use').click();
 const note=page.locator('.direct-message .voice-note'),before=await state(page);await note.locator('.voice-note-play').click();await expect(note.getByTestId('voice.cancelPlayback')).toBeVisible();await note.getByTestId('voice.cancelPlayback').click();await expect(note.getByTestId('voice.cancelPlayback')).toHaveCount(0);
 for(const route of routes)await route.fulfill({status:200,headers:{'Cache-Control':'no-store'},contentType:'audio/mp4',body:Buffer.from(qa.audioProbe.sourceBase64,'base64')});
 await expect(note).toContainText(en['voice.tapListen']);await expect(note.locator('[role=alert]')).toHaveCount(0);expect((await state(page)).directMessages).toEqual(before.directMessages);
});
