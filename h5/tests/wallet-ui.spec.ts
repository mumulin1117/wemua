import { test, expect, type Page } from '@playwright/test';
import { chatFixture } from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import config from '../src/generated/iap-products.json' with {type:'json'};

const directory = process.env.WEMUA_WALLET_EVIDENCE_DIR ?? 'test-results/wallet-catalog';
async function setup(page: Page, width = 375, language = 'en', credit = 0) {
 const doc: any = structuredClone(seed);
 const owner = doc.accounts[0].id;
 doc.h5NavigationByAccount = {[owner]: {selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'},{page:'wallet'}]},offsets:{},search:{}}};
 if (credit) doc.coinCreditsByAccount = {[owner]: [{id:'D5D20000-0000-4000-8000-000000000001',transactionID:'explicit-wallet-browser-fixture',productID:'trtjmjawopamatxt',coins:credit,createdAt:820000000}]};
 await chatFixture(page, width, language, doc, async () => page.addInitScript(() => {
  const w = window as any, base = w.webkit.messageHandlers.wemua.postMessage;
  w.iapCalls = [];
  w.webkit.messageHandlers.wemua.postMessage = (r: any) => {
   if (!r.method.startsWith('iap.')) return base(r);
   w.iapCalls.push(r.method);
   return Promise.resolve({id:r.id,ok:false,error:{messageKey:'iap.loadFailed'}});
  };
 }));
 await expect(page.getByTestId('wallet.page')).toBeVisible();
}
const iapCalls = (page: Page) => page.evaluate(() => (window as any).iapCalls);

test('375 point layout follows the wallet reference and the seventh pack is reachable by scrolling', async ({page}) => {
 await setup(page);
 await expect(page.getByRole('heading', {name:'Recharge'})).toBeVisible();
 await expect(page.getByText('Tap a pack to review your purchase.', {exact:true})).toBeVisible();
 const notes = page.locator('.wallet-scroll .wallet-purchase-notes');
 await expect(notes.locator('p')).toHaveText(['One-time purchase. No subscription.', 'Final price is confirmed before payment.']);
 await expect(notes).not.toBeInViewport();
 const expected = [
  ['.wallet-balance', {x:20, y:110, width:335, height:168}],
  ['[data-testid="wallet.pack.dgmsnsdctldxaiiv"]', {x:20, y:346, width:103, height:116}],
  ['[data-testid="wallet.continue"]', {x:22, y:713, width:331, height:54}],
 ] as const;
 for (const [selector, target] of expected) {
  const box = (await page.locator(selector).boundingBox())!;
  for (const key of ['x', 'y', 'width', 'height'] as const) {
   expect(Math.abs(box[key] - target[key]), `${selector} ${key}`).toBeLessThanOrEqual(2);
  }
 }
 await page.screenshot({path:`${directory}/375-en-reference.png`});
 const last = page.getByTestId('wallet.pack.iuqwnfdfkhqmzhju');
 const first = page.getByTestId('wallet.pack.dgmsnsdctldxaiiv');
 await expect(first).toHaveCSS('border-top-color', 'rgb(119, 86, 246)');
 await expect(last).toHaveCSS('border-top-color', 'rgb(54, 54, 69)');
 await last.scrollIntoViewIfNeeded();
 await last.click();
 await expect(first).toHaveCSS('border-top-color', 'rgb(54, 54, 69)');
 await expect(last).toHaveCSS('border-top-color', 'rgb(119, 86, 246)');
 await expect(page.getByTestId('wallet.continue')).toHaveText('Continue · $99.99');
 await notes.scrollIntoViewIfNeeded();
 await expect(notes).toBeInViewport();
 const packBox = (await last.boundingBox())!;
 const notesBox = (await notes.boundingBox())!;
 expect(notesBox.y - packBox.y - packBox.height).toBeCloseTo(50, 0);
 expect(await iapCalls(page)).toEqual([]);
});

for (const width of [320, 375, 390, 430]) for (const language of ['en', 'th', 'zh-Hans']) {
 test(`wallet ${width} ${language}: seven configured packs are ready without a price request`, async ({page}) => {
  await setup(page, width, language);
  await expect(page.getByTestId('wallet.balance')).toHaveText('0');
  await expect(page.locator('.wallet-pack:enabled')).toHaveCount(7);
  for (const product of config.products) {
   const pack = page.getByTestId(`wallet.pack.${product.productID}`);
   await expect(pack.locator('strong')).toHaveText(String(product.coins));
   await expect(pack.locator('span')).toHaveText(product.displayPrice);
   const box = (await pack.boundingBox())!;
   expect(box.width).toBeGreaterThanOrEqual(44);
   expect(box.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path:`${directory}/${width}-${language}-seven-packs.png`});
  await page.getByTestId('navigation.back').click();
  await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','home');
  await page.getByTestId('sky.balance').click();
  await expect(page.getByTestId('wallet.pack.dgmsnsdctldxaiiv')).toBeEnabled();
  expect(await iapCalls(page)).toEqual([]);
 });
}
test('dragging and cancelled gestures never start a purchase', async ({page}) => {
 await setup(page);
 const pack = page.getByTestId('wallet.continue'), box = (await pack.boundingBox())!;
 await page.mouse.move(box.x + 20, box.y + 20);
 await page.mouse.down();
 await page.mouse.move(box.x + 70, box.y + 60);
 await page.mouse.up();
 for (const type of ['pointercancel', 'lostpointercapture']) {
  await pack.dispatchEvent('pointerdown', {pointerId:5,isPrimary:true,pointerType:'touch',button:0,clientX:box.x + 20,clientY:box.y + 20});
  await pack.dispatchEvent(type, {pointerId:5});
  await pack.dispatchEvent('pointerup', {pointerId:5,isPrimary:true,pointerType:'touch',button:0,clientX:box.x + 20,clientY:box.y + 20});
 }
 expect(await iapCalls(page)).toEqual([]);
 await expect(page.getByTestId('wallet.balance')).toHaveText('0');
});
test('balance comes from protected reads and refreshes after native delivery', async ({page}) => {
 await setup(page, 375, 'en', 11000);
 await expect(page.getByTestId('wallet.balance')).toHaveText('11000');
 await page.evaluate(() => {
  const w = window as any, base = w.webkit.messageHandlers.wemua.postMessage;
  w.webkit.messageHandlers.wemua.postMessage = async (r: any) => {
   const result = await base(r);
   if (r.method === 'storage.read' && result.ok) {
    const doc = result.data.document;
    doc.coinCreditsByAccount[doc.session.userID][0].coins = 12300;
   }
   return result;
  };
  window.dispatchEvent(new Event('wemua-purchases'));
 });
 await expect(page.getByTestId('wallet.balance')).toHaveText('12300');
 expect(await iapCalls(page)).toEqual([]);
});
