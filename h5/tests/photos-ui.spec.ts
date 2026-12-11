import { expirePendingOperation } from "./task-feedback";
import {test,expect} from "./task-feedback";
import path from 'node:path';
import {photoFixture} from './photo-fixture';
const screenshot=(page:any,name:string)=>page.screenshot({path:path.resolve('test-results/revalidation/p3b-photos/web',name+'.png')});
for(const width of [320,375,390,430])for(const language of ['en','th']){
 test(`${width} ${language} photos select, order, preview, remove and publish`,async({page})=>{
  await photoFixture(page,width,language);await page.getByTestId('main.compose').click();await expect(page.getByTestId('publish.body')).toBeVisible();
  await page.addStyleTag({content:`:root{--safe-top:${width<390?20:62}px;--safe-bottom:${width<390?0:34}px}`});
  await page.getByTestId('publish.body').fill(language==='en'?'A little sky to share.':'ท้องฟ้าเล็ก ๆ ที่อยากแบ่งปัน');await page.getByTestId('publish.mood').click();await page.getByTestId('weather.sunny').click();
  await page.getByTestId('publish.photo').click();await page.getByTestId('photo.library').click();await expect(page.getByTestId('photo.view.0')).toBeVisible();await screenshot(page,`${width}-${language}-attachments`);
  await expect.poll(()=>page.locator('.compose-photo-strip img').count()).toBe(4);
  await page.getByTestId('photo.view.0').click();await expect(page.locator('.image-viewer')).toBeVisible();await page.locator('.image-close').click();
  await page.getByTestId('publish.photo').click();await page.getByTestId('photo.manage').click();await page.getByTestId('photo.earlier.1').click();
  await expect.poll(()=>page.evaluate(()=>(window as any).photoDocument.publishingByAccount['4C35A53B-6D21-49B6-ACAF-659F58327D88'].draft.photoMediaIDs[0])).toBe('BBBBBBBB-1000-4000-8000-000000000002');
  await screenshot(page,`${width}-${language}-order`);await page.locator('.compose-dialog').getByText(language==='en'?'Done':'เสร็จสิ้น',{exact:true}).click();
  await page.getByTestId('photo.remove.1').click();await expect(page.getByTestId('photo.view.1')).toHaveCount(0);await screenshot(page,`${width}-${language}-editor`);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const scrollBox=(await page.locator('.compose-scroll').boundingBox())!,mediaBox=(await page.getByTestId('publish.photo').boundingBox())!;
  expect(mediaBox.x).toBeGreaterThanOrEqual(scrollBox.x);expect(mediaBox.x+mediaBox.width).toBeLessThanOrEqual(scrollBox.x+scrollBox.width);
  const h=page.viewportSize()!.height;await page.getByTestId('publish.body').focus();await page.setViewportSize({width,height:Math.max(290,h-330)});await expect(page.getByTestId('publish.submit')).toBeInViewport();await expect.poll(async()=>(await page.locator('.compose-page .page-header').boundingBox())!.y).toBeGreaterThanOrEqual(width<390?20:62);await screenshot(page,`${width}-${language}-keyboard`);await page.setViewportSize({width,height:h});
  await page.getByTestId('publish.submit').click();await expect(page.getByTestId('publish.success')).toBeVisible();await page.getByTestId('publish.mine').click();await expect(page.locator('.post-photo img')).toHaveCount(1);await page.locator('.post-photo').click();await expect(page.locator('.image-viewer > img')).toBeVisible();await page.locator('.image-close').click();await screenshot(page,`${width}-${language}-published`);
  const doc=await page.evaluate(()=>(window as any).photoDocument);expect(doc.community.posts).toHaveLength(1);expect(doc.community.posts[0].photoMediaIDs).toEqual(['BBBBBBBB-1000-4000-8000-000000000002']);
 });
}
test('photo candidate cancel, failed replacement, retry and missing persisted file',async({page})=>{
 await photoFixture(page);await page.getByTestId('main.compose').click();await page.getByTestId('publish.body').fill('Keep my words.');await page.getByTestId('publish.mood').click();await page.getByTestId('weather.quiet').click();
 await page.getByTestId('publish.poll').click();await page.getByTestId('publish.question').fill('Which?');await page.getByTestId('publish.option.0').fill('Walk');await page.getByTestId('publish.option.1').fill('Read');await page.getByTestId('publish.done').click();
 await page.getByTestId('publish.photo').click();await page.getByTestId('photo.library').click();await page.getByTestId('photo.cancelCandidate').click();await expect(page.locator('.compose-poll-preview')).toBeVisible();await expect(page.getByTestId('publish.body')).toHaveValue('Keep my words.');
 await page.getByTestId('publish.photo').click();await page.getByTestId('photo.library').click();await page.evaluate(()=>(window as any).photoWriteFail=true);await page.getByTestId('photo.confirm').click();await expect(page.getByTestId('task.error')).toBeVisible();await expect(page.locator('.compose-poll-preview')).toBeVisible();await screenshot(page,'375-en-write-failure');
 await page.evaluate(()=>(window as any).photoWriteFail=false);await page.getByTestId('photo.confirm').click();await expect(page.locator('.compose-poll-preview')).toHaveCount(0);await expect(page.getByTestId('photo.view.0')).toBeVisible();
 await page.evaluate(()=>(window as any).photoMissing=[(window as any).photoIDs[0]]);await page.getByTestId('publish.submit').click();await expect(page.getByTestId('task.error')).toContainText('unavailable');await expect(page.getByTestId('publish.body')).toHaveValue('Keep my words.');await page.getByTestId('photo.remove.0').click();await page.getByTestId('publish.submit').click();await expect(page.getByTestId('publish.success')).toBeVisible();
});
test("timed-out committed attachment save reconciles actual photos without restoring old poll",async({page})=>{
 await page.clock.install();

 await photoFixture(page);await page.getByTestId('main.compose').click();await page.getByTestId('publish.body').fill('An uncertain saved photo.');await page.getByTestId('publish.mood').click();await page.getByTestId('weather.quiet').click();
 await page.evaluate(()=>(window as any).holdPhotoCommit=true);await page.getByTestId('publish.photo').click();await page.getByTestId('photo.library').click();await expect.poll(()=>page.evaluate(()=>!!(window as any).releasePhotoCommit)).toBe(true);
 await expirePendingOperation(page);await page.locator('.compose-dialog').getByText("Check saved status",{exact:true}).click();await expect(page.getByTestId('photo.view.0')).toBeVisible();await expect(page.getByTestId('photo.confirm')).toHaveCount(0);await expect(page.getByTestId('publish.body')).toHaveValue('An uncertain saved photo.');await page.evaluate(()=>(window as any).releasePhotoCommit());await page.getByTestId('publish.submit').click();await expect(page.getByTestId('publish.success')).toBeVisible();const doc=await page.evaluate(()=>(window as any).photoDocument);expect(doc.community.posts).toHaveLength(1);expect(doc.community.posts[0].photoMediaIDs).toHaveLength(2);
});
test("native picker timeout cleans up and leaves the original moment intact",async({page})=>{
 await page.clock.install();

 await photoFixture(page);await page.getByTestId('main.compose').click();await page.getByTestId('publish.body').fill('Keep this draft.');await page.evaluate(()=>(window as any).holdPicker=true);await page.getByTestId('publish.photo').click();await page.getByTestId('photo.library').click();await expirePendingOperation(page,600001);await expect.poll(()=>page.evaluate(()=>(window as any).photoCancelCount)).toBe(1);await page.locator('.compose-footer').getByText("Check saved status",{exact:true}).click();await expect(page.getByTestId('publish.body')).toHaveValue('Keep this draft.');await expect(page.getByTestId('photo.view.0')).toHaveCount(0);
});

test('320 Thai six photos stay inside the strip and can be replaced only after confirmation',async({page})=>{
 await photoFixture(page,320,'th');await page.getByTestId('main.compose').click();await page.getByTestId('publish.mood').click();await page.getByTestId('weather.quiet').click();await page.evaluate(()=>(window as any).pickIDs=(window as any).photoIDs.slice(0,6));await page.getByTestId('publish.photo').click();await page.getByTestId('photo.library').click();await expect(page.locator('.compose-photo-tile')).toHaveCount(6);await page.locator('.compose-photo-strip').evaluate(e=>e.scrollLeft=e.scrollWidth);await screenshot(page,'320-th-six-photos');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByTestId('publish.photo').click();await page.getByTestId('photo.library').click();await expect(page.locator('.compose-dialog')).toContainText('6');expect(await page.evaluate(()=>(window as any).photoPickCount)).toBe(1);await page.locator('.compose-dialog').getByText('ตกลง',{exact:true}).click();await page.locator('.compose-dialog').getByText('ยกเลิก',{exact:true}).click();
 await page.getByTestId('publish.poll').click();await page.getByTestId('publish.question').fill('เลือกอะไรดี?');await page.getByTestId('publish.option.0').fill('อ่าน');await page.getByTestId('publish.option.1').fill('เดิน');await page.getByTestId('publish.done').click();await page.locator('.compose-dialog').getByText('ยกเลิก',{exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as any).photoDocument.publishingByAccount['4C35A53B-6D21-49B6-ACAF-659F58327D88'].draft.photoMediaIDs.length)).toBe(6);
 await page.getByTestId('publish.done').click();await page.getByTestId('photo.replaceWithPoll').click();await expect(page.locator('.compose-poll-preview')).toBeVisible();await expect(page.locator('.compose-photo-tile')).toHaveCount(0);await page.getByTestId('publish.submit').click();await expect(page.getByTestId('publish.success')).toBeVisible();
});
test('photo-only list retains a usable detail entry and cover preview',async({page})=>{
 await photoFixture(page);await page.getByTestId('main.compose').click();await page.getByTestId('publish.body').fill(' \n ');await page.getByTestId('publish.mood').click();await page.getByTestId('weather.sunny').click();await page.getByTestId('publish.photo').click();await page.getByTestId('photo.library').click();await expect(page.getByTestId('publish.submit')).toBeEnabled();await page.getByTestId('publish.submit').click();await page.getByTestId('publish.mine').click();await page.getByText('View moment',{exact:true}).click();await expect(page.getByTestId('moment.reply')).toBeVisible();await expect(page.locator('.post-photo')).toHaveCount(2);await expect(page.locator('.moment-card .post-body')).toHaveCount(0);
});

for(const language of ['en','th'])test(`${language} image read failure retries the actual thumbnail and keeps the draft`,async({page})=>{
 await photoFixture(page,320,language);await page.getByTestId('main.compose').click();await page.getByTestId('publish.body').fill('Keep this photo draft.');await page.getByTestId('publish.mood').click();await page.getByTestId('weather.sunny').click();
 await page.evaluate(()=>{const w=window as any;w.photoImageMissing=[...w.photoIDs];});await page.getByTestId('publish.photo').click();await page.getByTestId('photo.library').click();
 await expect(page.locator('.compose-photo-strip .photo-unavailable')).toHaveCount(2);await expect(page.getByTestId('photo.retry')).toBeVisible();await expect(page.getByTestId('publish.submit')).toBeDisabled();
 await page.evaluate(()=>(window as any).photoImageMissing=[]);await page.getByTestId('photo.retry').click();await expect(page.locator('.compose-photo-strip .photo-unavailable')).toHaveCount(0);await expect(page.locator('.compose-photo-strip .photo-preview img')).toHaveCount(2);await expect.poll(()=>page.locator('.compose-photo-strip .photo-preview img').first().evaluate(e=>(e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
 await expect(page.getByTestId('publish.body')).toHaveValue('Keep this photo draft.');await expect(page.getByTestId('publish.submit')).toBeEnabled();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
