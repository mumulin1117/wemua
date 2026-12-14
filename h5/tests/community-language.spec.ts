import { test, expect } from '@playwright/test';
import { chatFixture } from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with { type: 'json' };
import bios from '../src/data/demo-profiles.json' with { type: 'json' };
import en from '../src/locales/en.json' with { type: 'json' };
import th from '../src/locales/th.json' with { type: 'json' };
import zhHans from '../src/locales/zh-Hans.json' with { type: 'json' };
import zhHansCatalog from '../src/locales/zh-Hans-catalog.json' with { type: 'json' };
import { installNativeFixture } from './native-fixture';
import type { Document } from '../src/business/models';

const translations: Record<string, string> = zhHansCatalog;

test('首页语聊房和群组的卡片与详情标题随 Settings 切换三种语言', async ({page}) => {
  const doc = structuredClone(seed) as unknown as Document;
  const owner = doc.accounts[0]!;
  const directory = doc.roomDirectory!;
  doc.h5NavigationByAccount = {
    [owner.id]: { selectedTab: 'home', directory: 'room', feed: 'forYou', stacks: {}, offsets: {}, search: {} },
  };
  await chatFixture(page, 375, 'en', doc);

  for (const language of ['en', 'th', 'zh-Hans'] as const) {
    if (language !== 'en') {
      await page.getByTestId('tab.me').click();
      await page.getByTestId('account.settings').click();
      await page.getByTestId('language.' + language).click();
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await page.getByTestId('navigation.back').click();
      await page.getByTestId('tab.home').click();
    }
    for (const kind of ['room', 'group']) {
      const toggle = page.getByTestId('home.' + kind);
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      const rooms = directory.rooms.filter(room => room.kind === kind);
      await expect(page.locator('.home-directory .room-card')).toHaveCount(rooms.length);
      for (const [index, room] of rooms.entries()) {
        const card = page.getByTestId('room.' + room.id);
        const title = language === 'zh-Hans' ? translations[room.title.en] : room.title[language];
        expect(title).toBeTruthy();
        await expect(card.locator('.room-info strong')).toHaveText(title!);
        if (kind === 'group') {
          const summary = language === 'zh-Hans' ? translations[room.summary.en] : room.summary[language];
          expect(summary).toBeTruthy();
          await expect(card.locator('.room-summary')).toHaveText(summary!);
        }
        if (index === 0) {
          await card.click();
          const chat = page.getByTestId('room.screen');
          await expect(chat.getByRole('heading')).toHaveText(title!);
          await chat.getByTestId('navigation.back').click();
        }
      }
    }
  }
  expect(await page.evaluate(() => (window as any).chatDocument.roomDirectory)).toEqual(directory);
});

test('从 Settings 切换语言，群组标题本地化，消息和用户内容保留原文', async ({page}) => {
  const doc = structuredClone(seed) as unknown as Document;
  const owner = doc.accounts[0]!;
  owner.nickname = 'เมฆของฉัน ☁️';
  const author = doc.community!.authors[0]!;
  const nickname = "Mira Lin";
  const post = doc.community!.posts.find(item => item.poll)!;
  post.createdAt = 900000000;
  const room = doc.roomDirectory!.rooms.find(item => item.kind === 'group')!;
  room.memberIDs.push(owner.id);
  const messages = [
    { id:'D4A00000-0000-4000-8000-000000000201', authorID:author.id, body:{en:'An original message.', th:'ข้อความแปล'} },
    { id:'D4A00000-0000-4000-8000-000000000202', authorID:owner.id, body:{en:'ขอบคุณนะ 🌤️', th:'ขอบคุณนะ 🌤️'} },
  ];
  doc.roomChats = {version:1, messages:messages.map((m,i) => ({...m, kind:'text', roomID:room.id, createdAt:100+i}))};
  doc.h5NavigationByAccount = {[owner.id]:{selectedTab:'home', directory:'group', feed:'forYou', stacks:{}, offsets:{}, search:{}}};
  await chatFixture(page, 375, 'en', doc);
  const back = page.getByRole('button', {name: /^(Back|กลับ|返回)$/});
  const detail = page.locator('.moment-page');
  const reply = 'ฝนมาแล้ว 🌧️';
  const dictionaries = {en, th, 'zh-Hans':zhHans};
  for (const code of ['en', 'th', 'zh-Hans'] as const) {
    const ui = dictionaries[code];
    const roomTitle = code === 'zh-Hans' ? translations[room.title.en]! : room.title[code];
    if (code !== 'en') {
      await page.getByTestId('tab.me').click();
      await page.getByTestId('account.settings').click();
      await page.getByTestId('language.' + code).click();
      await expect(page.getByTestId('language.' + code)).toHaveAttribute('aria-pressed','true');
      await back.click();
      await page.getByTestId('tab.home').click();
    }
    const roomCard = page.getByTestId('room.' + room.id);
    await roomCard.click();
    await expect(page.locator('.chat-heading h1')).toHaveText(roomTitle);
    await expect(page.getByTestId('chat.input')).toHaveAttribute('placeholder', ui['chat.placeholder']);
    for (const m of messages) {
      const row = page.getByTestId('chat.message.' + m.id);
      await expect(row.locator('.chat-content > strong')).toHaveText(m.authorID===owner.id ? owner.nickname : nickname);
      await expect(row.locator('.chat-bubble')).toHaveText(m.body.en);
    }
    await back.click();
    await page.getByTestId('tab.messages').click();
    const preview = page.getByTestId('conversation.' + room.id);
    await expect(preview.locator('.conversation-copy strong')).toHaveText(roomTitle);
    await expect(preview).toContainText(messages[1]!.body.en);
    await preview.click();
    await expect(page.getByTestId('room.screen').getByRole('heading')).toHaveText(roomTitle);
    await back.click();
    await page.getByTestId('tab.plaza').click();
    await expect(page.getByTestId('moment.author.' + post.id)).toHaveAccessibleName(nickname);
    await page.getByTestId('moment.open.' + post.id).click();
    await expect(detail.locator('.page-header h1')).toHaveText(ui['moment.title']);
    await expect(detail.locator('.post-body')).toHaveText(post.body.en);
    await expect(detail.locator('.poll h3')).toHaveText(post.poll!.question.en);
    for (const [i, option] of post.poll!.options.entries())
      await expect(detail.getByTestId('poll.'+post.id+'.'+i)).toContainText(option.en);
    await expect(page.locator('.reply-editor button')).toHaveCount(1);
    if (code === 'en') {
      await page.getByTestId('moment.reply').fill(reply);
      await page.getByTestId('moment.send').click();
    }
    const ownReply = page.locator('.reply').filter({hasText:reply});
    await expect(ownReply.locator('strong')).toHaveText(owner.nickname);
    await detail.getByTestId('moment.author.' + post.id).click();
    await expect(page.getByTestId('profile.name')).toHaveText(nickname);
    await expect(page.getByTestId('profile.bio')).toHaveText(bios.people[author.id as keyof typeof bios.people].bio.en);
    await back.click();
    await back.click();
  }
});

test('简体中文设置保存后在新启动时优先于设备语言，并且能切回英文和泰文', async ({page, context}) => {
  const saved = structuredClone(seed) as unknown as Document;
  const owner = saved.accounts[0]!;
  saved.h5NavigationByAccount = {
    [owner.id]:{selectedTab:'me', directory:'room', feed:'forYou', stacks:{me:[{page:'settings'}]}, offsets:{}, search:{}},
  };
  await chatFixture(page, 320, 'en', saved);
  const chinese = page.getByTestId('language.zh-Hans');
  await expect(chinese).toContainText('简体中文');
  await chinese.click();
  await expect(chinese).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', {name:'设置', exact:true})).toBeVisible();
  const document = await page.evaluate(() => (window as any).chatDocument);
  expect(document.wemuaPreferredLanguage).toBe('zh-Hans');

  const cold = await context.newPage();
  await cold.addInitScript(installNativeFixture);
  await cold.addInitScript(document => {
    (window as any).installNativeFixture({document, language:'en', appLaunch:true, posts:[], rooms:[]});
  }, document);
  await cold.goto('/');
  await expect(cold.locator('html')).toHaveAttribute('lang', 'zh-Hans');
  await expect(cold.getByTestId('tab.home')).toHaveAttribute('aria-current', 'page');
  await expect(cold.getByTestId('tab.messages')).toHaveAccessibleName('消息');
  await cold.getByTestId('tab.me').click();
  await cold.getByTestId('account.settings').click();
  await expect(cold.getByTestId('language.zh-Hans')).toHaveAttribute('aria-pressed', 'true');
  for (const [code, title] of [['th', th.settings], ['en', en.settings]]) {
    await cold.getByTestId('language.' + code).click();
    await expect(cold.locator('html')).toHaveAttribute('lang', code);
    await expect(cold.getByRole('heading', {name:title, exact:true})).toBeVisible();
  }
});
