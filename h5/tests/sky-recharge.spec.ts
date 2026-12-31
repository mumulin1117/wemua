import {test,expect,type Page} from '@playwright/test';
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
const evidence='test-results/revalidation/p5d3b-spend-guard/web';
const selectionID='D5D30000-0000-4000-8000-000000000003';
function fixture(route='skySecrets',coins=6){
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id,zone=doc.accounts[0].timeZoneID,stamp=(Date.now()-978307200000)/1000;
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 doc.accounts[0].collectedCharacters={cloud_friend:1};
 doc.skySecretsByAccount={[owner]:{version:1,zone,baseCollection:{},observedAt:stamp,draws:[{id:'D5D30000-0000-4000-8000-000000000001',mode:'free',slot:0,quoteDay:day,dayKey:day,confirmedAt:stamp,cost:0,characterID:'cloud_friend',revealedAt:stamp}],unseen:[]}};
 doc.coinCreditsByAccount={[owner]:[{id:'D5D30000-0000-4000-8000-000000000002',transactionID:'explicit-browser-low-balance-fixture',productID:'qa.not-StoreKit',coins,createdAt:stamp}]};
 if(route==='skyChosen')doc.skySecretsByAccount[owner].selection={id:selectionID,mode:'coins',dayKey:day,slot:2};
 doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'},...(route==='skySecrets'?[]:[{page:route,...(route==='skyChosen'?{id:selectionID}:{})}])]},offsets:{},search:{}}};
 return doc;
}
const raw=(page:Page)=>page.evaluate(()=>(window as any).chatDocument);
function finance(doc:any){const owner=doc.accounts[0].id;return{accounts:doc.accounts,credits:doc.coinCreditsByAccount,draws:doc.skySecretsByAccount[owner].draws,selection:doc.skySecretsByAccount[owner].selection,moods:doc.moodRecords};}
async function setup(page:Page,width=375,language='en',doc=fixture()){
 await page.emulateMedia({reducedMotion:'reduce'});
 await chatFixture(page,width,language,doc,async()=>page.addInitScript(()=>{
  const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;
  w.purchaseCalls=[];
  w.webkit.messageHandlers.wemua.postMessage=(r:any)=>{
   if(r.method.startsWith('iap.')){w.purchaseCalls.push(r.method);if(r.method==='iap.products')return{id:r.id,ok:false,error:{messageKey:'iap.loadFailed'}};}
   if(w.failWalletNavigation&&r.method==='storage.commit'&&Object.values(r.params.document.h5NavigationByAccount??{}).some((n:any)=>Object.values(n.stacks).some((s:any)=>s.at(-1)?.page==='wallet')))return{id:r.id,ok:false,error:{messageKey:'save.failed'}};
   return base(r);
  };
 }));
 await expect(page.getByTestId('sky.page')).toBeVisible();
}
for(const width of [320,375,390,430])for(const language of ['en','th'])test(`insufficient Coins ${width} ${language}: modal, cancel, recharge and return never spend`,async({page})=>{
 const tr=language==='th'?th:en;await setup(page,width,language);const before=finance(await raw(page));
 await expect(page.getByTestId('sky.start')).toBeEnabled();await page.getByTestId('sky.start').focus();await expect(page.getByTestId('sky.start')).toBeFocused();await page.getByTestId('sky.start').click();const dialog=page.getByTestId('coins.insufficient');await expect(dialog).toBeVisible();await expect(dialog).toHaveAttribute('aria-label',tr['secrets.insufficient.title']);
 await expect(page.getByTestId('coins.recharge')).toBeFocused();expect(await page.getByTestId('sky.start').evaluate(e=>!!e.closest('[inert]'))).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 for(const el of await dialog.locator('button,h2,p').all()){const box=(await el.boundingBox())!;expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width+1);expect(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);}
 for(const button of await dialog.locator('button').all()){const box=(await button.boundingBox())!;expect(box.height).toBeGreaterThanOrEqual(44);expect(box.y).toBeGreaterThanOrEqual(width===320?20:44);expect(box.y+box.height).toBeLessThanOrEqual((await page.viewportSize())!.height-(width===320?0:34));}
 await page.screenshot({path:`${evidence}/${width}-${language}-prompt.png`});
 await page.getByTestId('coins.cancel').click();await expect(dialog).toHaveCount(0);await expect(page.getByTestId('sky.start')).toBeFocused();expect(finance(await raw(page))).toEqual(before);
 await page.getByTestId('sky.start').click();await page.getByTestId('coins.recharge').click();await expect(page.getByTestId('wallet.page')).toBeVisible();await expect(page.getByTestId('wallet.pack.dgmsnsdctldxaiiv')).toBeEnabled();await expect(page.getByTestId('wallet.balance')).toHaveText('6');await expect(page.getByTestId('wallet.pack.iuqwnfdfkhqmzhju')).toBeEnabled();
 await page.getByTestId('navigation.back').click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','home');expect(finance(await raw(page))).toEqual(before);expect(await page.evaluate(()=>(window as any).purchaseCalls)).toEqual([]);
});
for(const language of ['en','th'])test(`restored paid selection ${language}: final service guard preserves exact choice through cancel, wallet and cold reload`,async({page,context})=>{
 const doc=fixture('skyChosen');await setup(page,375,language,doc);const before=finance(await raw(page));
 await page.getByTestId('sky.confirm').click();await expect(page.getByTestId('coins.insufficient')).toBeVisible();await expect(page.getByTestId('task.error')).toHaveCount(0);expect(finance(await raw(page))).toEqual(before);
 await page.getByTestId('coins.cancel').click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','chosen');await page.getByTestId('sky.confirm').click();await page.getByTestId('coins.recharge').click();await expect(page.getByTestId('wallet.pack.dgmsnsdctldxaiiv')).toBeEnabled();await page.getByTestId('navigation.back').click();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','chosen');expect(finance(await raw(page))).toEqual(before);
 const saved=await raw(page),cold=await context.newPage();try{await setup(cold,375,language,saved);await expect(cold.getByTestId('coins.insufficient')).toHaveCount(0);await expect(cold.getByTestId('sky.page')).toHaveAttribute('data-screen','chosen');await cold.getByTestId('sky.confirm').click();await expect(cold.getByTestId('coins.insufficient')).toBeVisible();expect(finance(await raw(cold))).toEqual(before);}finally{await cold.close();}
});
test('stale extra preview and restored low-balance selection do not begin a paid draw',async({page})=>{
 await setup(page,320,'th',fixture('skyExtra'));const before=finance(await raw(page));await page.getByTestId('sky.extraContinue').click();await expect(page.getByTestId('coins.insufficient')).toBeVisible();expect(finance(await raw(page))).toEqual(before);
});
test('prompt cancellation gestures, keyboard focus and failed wallet navigation stay retryable',async({page})=>{
 await setup(page);const before=finance(await raw(page));await page.getByTestId('sky.start').click();const recharge=page.getByTestId('coins.recharge'),box=(await recharge.boundingBox())!;
 for(const type of ['pointercancel','lostpointercapture']){await recharge.dispatchEvent('pointerdown',{pointerId:7,isPrimary:true,button:0,clientX:box.x+10,clientY:box.y+10});await recharge.dispatchEvent(type,{pointerId:7});await recharge.dispatchEvent('pointerup',{pointerId:7,isPrimary:true,button:0,clientX:box.x+10,clientY:box.y+10});await expect(page.getByTestId('coins.insufficient')).toBeVisible();}
 await page.keyboard.press('Shift+Tab');await expect(page.getByTestId('coins.cancel')).toBeFocused();await page.keyboard.press('Tab');await expect(recharge).toBeFocused();await page.keyboard.press('Escape');await expect(page.getByTestId('coins.insufficient')).toHaveCount(0);
 await page.evaluate(()=>(window as any).failWalletNavigation=true);await page.getByTestId('sky.start').click();await recharge.click();await expect(page.getByTestId('task.error')).toBeVisible();await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','home');expect(finance(await raw(page))).toEqual(before);
 await page.evaluate(()=>(window as any).failWalletNavigation=false);await page.getByTestId('sky.start').click();await recharge.click();await expect(page.getByTestId('wallet.page')).toBeVisible();expect(finance(await raw(page))).toEqual(before);
});
