import { expirePendingOperation } from "./task-feedback";
import {test,expect,type Page} from "./task-feedback";
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import demo from '../src/data/demo.json' with {type:'json'};
import f from './fixtures/direct-messages.json' with {type:'json'};
import e from './fixtures/direct-expressions.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
const cid=f.conversationAB,owner=seed.accounts[0]!.id,peer=demo.community.authors[1]!.id;
function document(){const d:any=structuredClone(seed),[leftUserID,rightUserID]=[owner,peer].sort();d.directMessages={version:1,conversations:[{id:cid,leftUserID,rightUserID,createdAt:820000000}],messages:[]};d.h5NavigationByAccount={[owner]:{selectedTab:'messages',directory:'room',feed:'forYou',stacks:{messages:[{page:'direct',id:cid}]},offsets:{},search:{}}};return d;}
async function setup(page:Page,width=375,language='en',saved=document()){await page.emulateMedia({reducedMotion:'reduce'});await chatFixture(page,width,language,saved);await expect(page.getByTestId('direct.page')).toBeVisible();}
const state=(page:Page)=>page.evaluate(()=>structuredClone((window as any).chatDocument));
async function open(page:Page){await page.getByTestId('direct.attachments').click();await page.getByTestId('direct.expression').click();await expect(page.getByTestId('expression.drawer')).toBeVisible();}
for(const width of [320,375,390,430])for(const language of ['en','th'])test(`private expression ${width} ${language}: local grid, explicit send, text kept and static replay`,async({page})=>{
 await setup(page,width,language);const words=language==='en'?en:th;await page.getByTestId('direct.input').fill(f.privateA);const before=await state(page);await open(page);
 await expect(page.getByTestId('expression.drawer').locator('.expression-grid button')).toHaveCount(12);await expect(page.getByTestId('direct.input')).toHaveCount(0);
 expect(await page.locator('.expression-grid img').evaluateAll(xs=>xs.every(x=>(x as HTMLImageElement).complete&&(x as HTMLImageElement).naturalWidth>0))).toBe(true);
 if(width===375){const cell=(await page.getByTestId('weather-expression-01').boundingBox())!;expect(cell.width).toBe(88);expect(cell.x).toBe(4);}
 await page.screenshot({path:`test-results/revalidation/p4i-direct-expressions/web/${width}-${language}-grid.png`});
 expect(await page.getByTestId('direct.title').evaluate(x=>!!x.closest('[inert]'))).toBe(true);
 await page.getByTestId(e.emojiID).click();await expect(page.getByTestId('expression.pending')).toHaveCount(0);await expect(page.getByTestId('expression.playback')).toBeVisible();await expect(page.locator('.expression-poster')).toBeVisible();await page.screenshot({path:`test-results/revalidation/p4i-direct-expressions/web/${width}-${language}-static.png`});
 const after=await state(page);expect(after.directMessages.messages).toHaveLength(1);const row=after.directMessages.messages[0];expect(Object.keys(row).sort()).toEqual(['authorID','conversationID','createdAt','emojiID','id','kind']);expect(row.emojiID).toBe(e.emojiID);expect(after.directByAccount[owner].drafts[cid].text).toBe(f.privateA);expect(after.roomDirectory).toEqual(before.roomDirectory);
 await page.getByTestId('expression.close').click();await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);const replay=page.getByTestId('expression.replay.'+row.id);await expect(replay).toBeVisible();await replay.click();await page.getByTestId('expression.close').click();expect((await state(page)).directMessages).toEqual(after.directMessages);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByTestId('navigation.back').click();await expect(page.getByTestId('conversation.'+cid)).toContainText(words['expression.label']);
});
test('写入失败后再点同一表情只发一次',async({page})=>{
 await setup(page);await open(page);
 await page.evaluate(()=>(window as any).chatFail=true);
 await page.getByTestId(e.emojiID).click();await expect(page.getByRole('alert')).toBeVisible();
 expect((await state(page)).directMessages.messages).toHaveLength(0);
 await page.evaluate(()=>(window as any).chatFail=false);
 await page.getByTestId(e.emojiID).click();await expect(page.getByTestId('expression.playback')).toBeVisible();
 expect((await state(page)).directMessages.messages).toHaveLength(1);
});
test('旧候选冷恢复只在重新点选时发送，沿用原消息 ID',async({page})=>{
 const saved=document();
 saved.directByAccount={[owner]:{drafts:{},dismissedPrompts:[],readIDs:{},expressionSelections:{[cid]:{submissionID:e.nextID,emojiID:e.emojiID}}}};
 await setup(page,320,'th',saved);
 await page.getByTestId('direct.expression.continue').click();
 await page.mouse.click(15,20);
 await expect(page.getByTestId('expression.drawer')).toHaveCount(0);
 expect((await state(page)).directMessages.messages).toEqual([]);
 await page.getByTestId('direct.expression.continue').click();
 await page.getByTestId(e.emojiID).click();await expect(page.getByTestId('expression.playback')).toBeVisible();
 expect((await state(page)).directMessages.messages[0].id).toBe(e.nextID);
});
test('restricted history replays, own pending can be discarded, new expression selection and send are disabled',async({page})=>{
 const d=document();d.directMessages.messages=[{id:e.submissionID,conversationID:cid,authorID:peer,createdAt:820000001,kind:'expression',emojiID:e.emojiID}];d.directByAccount={[owner]:{drafts:{},readIDs:{},dismissedPrompts:[],expressionSelections:{[cid]:{submissionID:e.nextID,emojiID:e.otherEmojiID}}}};d.socialSafetyByAccount={[owner]:{blocks:[{userID:peer,createdAt:0}],reports:[]}};await setup(page,320,'th',d);await page.getByTestId('expression.replay.'+e.submissionID).click();await expect(page.getByTestId('expression.playback')).toBeVisible();await page.getByTestId('expression.close').click();await page.getByTestId('direct.expression.continue').click();await expect(page.getByTestId(e.emojiID)).toBeDisabled();await page.getByTestId('expression.discard').click();await expect(page.getByTestId(e.emojiID)).toBeDisabled();await page.mouse.click(18,25);expect((await state(page)).directMessages.messages).toHaveLength(1);
});
test('cancelled grid pointer never selects and cancelled draft flush never opens a late drawer',async({page})=>{
 await page.clock.install();

 await setup(page);await open(page);const button=page.getByTestId(e.emojiID);
 for(const type of ['pointercancel','lostpointercapture']){await button.dispatchEvent('pointerdown',{pointerId:7,isPrimary:true,pointerType:'touch',button:0,buttons:1});await button.dispatchEvent(type,{pointerId:7,isPrimary:true,pointerType:'touch'});await button.dispatchEvent('pointerup',{pointerId:7,isPrimary:true,pointerType:'touch',button:0});}
 await expect(page.getByTestId('expression.pending')).toHaveCount(0);await page.mouse.click(18,25);await page.evaluate(()=>{const old=(window as any).webkit.messageHandlers.wemua.postMessage;let hold=true;(window as any).webkit.messageHandlers.wemua.postMessage=async(m:any)=>{const result=await old(m);if(hold&&m.method==='storage.commit'&&Object.values(m.params?.document?.directByAccount?.[m.accountID]?.drafts??{}).some((v:any)=>v.text)){hold=false;return new Promise(resolve=>{(window as any).releaseExpressionDraft=()=>resolve(result);});}return result;};});
 await page.getByTestId('direct.input').fill(f.privateA);await page.getByTestId('direct.attachments').click();await page.getByTestId('direct.expression').click();await expect.poll(()=>page.evaluate(()=>typeof (window as any).releaseExpressionDraft)).toBe('function');await expirePendingOperation(page);await page.evaluate(()=>(window as any).releaseExpressionDraft());await expect(page.getByTestId('expression.drawer')).toHaveCount(0);await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);
});
test('private packed VAP actually animates, exits at end and replays without another message or wallet change',async({page})=>{
 await setup(page);await page.emulateMedia({reducedMotion:'no-preference'});await open(page);await page.getByTestId(e.emojiID).click();await expect(page.getByTestId('expression.canvas')).toHaveClass(/visible/);await page.screenshot({path:'test-results/revalidation/p4i-direct-expressions/web/375-en-animation.png'});await expect(page.getByTestId('expression.playback')).toHaveCount(0,{timeout:15000});const before=await state(page),id=before.directMessages.messages[0].id;await page.getByTestId('expression.replay.'+id).click();await expect(page.getByTestId('expression.canvas')).toHaveClass(/visible/);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await expect(page.getByTestId('expression.playback')).toHaveCount(0);const after=await state(page);expect(after.directMessages).toEqual(before.directMessages);expect(after.accounts).toEqual(before.accounts);
});
test("timeout after durable private send requires reconciliation and never resends or clears independent text",async({page})=>{
 await page.clock.install();

 await setup(page);await page.getByTestId('direct.input').fill(f.privateA);await open(page);
 await page.evaluate(()=>{const w=window as any,old=w.webkit.messageHandlers.wemua.postMessage;let hold=true;w.webkit.messageHandlers.wemua.postMessage=async(m:any)=>{const result=await old(m);if(hold&&m.method==='storage.commit'&&m.params?.document?.directMessages?.messages.some((v:any)=>v.kind==='expression')){hold=false;return new Promise(resolve=>{w.releaseSavedExpression=()=>resolve(result);});}return result;};});
 await page.getByTestId(e.emojiID).click();await expect.poll(()=>page.evaluate(()=>typeof (window as any).releaseSavedExpression)).toBe('function');await expirePendingOperation(page);await expect(page.getByTestId(e.emojiID)).toBeDisabled();await page.evaluate(()=>(window as any).releaseSavedExpression());
 await page.getByTestId('expression.drawer').getByRole('button',{name:en["feedback.checkSaved"],exact:true}).click();await expect(page.getByTestId('expression.playback')).toBeVisible();await page.getByTestId('expression.close').click();await expect(page.getByTestId('direct.input')).toHaveValue(f.privateA);expect((await state(page)).directMessages.messages).toHaveLength(1);await expect(page.getByTestId('direct.expression.continue')).toHaveCount(0);
});

test('12 个表情逐个点选即发，连点只提交一次',async({page})=>{
 await setup(page);
 for(let n=1;n<=12;n++){
  const id='weather-expression-'+String(n).padStart(2,'0');
  await open(page);
  await page.getByTestId(id).evaluate(button=>{(button as HTMLButtonElement).click();(button as HTMLButtonElement).click();});
  await expect(page.getByTestId('expression.playback')).toBeVisible();
  await page.getByTestId('expression.close').click();
  const rows=(await state(page)).directMessages.messages;
  expect(rows).toHaveLength(n);
  expect(rows[n-1].emojiID).toBe(id);
 }
});
