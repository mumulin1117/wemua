import { expirePendingOperation } from "./task-feedback";
import {test,expect,type Page} from "./task-feedback";
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
import {nativeDate} from '../src/business/rules';
const directory=process.env.WEMUA_ME_EVIDENCE_DIR??'test-results/me';
const owner=seed.accounts[0]!.id,target=seed.community.authors[0]!.id;
const raw=(page:Page)=>page.evaluate(()=>(window as any).chatDocument);
test('Settings title never covers the Back touch target; return restores the Me root and TabBar',async({page})=>{await setup(page);await page.getByTestId('account.settings').click();const back=page.getByTestId('navigation.back');await expect.poll(()=>back.evaluate(el=>{const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===el||el.contains(hit));})).toBe(true);await back.click();await expect(page.getByTestId('me.content')).toBeVisible();await expect(page.getByTestId('tab.me')).toBeVisible();});
test('SE scrolled profile pixels never paint through the system status safe area',async({page})=>{await setup(page,320,'en',true);const clip={x:0,y:0,width:320,height:20},before=await page.screenshot({clip});await page.getByTestId('me.bio').click();await page.getByTestId('me.screen').evaluate(e=>e.scrollTop=120);const after=await page.screenshot({clip});expect(await page.getByTestId('me.screen').evaluate(e=>e.scrollTop)).toBe(120);expect((await page.getByTestId('me.name').boundingBox())!.y).toBeLessThan(20);expect(after.equals(before)).toBe(true);await page.screenshot({path:`${directory}/320-en-scrolled-safe-area.png`});});
async function setup(page:Page,width=375,language='en',populated=false,modify?:(d:any)=>void){const d:any=structuredClone(seed);d.h5NavigationByAccount={[owner]:{selectedTab:'me',directory:'room',feed:'forYou',stacks:{},offsets:{},search:{}}};if(populated){d.accounts[0].publicProfile={bio:'Finding small joys in ordinary days.\nHere to listen, share and grow.',interestIDs:['music'],revision:1,operationID:'E6D00000-0000-4000-8000-000000000001'};d.accounts[0].collectedCharacters={cloud_friend:1,moon_dreamer:2,aurora_muse:1};d.community.follows=[{userID:owner,authorID:target},{userID:target,authorID:owner}];d.community.posts[0].authorID=owner;}modify?.(d);await chatFixture(page,width,language,d);await expect(page.getByTestId('me.content')).toBeVisible();await expect(page.getByTestId('account.settings')).toBeEnabled();}

test('我的动态和详情点击已截止投票时提示结束，进行中的投票照常提交', async ({page}) => {
  const openID = 'E6D00000-0000-4000-8000-000000000051';
  const closedID = 'E6D00000-0000-4000-8000-000000000052';
  await setup(page, 320, 'zh-Hans', false, doc => {
    const preset = doc.community.posts.find((post: any) => post.poll);
    const now = nativeDate(Date.now());
    doc.community.posts.push(
      {...preset, id:openID, authorID:owner, createdAt:now, poll:{...preset.poll, closesAt:now + 3600}},
      {...preset, id:closedID, authorID:owner, createdAt:now - 86401, poll:{...preset.poll, closesAt:now - 1}},
    );
  });
  await page.getByTestId('me.moments').click();
  const list = page.getByTestId('myMoments.screen');
  await expect(list.getByText('投票已结束', {exact:true})).toBeVisible();
  const toast = page.getByTestId('feedback.toast').locator('p');
  const closedChoice = list.getByTestId(`poll.${closedID}.0`);
  await closedChoice.click();
  await expect(toast).toHaveText('投票已结束');
  await expect(closedChoice).toHaveAttribute('aria-pressed', 'false');
  const choice = list.getByTestId(`poll.${openID}.0`);
  await expect(choice).toBeEnabled();
  // 某些系统交互只派发 click，按钮无需先取得指针捕获。
  await choice.dispatchEvent('click', {detail:1});
  await expect(choice).toHaveAttribute('aria-pressed', 'true');
  await expect(list.getByTestId(`poll.${openID}.1`)).toBeDisabled();
  await expect(toast).toHaveText('投票成功');
  await list.getByTestId(`moment.open.${closedID}`).click();
  const detailChoice = page.getByTestId('moment.screen').getByTestId(`poll.${closedID}.1`);
  await detailChoice.click();
  await expect(toast).toHaveText('投票已结束');
  await expect(detailChoice).toHaveAttribute('aria-pressed', 'false');
  const saved = await raw(page);
  expect(saved.community.votes.filter((vote: any) => vote.postID === openID))
    .toEqual([{postID:openID, userID:owner, option:0}]);
  expect(saved.community.votes.some((vote: any) => vote.postID === closedID)).toBe(false);
});

test('L84 source 375 anchors use logical annotations, not the 187.5 thumbnail',async({page})=>{await setup(page,375,'en',true);for(const [sel,x,y] of [['.me-back img',15,53],['.me-settings img',331,57],['.me-wallet img',257,59.5],['.me-avatar img',26,120],['.me-stats strong',0,281],['.me-collection h3',19,346],['.me-character-grid',19,380],['.me-moments h3',19,567]] as const){const r=(await page.locator(sel).first().boundingBox())!;if(x)expect.soft(r.x,sel+' x').toBeCloseTo(x,0);expect.soft(r.y,sel+' y').toBeCloseTo(y,0);}});
for(const width of [320,375,390,430])for(const language of ['en','th'])test(`L84 ${width} ${language}: real identity, collection, relation list, own posts and local controls`,async({page})=>{
 await setup(page,width,language,true);const tr=language==='en'?en:th,before=await raw(page);await expect(page.getByTestId('me.name')).toHaveText(before.accounts[0].nickname);await expect(page.getByTestId('me.bio')).toHaveText(before.accounts[0].publicProfile.bio);await expect(page.getByTestId('me.interests')).not.toContainText('interest.');await expect(page.getByTestId('me.balance')).toHaveText('0');await expect(page.getByTestId('account.collection')).toContainText('3');await expect(page.getByTestId('me.use.cloud_friend')).toBeDisabled();await expect(page.getByTestId('me.use.moon_dreamer')).toHaveText(tr['me.use']);await page.screenshot({path:`${directory}/${width}-${language}-owned.png`});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);for(const button of await page.locator('.me-toolbar>.touch-button,.me-use,.me-edit,.me-avatar').all()){const r=(await button.boundingBox())!;expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44);}for(const img of await page.locator('.me-content img').all())expect(await img.evaluate((e:HTMLImageElement)=>e.naturalWidth)).toBeGreaterThan(0);
 await page.getByTestId('me.following').click();await expect(page.getByTestId('me.person.'+target)).toBeVisible();await expect(page.getByTestId('tab.me')).toHaveCount(0);await page.getByTestId('me.person.'+target).click();await expect(page.getByTestId('profile.page')).toBeVisible();await page.getByTestId('profile.page').getByTestId('navigation.back').click();await expect(page.getByTestId('myFollowing.screen')).toBeVisible();await page.getByTestId('myFollowing.screen').getByTestId('navigation.back').click();await expect(page.getByTestId('me.content')).toBeVisible();await page.getByTestId('me.friends').click();await expect(page.getByTestId('me.person.'+target)).toBeVisible();await page.getByTestId('navigation.back').click();expect((await raw(page)).community.follows).toEqual(before.community.follows);
 await page.getByTestId('me.followers').click();
 const followers = page.getByTestId('myFollowers.screen');
 const row = followers.getByTestId('me.person.' + target);
 await expect.poll(() => row.evaluate(person => {
  const box = person.getBoundingClientRect();
  return person.contains(document.elementFromPoint(box.x + box.width/2, box.y + box.height/2));
 })).toBe(true);
 expect(await followers.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
 await expect(followers.getByTestId('me.follow.' + target)).toHaveText(tr['me.unfollow']);
 await page.screenshot({path:`${directory}/${width}-${language}-followers.png`,animations:'disabled'});
 await followers.getByTestId('navigation.back').click();
 await page.getByTestId('me.moments').click();await expect(page.getByTestId('myMoments.screen')).toBeVisible();await expect(page.locator('.moment-card')).toHaveCount(1);await page.getByTestId('navigation.back').click();await page.getByTestId('me.use.moon_dreamer').click();await expect(page.getByTestId('me.use.moon_dreamer')).toBeDisabled();await expect(page.getByTestId('account.avatar').locator('img')).toHaveAttribute('src',/AvatarMoon/);const after=await raw(page);expect(after.accounts[0].collectedCharacters).toEqual(before.accounts[0].collectedCharacters);expect(after.moodRecords).toEqual(before.moodRecords);expect(after.coinCreditsByAccount).toBeUndefined();expect(after.skySecretsByAccount).toBeUndefined();
});
test('L84 empty is real, private email absent, defaults read without initializing financial state',async({page})=>{await setup(page);const before=await raw(page);await expect(page.getByTestId('me.collection.empty')).toBeVisible();await expect(page.getByTestId('account.collection')).toContainText('0');await expect(page.locator('.me-character')).toHaveCount(0);await expect(page.getByTestId('me.bio')).toHaveText(en['profile.public.noBio']);await expect(page.getByTestId('me.following')).toHaveText('0'+en['profile.following']);await page.getByTestId('me.following').click();await expect(page.getByText(en['me.following.empty'],{exact:true})).toBeVisible();await page.getByTestId('navigation.back').click();await page.getByTestId('me.friends').click();await expect(page.getByText(en['me.friends.empty'],{exact:true})).toBeVisible();await page.getByTestId('navigation.back').click();await page.screenshot({path:`${directory}/375-en-empty.png`});const after=await raw(page);expect(after.accounts).toEqual(before.accounts);expect(after.skySecretsByAccount).toBeUndefined();expect(await page.getByTestId('me.content').innerText()).not.toContain('@');});
test('L84 known failed Use retains original avatar and retries one desired state',async({page})=>{await setup(page,375,'en',true);await page.evaluate(()=>(window as any).chatFail=true);await page.getByTestId('me.use.moon_dreamer').click();await expect(page.getByRole('alert')).toContainText(en['save.failed']);await expect(page.getByTestId('account.avatar').locator('img')).toHaveAttribute('src',/AvatarCloud/);await page.evaluate(()=>(window as any).chatFail=false);await page.getByRole('button',{name:en.retry,exact:true}).click();await expect(page.getByTestId('account.avatar').locator('img')).toHaveAttribute('src',/AvatarMoon/);expect((await raw(page)).accounts[0].collectedCharacters).toEqual({cloud_friend:1,moon_dreamer:2,aurora_muse:1});});
test('L84 corrupt relation or financial projection displays unknown and retry without resetting data',async({page})=>{await setup(page,320,'th',false,d=>{d.community.follows=[{userID:owner,authorID:42}];d.coinCreditsByAccount={[owner]:[{id:'bad'}]};});await expect(page.getByTestId('me.following')).toBeDisabled();await expect(page.getByTestId('me.following')).toContainText('—');await expect(page.getByTestId('me.balance')).toHaveText('—');await expect(page.locator('.me-read-error')).toBeVisible();await page.locator('.me-read-error button').click();const d=await raw(page);expect(d.community.follows[0].authorID).toBe(42);expect(d.coinCreditsByAccount[owner]).toEqual([{id:'bad'}]);});
test('L84 long Thai public fields wrap; pointer drag/cancel does not change avatar',async({page})=>{await setup(page,320,'th',true,d=>{d.accounts[0].nickname='ท้องฟ้าที่มีความรู้สึก';d.accounts[0].publicProfile.bio='ช่วงเวลาเล็ก ๆ ที่ทำให้ท้องฟ้าสดใส '.repeat(5);});const button=page.getByTestId('me.use.moon_dreamer');await button.scrollIntoViewIfNeeded();const r=(await button.boundingBox())!;await page.mouse.move(r.x+8,r.y+8);await page.mouse.down();await page.mouse.move(r.x+60,r.y+8);await page.mouse.up();expect((await raw(page)).accounts[0].avatarID).toBe('cloud_friend');await button.dispatchEvent('pointerdown',{pointerId:9,isPrimary:true,button:0,clientX:r.x+8,clientY:r.y+8});await button.dispatchEvent('pointercancel',{pointerId:9});await button.dispatchEvent('pointerup',{pointerId:9,clientX:r.x+8,clientY:r.y+8});expect((await raw(page)).accounts[0].avatarID).toBe('cloud_friend');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`${directory}/320-th-long.png`});});
test('L84 fresh WebView restores saved avatar and source offset; another account has independent identity and zero collection',async({page,context})=>{await setup(page,320,'en',true,d=>{for(const p of d.community.posts)p.authorID=owner;});await page.getByTestId('me.use.moon_dreamer').click();await expect(page.getByTestId('me.use.moon_dreamer')).toBeDisabled();const card=page.locator('.me-moments .moment-card').last();const opener=card.getByTestId('moment.open.'+seed.community.posts.at(-1)!.id);await opener.scrollIntoViewIfNeeded();await page.evaluate(()=>window.addEventListener('pointerup',()=>{(window as any).meTouchEndOffset=document.querySelector('[data-testid="me.screen"]')!.scrollTop;},{capture:true,once:true}));await opener.click();const offset=await page.evaluate(()=>(window as any).meTouchEndOffset);expect(offset).toBeGreaterThan(20);await page.getByTestId('navigation.back').click();await expect.poll(()=>page.getByTestId('me.screen').evaluate(e=>e.scrollTop)).toBeCloseTo(offset,0);await page.getByTestId('tab.home').click();const saved=await raw(page);saved.h5NavigationByAccount[owner].selectedTab='me';const fresh=await context.newPage();try{await chatFixture(fresh,320,'th',saved);await expect(fresh.getByTestId('me.use.moon_dreamer')).toBeDisabled();await fresh.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});const legalOffset=await fresh.getByTestId('me.screen').evaluate((e,n)=>Math.min(n,e.scrollHeight-e.clientHeight),offset);await expect.poll(()=>fresh.getByTestId('me.screen').evaluate(e=>e.scrollTop)).toBeCloseTo(legalOffset,0);}finally{await fresh.close();}const b=structuredClone(saved.accounts[0]);b.id='E6D00000-0000-4000-8000-000000000002';b.nickname='Independent Sky';b.email='independent-sky@example.com';b.avatarID='sunny';b.collectedCharacters={};delete b.publicProfile;saved.accounts.unshift(b);saved.h5NavigationByAccount[b.id]={selectedTab:'me',directory:'room',feed:'forYou',stacks:{},offsets:{},search:{}};const other=await context.newPage();try{await chatFixture(other,320,'en',saved);await expect(other.getByTestId('me.name')).toHaveText(b.nickname);await expect(other.getByTestId('account.collection')).toContainText('0');await expect(other.getByTestId('me.bio')).toHaveText(en['profile.public.noBio']);await expect(other.getByTestId('me.following')).toHaveText('0'+en['profile.following']);await expect(other.getByTestId('me.moments')).toHaveText('0'+en['profile.stat.moments']);}finally{await other.close();}});
test('L84 cancelled avatar wait reconciles a late save without a second mutation',async({page})=>{
 await page.clock.install();
await setup(page,375,'en',true);await page.evaluate(()=>{const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;w.avatarWrites=0;w.webkit.messageHandlers.wemua.postMessage=(r:any)=>{if(r.method==='storage.commit'&&r.params.document.accounts[0].avatarID==='moon_dreamer'){w.avatarWrites++;if(w.avatarWrites===1)return new Promise(resolve=>w.finishAvatarSave=async()=>resolve(await base(r)));}return base(r);};});await page.getByTestId('me.use.moon_dreamer').click();await expirePendingOperation(page);await expect(page.getByTestId('me.use.moon_dreamer')).toBeDisabled();await page.evaluate(()=>(window as any).finishAvatarSave());await page.getByRole('button',{name: en["feedback.checkSaved"],exact:true}).click();await expect(page.getByTestId('me.use.moon_dreamer')).toBeDisabled();await expect(page.getByTestId('account.avatar').locator('img')).toHaveAttribute('src',/AvatarMoon/);expect(await page.evaluate(()=>(window as any).avatarWrites)).toBe(1);});
for(const userTouches of [false,true])test(`cold own photos settle before saved scroll; user gesture wins=${userTouches}`,async({page})=>{let release!:()=>void;const held=new Promise<void>(resolve=>release=resolve);await page.route('**/images/MomentDemoPhoto.png',async route=>{await held;await route.continue();});const starting=setup(page,320,'en',true,d=>{for(const p of d.community.posts)p.authorID=owner;d.h5NavigationByAccount[owner].offsets['me:me::false']=300;});try{await expect(page.getByTestId('me.content')).toBeVisible();if(userTouches){await page.getByTestId('me.bio').click();await page.getByTestId('me.screen').evaluate(e=>e.scrollTop=40);}release();await starting;await expect.poll(()=>page.getByTestId('me.screen').evaluate(e=>e.scrollTop)).toBeCloseTo(userTouches?40:300,0);}finally{release();await starting;}});

for (const [width, language] of [[320, 'th'], [430, 'en']] as const) {
 test(`关注我的与我关注的按方向筛选、回关、取关并冷启动恢复 ${width} ${language}`, async ({page, context}) => {
  const [incoming, outgoing] = seed.community.authors;
  await setup(page, width, language, false, doc => {
   doc.community.follows = [{userID: incoming!.id, authorID: owner}, {userID: owner, authorID: outgoing!.id}];
  });
  await page.getByTestId('me.followers').click();
  const action = page.getByTestId('me.follow.' + incoming!.id);
  await expect(action).toHaveText((language === 'th' ? th : en)['me.followBack']);
  await expect(page.getByTestId('me.person.' + outgoing!.id)).toHaveCount(0);
  await action.click();
  await expect(action).toHaveText((language === 'th' ? th : en)['me.unfollow']);
  await page.getByTestId('navigation.back').click();
  await page.getByTestId('me.following').click();
  await expect(page.locator('.people-list li')).toHaveCount(2);
  await page.getByTestId('me.follow.' + incoming!.id).click();
  await expect(page.getByTestId('me.person.' + incoming!.id)).toHaveCount(0);
  const saved = await raw(page);
  const fresh = await context.newPage();
  try {
   await chatFixture(fresh, width, language, saved, undefined, true);
   await expect(fresh.getByTestId('home.weather')).toBeVisible();
   await fresh.getByTestId('tab.me').click();
   await fresh.getByTestId('me.following').click();
   await expect(fresh.getByTestId('myFollowing.screen')).toBeVisible();
   await expect(fresh.getByTestId('me.person.' + outgoing!.id)).toBeVisible();
   await expect(fresh.locator('.people-list li')).toHaveCount(1);
   expect(saved.community.follows).toEqual([{userID: incoming!.id, authorID: owner}, {userID: owner, authorID: outgoing!.id}]);
  } finally { await fresh.close(); }
 });
}
