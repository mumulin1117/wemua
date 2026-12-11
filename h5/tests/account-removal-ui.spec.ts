import {test,expect,type Page} from '@playwright/test';
import {removalFixture} from './removal-fixture';
import qa from './fixtures/platform.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
import path from 'node:path';
import fs from 'node:fs';
const output=(name:string)=>path.resolve(`test-results/revalidation/account-removal/ui/web/${name}.png`);
async function open(page:Page){await page.getByTestId('deletion.confirm.open').click();await expect(page.getByTestId('deletion.password')).toBeVisible();}
for(const width of [320,375,390,430])for(const lang of ['en','th'])test(`L7 original blocks, password, safe area and failed write ${width} ${lang}`,async({page})=>{
 const text=lang==='th'?th:en;await removalFixture(page,width,lang);
 await expect(page.getByTestId('deletion.screen')).toBeVisible();await expect(page.getByRole('navigation')).toHaveCount(0);
 await page.screenshot({path:output(`${width}-${lang}-L7`)});
 await page.getByTestId('deletion.request').click();await expect(page.getByTestId('deletion.password')).toBeVisible();
 await expect(page.getByTestId('deletion.submit')).toBeDisabled();await page.getByTestId('deletion.cancel').click();
 await open(page);await expect(page.getByTestId('deletion.password')).toHaveValue('');
 await page.getByTestId('deletion.password').fill('wrong');await page.getByTestId('deletion.submit').click();await expect(page.getByTestId('task.error')).toHaveText(text['password.incorrect']);await expect(page.getByTestId('deletion.password')).toHaveValue('wrong');
 await page.getByTestId('deletion.password').fill(qa.password);await page.getByTestId('deletion.password.toggle').click();await expect(page.getByTestId('deletion.password')).toHaveAttribute('type','text');await page.getByTestId('deletion.password.toggle').click();
 await page.evaluate(()=>(window as any).removalFailBegin=true);await page.getByTestId('deletion.submit').click();await expect(page.getByTestId('task.error')).toHaveText(text['save.failed']);expect(await page.evaluate(()=>(window as any).removalDocument.accounts.length)).toBe(2);
 await page.screenshot({path:output(`${width}-${lang}-password-error`)});
 await page.setViewportSize({width,height:340});await page.getByTestId('deletion.password').focus();
 await expect.poll(async()=>{const f=(await page.getByTestId('deletion.password').boundingBox())!,b=(await page.getByTestId('deletion.submit').boundingBox())!;return f.y+f.height<=b.y+1&&b.y+b.height<=340;}).toBe(true);
 const field=(await page.getByTestId('deletion.password').boundingBox())!,button=(await page.getByTestId('deletion.submit').boundingBox())!;
 expect(field.y).toBeGreaterThanOrEqual(width===320?20:width===375?44:width===390?47:59);expect(field.y+field.height).toBeLessThanOrEqual(button.y+1);expect(button.y+button.height).toBeLessThanOrEqual(340);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:output(`${width}-${lang}-compact-viewport`)});
 await page.evaluate(()=>(window as any).removalFailBegin=false);await page.getByTestId('deletion.submit').click();await expect(page.getByTestId('deletion.complete')).toBeVisible();expect(await page.evaluate(()=>(window as any).removalDocument.accounts.map((a:any)=>a.id))).toEqual([qa.ownershipRemoval.otherID]);
 await page.getByTestId('deletion.finish').click();await expect(page.getByTestId('welcome.login')).toBeVisible();expect(await page.evaluate(()=>(window as any).removalDocument.wemuaPreferredLanguage)).toBe(lang);
});
test('Keep account and back preserve data; request uses the same verification flow',async({page})=>{
 await removalFixture(page);await page.getByTestId('deletion.keep').click();await expect(page.getByTestId('settings.screen')).toBeVisible();await page.getByTestId('settings.delete').click();await page.getByTestId('deletion.request').click();await page.getByTestId('deletion.cancel').click();await page.getByTestId('navigation.back').click();await expect(page.getByTestId('settings.screen')).toBeVisible();expect(await page.evaluate(()=>(window as any).removalDocument.accounts.length)).toBe(2);
});
test('uncertain dispatched begin reconciles same task without duplicate deletion',async({page})=>{
 await removalFixture(page);await open(page);await page.getByTestId('deletion.password').fill(qa.password);await page.evaluate(()=>{(window as any).removalHold='begin';(window as any).removalFailCleanup=true;});await page.getByTestId('deletion.submit').click();await page.getByTestId('deletion.stop').click();await expect(page.getByTestId('deletion.cancel')).toBeDisabled();await expect(page.getByTestId('deletion.submit')).toHaveCount(0);await page.evaluate(()=>(window as any).releaseRemoval());await page.getByTestId('deletion.reconcile').click();await expect(page.getByTestId('deletion.cleanup')).toBeVisible();await expect(page.getByTestId('task.error')).toHaveText(en['save.failed']);
 expect(await page.evaluate(()=>(window as any).removalCalls.filter((r:any)=>r.action==='begin').length)).toBe(1);await page.screenshot({path:output('cleanup-retry')});await page.evaluate(()=>(window as any).removalFailCleanup=false);await page.getByTestId('deletion.retry').click();await expect(page.getByTestId('deletion.complete')).toBeVisible();await page.screenshot({path:output('complete')});
});
test('fresh Web view resumes cleanup and complete receipt, preserving language and EULA',async({page,context})=>{
 await removalFixture(page,375,'th');await open(page);await page.getByTestId('deletion.password').fill(qa.password);await page.evaluate(()=>(window as any).removalFailCleanup=true);await page.getByTestId('deletion.submit').click();await expect(page.getByTestId('task.error')).toBeVisible();
 const resume=await page.evaluate(()=>({document:(window as any).removalDocument,progress:(window as any).removalProgress}));await page.close();const next=await context.newPage();await removalFixture(next,375,'th',resume);await expect(next.getByTestId('deletion.complete')).toBeVisible();const finished=await next.evaluate(()=>({document:(window as any).removalDocument,progress:(window as any).removalProgress}));await next.close();const last=await context.newPage();await removalFixture(last,375,'th',finished);await expect(last.getByTestId('deletion.complete')).toBeVisible();await last.getByTestId('deletion.finish').click();await expect(last.getByTestId('welcome.login')).toBeVisible();expect(await last.evaluate(()=>(window as any).removalDocument.wemuaEULAAccepted)).toBe(true);
});
test('password retains selection, drag/cancel cannot submit and blank tap dismisses only a completed gesture',async({page})=>{
 await removalFixture(page,320);await open(page);const input=page.getByTestId('deletion.password');await input.fill(qa.password);await page.getByTestId('deletion.password.toggle').click();await input.focus();await input.evaluate((e:HTMLInputElement)=>e.setSelectionRange(1,5));expect(await input.evaluate((e:HTMLInputElement)=>e.selectionEnd!-e.selectionStart!)).toBe(4);
 const button=page.getByTestId('deletion.submit'),box=(await button.boundingBox())!;await page.mouse.move(box.x+20,box.y+20);await page.mouse.down();await page.mouse.move(box.x+65,box.y+20);await page.mouse.up();expect(await page.evaluate(()=>(window as any).removalDocument.accounts.length)).toBe(2);
 await page.getByRole('alertdialog').locator('h2').dispatchEvent('pointerdown',{isPrimary:true,button:0,pointerId:4,pointerType:'touch',clientX:30,clientY:40});await page.evaluate(()=>window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:4})));await expect(input).toBeFocused();
 await page.getByRole('alertdialog').locator('h2').click();await expect(input).not.toBeFocused();await page.getByTestId('deletion.cancel').click();await open(page);await expect(input).toHaveValue('');
});
test('375 L7 preserves annotated sizes, baselines, text colors and local illustration',async({page})=>{
 await removalFixture(page,375,'en');
 const geometry=await page.evaluate(()=>{
  const read=(selector:string)=>{const e=document.querySelector<HTMLElement>(selector)!,r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:r.x,y:r.y,width:r.width,height:r.height,fontSize:s.fontSize,lineHeight:s.lineHeight,fontWeight:s.fontWeight,color:s.color,fontFamily:s.fontFamily};};
  return {heading:read('.removal-header h1'),back:read('.safety-back img'),warning:read('.removal-warning'),cards:[...document.querySelectorAll('.removal-card')].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};}),titles:[...document.querySelectorAll<HTMLElement>('.removal-card h2')].map(e=>({y:e.getBoundingClientRect().y,fontSize:getComputedStyle(e).fontSize,color:getComputedStyle(e).color})),button:read('[data-testid="deletion.confirm.open"]'),image:document.querySelector<HTMLImageElement>('.removal-warning')!.getAttribute('src')};
 });
 expect(geometry.heading.y).toBeCloseTo(52,0);expect(geometry.heading.fontSize).toBe('17px');expect(geometry.heading.fontWeight).toBe('700');
 expect(geometry.back).toMatchObject({x:15,y:53,width:28,height:28});expect(geometry.warning).toMatchObject({x:133,y:92,width:109,height:109});
 expect(geometry.titles.map(x=>x.y)).toEqual([228,343,441,522]);expect(geometry.titles.every(x=>x.fontSize==='13px'&&x.color==='rgb(243, 241, 255)')).toBe(true);expect(geometry.button).toMatchObject({x:22,y:646,width:331,height:54,color:'rgb(255, 255, 255)'});expect(geometry.image).toBe('./images/DeletionWarning.png');
 fs.mkdirSync(path.resolve('test-results/revalidation/account-removal/ui'),{recursive:true});fs.writeFileSync(path.resolve('test-results/revalidation/account-removal/ui/geometry-375.json'),JSON.stringify(geometry,null,2)+'\n');
});
