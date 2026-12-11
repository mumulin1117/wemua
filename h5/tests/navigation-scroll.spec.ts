import { expect, test, type Page } from '@playwright/test';
import { chatFixture } from './chat-fixture';
import legacy from './fixtures/legacy-seed.json' with { type: 'json' };

const owner = legacy.accounts[0]!.id;
const homeKey = 'home:home::false:room:forYou';
const groupKey = 'home:home::false:group:forYou';

async function start(page: Page, offsets: Record<string, number> = {}, rooms = legacy.roomDirectory.rooms) {
  const doc = {
    ...structuredClone(legacy),
    roomDirectory: {...legacy.roomDirectory, rooms},
    h5NavigationByAccount: {
      [owner]: {selectedTab: 'home', directory: 'room', feed: 'forYou', stacks: {}, offsets, search: {}},
    },
  };
  await chatFixture(page, 375, 'en', doc);
  await expect(page.getByTestId('home.notifications')).toBeVisible();
}

async function simulateScroll(page: Page, screen: string, offset: number) {
  await page.getByTestId(screen + '.screen').evaluate((element, value) => {
    // WebKit 在弹性滚动期间会报告超出内容边界的位置。
    Object.defineProperty(element, 'scrollTop', {configurable: true, get: () => value, set: () => {}});
    element.dispatchEvent(new Event('scroll'));
  }, offset);
}

function savedNavigation(page: Page) {
  return page.evaluate(id => (window as any).chatDocument.h5NavigationByAccount[id], owner);
}

test('在首页切换房间分类，只替换列表并保持纵向和横向位置', async ({ page }) => {
  await start(page, {[groupKey]: 8});
  const home = page.getByTestId('home.screen');
  const directory = home.locator('.directory-tabs');
  const moments = home.locator('.home-moments');
  const homeElement = (await home.elementHandle())!;
  const momentsElement = (await moments.elementHandle())!;
  await home.evaluate(element => { element.scrollTop = 235; });
  await moments.evaluate(element => { element.scrollLeft = element.scrollWidth; });
  const top = await home.evaluate(element => element.scrollTop);
  const left = await moments.evaluate(element => element.scrollLeft);
  const tabsY = (await directory.boundingBox())!.y;
  const roomIDs = () => home.locator('.room-list .room-card').evaluateAll(elements => elements.map(element => element.id));
  const voiceRooms = await roomIDs();
  expect(top).toBeGreaterThan(0);
  expect(left).toBeGreaterThan(0);
  for (const category of ['group', 'room']) {
    const button = page.getByTestId('home.' + category);
    await button.click();
    await expect(button).toHaveClass(/selected/);
    expect(await home.evaluate((element, previous) => element === previous, homeElement)).toBe(true);
    expect(await moments.evaluate((element, previous) => element === previous, momentsElement)).toBe(true);
    expect(await home.evaluate(element => element.scrollTop)).toBeCloseTo(top, 0);
    expect(await moments.evaluate(element => element.scrollLeft)).toBeCloseTo(left, 0);
    expect((await directory.boundingBox())!.y).toBeCloseTo(tabsY, 0);
    const expectedIDs = legacy.roomDirectory.rooms.filter(room => room.kind === category).map(room => 'room.' + room.id);
    expect(await roomIDs()).toEqual(expectedIDs);
  }
  expect(await roomIDs()).toEqual(voiceRooms);
  const nav = await savedNavigation(page);
  expect(nav.directory).toBe('room');
  expect(nav.offsets[homeKey]).toBeCloseTo(top, 0);
  expect(nav.offsets[groupKey]).toBeCloseTo(top, 0);
});

test('切换到空列表时，分类按钮留在原来的屏幕位置', async ({ page }) => {
  const rooms = legacy.roomDirectory.rooms.filter(room => room.kind === 'room');
  await start(page, {}, rooms);
  const home = page.getByTestId('home.screen');
  const directory = home.locator('.directory-tabs');
  const group = page.getByTestId('home.group');
  await home.evaluate(element => { element.scrollTop = 350; });
  const top = await home.evaluate(element => element.scrollTop);
  const tabsY = (await directory.boundingBox())!.y;
  await expect(group).toBeInViewport();
  await group.click();
  await expect(group).toHaveAttribute('aria-pressed', 'true');
  await expect(home.locator('.room-list .room-card')).toHaveCount(0);
  expect(await home.evaluate(element => element.scrollTop)).toBeCloseTo(top, 0);
  expect((await directory.boundingBox())!.y).toBeCloseTo(tabsY, 0);
});

test('切换房间分类的保存等待期间不闪屏，也不回跳到点按时的位置', async ({ page }) => {
  await page.clock.install();
  await start(page);
  const home = page.getByTestId('home.screen');
  const group = page.getByTestId('home.group');
  await home.evaluate(element => { element.scrollTop = 215; });
  await page.evaluate(id => {
    const bridge = window.webkit!.messageHandlers!.wemua!;
    const send = bridge.postMessage;
    bridge.postMessage = async (message: any) => {
      if (message.method === 'storage.commit' && message.params.document.h5NavigationByAccount[id].directory === 'group' && !(window as any).finishDirectorySave) {
        await new Promise<void>(resolve => { (window as any).finishDirectorySave = resolve; });
      }
      return send(message);
    };
  }, owner);
  await group.click();
  await expect.poll(() => page.evaluate(() => typeof (window as any).finishDirectorySave)).toBe('function');
  await page.clock.runFor(220);
  await expect(page.getByTestId('feedback.loading')).toHaveCount(0);
  await expect(page.getByTestId('home.notifications')).toHaveCSS('opacity', '1');
  await expect(page.getByTestId('home.room')).toHaveClass(/selected/);
  await home.evaluate(element => { element.scrollTop += 45; });
  const top = await home.evaluate(element => element.scrollTop);
  await page.evaluate(() => (window as any).finishDirectorySave());
  await expect(group).toHaveClass(/selected/);
  expect(await home.evaluate(element => element.scrollTop)).toBeCloseTo(top, 0);
  await expect.poll(async () => (await savedNavigation(page)).offsets[groupKey]).toBeCloseTo(top, 0);

  await page.evaluate(() => { (window as any).chatFail = true; });
  await page.getByTestId('home.room').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(group).toHaveAttribute('aria-pressed', 'true');
  expect(await home.evaluate(element => element.scrollTop)).toBeCloseTo(top, 0);
});

test('顶部回弹和滚动延迟保存期间可切换 Tab，详情回弹期间可返回', async ({ page }) => {
  await start(page);
  await simulateScroll(page, 'home', -23.5);
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await page.getByTestId('tab.plaza').click();
  await expect(page.getByTestId('tab.plaza')).toHaveAttribute('aria-current', 'page');
  await page.getByTestId('tab.home').click();
  await page.getByTestId('home.notifications').click();
  await expect(page.getByTestId('systemMessages.screen')).toBeVisible();
  await simulateScroll(page, 'systemMessages', -15);
  await page.getByTestId('navigation.back').click();
  await expect(page.getByTestId('home.notifications')).toBeVisible();
  const nav = await savedNavigation(page);
  expect(nav.selectedTab).toBe('home');
  expect(nav.stacks.home).toEqual([]);
  expect(Object.values(nav.offsets).every(value => Number.isFinite(value) && Number(value) >= 0)).toBe(true);
});

test('两百条浏览位置之后继续切换和返回，保留当前来源位置', async ({ page }) => {
  const otherRoot = 'me:me::false';
  const history = Array.from({length: 199}, (_, i) => ['plaza:moment:' + i + ':false', i + 1]);
  const offsets = {[otherRoot]: 72, ...Object.fromEntries(history)};
  await start(page, offsets);
  await simulateScroll(page, 'home', 36.5);
  await page.getByTestId('home.notifications').click();
  await expect(page.getByTestId('systemMessages.screen')).toBeVisible();
  await page.getByTestId('navigation.back').click();
  await expect(page.getByTestId('tab.home')).toHaveAttribute('aria-current', 'page');
  const nav = await savedNavigation(page);
  expect(nav.offsets[homeKey]).toBe(36.5);
  expect(nav.offsets[otherRoot]).toBe(72);
  expect(Object.keys(nav.offsets).length).toBeLessThanOrEqual(200);
});

test('旧页面的越界位置可以恢复，写入失败时留在来源页并可重试', async ({ page }) => {
  await start(page, {'me:me::false': -10, 'plaza:plaza::false': 1_000_001});
  await page.evaluate(() => { (window as any).chatFail = true; });
  await page.getByTestId('tab.messages').click();
  await expect(page.getByTestId('tab.home')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByText('Your changes could not be saved. Please try again.', {exact: true})).toBeVisible();
  await page.evaluate(() => { (window as any).chatFail = false; });
  await page.getByTestId('tab.messages').click();
  await expect(page.getByTestId('messages.screen')).toBeVisible();
  const nav = await savedNavigation(page);
  expect(nav.offsets['me:me::false']).toBe(0);
  expect(nav.offsets['plaza:plaza::false']).toBe(1_000_000);
});

test('已有二十层历史时仍可打开设置的二级页并返回设置', async ({ page }) => {
  const history = Array.from({length: 19}, (_, i) => ({page: 'moment', id: String(i)}));
  const doc = {...structuredClone(legacy), h5NavigationByAccount: {
    [owner]: {selectedTab: 'me', directory: 'room', feed: 'forYou', stacks: {me: [...history, {page: 'settings'}]}, offsets: {}, search: {}},
  }};
  await chatFixture(page, 375, 'en', doc);
  await page.getByTestId('settings.notifications').click();
  await expect(page.locator('.notification-toolbar')).toBeVisible();
  await page.getByTestId('navigation.back').last().click();
  await expect(page.getByTestId('settings.notifications')).toBeVisible();
  const nav = await savedNavigation(page);
  expect(nav.stacks.me.at(-1)).toEqual({page: 'settings'});
  expect(nav.stacks.me.length).toBe(19);
});
