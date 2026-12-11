import { expirePendingOperation } from "./task-feedback";
import {test,expect,type Page} from "./task-feedback";
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
import type { Document } from '../src/business/models';
const directory=process.env.WEMUA_SKY_EVIDENCE_DIR??'test-results/revalidation/p5b-sky-secrets-ui/web';
// This suite verifies static layouts. Completion motion has its own real-decoder suite.
test.beforeEach(async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});});
const raw=(page:Page)=>page.evaluate(()=>(window as any).chatDocument);
async function setup(page:Page,width=375,language='en',saved?:any){
 const doc:any=structuredClone(saved??seed),owner=doc.accounts[0].id;doc.h5NavigationByAccount??={};if(!saved)doc.h5NavigationByAccount[owner]={selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'}]},offsets:{},search:{}};
 await chatFixture(page,width,language,doc,async()=>{await page.addInitScript(()=>{const get=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=(array:any)=>{if(array instanceof Uint32Array&&array.length===1){array[0]=56;return array;}return get(array);};});});
 await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen',saved?'result':'home');if(!saved)await expect(page.getByTestId('sky.start')).toBeEnabled();
}
async function screenshot(page:Page,name:string){await page.screenshot({path:`${directory}/${name}.png`});}
async function geometry(page:Page){for(const button of await page.locator('.sky-toolbar button,.sky-home-links button,.sky-filters button,.sky-footer button').all()){const r=await button.boundingBox();expect(r!.height).toBeGreaterThanOrEqual(44);expect(r!.width).toBeGreaterThanOrEqual(44);}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(await page.locator('.sky-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);for(const el of await page.locator('.sky-character-tile span,.sky-heading h2,.sky-primary,.sky-toolbar h1').all())expect(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);}
for(const width of [320,375,390,430])for(const language of ['en','th'])test(`Sky Secrets ${width} ${language}: free, real artwork, collection, use and insufficient balance`,async({page})=>{
 const tr=language==='th'?th:en;await setup(page,width,language);await geometry(page);
 const collectionLink=page.getByTestId('sky.collection');
 await expect(collectionLink).toHaveAccessibleName(tr['secrets.collection']);
 const chevron=collectionLink.locator('img');
 await expect(chevron).toHaveAttribute('src',/SkyCollectionChevron\.png$/);
 const arrowBox=(await chevron.boundingBox())!, labelBox=(await collectionLink.locator('span').boundingBox())!;
 expect(arrowBox.width).toBe(6);
 expect(arrowBox.height).toBe(9);
 expect(arrowBox.x-labelBox.x-labelBox.width).toBeCloseTo(7,1);
 await screenshot(page,`${width}-${language}-home`);const initial=await raw(page),owner=initial.accounts[0].id;
 await page.getByTestId('sky.rules').click();await expect(page.getByTestId('sky.timeZone')).toContainText(initial.accounts[0].timeZoneID);await geometry(page);await screenshot(page,`${width}-${language}-rules`);await page.getByTestId('navigation.back').click();
 await page.getByTestId('sky.start').click();await expect(page.getByTestId('sky.chooseNext')).toBeDisabled();await geometry(page);await screenshot(page,`${width}-${language}-choose`);await page.getByTestId('sky.slot.2').click();await expect(page.getByTestId('sky.confirm')).toBeEnabled();await geometry(page);await screenshot(page,`${width}-${language}-chosen`);
 await page.getByTestId('sky.different').click();await page.getByTestId('sky.slot.5').click();await page.getByTestId('sky.confirm').click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','result');await geometry(page);await screenshot(page,`${width}-${language}-result`);
 const committed=await raw(page);expect(committed.accounts[0].avatarID).toBe(initial.accounts[0].avatarID);expect(committed.accounts[0].collectedCharacters).toEqual({aurora_muse:1});expect(committed.skySecretsByAccount[owner].draws).toHaveLength(1);expect(committed.moodRecords).toEqual(initial.moodRecords);
 await page.getByTestId('sky.resultCollection').click();await expect(page.getByTestId('sky.character.aurora_muse')).toContainText(tr['secrets.new']);await geometry(page);await screenshot(page,`${width}-${language}-collection`);await page.getByTestId('sky.filter.hidden').click();await expect(page.locator('.sky-character-tile')).toHaveCount(3);await page.getByTestId('sky.character.aurora_muse').click();
 const viewCollection = page.getByTestId('sky.characterPrimary');
 await expect(viewCollection).toHaveText(tr['secrets.viewMyCollection']);
 await expect(page.locator('.sky-toolbar button')).toHaveCount(1);
 await expect(page.locator('.sky-character .sky-footer button')).toHaveCount(2);
 await expect(page.getByTestId('sky.use')).toBeEnabled();await geometry(page);await screenshot(page,`${width}-${language}-detail`);await page.getByTestId('sky.use').click();await expect(page.getByTestId('sky.useSuccess')).toHaveText(tr['secrets.used']);expect((await raw(page)).accounts[0].avatarID).toBe('aurora_muse');expect((await raw(page)).skySecretsByAccount[owner].unseen).toEqual([]);
 await viewCollection.click();
 await expect(page.getByTestId('sky.filter.hidden')).toHaveAttribute('aria-pressed','true');
 await page.getByText(tr['secrets.drawNew'],{exact:true}).click();await page.getByTestId('sky.start').click();await expect(page.getByTestId('coins.insufficient')).toBeVisible();await screenshot(page,`${width}-${language}-insufficient-modal`);await page.getByTestId('coins.cancel').click();await geometry(page);await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','home');await expect(page.getByTestId('navigation.back')).toBeEnabled();await page.getByTestId('navigation.back').click();await expect(page.getByTestId('tab.me')).toBeVisible();await page.getByTestId('tab.me').click();await expect(page.getByTestId('account.collection')).toContainText('1');await expect(page.getByTestId('account.avatar').locator('img')).toHaveAttribute('src',/MeAuroraPortrait/);expect((await raw(page)).skySecretsByAccount[owner].draws).toHaveLength(1);
});
test('从个人中心进入角色详情后，查看我的收藏进入收藏页', async ({page}) => {
 const document = structuredClone(seed) as unknown as Document;
 const account = document.accounts[0]!;
 account.collectedCharacters = { aurora_muse: 1 };
 document.h5NavigationByAccount = {
  [account.id]: {selectedTab:'me',directory:'room',feed:'forYou',stacks:{},offsets:{},search:{}},
 };
 await chatFixture(page, 375, 'zh-Hans', document);
 await page.getByTestId('me.character.aurora_muse').locator('.me-character-detail').click();
 const viewCollection = page.getByTestId('sky.characterPrimary');
 await expect(viewCollection).toHaveText('查看我的收藏');
 await viewCollection.click();
 await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','collection');
 await expect(page.getByTestId('sky.character.aurora_muse')).toBeVisible();
 await page.getByTestId('navigation.back').click();
 await expect(page.getByTestId('me.character.aurora_muse')).toBeVisible();
});
test('failed final save retains selection and retry grants once; cold result never re-rolls',async({page,context})=>{
 await setup(page);await page.getByTestId('sky.start').click();await page.getByTestId('sky.slot.0').click();await page.evaluate(()=>(window as any).chatFail=true);await page.getByTestId('sky.confirm').click();await expect(page.getByTestId('task.error')).toBeVisible();const failed=await raw(page);expect(failed.skySecretsByAccount[failed.accounts[0].id].draws).toHaveLength(0);await page.evaluate(()=>(window as any).chatFail=false);await page.getByTestId('sky.confirm').click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','result');const saved=await raw(page),second=await context.newPage();try{await setup(second,375,'en',saved);expect((await raw(second)).skySecretsByAccount[saved.accounts[0].id].draws).toHaveLength(1);await expect(second.getByText(en['secrets.result.aurora_muse'],{exact:true})).toBeVisible();}finally{await second.close();}
});
test('dragging off a card and losing pointer capture never selects or consumes; back cancels only the pending selection',async({page})=>{
 await setup(page);await page.getByTestId('sky.start').click();const slot=page.getByTestId('sky.slot.1'),box=(await slot.boundingBox())!;await page.mouse.move(box.x+20,box.y+20);await page.mouse.down();await page.mouse.move(box.x+50,box.y+50);await page.mouse.up();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','choose');let d=await raw(page);expect(d.skySecretsByAccount[d.accounts[0].id].selection.slot).toBeNull();await slot.dispatchEvent('pointerdown',{pointerId:8,isPrimary:true,button:0,clientX:box.x+10,clientY:box.y+10});await slot.dispatchEvent('lostpointercapture',{pointerId:8});await slot.dispatchEvent('pointerup',{pointerId:8,clientX:box.x+10,clientY:box.y+10});await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','choose');await page.getByTestId('navigation.back').click();d=await raw(page);expect(d.skySecretsByAccount[d.accounts[0].id].selection).toBeUndefined();expect(d.skySecretsByAccount[d.accounts[0].id].draws).toEqual([]);expect(d.accounts[0].collectedCharacters).toEqual({});
});
test('cancelled final commit stays uncertain until a read reconciles one saved result, then explicit reveal resumes without charge',async({page})=>{
 await page.clock.install();

 await setup(page);await page.getByTestId('sky.start').click();await page.getByTestId('sky.slot.0').click();await page.evaluate(()=>{const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;w.holdSky=true;w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{if(r.method==='storage.commit'&&w.holdSky&&r.params?.document?.skySecretsByAccount&&Object.values(r.params.document.skySecretsByAccount).some((b:any)=>b.draws?.length)){await new Promise(resolve=>w.releaseSky=()=>{w.holdSky=false;resolve(null);});}return base(r);};});
 await page.getByTestId('sky.confirm').click();await expect.poll(()=>page.evaluate(()=>typeof(window as any).releaseSky)).toBe('function');await expirePendingOperation(page);await expect(page.getByTestId('sky.confirm')).toBeDisabled();await page.evaluate(()=>(window as any).releaseSky());await page.locator('.sky-task').getByRole('button',{name: en["feedback.checkSaved"],exact:true}).click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','resume');const before=await raw(page),owner=before.accounts[0].id;expect(before.skySecretsByAccount[owner].draws).toHaveLength(1);expect(before.skySecretsByAccount[owner].draws[0].revealedAt).toBeUndefined();await page.getByTestId('sky.resume').click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','result');expect((await raw(page)).skySecretsByAccount[owner].draws).toHaveLength(1);
});
test('paid preview and card selection spend nothing; final confirmation alone spends exactly 10 from explicit native test credits',async({page})=>{
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id,stamp=(Date.now()-978307200000)/1000,zone=doc.accounts[0].timeZoneID,parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),id='E7C00000-0000-4000-8000-000000000001';
 doc.accounts[0].collectedCharacters={cloud_friend:1};doc.skySecretsByAccount={[owner]:{version:1,zone,baseCollection:{},observedAt:stamp,draws:[{id,mode:'free',slot:0,quoteDay:parts,dayKey:parts,confirmedAt:stamp,cost:0,characterID:'cloud_friend',revealedAt:stamp}],unseen:[]}};doc.coinCreditsByAccount={[owner]:[{id:'E7C00000-0000-4000-8000-000000000002',transactionID:'explicit-browser-native-credit-fixture',productID:'qa.not-StoreKit',coins:20,createdAt:stamp}]};doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'}]},offsets:{},search:{}}};
 await chatFixture(page,375,'en',doc);await expect(page.getByTestId('sky.start')).toBeEnabled();await page.getByTestId('sky.start').click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','extra');expect((await raw(page)).skySecretsByAccount[owner].draws).toHaveLength(1);await screenshot(page,'375-en-extra-20-fixture-coins');await page.getByTestId('sky.extraContinue').click();await page.getByTestId('sky.slot.3').click();expect((await raw(page)).skySecretsByAccount[owner].draws).toHaveLength(1);await page.getByTestId('sky.confirm').click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','result');const saved=await raw(page);expect(saved.skySecretsByAccount[owner].draws).toHaveLength(2);expect(saved.skySecretsByAccount[owner].draws[1].cost).toBe(10);expect(saved.coinCreditsByAccount[owner][0].coins).toBe(20);
});
test('locked hidden previews, included common use, and unavailable stable IDs remain truthful and returnable',async({page})=>{
 await setup(page);await page.getByTestId('sky.collection').click();await page.getByTestId('sky.character.frost_empress').click();await expect(page.getByTestId('sky.use')).toHaveCount(0);await expect(page.getByTestId('sky.characterPrimary')).toHaveText(en['secrets.tryLuck']);await screenshot(page,'375-en-locked-frost');await page.getByTestId('navigation.back').click();await page.getByTestId('sky.character.cloud_friend').click();await expect(page.getByText(en['secrets.included'],{exact:true})).toBeVisible();await expect(page.getByTestId('sky.use')).toBeDisabled();await expect(page.getByTestId('sky.use')).toHaveText(en['secrets.current']);await page.getByTestId('navigation.back').click();await page.getByTestId('sky.character.moon_dreamer').click();await expect(page.getByTestId('sky.use')).toBeEnabled();for(const img of await page.locator('.sky-character-art img').all())expect(await img.evaluate((e:HTMLImageElement)=>e.naturalWidth)).toBeGreaterThan(0);
 const saved=await raw(page),owner=saved.accounts[0].id;saved.h5NavigationByAccount[owner].stacks.plaza=[{page:'skySecrets'},{page:'skyCharacter',id:'unknown-stable-character'}];const next=await page.context().newPage();try{await chatFixture(next,375,'en',saved);await expect(next.getByText(en['secrets.invalidRoute'],{exact:true})).toBeVisible();await next.getByRole('button',{name:en['secrets.home'],exact:true}).click();await expect(next.getByTestId('sky.start')).toBeEnabled();expect((await raw(next)).accounts[0].collectedCharacters).toEqual({});}finally{await next.close();}
});
test('a restored quote from yesterday requires an explicit refresh and never silently charges Coins',async({page})=>{
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id,zone=doc.accounts[0].timeZoneID,when=Date.now()-2*86400000,stamp=(when-978307200000)/1000,day=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(when)),id='E7C00000-0000-4000-8000-000000000009';doc.skySecretsByAccount={[owner]:{version:1,zone,baseCollection:{},observedAt:stamp,draws:[],unseen:[],selection:{id,mode:'free',slot:2,dayKey:day}}};doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'},{page:'skyChosen',id}]},offsets:{},search:{}}};
 await chatFixture(page,375,'th',doc);await expect(page.getByTestId('sky.requote')).toBeEnabled();await expect(page.getByTestId('sky.confirm')).toHaveCount(0);await page.getByTestId('sky.requote').click();await expect(page.getByTestId('sky.confirm')).toBeEnabled();const saved=await raw(page);expect(saved.skySecretsByAccount[owner].selection.mode).toBe('free');expect(saved.skySecretsByAccount[owner].selection.dayKey).not.toBe(day);expect(saved.skySecretsByAccount[owner].draws).toEqual([]);expect(saved.coinCreditsByAccount).toBeUndefined();
});
test('a restored extra-draw preview returns to the free home when a new daily allowance is available',async({page})=>{
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id;doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'},{page:'skyExtra'}]},offsets:{},search:{}}};await chatFixture(page,375,'en',doc);await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','home');await expect(page.getByTestId('sky.start')).toHaveText(en['secrets.drawFree']);await expect.poll(async()=>{const d=await raw(page);return d.h5NavigationByAccount[owner].stacks.plaza.map((r:any)=>r.page);}).toEqual(['skySecrets']);expect((await raw(page)).skySecretsByAccount[owner].draws).toEqual([]);expect((await raw(page)).coinCreditsByAccount).toBeUndefined();
});
test('a failed detail navigation does not clear NEW before the detail actually opens',async({page})=>{
 await setup(page);await page.getByTestId('sky.start').click();await page.getByTestId('sky.slot.0').click();await page.getByTestId('sky.confirm').click();await page.getByTestId('sky.resultCollection').click();await expect(page.getByTestId('sky.character.aurora_muse')).toContainText(en['secrets.new']);
 await page.evaluate(()=>{const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;w.failSkyDetail=true;w.webkit.messageHandlers.wemua.postMessage=(r:any)=>{if(r.method==='storage.commit'&&w.failSkyDetail&&Object.values(r.params.document.h5NavigationByAccount??{}).some((n:any)=>Object.values(n.stacks).some((stack:any)=>stack.at(-1)?.page==='skyCharacter')))return {id:r.id,ok:false,error:{code:'fixture',messageKey:'save.failed'}};return base(r);};});
 await page.getByTestId('sky.character.aurora_muse').click();await expect(page.getByTestId('task.error')).toBeVisible();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','collection');let doc=await raw(page);expect(doc.skySecretsByAccount[doc.accounts[0].id].unseen).toEqual(['aurora_muse']);await expect(page.getByTestId('sky.character.aurora_muse')).toContainText(en['secrets.new']);await page.evaluate(()=>(window as any).failSkyDetail=false);await page.getByTestId('sky.character.aurora_muse').click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','character');await expect(page.getByTestId('sky.use')).toBeEnabled();doc=await raw(page);expect(doc.skySecretsByAccount[doc.accounts[0].id].unseen).toEqual([]);
});
