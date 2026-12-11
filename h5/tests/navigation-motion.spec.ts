import { test, expect, type Page } from '@playwright/test';
import { photoFixture } from './photo-fixture';

// 从真实过渡的中间帧量取位移，而非只判断 class 名或最终截图。
async function sample(page: Page, className: string, property: 'x' | 'y' | 'scale' | 'opacity', panel = false) {
  return page.evaluate(({ className, property, panel }) => {
    const root = document.querySelector<HTMLElement>('.' + className);
    const el = panel ? root?.firstElementChild : root;
    if (!root || !el) return null;
    const style = getComputedStyle(el);
    const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
    const values = { x: matrix.m41, y: matrix.m42, scale: matrix.a, opacity: Number(style.opacity) };
    return { value: values[property], inert: root.inert };
  }, { className, property, panel });
}

async function captureMidFrame(page: Page, selector: string, path: string) {
  await page.waitForFunction(sel => document.querySelector(sel)?.getAnimations().some(a => a.playState === 'running'), selector);
  await page.evaluate(sel => {
    for (const animation of document.getAnimations()) {
      const effect = animation.effect;
      if (!(effect instanceof KeyframeEffect) || !effect.target?.closest(sel)) continue;
      animation.pause();
      animation.currentTime = Number(effect.getTiming().duration) * .2;
    }
    return new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }, selector);
  await page.screenshot({path});
  await page.evaluate(sel => {
    for (const animation of document.getAnimations()) {
      const effect = animation.effect;
      if (effect instanceof KeyframeEffect && effect.target?.closest(sel) && animation.playState === 'paused') animation.play();
    }
  }, selector);
}

for (const [width, language] of [[375, 'en'], [430, 'th']] as const) {
  test(`${language} ${width} 导航和弹层的位置、层级与退出`, async ({ page }, info) => {
    await photoFixture(page, width, language);
    // 固定时长只用于拉开采样时间；曲线、位移、遮罩、页面代码均来自生产产物。
    await page.addStyleTag({content: '[class*="ios-"][class*="-active"], [class*="ios-"][class*="-active"] > :first-child { transition-duration: 700ms !important }'});
    await page.getByTestId('tab.home').click();
    await expect(page.locator('[class*="ios-push-"]')).toHaveCount(0);
    await page.getByTestId('home.notifications').click();
    await expect.poll(async () => (await sample(page, 'ios-push-enter-active', 'x'))?.value ?? 0).toBeGreaterThan(1);
    await expect(page.locator('.ios-push-leave-active')).toHaveAttribute('inert', '');
    await captureMidFrame(page, '.ios-push-enter-active, .ios-push-leave-active', info.outputPath('push.png'));
    await expect(page.locator('.ios-push-enter-active')).toHaveCount(0);
    await page.getByTestId('navigation.back').click();
    await expect.poll(async () => (await sample(page, 'ios-pop-enter-active', 'x'))?.value ?? 0).toBeLessThan(-1);
    await expect(page.locator('.ios-pop-leave-active')).toHaveAttribute('aria-hidden','true');
    await captureMidFrame(page, '.ios-pop-enter-active, .ios-pop-leave-active', info.outputPath('pop.png'));
    await expect(page.locator('.ios-pop-enter-active')).toHaveCount(0);
    await page.getByTestId('main.compose').click();
    await expect.poll(async () => (await sample(page, 'ios-present-enter-active', 'y'))?.value ?? 0).toBeGreaterThan(1);
    await expect(page.locator('.ios-present-enter-active')).toHaveCount(0);
    await page.getByTestId('navigation.back').click();
    await expect.poll(async () => (await sample(page, 'ios-dismiss-leave-active', 'y'))?.value ?? 0).toBeGreaterThan(1);
    await expect(page.locator('.ios-dismiss-enter-active')).toHaveCount(0);
    await page.getByTestId('tab.me').click();
    await page.getByTestId('account.settings').click();
    await page.getByTestId('settings.feedback').click();
    await expect.poll(async () => (await sample(page, 'ios-sheet-enter-active', 'y', true))?.value ?? 0).toBeGreaterThan(1);
    // 面板沿 Y 轴移动时保持不透明，底页文字只能透过面板以外的遮罩。
    expect((await sample(page, 'ios-sheet-enter-active', 'opacity'))?.value).toBe(1);
    await captureMidFrame(page, '.ios-sheet-enter-active', info.outputPath('sheet.png'));
    await page.getByTestId('feedback.later').click();
    await expect.poll(async () => (await sample(page, 'ios-sheet-leave-active', 'y', true))?.value ?? 0).toBeGreaterThan(1);
    await expect(page.locator('.feedback-mask')).toHaveCount(0);
    await page.getByTestId('settings.logout').click();
    await expect.poll(async () => (await sample(page, 'ios-alert-enter-active', 'scale', true))?.value ?? 1).toBeGreaterThan(1);
    await page.getByRole('alertdialog').getByRole('button').first().click();
    await expect(page.locator('.notice-mask')).toHaveCount(0);
    await expect(page.locator('.main-app')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('运行中开启减弱动态效果后，前进、返回、弹出和关闭均直接完成', async ({ page }) => {
  await photoFixture(page);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(() => {
    const samples: string[] = [];
    (window as any).motionEvents = samples;
    document.addEventListener('transitionrun', e => {
      if (e.target instanceof HTMLElement && e.target.closest('[class*="ios-"]')) samples.push(e.propertyName);
    });
  });
  await page.getByTestId('tab.me').click();
  await page.getByTestId('account.settings').click();
  await page.getByTestId('settings.feedback').click();
  await page.getByTestId('feedback.later').click();
  await page.getByTestId('navigation.back').click();
  await expect(page.getByTestId('account.settings')).toBeVisible();
  expect(await page.evaluate(() => (window as any).motionEvents)).toEqual([]);
});
