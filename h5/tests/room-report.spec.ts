import { test, expect } from '@playwright/test';
import { chatFixture } from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};

for (const language of ['en','th'] as const) {
 for (const [width, kind] of [[320,'group'], [375,'room'], [390,'group'], [430,'room']] as const) {
  test(`${language} ${width} ${kind} 直接举报并返回原聊天室`, async ({page},info) => {
   const doc: any = structuredClone(seed);
   const room = doc.roomDirectory.rooms.find((r: {kind: string}) => r.kind === kind);
   doc.h5NavigationByAccount = {[doc.accounts[0].id]: {selectedTab:'home',directory:kind,feed:'forYou',stacks:{home:[{page:'room',id:room.id}]},offsets:{},search:{}}};
   await chatFixture(page,width,language,doc);
   const words = language === 'en' ? en : th;
   const open = page.getByTestId('chat.more');
   await open.click();
   const report = page.getByTestId('report.screen');
   await expect(report.getByRole('heading',{name:words['safety.room.title']})).toBeVisible();
   await expect(report.getByRole('radio')).toHaveCount(5);
   await expect(page.getByTestId('safety.menu')).toHaveCount(0);
   await expect(report.getByRole('checkbox')).toHaveCount(0);
   await expect(report.getByTestId('safety.submit')).toHaveText(words['safety.submit']);
   await expect(report.getByTestId('safety.submit')).toBeDisabled();
   await report.getByTestId('safety.reason.room_spam').click();
   await report.getByTestId('navigation.back').click();
   await open.click();
   await expect(report.getByTestId('safety.submit')).toBeDisabled();
   await report.getByTestId('safety.reason.room_privacy').click();
   await report.getByTestId('safety.details').fill('QA');
   await page.evaluate(() => { (window as any).chatFail = true; });
   await report.getByTestId('safety.submit').click();
   await expect(page.getByRole('alert')).toBeVisible();
   await expect(report.getByTestId('safety.receipt')).toHaveCount(0);
   await expect(report.getByTestId('safety.details')).toHaveValue('QA');
   await page.evaluate(() => { (window as any).chatFail = false; });
   await report.getByTestId('safety.submit').click();
   await expect(page.getByTestId('feedback.loading')).toBeVisible();
   await expect(page.getByTestId('feedback.toast').locator('p')).toHaveText(words['safety.submitted']);
   await expect(page.getByTestId('safety.receipt')).toHaveCount(0);
   await expect(report).toHaveCount(0);
   const saved = await page.evaluate(() => (window as any).chatDocument);
   const owner = saved.session.userID;
   expect(saved.socialSafetyByAccount[owner].reports).toHaveLength(1);
   expect(saved.socialSafetyByAccount[owner].reports[0].target).toEqual({kind:'room',id:room.id});
   expect(saved.socialSafetyByAccount[owner].blocks).toEqual([]);
   await page.screenshot({path:info.outputPath('submitted.png')});
   await expect(open).toBeVisible();
   await expect(page.locator('.chat-heading h1')).toHaveText(room.title[language]);
  });
 }
}
