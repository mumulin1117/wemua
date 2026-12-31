import {test,expect,type Page} from '@playwright/test';
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import catalog from '../src/generated/iap-products.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
import zh from '../src/locales/zh-Hans.json' with {type:'json'};
const path=process.env.WEMUA_PURCHASE_EVIDENCE_DIR??'test-results/wallet-purchase';
async function setup(page:Page,width=375,language='en',mode='credited',saved?:any,nativeStates:Record<string,string>={}){
 const doc:any=saved??structuredClone(seed),owner=doc.accounts[0].id;doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'},{page:'wallet'}]},offsets:{},search:{}}};
 await chatFixture(page,width,language,doc,async()=>page.addInitScript(({catalog,mode,nativeStates})=>{
  const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;w.payMode=mode;w.payStates=nativeStates;w.payCalls=[];w.preflightCalls=[];w.driverCredits={};w.systemBusy=false;
  const results=(d:any)=>(d.purchaseIntentsByAccount?.[d.session?.userID]?.intents??[]).filter((i:any)=>i.confirmedAt!==undefined).map((i:any)=>({intentID:i.id,productID:i.productID,state:w.payStates[i.id]??'notStarted'}));
  w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{
   const ok=(data:any)=>({id:r.id,ok:true,data});
   if(['iap.products','iap.status'].includes(r.method)){w.preflightCalls.push(r.method);return{id:r.id,ok:false,error:{messageKey:'iap.loadFailed'}};}
   if(r.method==='iap.recover'){
    const id = r.params.intentID;
    if(w.releaseOnCheck && w.payStates[id] === 'unknown') w.payStates[id] = 'unresolved';
    return ok({version:1,results:results(w.chatDocument)});
   }
   if(r.method==='iap.abandon'){const id=r.params.intentID;if(!w.payStates[id]||w.payStates[id]==='notStarted')w.payStates[id]='notDispatched';return ok({version:1,results:results(w.chatDocument)});}
   if(r.method==='iap.purchase'){
    w.payCalls.push(r.params);const id=r.params.intentID;
    if(w.payMode==='unavailable')return{id:r.id,ok:false,error:{messageKey:'purchase.unavailable'}};
    if(w.payMode==='unknown'){w.payStates[id]='unknown';return{id:r.id,ok:false,error:{messageKey:'purchase.unknown'}};}
    w.payStates[id]='claimed';w.systemBusy=true;
    const finish=()=>{const state=w.payMode==='waiting'?'credited':w.payMode;w.payStates[id]=state;w.systemBusy=false;
     if(state==='credited'){const owner=w.chatDocument.session.userID,intent=w.chatDocument.purchaseIntentsByAccount[owner].intents.find((i:any)=>i.id===id),pack=catalog.products.find(p=>p.productID===intent.productID);w.driverCredits[owner]=[{id:'93E845B0-2AA4-4622-9942-DBA73E49F104',transactionID:'explicit-wallet-browser-driver',productID:pack.productID,coins:pack.coins,createdAt:820000000}];}
     window.dispatchEvent(new Event('wemua-purchases'));return ok({version:1,results:results(w.chatDocument)});
    };
    if(w.payMode==='waiting')return new Promise(resolve=>w.resolvePayment=()=>resolve(finish()));return finish();
   }
   if(r.method==='iap.cancel')return ok({cancelled:true});
   const response=await base(r);if(response.data?.document){const d=response.data.document,owner=d.session?.userID;if(owner){response.data.purchaseResults={version:1,results:results(d)};if(w.driverCredits[owner])d.coinCreditsByAccount={[owner]:w.driverCredits[owner]};}w.chatDocument=structuredClone(d);}return response;
  };
 },{catalog,mode,nativeStates}));
 if(Object.values(nativeStates).some(s=>['pending','claimed','unknown'].includes(s)))await expect(page.getByTestId('wallet.checkStatus')).toBeVisible();
 else await expect(page.getByTestId('wallet.pack.dgmsnsdctldxaiiv')).toBeEnabled();
}
const pack = (page: Page, productID = 'dgmsnsdctldxaiiv') => page.getByTestId('wallet.pack.' + productID);
const continuePurchase = (page: Page) => page.getByTestId('wallet.continue').click();
const calls = (page: Page) => page.evaluate(() => (window as any).payCalls);
const document = (page: Page) => page.evaluate(() => (window as any).chatDocument);
const resultToast = (page: Page) => page.getByTestId('feedback.toast');

for (const [index, product] of catalog.products.entries()) {
 test(`Continue sends the selected ${product.productID} without a catalogue lookup`, async ({page}) => {
  const width = [320, 375, 390, 430][index % 4]!;
  const language = index % 3 === 0 ? 'zh-Hans' : index % 3 === 1 ? 'th' : 'en';
  const words = { 'zh-Hans': zh, th, en }[language];
  await setup(page, width, language);
  await expect(page.locator('.wallet-pack:enabled')).toHaveCount(7);
  expect(await calls(page)).toEqual([]);
  expect(await page.evaluate(() => (window as any).preflightCalls)).toEqual([]);
  await pack(page, product.productID).click();
  await expect(page.getByTestId('wallet.continue')).toContainText(product.displayPrice);
  expect(await calls(page)).toEqual([]);
  await continuePurchase(page);
  await expect(resultToast(page).locator('p')).toHaveText(words['purchase.credited']);
  await expect(page.getByTestId('wallet.balance')).toHaveText(String(product.coins));
  await expect(page.getByTestId('wallet.page')).not.toContainText(words['purchase.credited']);
  const saved = await document(page);
  const [intent] = saved.purchaseIntentsByAccount[saved.session.userID].intents;
  expect(intent).toMatchObject({productID:product.productID, displayPrice:'', confirmedAt:expect.any(Number)});
  expect(await calls(page)).toEqual([{intentID:intent.id}]);
  expect(await page.evaluate(() => (window as any).preflightCalls)).toEqual([]);
  await expect(page.getByTestId('wallet.review')).toHaveCount(0);
  await page.screenshot({path:`${path}/${width}-${language}-${product.productID}-direct.png`});
 });
}
for (const [mode, toastText] of [
 ['cancelled', '支付取消'], ['pending', ''], ['unknown', '支付失败'],
] as const) {
 test(`system ${mode} adds no Coins and never resubmits automatically`, async ({page}) => {
  await setup(page, 375, 'zh-Hans', mode);
  await continuePurchase(page);
  if (mode === 'pending') {
   await expect(page.getByTestId('wallet.checkStatus')).toBeEnabled();
   await expect(resultToast(page)).toHaveCount(0);
  } else {
   await expect(resultToast(page).locator('p')).toHaveText(toastText);
   await expect(page.getByTestId('wallet.page')).not.toContainText(toastText);
  }
  await expect(page.getByTestId('wallet.balance')).toHaveText('0');
  if (mode !== 'cancelled') {
   await expect(pack(page)).toBeEnabled();
   await expect(page.getByTestId('wallet.continue')).toHaveCount(0);
   await page.getByTestId('wallet.checkStatus').click();
  }
  expect(await calls(page)).toHaveLength(1);
 });
}
test('checking an unconfirmed purchase restores Continue without retrying or cancelling the original purchase', async ({page}) => {
 await setup(page, 375, 'en', 'unknown');
 await continuePurchase(page);
 await expect(resultToast(page).locator('p')).toHaveText(en['purchase.failed']);
 const [original] = await calls(page);
 const checkStatus = page.getByTestId('wallet.checkStatus');
 await expect(checkStatus).toBeInViewport();
 await page.evaluate(() => { (window as any).releaseOnCheck = true; });
 await pack(page, 'nvhavygfiyyzzgkv').click();
 await checkStatus.click();
 await expect(page.getByTestId('wallet.continue')).toHaveText('Continue · $1.99');
 await expect(resultToast(page)).toHaveCount(0);
 await expect(page.getByTestId('wallet.balance')).toHaveText('0');
 expect(await calls(page)).toEqual([original]);
 await page.evaluate(() => { (window as any).payMode = 'credited'; });
 await continuePurchase(page);
 await expect(page.getByTestId('wallet.balance')).toHaveText('900');
 const [first, second] = await calls(page);
 expect(first).toEqual(original);
 expect(second.intentID).not.toBe(first.intentID);
 const saved = await document(page);
 expect(saved.purchaseIntentsByAccount[saved.session.userID].intents.map((intent: any) => intent.productID)).toEqual(['dgmsnsdctldxaiiv', 'nvhavygfiyyzzgkv']);
});
test('an unavailable App Store product is surfaced and another pack can be tried', async ({page}) => {
  await setup(page, 375, 'en', 'unavailable');
  await continuePurchase(page);
  await expect(resultToast(page).locator('p')).toHaveText(en['purchase.failed']);
  await expect(page.getByTestId('wallet.page')).not.toContainText(en['purchase.failed']);
  await expect(page.getByTestId('wallet.balance')).toHaveText('0');
  expect(await calls(page)).toHaveLength(1);
  await page.evaluate(() => { (window as any).payMode = 'credited'; });
  await pack(page, 'nvhavygfiyyzzgkv').click();
  await continuePurchase(page);
  await expect(page.getByTestId('wallet.balance')).toHaveText('900');
  const saved = await document(page);
  expect(saved.purchaseIntentsByAccount[saved.session.userID].intents.map((intent: any) => intent.productID)).toEqual(['dgmsnsdctldxaiiv', 'nvhavygfiyyzzgkv']);
  expect(await calls(page)).toHaveLength(2);
});
test('returning from Sky Secrets during a system purchase never dispatches a second purchase', async ({page}) => {
 await setup(page, 320, 'th', 'waiting');
 await continuePurchase(page);
 await expect.poll(() => calls(page)).toHaveLength(1);
 await expect(page.getByTestId('feedback.loading')).toHaveCount(0);
 await page.getByTestId('navigation.back').click();
 await expect(page.getByTestId('sky.page')).toBeVisible();
 await expect(page.getByTestId('feedback.loading')).toHaveCount(0);
 await page.evaluate(() => (window as any).resolvePayment());
 await page.getByTestId('sky.balance').click();
 await expect(page.getByTestId('wallet.balance')).toHaveText('500');
 expect(await calls(page)).toHaveLength(1);
});
test('a failed save does not dispatch and a fresh tap can retry', async ({page}) => {
 await setup(page);
 await page.evaluate(() => { (window as any).chatFail = true; });
 await continuePurchase(page);
 await expect(resultToast(page).locator('p')).toHaveText(en['purchase.failed']);
 expect(await calls(page)).toEqual([]);
 await page.evaluate(() => { (window as any).chatFail = false; });
 await continuePurchase(page);
 await expect(page.getByTestId('wallet.balance')).toHaveText('500');
 expect(await calls(page)).toHaveLength(1);
});
async function holdPurchaseSave(page: Page) {
 await page.evaluate(() => {
  const w = window as any, base = w.webkit.messageHandlers.wemua.postMessage;
  let once = true;
  w.webkit.messageHandlers.wemua.postMessage = (r: any) => {
   if (once && r.method === 'storage.commit' && r.params.document?.purchaseIntentsByAccount) {
    once = false;
    return new Promise(resolve => { w.resolveReviewCommit = async () => resolve(await base(r)); });
   }
   return base(r);
  };
 });
}
test('preparation loading disappears when Apple takes over and the result toast waits for completion', async ({page}) => {
 await setup(page, 375, 'en', 'waiting');
 await holdPurchaseSave(page);
 await continuePurchase(page);
 const loading = page.getByTestId('feedback.loading');
 await expect.poll(() => page.evaluate(() => typeof (window as any).resolveReviewCommit)).toBe('function');
 await expect(loading).toBeVisible();
 await expect(page.getByTestId('wallet.continue')).toBeDisabled();
 expect(await calls(page)).toEqual([]);
 await page.evaluate(() => (window as any).resolveReviewCommit());
 await expect.poll(() => calls(page)).toHaveLength(1);
 await expect(loading).toHaveCount(0);
 await expect(page.getByTestId('wallet.continue')).toBeDisabled();
 await expect(resultToast(page)).toHaveCount(0);
 await page.evaluate(() => (window as any).resolvePayment());
 await expect(resultToast(page).locator('p')).toHaveText(en['purchase.credited']);
 await expect(loading).toHaveCount(0);
 await expect(page.getByTestId('wallet.balance')).toHaveText('500');
 const saved = await document(page);
 expect(saved.purchaseIntentsByAccount[saved.session.userID].intents).toHaveLength(1);
 expect(await calls(page)).toHaveLength(1);
});
test('leaving while the purchase request is being saved prevents dispatch after it completes', async ({page}) => {
 await setup(page);
 await holdPurchaseSave(page);
 await continuePurchase(page);
 await expect(page.getByTestId('feedback.loading')).toBeVisible();
 await page.getByTestId('navigation.back').click();
 await expect(page.getByTestId('navigation.back')).toBeDisabled();
 await page.evaluate(() => (window as any).resolveReviewCommit());
 await expect(page.getByTestId('sky.page')).toBeVisible();
 await expect(page.getByTestId('feedback.loading')).toHaveCount(0);
 expect(await calls(page)).toEqual([]);
});
test('a stored intent never opens a purchase automatically and explicit taps dispatch once', async ({page}) => {
 const saved: any = structuredClone(seed);
 const owner = saved.accounts[0].id;
 const intentID = '93E845B0-2AA4-4622-9942-DBA73E49F104';
 saved.purchaseIntentsByAccount = {[owner]: {version:1, intents:[{id:intentID, productID:'dgmsnsdctldxaiiv', displayPrice:'', createdAt:820000000}]}};
 await setup(page, 375, 'en', 'waiting', saved);
 expect(await calls(page)).toEqual([]);
 await page.getByTestId('wallet.continue').evaluate(element => { element.click(); element.click(); });
 await expect.poll(() => calls(page)).toEqual([{intentID}]);
 await expect(page.getByTestId('feedback.loading')).toHaveCount(0);
 await page.evaluate(() => (window as any).resolvePayment());
 await expect(page.getByTestId('wallet.balance')).toHaveText('500');
});
for (const mode of ['pending', 'waiting']) {
 test(`cold wallet with a ${mode} transaction shows status checks instead of starting another payment`, async ({page, context}) => {
  await setup(page, 375, 'en', mode);
  await continuePurchase(page);
  if (mode === 'pending') {
   await expect(page.getByTestId('wallet.checkStatus')).toBeEnabled();
   await expect(resultToast(page)).toHaveCount(0);
  } else {
   await expect.poll(() => calls(page)).toHaveLength(1);
   await expect(page.getByTestId('feedback.loading')).toHaveCount(0);
  }
  const states = await page.evaluate(() => (window as any).payStates);
  const cold = await context.newPage();
  try {
   await setup(cold, 320, 'th', mode, await document(page), states);
   await expect(pack(cold)).toBeEnabled();
   await expect(cold.getByTestId('wallet.continue')).toHaveCount(0);
   await expect(cold.getByTestId('wallet.balance')).toHaveText('0');
   await cold.getByTestId('wallet.checkStatus').click();
   expect(await calls(cold)).toEqual([]);
  } finally {
   await cold.close();
  }
 });
}
