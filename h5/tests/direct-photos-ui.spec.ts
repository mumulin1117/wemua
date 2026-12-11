import {test,expect,type Page} from '@playwright/test';
import {roomPhotoFixture} from './room-photo-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import f from './fixtures/direct-messages.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import demo from '../src/data/demo.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
const cid=f.conversationAB,owner=seed.accounts[0]!.id,peer=demo.community.authors[1]!.id,photoID=qa.roomPhotoPlatform.photoID,words=f.privateA;
const dir='test-results/revalidation/p4h-direct-photos/ui/web',state=(p:Page)=>p.evaluate(()=>(window as any).chatDocument);
function document(){const d:any=structuredClone(seed),[leftUserID,rightUserID]=[owner,peer].sort();d.directMessages={version:1,conversations:[{id:cid,leftUserID,rightUserID,createdAt:820000000}],messages:[]};d.h5NavigationByAccount={[owner]:{selectedTab:'messages',directory:'room',feed:'forYou',stacks:{messages:[{page:'direct',id:cid}]},offsets:{},search:{}}};return d;}
async function setup(page:Page,width=375,language='en',doc=document(),files:any[]=[]){await roomPhotoFixture(page,width,language,doc,files);await expect(page.getByTestId('direct.page')).toBeVisible();}
const photoEditor = (page: Page) => page.getByTestId('chat.photo.editor');
const photoTile = (page: Page) => page.locator('[data-testid^="direct.photo.view."]');
async function openPhoto(page: Page, source = 'photos') {
 await page.getByTestId('direct.attachments').click();
 await page.getByTestId('direct.' + source).click();
}

for (const width of [320,375,390,430]) {
 for (const language of ['en','th']) {
  test(`private photo ${width} ${language}: picker sends directly and preserves text, viewer and inbox`, async ({page}) => {
   await setup(page,width,language);
   const dict = language === 'en' ? en : th;
   const input = page.getByTestId('direct.input');
   await input.fill(words);
   await page.evaluate(() => { (window as any).holdRoomPicker = true; });
   await page.getByTestId('direct.attachments').click();
   await expect(page.getByTestId('direct.tray')).toBeVisible();
   if (width === 375) {
    const field = (await input.boundingBox())!;
    expect(field.y + field.height).toBeCloseTo(658,0);
    await expect(page.getByTestId('direct.photos').locator('span')).toHaveCSS('font-size','11px');
   }
   await expect(page.locator('.direct-footer')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
   expect(await page.locator('.direct-footer').evaluate(element => getComputedStyle(element,'::before').backgroundColor)).toBe('rgb(28, 28, 28)');
   await page.screenshot({path:`${dir}/${width}-${language}-tray.png`});
   await page.getByTestId('direct.photos').click();
   await expect.poll(() => page.evaluate(() => (window as any).roomPickerActive)).toBe(true);
   await expect(input).toBeDisabled();
   await expect(photoEditor(page)).toHaveCount(0);
   const pending = await state(page);
   expect(pending.directMessages.messages).toEqual([]);
   expect(pending.directByAccount[owner].photoSelections).toBeUndefined();

   await page.evaluate(() => (window as any).resolveRoomPicker(true));
   const photo = photoTile(page);
   await expect(photo.locator('img')).toBeVisible();
   const saved = await state(page);
   const operationID = await page.evaluate(() => (window as any).lastRoomPhotoParams.operationID);
   expect(saved.directMessages.messages).toHaveLength(1);
   expect(saved.directMessages.messages[0]).toMatchObject({id:operationID,kind:'photo',photoMediaIDs:[photoID]});
   expect(saved.directByAccount[owner].photoSelections).toBeUndefined();
   await expect(photoEditor(page)).toHaveCount(0);
   await expect(page.getByTestId('direct.photo.continue')).toHaveCount(0);
   await expect(input).toHaveValue(words);

   const geometry = (await photo.boundingBox())!;
   expect(geometry.width).toBe(116);
   expect(geometry.height).toBe(150);
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
   await page.screenshot({path:`${dir}/${width}-${language}-sent.png`});
   const offset = await page.getByTestId('direct.scroll').evaluate(element => element.scrollTop);
   await photo.click();
   await expect(page.locator('.image-viewer>img')).toBeVisible();
   expect(await page.getByTestId('direct.title').evaluate(element => !!element.closest('[inert]'))).toBe(true);
   await page.locator('.image-close').click();
   expect(await page.getByTestId('direct.scroll').evaluate(element => element.scrollTop)).toBe(offset);
   await expect(input).toHaveValue(words);
   await page.getByTestId('navigation.back').click();
   await expect(page.getByTestId('conversation.' + cid).getByText(dict['chat.photo.label'],{exact:true})).toBeVisible();
  });
 }
}

test('private camera sends after the system confirmation and a confirmed save failure leaves no draft', async ({page}) => {
 await setup(page);
 const input = page.getByTestId('direct.input');
 await input.fill(words);
 await expect.poll(async () => (await state(page)).directByAccount[owner]?.drafts[cid]?.text).toBe(words);
 await page.evaluate(() => {
  (window as any).roomCameraAvailable = true;
  (window as any).roomPhotoWriteFail = true;
 });
 await openPhoto(page, 'camera');
 await expect(page.getByTestId('task.error')).toContainText(en['save.failed']);
 const failed = await state(page);
 expect(failed.directMessages.messages).toEqual([]);
 expect(failed.directByAccount[owner].photoSelections).toBeUndefined();
 expect(await page.evaluate(() => (window as any).roomPhotoFiles)).toEqual([]);
 await expect(input).toHaveValue(words);

 await page.evaluate(() => { (window as any).roomPhotoWriteFail = false; });
 await openPhoto(page, 'camera');
 await expect(photoTile(page)).toHaveCount(1);
 await expect(photoEditor(page)).toHaveCount(0);
 await expect(input).toHaveValue(words);
 expect((await state(page)).directMessages.messages).toHaveLength(1);
 expect(await page.evaluate(() => (window as any).lastRoomPhotoParams.source)).toBe('camera');
});

test('legacy photo drafts never reopen or send, and selecting another photo works normally', async ({page}) => {
 const saved = document();
 const legacy = {mediaOperationID:qa.roomPhotoPlatform.operationID, mediaID:f.messageA};
 saved.directByAccount = {
  [owner]: {drafts:{}, readIDs:{}, dismissedPrompts:[], photoSelections:{[cid]:legacy}},
 };
 await setup(page,375,'th',saved);
 await expect(photoEditor(page)).toHaveCount(0);
 await expect(page.getByTestId('direct.photo.continue')).toHaveCount(0);
 expect(await page.evaluate(() => (window as any).roomPhotoPickCount)).toBe(0);
 expect((await state(page)).directMessages.messages).toEqual([]);

 await openPhoto(page);
 await expect(photoTile(page)).toHaveCount(1);
 const current = await state(page);
 expect(current.directMessages.messages[0].photoMediaIDs).toEqual([photoID]);
 expect(current.directByAccount[owner].photoSelections[cid]).toEqual(legacy);
});

test('cancelling selection and camera errors preserve text and the attachment controls', async ({page}) => {
 await setup(page);
 const input = page.getByTestId('direct.input');
 await input.fill(words);
 await page.evaluate(() => { (window as any).cancelRoomPicker = true; });
 await openPhoto(page);
 await expect.poll(() => page.evaluate(() => (window as any).roomPhotoPickCount)).toBe(1);
 await expect(input).toBeEnabled();

 await openPhoto(page,'camera');
 await expect(page.getByTestId('task.error')).toContainText(en['media.cameraUnavailable']);
 await expect(photoEditor(page)).toHaveCount(0);
 await page.getByTestId('direct.attachments').click();
 for (const key of ['photos','camera','expression','location']) {
  await expect(page.getByTestId('direct.' + key)).toBeVisible();
 }
 await page.getByTestId('direct.location').click();
 await expect(page.getByTestId('location.screen')).toBeVisible();
 await page.getByTestId('location.close').click();
 await expect(input).toHaveValue(words);
 expect((await state(page)).directMessages.messages).toEqual([]);
});

test('a failed private photo view can retry and returns to the same text draft', async ({page}) => {
 const saved = document();
 saved.directMessages.messages = [
  {id:f.messageA,conversationID:cid,authorID:owner,kind:'photo',photoMediaIDs:[photoID],createdAt:820000001},
 ];
 await setup(page,320,'th',saved);
 const input = page.getByTestId('direct.input');
 await input.fill(words);
 const photo = page.getByTestId('direct.photo.view.' + f.messageA);
 await photo.click();
 await expect(page.locator('.image-viewer>img')).toBeVisible();
 await page.locator('.image-close').click();
 await page.evaluate(id => { (window as any).roomPhotoImageMissing = [id]; }, photoID);
 await photo.click();
 await expect(page.locator('.photo-viewer-retry')).toBeVisible();
 await page.evaluate(() => { (window as any).roomPhotoImageMissing = []; });
 await page.locator('.photo-viewer-retry button').click();
 await expect(page.locator('.image-viewer>img')).toBeVisible();
 await page.locator('.image-close').click();
 await expect(input).toHaveValue(words);
});
test('each private image view and retry uses a fresh scoped request while saved media IDs remain stable',async({page})=>{
 const doc=document();doc.directMessages.messages=[{id:f.messageA,conversationID:cid,authorID:owner,kind:'photo',photoMediaIDs:[photoID],createdAt:820000001}];await setup(page,375,'en',doc);const photo=page.getByTestId('direct.photo.view.'+f.messageA),bubble=new URL((await photo.locator('img').getAttribute('src'))!,'https://wemua.example');expect(bubble.searchParams.get('account')).toBe(owner);expect(bubble.searchParams.get('view')).toBeTruthy();await photo.click();const first=new URL((await page.locator('.image-viewer>img').getAttribute('src'))!,'https://wemua.example');expect(first.pathname).toBe(bubble.pathname);expect(first.searchParams.get('view')).not.toBe(bubble.searchParams.get('view'));await page.locator('.image-close').click();await photo.click();const second=new URL((await page.locator('.image-viewer>img').getAttribute('src'))!,'https://wemua.example');expect(second.searchParams.get('view')).not.toBe(first.searchParams.get('view'));expect((await state(page)).directMessages.messages[0].photoMediaIDs).toEqual([photoID]);
});
