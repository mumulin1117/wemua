import {test,expect,type Page} from '@playwright/test';
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import demo from '../src/data/demo.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
import zh from '../src/locales/zh-Hans.json' with {type:'json'};
const target=demo.community.authors[1]!.id;
const directory=process.env.WEMUA_VIDEO_EVIDENCE_DIR??'test-results/revalidation/video-dialing/web';
const read=(page:Page)=>page.evaluate(()=>(window as any).chatDocument);
async function setup(page:Page,width=375,language='en',mode='unavailable',change?:(d:any)=>void,route='video'){
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id;
 doc.community.follows=[{userID:owner,authorID:target},{userID:target,authorID:owner}];
 doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'profile',id:target},...(route==='video'?[{page:'video',id:target}]:[])]},offsets:{},search:{}}};
 change?.(doc);
 await chatFixture(page,width,language,doc,async()=>{
  await page.addInitScript(({mode})=>{
   const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;w.videoMode=mode;w.videoRequests=[];w.videoPermissionRequests=[];w.videoContexts={};
   w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{
    if(!r.method.startsWith('video.')){const result=await base(r);if(r.method==='storage.read'&&w.videoLoseMutual&&result.data?.document){const d=result.data.document;d.community.follows=d.community.follows.filter((f:any)=>f.userID===d.session.userID);}return result;}
    const p=r.params;
    if(r.method==='video.request'&&p.action==='microphonePermission'){
     w.videoPermissionRequests.push(structuredClone(p));
     const microphonePermission = w.videoMode==='permission-pending'
      ? await new Promise(resolve=>w.releaseVideoPermission=resolve)
      : 'authorized';
     return {id:r.id,ok:true,data:{contextID:p.contextID,operationID:p.operationID,microphonePermission}};
    }
    w.videoRequests.push(structuredClone(r));
    let state=w.videoContexts[p.contextID]??{contextID:p.contextID,state:'idle',camera:false,microphone:false,revision:0};
    const fail=(key:string)=>({id:r.id,ok:false,error:{code:'fixture',messageKey:key}});
    if(r.method==='video.request'){
     if(p.action==='start'&&w.videoMode==='unavailable')return fail('video.cameraUnavailable');
     if(p.action==='start'&&w.videoMode==='denied')return fail('video.cameraDenied');
     if(p.action==='start'&&w.videoMode==='hold')await new Promise(resolve=>w.releaseVideoStart=resolve);
     if(p.action==='switch'&&w.videoSwitchFail)return fail('video.startFailed');
     if(p.action==='microphone'&&w.videoMicDenied)return fail('video.microphoneDenied');
     state={contextID:p.contextID,operationID:p.operationID,state:'ready',camera:p.action==='start'?p.camera:p.action==='camera'?p.enabled:state.camera,microphone:p.action==='start'?p.microphone:p.action==='microphone'?p.enabled:state.microphone,position:p.position??state.position??'front',revision:state.revision+1,capturing:true,cameraPermission:'authorized',microphonePermission:'authorized'};state.capturing=state.camera||state.microphone;
    }
    if(r.method==='video.cancel'){
     if(w.videoStopFail)return fail('video.unavailable');
     if(w.videoHoldStop)await new Promise(resolve=>w.releaseVideoStop=resolve);
     state={contextID:p.contextID,state:'closed',camera:false,microphone:false,revision:state.revision+1};
    }
    if(r.method==='video.status'&&w.videoExternalStopping)state={contextID:p.contextID,state:'stopping',camera:false,microphone:false,capturing:true,revision:state.revision+1};
    w.videoContexts[p.contextID]=state;return{id:r.id,ok:true,data:structuredClone(state)};
   };
  },{mode});
 });
 await expect(page.getByTestId(route==='video'?'video.page':'profile.page')).toBeVisible();
}
for(const width of [320,375,390,430])for(const language of ['en','th','zh-Hans'] as const)test(`video ${width} ${language}: local slices, honest SDK failure, all controls within safe bounds and source return`,async({page})=>{
 await setup(page,width,language);const dict={en,th,'zh-Hans':zh}[language],before=await read(page);
 expect(await page.evaluate(()=>(window as any).videoRequests.length)).toBe(0);
 const connecting = {en:'Connecting......',th:'กำลังเชื่อมต่อ......','zh-Hans':'连接中......'}[language];
 await expect(page.getByTestId('video.connection')).toHaveText(connecting);await expect(page.getByTestId('video.name')).toHaveText('Tao Beats');
 await expect(page.getByTestId('video.peerAvatar')).toHaveAttribute('src', /\/SkySunnyArt\.png$/);
 await expect(page.getByTestId('video.selfAvatar')).toHaveAttribute('src', /\/SkyCloudArt\.png$/);
 await expect(page.getByTestId('video.copy')).toHaveCount(0);
 await expect(page.getByTestId('video.camera')).toBeEnabled();await expect(page.getByTestId('video.microphone')).toBeDisabled();
 for(const id of ['video.back','video.more','video.camera','video.microphone','video.end','video.self']){const b=(await page.getByTestId(id).boundingBox())!;expect(b.x).toBeGreaterThanOrEqual(0);expect(b.x+b.width).toBeLessThanOrEqual(width);expect(b.y).toBeGreaterThanOrEqual(width===320?20:width===375?44:width===390?47:59);expect(b.y+b.height).toBeLessThanOrEqual((await page.viewportSize())!.height-(width===320?0:34));}
 for(const id of ['video.camera','video.microphone','video.end']){const img=page.getByTestId(id).locator('img');await expect.poll(()=>img.evaluate((i:HTMLImageElement)=>i.naturalWidth)).toBe(216);await expect(img).toHaveCSS('width','54px');}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`${directory}/${width}-${language}-idle.png`});
 await page.getByTestId('video.start').click();await expect(page.getByTestId('video.error')).toHaveText(dict['video.cameraUnavailable']);await expect(page.getByTestId('video.start')).toBeEnabled();await page.getByTestId('video.start').click();await expect(page.getByTestId('video.start')).toBeEnabled();
 await page.screenshot({path:`${directory}/${width}-${language}-unavailable.png`});expect((await read(page)).community).toEqual(before.community);expect((await read(page)).roomChats).toEqual(before.roomChats);expect((await read(page)).directMessages).toEqual(before.directMessages);
 await page.getByTestId('video.end').click();await expect(page.getByTestId('profile.page')).toBeVisible();
});
const callCharacters = [
 ['sunny', 'SkySunnyArt'], ['rain', 'SkyRainArt'], ['moon_dreamer', 'SkyMoonArt'],
 ['cloud_friend', 'SkyCloudArt'], ['aurora_muse', 'SkyAuroraArt'],
 ['eclipse_prince', 'SkyEclipseArt'], ['frost_empress', 'SkyFrostArt'],
] as const;
for (const [index, [peerID, peerArt]] of callCharacters.entries()) {
 test(`拨号背景使用完整角色原图并铺满两个画面：${peerID}`, async ({page}) => {
  const [selfID, selfArt] = callCharacters[(index + 1) % callCharacters.length]!;
  await setup(page, 390, 'en', 'unavailable', doc => {
   doc.community.authors.find((author: {id: string}) => author.id === target).characterID = peerID;
   const account = doc.accounts[0];
   account.avatarID = selfID;
   if (!account.starterCharacterIDs.includes(selfID)) account.collectedCharacters[selfID] = 1;
  });
  for (const [testID, art] of [['video.peerAvatar', peerArt], ['video.selfAvatar', selfArt]] as const) {
   const portrait = page.getByTestId(testID);
   await expect(portrait).toHaveAttribute('src', `./images/${art}.png`);
   const metrics = await portrait.evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const photo = img.getBoundingClientRect(), frame = img.parentElement!.getBoundingClientRect();
    const css = getComputedStyle(img);
    return {
     dimensions: [img.naturalWidth, img.naturalHeight],
     fillsFrame: photo.left <= frame.left && photo.right >= frame.right && photo.top <= frame.top && photo.bottom >= frame.bottom,
     radius: css.borderTopLeftRadius, color: css.backgroundColor, fit: css.objectFit,
    };
   });
   expect(metrics).toMatchObject({dimensions:[1024,1536], fillsFrame:true, radius:'0px', fit:'cover'});
   expect(metrics.color).toMatch(/^rgb\(/);
  }
 });
}
test('375 design anchors preserve tile, three 54px controls and nickname baseline',async({page})=>{
 await setup(page);const tile=(await page.getByTestId('video.self').boundingBox())!;expect(tile).toMatchObject({x:254,y:132,width:106,height:154});
 for(const [id,x]of [['video.microphone',20],['video.camera',160.5],['video.end',301]] as const){const b=(await page.getByTestId(id).boundingBox())!;expect(b.x).toBeCloseTo(x,1);expect(b.y).toBeCloseTo(709,0);expect(b.width).toBe(54);expect(b.height).toBe(54);}
 expect((await page.getByTestId('video.name').boundingBox())!.y).toBeCloseTo(58,0);
});
for (const language of ['en', 'th'] as const) test(`dialing returns at four seconds with a single offline notice in ${language}`, async ({page}) => {
 const start = new Date('2026-01-15T12:00:00Z');
 await page.clock.install({ time: start });
 await page.clock.pauseAt(new Date(start.getTime() + 1000));
 await setup(page, 390, language, 'unavailable', doc => { doc.accounts[0].avatarID = 'rain'; });
 const before = await read(page);
 await expect(page.getByTestId('video.start')).toBeEnabled();
 await expect(page.getByTestId('video.selfAvatar')).toHaveAttribute('src', /\/SkyRainArt\.png$/);
 await page.clock.fastForward(3999);
 await expect(page.getByTestId('video.page')).toBeVisible();
 await expect(page.getByTestId('feedback.toast')).toHaveCount(0);
 await page.clock.fastForward(1);
 const words = language === 'en' ? en : th;
 await expect(page.getByTestId('feedback.toast')).toHaveText(words['video.ui.offline']);
 await expect(page.getByTestId('profile.page')).toBeVisible();
 expect(await page.evaluate(() => (window as any).videoRequests)).toEqual([]);
 const after = await read(page);
 expect(after.directMessages).toEqual(before.directMessages);
 expect(after.community).toEqual(before.community);
 await page.clock.fastForward(2000);
 await expect(page.getByTestId('feedback.toast')).toHaveCount(0);
});
test('manual hangup cancels the pending offline return', async ({ page }) => {
 await page.clock.install();
 await setup(page);
 await page.getByTestId('video.end').click();
 await expect(page.getByTestId('profile.page')).toBeVisible();
 await page.clock.fastForward(4001);
 await expect(page.getByTestId('profile.page')).toBeVisible();
 await expect(page.getByTestId('feedback.toast')).toHaveCount(0);
});
test('开启前置预览后保持在页面，挂断时等待摄像头停止', async ({page}) => {
 await page.clock.install();
 await setup(page, 375, 'en', 'ready');
 await page.getByTestId('video.camera').click();
 await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed', 'true');
 await page.evaluate(() => (window as any).videoHoldStop = true);
 await page.clock.fastForward(4000);
 await expect(page.getByTestId('video.page')).toBeVisible();
 await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed', 'true');
 await page.getByTestId('video.end').click();
 await expect(page.getByTestId('video.end')).toBeDisabled();
 await expect(page.getByTestId('feedback.toast')).toHaveCount(0);
 await page.evaluate(() => (window as any).releaseVideoStop(null));
 await expect(page.getByTestId('profile.page')).toBeVisible();
 await expect(page.getByTestId('feedback.toast')).toHaveCount(0);
});
test('failed return can be retried without posting an early offline notice', async ({page}) => {
 await page.clock.install();
 await setup(page);
 await expect(page.getByTestId('video.start')).toBeEnabled();
 await page.evaluate(() => (window as any).chatFail = true);
 await page.clock.fastForward(4000);
 await expect(page.getByTestId('task.error')).toHaveText(en['save.failed']);
 await expect(page.getByTestId('video.page')).toBeVisible();
 await page.evaluate(() => (window as any).chatFail = false);
 await page.getByTestId('video.end').click();
 await expect(page.getByTestId('profile.page')).toBeVisible();
 await expect(page.getByTestId('feedback.toast')).toHaveText(en['video.ui.offline']);
});
test('opening a report leaves the call without redialing on return', async ({ page }) => {
 await page.clock.install();
 await setup(page);
 await page.getByTestId('video.more').click();
 await page.getByTestId('safety.report.open').click();
 const report = page.getByTestId('report.screen');
 await expect(report).toBeVisible();
 await page.clock.fastForward(4500);
 await expect(report).toBeVisible();
 await expect(page.getByTestId('feedback.toast')).toHaveCount(0);
 await report.getByTestId('navigation.back').click();
 await expect(page.getByTestId('profile.page')).toBeVisible();
 await expect(page.getByTestId('video.page')).toHaveCount(0);
});
test('explicit preview fixture controls acknowledge actual values; camera/mic denial and failed switch never fake success',async({page})=>{
 await setup(page,375,'th','ready');await page.getByTestId('video.start').click();await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed','true');await expect(page.getByTestId('video.microphone')).toHaveAttribute('aria-pressed','false');
 expect(await page.getByTestId('video.self').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
 await page.evaluate(()=>(window as any).videoMicDenied=true);await page.getByTestId('video.microphone').click();await expect(page.getByTestId('video.error')).toHaveText(th['video.microphoneDenied']);await expect(page.getByTestId('video.microphone')).toHaveAttribute('aria-pressed','false');
 await page.evaluate(()=>(window as any).videoMicDenied=false);await page.getByTestId('video.microphone').click();await expect(page.getByTestId('video.microphone')).toHaveAttribute('aria-pressed','true');
 await page.getByTestId('video.camera').click();await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed','false');await expect(page.getByTestId('video.switch')).toBeDisabled();await page.getByTestId('video.camera').click();
 await page.evaluate(()=>(window as any).videoSwitchFail=true);await page.getByTestId('video.switch').click();await expect(page.getByTestId('video.error')).toHaveText(th['video.startFailed']);expect(await page.evaluate(()=>Object.values((window as any).videoContexts).at(-1))).toMatchObject({position:'front'});
 await page.evaluate(()=>(window as any).videoSwitchFail=false);await page.getByTestId('video.switch').click();expect(await page.evaluate(()=>Object.values((window as any).videoContexts).at(-1))).toMatchObject({position:'back'});
 await page.screenshot({path:`${directory}/375-th-ready-fixture-only.png`});await page.getByTestId('video.end').click();await expect(page.getByTestId('profile.page')).toBeVisible();
});
test('source profile guard denies one-way and opens only with a fresh two-way relationship',async({page})=>{
 await setup(page,375,'en','ready',undefined,'profile');
 await page.getByTestId('profile.video').click();
 await expect(page.getByTestId('video.page')).toBeVisible();
 await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>(window as any).videoPermissionRequests)).toHaveLength(1);
 expect(await page.evaluate(()=>(window as any).videoRequests.filter((r:any)=>r.method==='video.request').map((r:any)=>r.params))).toMatchObject([
  {action:'start',camera:true,microphone:false,position:'front',rect:{x:254,y:132,width:106,height:154}},
 ]);
 await page.getByTestId('video.back').click();await expect(page.getByTestId('profile.page')).toBeVisible();
 await page.evaluate(()=>(window as any).videoLoseMutual=true);await page.getByTestId('profile.video').click();await expect(page.getByTestId('profile.mutual')).toBeVisible();
 expect(await page.evaluate(()=>(window as any).videoRequests.filter((r:any)=>r.method==='video.request'))).toHaveLength(1);
});
test('入页等待 iOS 麦克风权限，拒绝后提示开启并显示前置预览', async ({page}) => {
 await page.clock.install();
 await setup(page, 375, 'en', 'permission-pending', undefined, 'profile');
 await page.getByTestId('profile.video').click();
 await expect(page.getByTestId('video.page')).toBeVisible();
 await expect.poll(() => page.evaluate(() => typeof (window as any).releaseVideoPermission)).toBe('function');
 await page.clock.fastForward(5500);
 await expect(page.getByTestId('video.page')).toBeVisible();
 expect(await page.evaluate(() => (window as any).videoRequests)).toEqual([]);

 await page.evaluate(() => {
  const host = window as any;
  host.videoMode = 'hold';
  host.releaseVideoPermission('denied');
 });
 await expect.poll(() => page.evaluate(() => typeof (window as any).releaseVideoStart)).toBe('function');
 await page.clock.fastForward(5500);
 await expect(page.getByTestId('video.page')).toBeVisible();
 await expect(page.getByTestId('task.error')).toHaveCount(0);
 await page.evaluate(() => (window as any).releaseVideoStart());
 await expect(page.getByTestId('task.error')).toHaveText(en['video.microphoneDenied']);
 await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed','true');
 await expect(page.getByTestId('video.microphone')).toHaveAttribute('aria-pressed','false');
 await expect(page.getByTestId('video.self')).toHaveClass(/camera-visible/);
 await expect(page.getByTestId('video.selfAvatar')).toHaveCount(0);
 expect(await page.evaluate(() => (window as any).videoRequests[0].params)).toMatchObject({
  action:'start', camera:true, microphone:false, position:'front',
 });
});
test('首次相机授权后保留对方背景并重新同步原生小窗位置', async ({page}) => {
 await setup(page, 375, 'en', 'hold', undefined, 'profile');
 await page.getByTestId('profile.video').click();
 await expect.poll(() => page.evaluate(() => typeof (window as any).releaseVideoStart)).toBe('function');
 await page.getByTestId('video.peerAvatar').evaluate((image: HTMLImageElement) => image.decode());
 await page.evaluate(() => document.documentElement.style.setProperty('--safe-top', '56px'));
 const region = {x:15, y:172, width:200, height:90};
 const before = await page.screenshot({clip:region, animations:'disabled'});

 await page.evaluate(() => (window as any).releaseVideoStart());
 await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed', 'true');
 await expect.poll(() => page.evaluate(() => (window as any).videoRequests.find((r: any) => r.params.action === 'layout')?.params.rect))
  .toEqual({x:254, y:144, width:106, height:154, radius:16});
 const after = await page.screenshot({clip:region, animations:'disabled'});
 expect(after.equals(before)).toBe(true);
 const tile = (await page.getByTestId('video.self').boundingBox())!;
 const switchButton = page.getByTestId('video.switch');
 expect((await switchButton.boundingBox())!.y).toBeGreaterThanOrEqual(tile.y + tile.height);
 await switchButton.click();
 expect(await page.evaluate(() => Object.values((window as any).videoContexts).at(-1))).toMatchObject({position:'back'});
});
test('离开后收到迟到的麦克风授权结果不会开启摄像头', async ({page}) => {
 await setup(page, 375, 'en', 'permission-pending', undefined, 'profile');
 await page.getByTestId('profile.video').click();
 await expect.poll(() => page.evaluate(() => typeof (window as any).releaseVideoPermission)).toBe('function');
 await page.getByTestId('video.back').click();
 await expect(page.getByTestId('profile.page')).toBeVisible();
 await page.evaluate(() => (window as any).releaseVideoPermission('authorized'));
 await expect(page.getByTestId('video.page')).toHaveCount(0);
 expect(await page.evaluate(() => (window as any).videoRequests.filter((r:any)=>r.method==='video.request'))).toEqual([]);
});
test('相机不可用时仍显示麦克风权限被拒的设置提示', async ({page}) => {
 await setup(page, 375, 'en', 'permission-pending', undefined, 'profile');
 await page.getByTestId('profile.video').click();
 await expect.poll(() => page.evaluate(() => typeof (window as any).releaseVideoPermission)).toBe('function');
 await page.evaluate(() => {
  const host = window as any;
  host.videoMode = 'unavailable';
  host.releaseVideoPermission('denied');
 });
 await expect(page.getByTestId('video.error')).toHaveText(en['video.cameraUnavailable']);
 await expect(page.getByTestId('task.error')).toHaveText(en['video.microphoneDenied']);
 await expect(page.getByTestId('video.start')).toBeEnabled();
});
test('pending start is cancellable and late ready never opens capture UI or restarts after route leave',async({page})=>{
 await setup(page,375,'en','hold');await page.getByTestId('video.start').click();await expect(page.getByTestId('video.cancel')).toBeVisible();await page.getByTestId('video.cancel').click();await expect(page.getByTestId('video.start')).toBeEnabled();await page.evaluate(()=>(window as any).releaseVideoStart(null));await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed','false');
 await page.getByTestId('video.end').click();await expect(page.getByTestId('profile.page')).toBeVisible();
 expect(await page.evaluate(()=>(window as any).videoRequests.filter((r:any)=>r.method==='video.request').length)).toBe(1);
});
test('exit waits for real stop, failure keeps the page and retry succeeds without another start',async({page})=>{
 await setup(page,375,'en','ready');await page.getByTestId('video.start').click();await expect(page.getByTestId('video.camera')).toBeEnabled();await page.evaluate(()=>(window as any).videoStopFail=true);await page.getByTestId('video.end').click();await expect(page.getByTestId('video.error')).toHaveText(en['video.unavailable']);await expect(page.getByTestId('video.page')).toBeVisible();
 await expect(page.getByTestId('video.camera')).toBeDisabled();await expect(page.getByTestId('video.start')).toHaveCount(0);
 await page.evaluate(()=>{const w=window as any;w.videoStopFail=false;w.videoHoldStop=true;});await page.getByTestId('video.end').click();await expect(page.getByTestId('video.end')).toBeDisabled();await expect(page.getByTestId('video.status')).toHaveText(en['video.ui.stopping']);await page.evaluate(()=>(window as any).releaseVideoStop(null));await expect(page.getByTestId('profile.page')).toBeVisible();expect(await page.evaluate(()=>(window as any).videoRequests.filter((r:any)=>r.method==='video.request').length)).toBe(1);
});
test('cold route recovery never starts hardware, invalid IDs and changed relations are safely returnable',async({page})=>{
 await setup(page,320,'th','ready');await page.getByTestId('video.start').click();await expect(page.getByTestId('video.camera')).toBeEnabled();await page.reload();await expect(page.getByTestId('video.page')).toBeVisible();expect(await page.evaluate(()=>(window as any).videoRequests)).toEqual([]);await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed','false');
 const second=await page.context().newPage();try{await setup(second,375,'en','ready',d=>d.h5NavigationByAccount[d.accounts[0].id].stacks.plaza.at(-1).id='FFFFFFFF-FFFF-4FFF-8FFF-FFFFFFFFFFFF');await expect(second.getByTestId('video.error')).toHaveText(en['connections.unavailable']);await expect(second.getByTestId('video.start')).toBeDisabled();await second.getByTestId('video.back').click();await expect(second.getByTestId('profile.page')).toBeVisible();}finally{await second.close();}
});
test('more stops local capture before opening the shared safe menu for the same target',async({page})=>{
 await setup(page,375,'en','ready');await page.getByTestId('video.start').click();await expect(page.getByTestId('video.camera')).toBeEnabled();await page.getByTestId('video.more').click();await expect(page.getByTestId('safety.menu')).toBeVisible();expect(await page.evaluate(()=>Object.values((window as any).videoContexts).at(-1))).toMatchObject({state:'closed'});expect(await page.getByTestId('video.page').evaluate(el=>!!el.closest('[inert]'))).toBe(true);await page.getByTestId('safety.block.open').click();await page.getByTestId('safety.block.confirm').click();expect((await read(page)).socialSafetyByAccount[seed.accounts[0]!.id].blocks[0].userID).toBe(target);
});
test('a fresh relation loss blocks start and a later loss stops active preview before another control',async({page})=>{
 await setup(page,375,'en','ready');await page.evaluate(()=>(window as any).videoLoseMutual=true);await page.getByTestId('video.start').click();await expect(page.getByTestId('video.error')).toHaveText(en['connections.mutualRequired']);await expect(page.getByTestId('video.start')).toBeDisabled();expect(await page.evaluate(()=>(window as any).videoRequests)).toEqual([]);
 const second=await page.context().newPage();try{await setup(second,375,'en','ready');await second.getByTestId('video.start').click();await expect(second.getByTestId('video.camera')).toBeEnabled();await second.evaluate(()=>(window as any).videoLoseMutual=true);await second.getByTestId('video.camera').click();await expect(second.getByTestId('video.error')).toHaveText(en['connections.mutualRequired']);await expect(second.getByTestId('video.camera')).toBeDisabled();expect(await second.evaluate(()=>(window as any).videoRequests.filter((r:any)=>r.method==='video.request').length)).toBe(1);expect(await second.evaluate(()=>Object.values((window as any).videoContexts).at(-1))).toMatchObject({state:'closed'});}finally{await second.close();}
});
test('Reduce Motion and cancelled pointer gestures preserve preview controls and do not initiate hardware',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await setup(page,320,'th','ready');const start=page.getByTestId('video.start');await start.scrollIntoViewIfNeeded();await start.dispatchEvent('pointerdown',{pointerId:71,pointerType:'touch',isPrimary:true,button:0,clientX:1,clientY:1});await start.dispatchEvent('pointercancel',{pointerId:71,pointerType:'touch',isPrimary:true});await start.dispatchEvent('pointerup',{pointerId:71,pointerType:'touch',isPrimary:true,button:0,clientX:1,clientY:1});expect(await page.evaluate(()=>(window as any).videoRequests)).toEqual([]);await expect(start).toBeEnabled();await page.screenshot({path:`${directory}/320-th-reduce-motion.png`});
});
test('native stopping observed by heartbeat waits for cleanup acknowledgement instead of getting stuck idle',async({page})=>{
 await setup(page,375,'en','ready');await page.getByTestId('video.start').click();await expect(page.getByTestId('video.camera')).toBeEnabled();await page.evaluate(()=>{const w=window as any;w.videoExternalStopping=true;w.videoHoldStop=true;window.dispatchEvent(new Event('focus'));});await expect(page.getByTestId('video.status')).toHaveText(en['video.ui.stopping']);await expect(page.getByTestId('video.start')).toHaveCount(0);await expect(page.getByTestId('video.camera')).toBeDisabled();await page.evaluate(()=>{const w=window as any;w.videoExternalStopping=false;w.releaseVideoStop(null);});await expect(page.getByTestId('video.start')).toBeEnabled();await expect(page.getByTestId('video.status')).toHaveText(en['video.ui.stopped']);
});
test('private conversation video uses the same fresh guard and preserves its saved text and return source',async({page})=>{
 await setup(page,375,'en','ready',undefined,'profile');
 await page.getByTestId('profile.chat').click();
 await expect(page.getByTestId('direct.page')).toBeVisible();
 const input=page.getByTestId('direct.input');
 await input.fill('Keep this conversation draft.');
 await page.getByTestId('direct.title').click();
 await page.getByTestId('direct.video').click();
 await expect(page.getByTestId('video.page')).toBeVisible();
 await expect(page.getByTestId('video.name')).toHaveText('Tao Beats');
 await expect(page.getByTestId('video.camera')).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>(window as any).videoPermissionRequests)).toHaveLength(1);
 expect(await page.evaluate(()=>(window as any).videoRequests[0].params)).toMatchObject({
  action:'start',camera:true,microphone:false,position:'front',
 });
 await page.getByTestId('video.back').click();
 await expect(page.getByTestId('direct.page')).toBeVisible();
 await expect(input).toHaveValue('Keep this conversation draft.');
 await page.evaluate(()=>(window as any).videoLoseMutual=true);
 await page.getByTestId('direct.video').click();
 await expect(page.getByTestId('profile.mutual')).toBeVisible();
});
