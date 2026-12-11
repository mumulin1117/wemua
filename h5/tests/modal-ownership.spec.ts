import {test,expect} from '@playwright/test';
import {photoFixture} from './photo-fixture';
import path from 'node:path';
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
test('logout keyboard focus remains visible in the existing purple palette',async({page})=>{
 await photoFixture(page);await page.getByTestId('tab.me').click();await page.getByTestId('account.settings').click();await page.getByTestId('settings.logout').click();await page.keyboard.press('Tab');const cancel=page.getByRole('alertdialog').getByRole('button',{name:'Cancel',exact:true});
 // WebKit tab-to-buttons depends on the host setting. Verify the actual
 // focused control's style after keyboard input, without claiming Tab order.
 await cancel.focus();await expect(cancel).toBeFocused();await expect(cancel).toHaveCSS('outline-color','rgb(175, 156, 255)');await expect(cancel).toHaveCSS('outline-width','2px');
});
for(const [language,label,cancel] of [['en','Log out','Cancel'],['th','ออกจากระบบ','ยกเลิก']])test(`logout modal ${language} owns its accessible action and cancel restores the page`,async({page})=>{
 await photoFixture(page,375,language);await page.getByTestId('tab.me').click();await page.getByTestId('account.settings').click();await page.getByTestId('settings.logout').click();
 const dialog=page.getByRole('alertdialog');await expect(dialog).toBeVisible();await test.info().attach('logout-background',{body:JSON.stringify(await page.locator('.main-page').evaluate(e=>[...e.children].map(child=>({tag:child.tagName,class:child.className,inert:(child as HTMLElement).inert,attribute:child.getAttribute('inert')})))),contentType:'application/json'});await expect(page.getByRole('button',{name:label,exact:true})).toHaveCount(1);await expect(page.getByRole('button',{name:/English/})).toHaveCount(0);
 await dialog.getByRole('button',{name:cancel,exact:true}).click();await expect(dialog).toHaveCount(0);await expect(page.getByTestId('settings.logout')).toBeVisible();await expect(page.getByRole('button',{name:/English/})).toHaveCount(1);
 await page.getByTestId('settings.logout').click();await page.getByRole('button',{name:label,exact:true}).click();await expect(page.getByTestId('welcome.login')).toBeVisible();
});
for(const width of [320,375,390,430])for(const language of ['en','th'])test(`failed logout ${width} ${language} shows feedback and preserves the account before retry`,async({page})=>{
 await photoFixture(page,width,language);await page.getByTestId('tab.me').click();await page.getByTestId('account.settings').click();await page.getByTestId('settings.logout').click();await page.evaluate(()=>(window as any).photoWriteFail=true);
 await page.getByRole('alertdialog').getByTestId('logout.confirm').click();const dialog=page.getByRole('alertdialog');await expect(page.getByTestId('task.error')).toBeVisible();expect(await page.evaluate(()=>!!(window as any).photoDocument.session)).toBe(true);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const buttons=await dialog.locator('.logout-actions>button').evaluateAll(items=>items.map(e=>{const b=e.getBoundingClientRect();return {width:b.width,height:b.height,bottom:b.bottom}}));expect(buttons).toHaveLength(2);for(const b of buttons){expect(b.width).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44);expect(b.bottom).toBeLessThanOrEqual((await page.viewportSize())!.height);}expect(Math.abs(buttons[0]!.width-buttons[1]!.width)).toBeLessThanOrEqual(1);await page.screenshot({path:path.resolve(`test-results/revalidation/social-safety/foundation/web/${width}-${language}-logout-failure.png`)});
 await page.evaluate(()=>(window as any).photoWriteFail=false);await dialog.getByTestId('logout.confirm').click();await expect(page.getByTestId('welcome.login')).toBeVisible();
});
