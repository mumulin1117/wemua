import { expirePendingOperation } from "./task-feedback";
import {test,expect} from "./task-feedback";
import {nativeDate} from '../src/business/rules';
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import f from './fixtures/direct-messages.json' with {type:'json'};
import demo from '../src/data/demo.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
const target=demo.community.authors[1]!.id,dir='test-results/revalidation/p4g-direct-messages/ui/web';
const state=(page:any)=>page.evaluate(()=>(window as any).chatDocument);
async function setup(page:any,width=375,language='en',change?:(doc:any)=>void){
 const stamp=nativeDate(Date.now()-600000),doc:any=structuredClone(seed),owner=doc.accounts[0].id,[leftUserID,rightUserID]=[owner,target].sort();doc.directMessages={version:1,conversations:[{id:f.conversationAB,leftUserID,rightUserID,createdAt:stamp-1}],messages:[
 {id:f.messageB,conversationID:f.conversationAB,authorID:target,body:'What is one small thing you did for yourself today?',createdAt:stamp},
 {id:f.messageA,conversationID:f.conversationAB,authorID:owner,body:'I finally went outside for a walk.\nJust ten minutes, but it helped.',createdAt:stamp+1}]};
 doc.h5NavigationByAccount={[owner]:{selectedTab:'messages',directory:'room',feed:'forYou',stacks:{messages:[{page:'direct',id:f.conversationAB}]},offsets:{},search:{}}};change?.(doc);
 await chatFixture(page,width,language,doc);await expect(page.getByTestId('direct.page')).toBeVisible();await expect(page.getByTestId('direct.input')).toBeVisible();
}
for(const width of [320,375,390,430])for(const language of ['en','th'])test(`direct ${width} ${language}: real history, local assets, mutual guard, draft and saved send`,async({page})=>{
 await setup(page,width,language);const dict=language==='en'?en:th;
 await expect(page.getByTestId('direct.title')).toHaveText('Tao Beats');await expect(page.locator('.tabbar')).toHaveCount(0);
 await page.screenshot({path:`${dir}/${width}-${language}-history.png`});
 await page.getByTestId('direct.video').click();await expect(page.getByTestId('profile.mutual')).toBeVisible();expect(await page.getByTestId('direct.input').evaluate(el=>!!el.closest('[inert]'))).toBe(true);await page.getByTestId('profile.mutual.close').click();
 const input=page.getByTestId('direct.input');await input.fill(language==='en'?f.messageText:'วันนี้มีเรื่องเล็ก ๆ ที่ทำให้ยิ้มได้');await expect.poll(async()=>(await state(page)).directByAccount?.[seed.accounts[0]!.id]?.drafts[f.conversationAB]?.text).toBe(await input.inputValue());
 await expect(input).toHaveCSS('outline-color','rgb(175, 156, 255)');
 await page.setViewportSize({width,height:width===320?300:340});await page.evaluate(()=>document.documentElement.dataset.keyboard='true');await page.screenshot({path:`${dir}/${width}-${language}-compact-focused.png`});
 const editor=await input.boundingBox(),send=await page.getByTestId('direct.send').boundingBox(),back=await page.getByTestId('navigation.back').boundingBox();expect(editor!.y).toBeGreaterThan(back!.y+back!.height);expect(editor!.y+editor!.height).toBeLessThanOrEqual(width===320?300:340);expect(send!.y+send!.height).toBeLessThanOrEqual(width===320?300:340);
 await page.getByTestId('direct.title').click();await expect(input).not.toBeFocused();await input.click();await expect(input).toBeFocused();const text=await input.inputValue();await page.getByTestId('direct.send').click();await expect(input).toHaveValue('');
 const d=await state(page);expect(d.directMessages.messages.filter((m:any)=>m.body===text)).toHaveLength(1);expect(d.directMessages.messages).toHaveLength(3);
 await page.getByTestId('direct.voice').click();await expect(page.getByTestId('voice.screen')).toBeVisible();await expect(page.getByTestId('voice.start')).toBeEnabled();await page.getByTestId('voice.screen').getByTestId('navigation.back').click();await expect(page.getByTestId('chat.voice.editor')).toHaveCount(0);await page.getByTestId('direct.attachments').click();await expect(page.getByTestId('direct.tray')).toBeVisible();await page.getByTestId('direct.location').click();await expect(page.getByTestId('location.screen')).toBeVisible();await page.getByTestId('location.close').click();await page.getByTestId('direct.attachments').click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('send failure keeps input and saved draft; real retry sends once, then inbox contains actual last body',async({page})=>{
 await setup(page);const input=page.getByTestId('direct.input');await input.fill(f.privateA);await expect.poll(async()=>(await state(page)).directByAccount?.[seed.accounts[0]!.id]?.drafts[f.conversationAB]?.text).toBe(f.privateA);
 await page.evaluate(()=>(window as any).chatFail=true);await page.getByTestId('direct.send').click();await expect(page.getByRole('alert')).toContainText(en['save.failed']);await expect(input).toHaveValue(f.privateA);expect((await state(page)).directMessages.messages).toHaveLength(2);
 await page.evaluate(()=>(window as any).chatFail=false);await page.getByTestId('direct.send').click();await expect(input).toHaveValue('');await page.getByTestId('navigation.back').click();await expect(page.getByTestId('conversation.'+f.conversationAB)).toContainText(f.privateA);expect((await state(page)).directMessages.messages).toHaveLength(3);
});
test('draft save failure prevents leaving, explicit retry keeps content and then restores source',async({page})=>{
 await setup(page);await page.evaluate(()=>(window as any).chatFail=true);await page.getByTestId('direct.input').fill(f.privateA);await expect(page.getByTestId('direct.draft.retry')).toBeVisible();await page.getByTestId('navigation.back').click();await expect(page.getByTestId('direct.page')).toBeVisible();
 await page.evaluate(()=>(window as any).chatFail=false);await page.getByTestId('direct.draft.retry').click();await expect(page.getByTestId('direct.draft.retry')).toHaveCount(0);await page.getByTestId('navigation.back').click();await expect(page.getByTestId('conversation.'+f.conversationAB)).toBeVisible();await page.getByTestId('conversation.'+f.conversationAB).click();await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);
});
test('visible incoming IDs are read without changing offscreen unread messages',async({page})=>{
 await setup(page,375,'en',d=>{const first=d.directMessages.messages[0];d.directMessages.messages=Array.from({length:35},(_,i)=>({...first,id:`E7400000-0000-4000-8000-${String(i).padStart(12,'0')}`,body:`${i} `+first.body,createdAt:first.createdAt+i}));});
 await expect.poll(async()=>Object.values((await state(page)).directByAccount??{}).length).toBeGreaterThan(0);
 const reads=(await state(page)).directByAccount[seed.accounts[0]!.id].readIDs[f.conversationAB];expect(reads.length).toBeGreaterThan(0);expect(reads.length).toBeLessThan(35);await page.getByTestId('direct.scroll').evaluate(el=>el.scrollTop=el.scrollHeight);await expect.poll(async()=>(await state(page)).directByAccount[seed.accounts[0]!.id].readIDs[f.conversationAB].length).toBeGreaterThan(reads.length);
});
test('被屏蔽的旧会话路由和列表均无法查看历史记录',async({page})=>{
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id,[leftUserID,rightUserID]=[owner,target].sort();doc.directMessages={version:1,conversations:[{id:f.conversationAB,leftUserID,rightUserID,createdAt:820000000}],messages:[{id:f.messageA,conversationID:f.conversationAB,authorID:owner,body:f.messageText,createdAt:820000001}]};doc.socialSafetyByAccount={[owner]:{blocks:[{userID:target,createdAt:0}],reports:[]}};doc.h5NavigationByAccount={[owner]:{selectedTab:'messages',directory:'room',feed:'forYou',stacks:{messages:[{page:'direct',id:f.conversationAB}]},offsets:{},search:{}}};
 await chatFixture(page,320,'th',doc);
 await expect(page.locator('.direct-unavailable')).toBeVisible();
 await expect(page.getByTestId('direct.input')).toHaveCount(0);
 await expect(page.getByText(f.messageText,{exact:true})).toHaveCount(0);
 await page.getByTestId('navigation.back').click();
 await expect(page.getByTestId('messages.screen')).toBeVisible();
 await expect(page.getByTestId('conversation.'+f.conversationAB)).toHaveCount(0);
});
test('prompt dismiss is saved, media feedback never changes text or messages, long Thai remains scrollable',async({page})=>{
 await setup(page,320,'th',d=>d.directMessages.messages[0].body='ข้อความยาวสำหรับตรวจสอบการตัดบรรทัด'.repeat(40));await page.getByTestId('direct.prompt.close').scrollIntoViewIfNeeded();await page.getByTestId('direct.prompt.close').click();await expect(page.getByTestId('direct.prompt')).toHaveCount(0);
 await page.getByTestId('direct.input').fill(f.privateA);await page.getByTestId('direct.attachments').click();await page.getByTestId('direct.location').click();await expect(page.getByTestId('location.screen')).toBeVisible();await page.getByTestId('location.close').click();await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);expect((await state(page)).directMessages.messages).toHaveLength(2);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('invalid conversation routes show a usable source return without authorizing another pair',async({page})=>{
 const d:any=structuredClone(seed),owner=d.accounts[0].id;d.h5NavigationByAccount={[owner]:{selectedTab:'messages',directory:'room',feed:'forYou',stacks:{messages:[{page:'direct',id:f.alternativeID}]},offsets:{},search:{}}};d.directMessages={version:1,conversations:[],messages:[]};await chatFixture(page,375,'en',d);await expect(page.getByText(en['direct.missing'],{exact:true})).toBeVisible();await page.getByTestId('navigation.back').click();await expect(page.getByTestId('tab.messages')).toBeVisible();
});
test('a fresh view restores saved conversation, draft and prompt without duplicate messages',async({page})=>{
 await setup(page);await page.getByTestId('direct.prompt.close').click();await page.getByTestId('direct.input').fill(f.privateA);await expect.poll(async()=>(await state(page)).directByAccount?.[seed.accounts[0]!.id]?.drafts[f.conversationAB]?.text).toBe(f.privateA);
 const saved=await state(page),second=await page.context().newPage();try{await chatFixture(second,375,'en',saved);await expect(second.getByTestId('direct.input')).toHaveValue(f.privateA);await expect(second.getByTestId('direct.prompt')).toHaveCount(0);expect((await state(second)).directMessages.messages).toEqual(saved.directMessages.messages);}finally{await second.close();}
});
test('cancelled send reconciles a late saved message and cannot submit it twice',async({page})=>{
 await page.clock.install();

 await setup(page);await page.getByTestId('direct.input').fill(f.privateA);await expect.poll(async()=>(await state(page)).directByAccount?.[seed.accounts[0]!.id]?.drafts[f.conversationAB]?.text).toBe(f.privateA);
 await page.evaluate((body)=>{const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;w.holdDirectSend=true;w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{if(r.method==='storage.commit'&&w.holdDirectSend&&r.params.document.directMessages?.messages.some((m:any)=>m.body===body)){await new Promise(resolve=>w.releaseDirectSend=()=>{w.holdDirectSend=false;resolve(null);});}return base(r);};},f.privateA);
 await page.getByTestId('direct.send').click();await expect.poll(()=>page.evaluate(()=>typeof (window as any).releaseDirectSend)).toBe('function');await expirePendingOperation(page);await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);await expect(page.getByTestId('direct.send')).toBeDisabled();await page.evaluate(()=>(window as any).releaseDirectSend());await page.getByRole('button',{name: en["feedback.checkSaved"],exact:true}).click();await expect(page.getByTestId('direct.input')).toHaveValue('');expect((await state(page)).directMessages.messages.filter((m:any)=>m.body===f.privateA)).toHaveLength(1);
});
test('corrupt private feature retries without reset and inbox reports failure instead of a fabricated empty state',async({page})=>{
 const d:any=structuredClone(seed),owner=d.accounts[0].id;d.directMessages={version:99,conversations:[],messages:[]};d.h5NavigationByAccount={[owner]:{selectedTab:'messages',directory:'room',feed:'forYou',stacks:{messages:[{page:'direct',id:f.conversationAB}]},offsets:{},search:{}}};await chatFixture(page,375,'th',d);await expect(page.getByText(th['direct.loadFailed'],{exact:true})).toBeVisible();await page.getByRole('button',{name:th.retry,exact:true}).click();await expect(page.getByTestId('direct.input')).toHaveCount(0);expect((await state(page)).directMessages.version).toBe(99);await page.getByTestId('navigation.back').click();await expect(page.getByTestId('messages.loadError')).toBeVisible();await expect(page.getByText(th['messages.empty'],{exact:true})).toHaveCount(0);
});
test('375 original anchors and font properties preserve L26 geometry at common content',async({page})=>{
 await setup(page);const input=(await page.getByTestId('direct.input').boundingBox())!,back=(await page.getByTestId('navigation.back').locator('img').boundingBox())!,first=(await page.locator('.direct-bubble').first().boundingBox())!,second=(await page.locator('.direct-bubble').nth(1).boundingBox())!;
 expect(back.x).toBeCloseTo(15,0);expect(back.y).toBeCloseTo(53,0);expect(input.x).toBeCloseTo(56,0);expect(input.y).toBeCloseTo(719,0);expect(input.width).toBeCloseTo(189,0);expect(input.height).toBeCloseTo(45,0);expect(first.x).toBeCloseTo(73,0);expect(first.y).toBeCloseTo(109,0);expect(first.height).toBeCloseTo(64,0);expect(second.y).toBeCloseTo(193,0);expect(second.height).toBeCloseTo(61,0);
 await expect(page.locator('.direct-bubble').first()).toHaveCSS('font-size','13px');await expect(page.locator('.direct-bubble').first()).toHaveCSS('font-weight','400');await expect(page.locator('.direct-bubble').nth(1)).toHaveCSS('background-color','rgb(50, 44, 94)');
});
test('direct safety report can navigate from the isolated menu and return with its draft and stable partner',async({page})=>{
 await setup(page);await page.getByTestId('direct.input').fill(f.privateA);await expect.poll(async()=>(await state(page)).directByAccount?.[seed.accounts[0]!.id]?.drafts[f.conversationAB]?.text).toBe(f.privateA);
 await page.getByTestId('direct.more').click();await expect(page.getByTestId('safety.menu')).toBeVisible();await page.getByTestId('safety.report.open').click();await expect(page.getByTestId('report.screen')).toBeVisible();const d=await state(page),route=d.h5NavigationByAccount[seed.accounts[0]!.id].stacks.messages.at(-1);expect(route).toMatchObject({page:'report',targetKind:'user',targetID:target});await page.getByTestId('report.screen').getByTestId('navigation.back').click();await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);expect((await state(page)).socialSafetyByAccount??{}).toEqual(d.socialSafetyByAccount??{});
});
test('long Thai nickname and over-limit save failure keep header, input and primary control reachable at compact height',async({page})=>{
 await setup(page,320,'th',d=>{d.community.authors.find((a:any)=>a.id===target).name.en='ท้องฟ้า'.repeat(4);});await page.setViewportSize({width:320,height:300});await page.evaluate(()=>document.documentElement.dataset.keyboard='true');await page.evaluate(()=>(window as any).chatFail=true);await page.getByTestId('direct.input').fill('ท้องฟ้า'.repeat(110));await expect(page.getByTestId('direct.draft.retry')).toBeVisible();await expect(page.getByTestId('direct.send')).toBeDisabled();
 const header=(await page.locator('.direct-header').boundingBox())!,input=(await page.getByTestId('direct.input').boundingBox())!,send=(await page.getByTestId('direct.send').boundingBox())!;expect(input.y).toBeGreaterThanOrEqual(header.y+header.height);expect(input.y+input.height).toBeLessThanOrEqual(300);expect(send.y+send.height).toBeLessThanOrEqual(300);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`${dir}/320-th-long-name-limit-failure.png`});
});

test('从私聊头像拉黑后返回过滤过的消息列表，其他 Tab 也无法恢复对方主页', async ({page}) => {
 const owner = seed.accounts[0]!.id;
 await setup(page, 375, 'en', doc => {
   doc.h5NavigationByAccount[owner].stacks.plaza = [{page:'profile', id:target}];
 });
 const history = (await state(page)).directMessages;
 await page.getByTestId('direct.message.' + f.messageB).locator('.chat-avatar').click();
 await page.getByTestId('profile.more').click();
 await page.getByTestId('safety.block.open').click();
 await page.getByTestId('safety.block.confirm').click();
 await expect(page.getByTestId('messages.screen')).toBeVisible();
 await expect(page.getByTestId('conversation.' + f.conversationAB)).toHaveCount(0);
 const saved = await state(page);
 expect(saved.h5NavigationByAccount[owner].stacks.messages).toEqual([]);
 expect(saved.h5NavigationByAccount[owner].stacks.plaza).toEqual([]);
 expect(saved.directMessages).toEqual(history);
 await page.getByTestId('tab.plaza').click();
 await expect(page.getByTestId('plaza.screen')).toBeVisible();
 await expect(page.getByTestId('profile.page')).toHaveCount(0);
});
