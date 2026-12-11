import { expirePendingOperation } from "./task-feedback";
import {test,expect,type Page} from './task-feedback';
import {safetyFixture} from './safety-fixture';
import safety from './fixtures/social-safety.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
import path from 'node:path';
async function report(page:Page){await page.getByTestId('moment.more.'+safety.postB).click();await page.getByTestId('safety.report.open').click();await expect(page.getByTestId('report.screen')).toBeVisible();}
async function blacklist(page:Page){await page.getByTestId('tab.me').click();await page.getByTestId('account.settings').click();await page.getByTestId('settings.blocked').click();}
test('用户举报加载满两秒后提示提交并返回资料页', async ({ page }) => {
 await page.clock.install();
 await safetyFixture(page);
 await page.getByTestId('moment.author.' + safety.postB).click();
 await page.getByTestId('profile.more').click();
 await page.getByTestId('safety.report.open').click();
 await page.getByTestId('safety.reason.spam').click();
 const submit = page.getByTestId('safety.submit');
 await expect(submit).toHaveText('Sure report');
 const clockTime = await page.evaluate(() => Date.now());
 await page.clock.pauseAt(new Date(clockTime + 300));
 await submit.click();

 await page.clock.runFor(150);
 await expect(page.getByTestId('feedback.loading')).toBeVisible();
 await expect(submit).toBeDisabled();
 await page.clock.runFor(1999);
 await expect(page.getByTestId('feedback.loading')).toBeVisible();
 await expect(page.getByTestId('feedback.toast')).toHaveCount(0);

 await page.clock.runFor(1);
 await expect(page.getByTestId('feedback.toast').locator('p')).toHaveText('Your report has been submitted.');
 await page.clock.runFor(350);
 await expect(page.getByTestId('profile.more')).toBeVisible();
 await expect(page.getByTestId('safety.receipt')).toHaveCount(0);
 const reports = await page.evaluate(() => Object.values((window as any).safetyDocument.socialSafetyByAccount).flatMap((row: any) => row.reports)) as any[];
 expect(reports).toHaveLength(1);
 expect(reports[0].target).toEqual({kind:'user',id:qa.accountB,userID:qa.accountB});
});
for(const width of [320,375,390,430])for(const lang of ['en','th'])test(`safety visual and failed save ${width} ${lang}`,async({page})=>{
 await safetyFixture(page,width,lang);await report(page);
 await expect(page.getByTestId('safety.submit')).toBeDisabled();await expect(page.getByTestId('safety.alsoBlock')).toHaveAttribute('aria-checked','false');
 await page.getByTestId('safety.reason.harassment').click();await page.getByTestId('safety.details').fill(lang==='th'?safety.detailsTH:safety.details);await page.getByTestId('safety.alsoBlock').click();
 await page.getByTestId('safety.details').blur();await page.screenshot({path:path.resolve(`test-results/revalidation/social-safety/ui/web/${width}-${lang}-form.png`)});
 await page.evaluate(()=>(window as any).safetyWriteFail=true);await page.getByTestId('safety.submit').click();await expect(page.getByTestId('task.error')).toHaveText((lang==='th'?th:en)['save.failed']);await expect(page.getByTestId('safety.details')).toHaveValue(lang==='th'?safety.detailsTH:safety.details);
 expect(await page.evaluate(()=>Object.values((window as any).safetyDocument.socialSafetyByAccount??{}).length)).toBe(0);
 await page.evaluate(()=>(window as any).safetyWriteFail=false);await page.getByTestId('safety.submit').click();await expect(page.getByTestId('feedback.toast').locator('p')).toHaveText((lang==='th'?th:en)['safety.submitted']);await expect(page.getByTestId('report.screen')).toHaveCount(0);
 expect(await page.evaluate(()=>Object.values((window as any).safetyDocument.socialSafetyByAccount).flatMap((v:any)=>v.reports).length)).toBe(1);
 await expect(page.getByTestId('plaza.screen')).toBeVisible();
 await expect(page.getByTestId('moment.more.'+safety.postB)).toHaveCount(0);await blacklist(page);await expect(page.getByTestId('blocked.'+qa.accountB)).toBeVisible();await page.screenshot({path:path.resolve(`test-results/revalidation/social-safety/ui/web/${width}-${lang}-blocked.png`)});
 await page.getByTestId('unblock.'+qa.accountB).click();await page.getByRole('alertdialog').getByText((lang==='th'?th:en).cancel,{exact:true}).click();await expect(page.getByTestId('blocked.'+qa.accountB)).toBeVisible();
 await page.getByTestId('unblock.'+qa.accountB).click();await page.getByTestId('safety.unblock.confirm').click();await expect(page.getByTestId('safety.empty')).toBeVisible();
});
test('report cancellation and menu drag do not change safety data; root Tabs are isolated',async({page})=>{
 await safetyFixture(page);await page.getByTestId('moment.more.'+safety.postB).click();await expect(page.getByRole('navigation')).toHaveCount(0);
 const button=page.getByTestId('safety.block.open'),box=(await button.boundingBox())!;await page.mouse.move(box.x+30,box.y+20);await page.mouse.down();await page.mouse.move(box.x+70,box.y+20);await page.mouse.up();await expect(page.getByTestId('safety.block.confirm')).toHaveCount(0);
 await page.getByTestId('safety.menu.cancel').click();await expect(page.getByRole('navigation')).toBeVisible();await report(page);await page.getByTestId('safety.reason.other').click();await page.getByTestId('safety.details').fill(safety.details);await page.getByTestId('navigation.back').click();expect(await page.evaluate(()=>(window as any).safetyDocument.socialSafetyByAccount)).toBeUndefined();
});
for (const width of [320,375,390,430]) for (const lang of ['en','th'] as const) test(`only a backdrop tap dismisses the safety sheet and block confirmation at ${width} in ${lang}`, async ({ page }) => {
 await safetyFixture(page, width, lang);
 const more = page.getByTestId('moment.more.' + safety.postB);
 const menu = page.getByTestId('safety.menu');
 await more.click();
 await expect(menu).toBeVisible();
 await expect(page.locator('.ios-sheet-enter-active')).toHaveCount(0);
 for (const interruption of ['pointercancel', 'lostpointercapture']) {
   const mask = page.locator('.safety-mask');
   const pointer = { pointerId: 41, pointerType: 'touch', isPrimary: true, button: 0, clientX: 80, clientY: 100 };
   await mask.dispatchEvent('pointerdown', pointer);
   await mask.dispatchEvent(interruption, pointer);
   await mask.dispatchEvent('pointerup', pointer);
   await expect(menu).toBeVisible();
 }
 await page.mouse.move(80, 100);
 await page.mouse.down();
 await page.mouse.move(80, 150);
 await page.mouse.move(80, 100);
 await page.mouse.up();
 await expect(menu).toBeVisible();

 const box = (await menu.boundingBox())!;
 const x = box.x + box.width / 2;
 await page.mouse.move(x, box.y - 2);
 await page.mouse.down();
 await page.mouse.move(x, box.y + 2);
 await page.mouse.up();
 await expect(menu).toBeVisible();
 await page.mouse.click(80, 100);
 await expect(menu).toHaveCount(0);
 await expect(page.getByRole('navigation')).toBeVisible();

 await more.click();
 await page.getByTestId('safety.block.open').click();
 await menu.getByRole('heading').click();
 await expect(page.getByTestId('safety.block.confirm')).toBeVisible();
 await page.mouse.click(80, 100);
 await expect(menu).toHaveCount(0);
 await expect(more).toBeVisible();
 expect(await page.evaluate(() => (window as any).safetyDocument.socialSafetyByAccount)).toBeUndefined();
});
test('report alone and reply binding save a real private receipt without blocking',async({page})=>{
 await safetyFixture(page);await page.getByTestId('moment.open.'+safety.postB).click();await page.getByTestId('reply.more.'+safety.replyB).click();await page.getByTestId('safety.report.open').click();await page.getByTestId('safety.reason.spam').click();await page.getByTestId('safety.submit').click();await expect(page.getByTestId('feedback.toast').locator('p')).toHaveText(en['safety.submitted']);
 const row=await page.evaluate(()=>Object.values((window as any).safetyDocument.socialSafetyByAccount).flatMap((v:any)=>v.reports)[0]) as any;expect(row.target).toEqual({kind:'reply',id:safety.replyB,userID:qa.accountB,postID:safety.postB});expect(row.alsoBlock).toBe(false);
 await expect(page.getByTestId('safety.receipt')).toHaveCount(0);await expect(page.getByTestId('moment.screen')).toBeVisible();
});
for (const lang of ['en', 'th'] as const) test(`direct block dismisses after a successful retry in ${lang}`, async ({ page }) => {
 const labels = lang === 'en' ? en : th;
 await safetyFixture(page, 375, lang);
 await page.getByTestId('moment.more.' + safety.postB).click();
 await page.getByTestId('safety.block.open').click();
 await page.getByRole('dialog').getByRole('button', { name: labels.cancel, exact: true }).click();
 await expect(page.getByTestId('safety.block.open')).toBeVisible();
 expect(await page.evaluate(() => (window as any).safetyDocument.socialSafetyByAccount)).toBeUndefined();

 await page.getByTestId('safety.block.open').click();
 await page.evaluate(() => (window as any).safetyWriteFail = true);
 await page.getByTestId('safety.block.confirm').click();
 await expect(page.getByTestId('task.error')).toHaveText(labels['save.failed']);
 await expect(page.getByTestId('safety.block.confirm')).toBeEnabled();
 expect(await page.evaluate(() => (window as any).safetyDocument.socialSafetyByAccount)).toBeUndefined();

 await page.evaluate(() => (window as any).safetyWriteFail = false);
 await page.getByTestId('safety.block.confirm').click();
 await expect(page.getByTestId('safety.menu')).toHaveCount(0);
 await expect(page.getByText(labels['safety.blocked.title'], { exact: true })).toHaveCount(0);
 await expect(page.getByRole('navigation')).toBeVisible();
 await expect(page.getByTestId('moment.more.' + safety.postB)).toHaveCount(0);
 await blacklist(page);
 await expect(page.getByTestId('blocked.' + qa.accountB)).toBeVisible();
});
test('a delayed block closes the menu once the saved block is verified', async ({ page }) => {
 await page.clock.install();
 await safetyFixture(page);
 const postMenu = page.getByTestId('moment.more.' + safety.postB);
 await postMenu.click();
 await page.getByTestId('safety.block.open').click();
 await page.evaluate(() => (window as any).safetyHold = true);
 await page.getByTestId('safety.block.confirm').click();
 await page.mouse.click(80, 100);
 await expect(page.getByTestId('safety.menu')).toBeVisible();
 await expirePendingOperation(page);
 await expect(page.getByTestId('task.error')).toHaveText(en['h5.uncertain']);
 await expect(page.getByTestId('safety.block.confirm')).toBeDisabled();
 await page.mouse.click(80, 100);
 await expect(page.getByTestId('safety.menu')).toBeVisible();
 await page.evaluate(() => (window as any).releaseSafety());
 await page.getByRole('button', { name: en['feedback.checkSaved'], exact: true }).click();
 await expect(page.getByTestId('safety.menu')).toHaveCount(0);
 await expect(postMenu).toHaveCount(0);
 await expect(page.getByRole('navigation')).toBeVisible();
});
test('旧安装保留的已提交举报路由直接退出，不重复提交或提示', async ({ page, context }) => {
 await safetyFixture(page);
 await report(page);
 const pending = await page.evaluate(() => (window as any).safetyDocument.h5NavigationByAccount);
 await page.getByTestId('safety.reason.other').click();
 await page.getByTestId('safety.submit').click();
 await expect(page.getByTestId('feedback.toast').locator('p')).toHaveText(en['safety.submitted']);
 const document = await page.evaluate(() => (window as any).safetyDocument);
 document.h5NavigationByAccount = pending;
 await page.close();

 const fresh = await context.newPage();
 await safetyFixture(fresh, 375, 'en', document);
 await expect(fresh.getByTestId('plaza.screen')).toBeVisible();
 await expect(fresh.getByTestId('report.screen')).toHaveCount(0);
 await expect(fresh.getByTestId('feedback.toast')).toHaveCount(0);
 expect(await fresh.evaluate(() => Object.values((window as any).safetyDocument.socialSafetyByAccount).flatMap((row: any) => row.reports).length)).toBe(1);
});
test('Settings logout modal isolates the source controls and cancel returns without logging out',async({page})=>{
 await safetyFixture(page);await page.getByTestId('tab.me').click();await page.getByTestId('account.settings').click();const before=await page.evaluate(()=>(window as any).safetyDocument.session);await page.getByRole('button',{name:en.logout,exact:true}).click();await expect(page.getByRole('alertdialog')).toBeVisible();expect(await page.getByTestId('settings.feedback').evaluate(e=>!!e.closest('[inert]'))).toBe(true);await expect(page.getByRole('navigation')).toHaveCount(0);await page.getByRole('alertdialog').getByText(en.cancel,{exact:true}).click();await expect(page.getByTestId('settings.feedback')).toBeVisible();expect(await page.evaluate(()=>(window as any).safetyDocument.session)).toEqual(before);await page.getByTestId('navigation.back').click();await expect(page.getByRole('navigation')).toBeVisible();
});
test('打开关注列表隐藏 TabBar，返回个人中心恢复 TabBar',async({page})=>{
 await safetyFixture(page);await page.getByTestId('tab.me').click();await page.getByTestId('me.following').click();await expect(page.getByTestId('me.people')).toBeVisible();await expect(page.getByTestId('tab.me')).toHaveCount(0);await expect(page.getByRole('navigation')).toHaveCount(0);await page.getByTestId('navigation.back').click();await expect(page.getByRole('navigation')).toBeVisible();await expect(page.getByTestId('me.content')).toBeVisible();
});
test('timed-out dispatched report reconciles the saved receipt without submitting twice',async({page})=>{
 await page.clock.install();

 await safetyFixture(page);await report(page);await page.getByTestId('safety.reason.spam').click();await page.evaluate(()=>(window as any).safetyHold=true);await page.getByTestId('safety.submit').click();await expect(page.getByTestId('safety.submit')).toBeDisabled();await page.clock.runFor(2200);await expect.poll(() => page.evaluate(() => typeof (window as any).releaseSafety)).toBe('function');await expirePendingOperation(page);await expect(page.getByTestId('task.error')).toHaveText(en['h5.uncertain']);await expect(page.getByTestId('safety.submit')).toBeDisabled();
 await page.evaluate(()=>(window as any).releaseSafety());await page.getByRole('button',{name:en['feedback.checkSaved'],exact:true}).click();await expect(page.getByTestId('feedback.toast').locator('p')).toHaveText(en['safety.submitted']);await expect(page.getByTestId('report.screen')).toHaveCount(0);expect(await page.evaluate(()=>Object.values((window as any).safetyDocument.socialSafetyByAccount).flatMap((v:any)=>v.reports).length)).toBe(1);
});
test('reply editor keeps native selection, drag does not dismiss and a blank tap does',async({page})=>{
 await safetyFixture(page,320);await report(page);
 // 用转场结束后的坐标执行拖动，以便命中真实的空白标题区域。
 await expect(page.locator('.ios-push-enter-active, .ios-sheet-leave-active')).toHaveCount(0);
 const input=page.getByTestId('safety.details');await input.fill(safety.details);await input.focus();await input.evaluate((e:HTMLTextAreaElement)=>e.setSelectionRange(2,8));expect(await input.evaluate((e:HTMLTextAreaElement)=>[e.selectionStart,e.selectionEnd])).toEqual([2,8]);await expect(input).toHaveCSS('user-select','text');
 const title=page.getByRole('heading',{name:en['safety.title'],exact:true}),box=(await title.boundingBox())!;await page.mouse.move(box.x+5,box.y+10);await page.mouse.down();await page.mouse.move(box.x+25,box.y+10);await page.mouse.up();await expect(input).toBeFocused();await title.click();await expect(input).not.toBeFocused();
});
test('reason group supports keyboard selection with one tab stop and stable reason IDs',async({page})=>{
 await safetyFixture(page);
 await report(page);
 await page.getByTestId('safety.reason.harassment').focus();
 await page.keyboard.press('ArrowDown');
 await expect(page.getByTestId('safety.reason.spam')).toBeFocused();
 await expect(page.getByTestId('safety.reason.spam')).toHaveAttribute('aria-checked','true');
 await page.keyboard.press('End');
 await expect(page.getByTestId('safety.reason.other')).toBeFocused();
 await page.getByTestId('safety.submit').click();
 await expect(page.getByTestId('feedback.toast').locator('p')).toHaveText(en['safety.submitted']);
 expect(await page.evaluate(()=>Object.values((window as any).safetyDocument.socialSafetyByAccount).flatMap((v:any)=>v.reports).map((r:any)=>r.reasonID))).toEqual(['other']);
});
test('375pt original annotation state keeps the measured form anchors',async({browser})=>{
 const context=await browser.newContext({viewport:{width:375,height:812},deviceScaleFactor:2});const page=await context.newPage();await safetyFixture(page);
 await page.addStyleTag({content:':root{--safe-top:44px;--safe-bottom:34px}'});await report(page);await page.getByTestId('safety.reason.harassment').click();await page.getByTestId('safety.alsoBlock').click();await page.getByTestId('safety.alsoBlock').blur();
 const expected:[string,number,number,number,number][]=[['.safety-header h1',59,26,54,158],['.safety-eyebrow',327,15,102,24],['.report-form h2',327,41,121,24],['.report-private',327,18,162,24],['.report-reason',327,51,203,24],['.report-details',327,83,521,24],['.safety-footer>.primary',331,54,705,22]];
 const observed:any={};for(const [selector,width,height,y,x] of expected){const box=(await page.locator(selector).first().boundingBox())!;observed[selector]=box;if(selector!=='.safety-header h1'){expect(box.width).toBeCloseTo(width,0);expect(box.x).toBeCloseTo(x,0);}expect(box.height).toBeCloseTo(height,0);expect(box.y).toBeCloseTo(y,0);}
 await test.info().attach('annotation-anchors',{body:JSON.stringify(observed,null,2),contentType:'application/json'});await page.screenshot({path:path.resolve('test-results/revalidation/social-safety/ui/web/L85-375pt-at2.png')});await context.close();
});
