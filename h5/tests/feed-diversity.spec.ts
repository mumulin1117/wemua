import { test, expect } from '@playwright/test';
import { BusinessRuntime } from '../src/business/runtime';
import {accountNickname} from '../src/business/profileEditor';
import { interleaveAuthors, appendFeedDemos, feedDemoPresentation, isRetiredPhoto, feedPosts } from '../src/business/feedDemos';
import { MemoryPlatform } from './memory-platform';
import { chatFixture } from './chat-fixture';
import legacy from './fixtures/legacy-seed.json' with {type:'json'};
import catalog from '../src/data/feed-demo-catalog.json' with {type:'json'};
import auth from '../src/data/local-auth.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
import type { Document, RawPost } from '../src/business/models';

const clone = <T>(value:T):T => structuredClone(value);
const base = () => clone(legacy) as unknown as Document;

test('补入目录样例且仅一次；三类型四心情；旧数据及互动逐字段保留', () => {
 const doc=base(),before=clone(doc),c=doc.community!;
 c.likes.push({postID:c.posts[0]!.id,userID:doc.accounts[0]!.id});
 const likes=clone(c.likes);
 appendFeedDemos(doc);appendFeedDemos(doc);
 expect(c.posts).toHaveLength(before.community!.posts.length+catalog.posts.length);
 expect(c.posts.slice(0,before.community!.posts.length)).toEqual(before.community!.posts);
 expect(c.likes).toEqual(likes);
 const untouched={...doc,community:before.community};
 expect(untouched).toEqual(before);
 for(const surface of ['home','plaza']) {
  const pool=catalog.posts.filter(post=>catalog.surfaceByPostID[post.id as keyof typeof catalog.surfaceByPostID]===surface);
  expect(pool).toHaveLength(surface === 'home' ? 11 : 13);
  expect(new Set(pool.map(post => post.authorID)).size).toBe(8);
  expect(new Set(pool.map(post=>post.mood)).size).toBe(4);
  expect(pool.filter(post=>'voice' in post)).toHaveLength(0);
  expect(pool.filter(post=>'poll' in post)).toHaveLength(2);
  expect(pool.filter(post=>post.photoAssets.length)).toHaveLength(surface === 'home' ? 0 : 2);
  expect(pool.filter(post=>!('voice' in post)&&!('poll' in post)&&!post.photoAssets.length)).toHaveLength(9);
  for(const post of pool) {expect(post.body.en.length).toBeGreaterThan(20);expect(post.body.th.length).toBeGreaterThan(20);}
 }
});

test('不复活缺失作者、不覆盖ID碰撞、不把真实账号当演示作者',()=>{
 const doc=base();
 doc.community!.authors.pop();const before=clone(doc);appendFeedDemos(doc);expect(doc.community!.posts).toEqual(before.community!.posts);expect(doc.community!.authors.map(a=>a.id)).toEqual(before.community!.authors.map(a=>a.id));
 const partial=base();partial.community!.posts.pop();const prior=clone(partial);appendFeedDemos(partial);expect(partial.community!.posts).toEqual(prior.community!.posts);
 const collision=base();collision.accounts.push({...collision.accounts[0]!,id:catalog.posts[0]!.authorID});
 const saved=clone(collision);appendFeedDemos(collision);expect(collision.community!.posts).toEqual(saved.community!.posts);expect(collision.accounts).toEqual(saved.accounts);
 const edited=base();const custom={...catalog.posts[0]!,body:{en:'Preserve existing content',th:'เก็บเนื้อหาเดิม'}} as RawPost;
 edited.community!.posts.push(custom);appendFeedDemos(edited);
 expect(edited.community!.posts.find(post=>post.id===custom.id)).toEqual(custom);
 expect(feedDemoPresentation(custom,collision)).toEqual({demoSurface:undefined});
});

test('推荐池互斥、真实动态共享；关注取全量；语言与冷恢复不改变业务ID和互动',async()=>{
 const platform=new MemoryPlatform(auth),service=new BusinessRuntime(platform.call,auth,platform.clock);
 await service.execute('bootstrap',{},null);await service.execute('consent',{accepted:true},null);
 const state=await service.execute('login',{email:auth.email,password:auth.password},null),id=state.account!.id;
 const home=feedPosts(state.posts,'home'),circle=feedPosts(state.posts,'plaza');
 expect(home).toHaveLength(11);expect(circle).toHaveLength(16);
 for (const feed of [home,circle]) {
   expect(new Set(feed.slice(0,8).map(post=>post.authorID)).size).toBe(8);
   const peoplePhotoSlots = feed.slice(0,8).flatMap((p,index) => p.photoAssets.some(asset=>asset.startsWith('MoodPhoto')) ? [index] : []);
   if (feed === circle) {
     expect(peoplePhotoSlots).toEqual([0, 2]);
     expect(feed[0]!.photoAssets).toEqual(['MoodPhotoMarket']);
     expect(feed[2]!.photoAssets).toEqual(['MoodPhotoBus']);
   } else {
     expect(peoplePhotoSlots).toHaveLength(0);
   }
   for (let i=1; i<feed.length; i++) expect(feed[i]!.authorID).not.toBe(feed[i-1]!.authorID);
 }
 for(const old of legacy.community.posts) expect(circle.some(post=>post.id===old.id)).toBe(old.photoAssets.length===0);
 expect(home.filter(p=>circle.some(c=>p.id===c.id))).toHaveLength(0);
 const real={...state.posts[0]!,id:'D7F00000-0000-4000-8000-000000000001',authorID:id,demoSurface:undefined};
 expect(feedPosts([...state.posts,real],'home')).toContain(real);
 expect(feedPosts([...state.posts,real],'plaza')).toContain(real);
 const userPhoto={...real,following:true,photoAssets:[],photoMediaIDs:['sample-upload']};
 expect(feedPosts([userPhoto],'home')).toHaveLength(0);
 expect(feedPosts([userPhoto],'home','following')).toHaveLength(0);
 expect(feedPosts([userPhoto],'plaza')).toEqual([userPhoto]);
 const target=home[0]!;
 await service.execute('moment.like',{postID:target.id},id);
 const english=await service.execute('bootstrap',{},id);
 const resumed=new BusinessRuntime(platform.call,auth,platform.clock);
 const cold=await resumed.execute('bootstrap',{},id);
 expect(cold.posts.map(p=>p.id)).toEqual(english.posts.map(p=>p.id));
 expect(cold.posts.find(p=>p.id===target.id)?.liked).toBe(true);
 const old=platform.document.community!.posts.slice();await resumed.execute('bootstrap',{},id);
 expect(platform.document.community!.posts).toEqual(old);
});

test('旧预置语音动态显示转写并保留原互动和存储行', async () => {
  const platform = new MemoryPlatform(auth);
  const service = new BusinessRuntime(platform.call, auth, platform.clock);
  await service.execute('bootstrap', {}, null);
  await service.execute('consent', {accepted: true}, null);
  const initial = await service.execute('login', auth, null);
  const postID = 'D7E00000-0000-4000-8000-000000000010';
  const original = platform.document.community!.posts.find(post => post.id === postID)!;
  const transcript = structuredClone(original.body);
  original.voice = {mediaID: 'D7A00000-0000-4000-8000-000000000010', duration: 6.078277, disguise: false};
  original.body = {en: 'Old voice caption', th: 'คำบรรยายเดิม'};
  platform.document.community!.likes.push({postID, userID: initial.account!.id});
  const stored = structuredClone(original);
  const refreshed = await service.execute('bootstrap', {}, initial.account!.id);
  const post = refreshed.posts.find(post => post.id === postID)!;
  expect(post.body).toEqual(transcript);
  expect(post).not.toHaveProperty('voice');
  expect(post.liked).toBe(true);
  expect(platform.document.community!.posts.find(post => post.id === postID)).toEqual(stored);
});

test('Circle 的两个推荐位只使用当前可见的样例，短列表紧凑排列', async () => {
  const platform = new MemoryPlatform(auth);
  const service = new BusinessRuntime(platform.call, auth, platform.clock);
  await service.execute('bootstrap', {}, null);
  await service.execute('consent', {accepted: true}, null);
  const state = await service.execute('login', {email: auth.email, password: auth.password}, null);
  const market = state.posts.find(post => post.photoAssets.includes('MoodPhotoMarket'))!;
  const bus = state.posts.find(post => post.photoAssets.includes('MoodPhotoBus'))!;
  const authors = [...new Set(feedPosts(state.posts, 'plaza').map(post => post.authorID))];

  for (let mask = 0; mask < 2 ** authors.length; mask++) {
    const hiddenAuthors = new Set(authors.filter((_, index) => (mask & 2 ** index) !== 0));
    const visible = state.posts.filter(post => !hiddenAuthors.has(post.authorID));
    const feed = feedPosts(visible, 'plaza');
    const eligible = visible.filter(post => !post.demoSurface || post.demoSurface === 'plaza');
    expect(feed.map(post => post.id).sort()).toEqual(eligible.map(post => post.id).sort());
    if (visible.includes(market)) expect(feed[0]).toBe(market);
    if (visible.includes(bus)) expect(feed[Math.min(2, feed.length - 1)]).toBe(bus);
  }

  const userPhoto = {...market, authorID: state.account!.id, demoSurface: undefined};
  const ordinary = state.posts.find(post => post.demoSurface === 'plaza' && !post.photoAssets.length)!;
  expect(feedPosts([ordinary, userPhoto], 'plaza')).toEqual([ordinary, userPhoto]);
  const followed = [bus, ordinary, market].map(post => ({...post, following: true}));
  expect(feedPosts(followed, 'plaza', 'following')).toEqual(interleaveAuthors(followed));
});

for(const language of ['en','th'] as const) for(const width of [320,375,390,430]) {
 test(`${language} ${width} 两推荐池、真实封面、三种动态类型和无横向溢出`,async({page},info)=>{
  const doc=base(),id=doc.accounts[0]!.id;
  doc.h5NavigationByAccount={[id]:{selectedTab:'home',directory:'room',feed:'forYou',stacks:{},offsets:{},search:{}}};
  await chatFixture(page,width,language,doc);
  const locale=language==='en'?en:th;
  const home=page.locator('.home-moments .moment-preview');await expect(home).toHaveCount(11);
  expect(await home.locator('.preview-kind').count()).toBe(2);
  await expect(home.nth(0).locator('.preview-cover')).toHaveCSS('background-color','rgb(79, 201, 245)');
  await expect(home.nth(1).locator('.preview-cover')).toHaveCSS('background-color','rgb(116, 125, 255)');
  for(const p of catalog.posts.filter(p=>catalog.surfaceByPostID[p.id as keyof typeof catalog.surfaceByPostID] === "home")) {
   const card = page.getByTestId('moment.open.'+p.id);
   await expect(card.locator('.preview-cover strong')).toHaveText(locale[('mood.'+p.mood) as keyof typeof locale]);
   await expect(card.locator('.preview-title-text')).toHaveText(p.body.en);
  }
  await expect(home.locator('.preview-photo')).toHaveCount(0);
  const geometry=await home.first().evaluate(el=>{const a=el.getBoundingClientRect(),cover=el.querySelector('.preview-cover')!,b=cover.getBoundingClientRect();return [b.left-a.left,a.right-b.right,b.top-a.top,b.height,getComputedStyle(cover).borderRadius];});
  expect(geometry).toEqual([5,5,8,162,'10px']);
  await page.screenshot({path:info.outputPath('home.png')});
  await page.getByRole('button',{name:locale['tab.plaza'],exact:true}).click();
  const circle=page.locator('.post-list .moment-card');await expect(circle).toHaveCount(8);
  await expect(circle.nth(0).locator('.post-photo img')).toHaveAttribute('src', './images/MoodPhotoMarket.jpg');
  await expect(circle.nth(1).locator('.post-photo')).toHaveCount(0);
  await expect(circle.nth(2).locator('.post-photo img')).toHaveAttribute('src', './images/MoodPhotoBus.jpg');
  const firstPage = await circle.locator('.author-link strong').allTextContents();
  expect(new Set(firstPage).size).toBe(8);
  await page.getByTestId('circle.loadMore').click();await expect(circle).toHaveCount(16);
  await expect(page.getByTestId('circle.loadMore')).toHaveCount(0);
  await expect(circle.locator('.post-photo')).toHaveCount(2);
  for(const p of catalog.posts.filter(p=>catalog.surfaceByPostID[p.id as keyof typeof catalog.surfaceByPostID] === "plaza")) await expect(page.getByTestId('moment.open.'+p.id)).toHaveCount(1);
  await page.screenshot({path:info.outputPath('circle.png')});
  await expect(circle.locator('.voice-note')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
}

test('首页分类不含照片，Circle 两张心情照片可打开详情和大图',async({page})=>{
 const doc=base();
 doc.community!.follows=catalog.additionalAuthors.map(author=>({userID:doc.accounts[0]!.id,authorID:author.id}));
 doc.h5NavigationByAccount={[doc.accounts[0]!.id]:{selectedTab:'home',directory:'room',feed:'forYou',stacks:{},offsets:{},search:{}}};
 await chatFixture(page,375,'en',doc);
 for(const filter of ['forYou','following']) {
   await page.getByTestId('home.feed.'+filter).click();
   await expect(page.locator('.moment-preview').first()).toBeVisible();
   await expect(page.locator('.moment-preview .preview-photo')).toHaveCount(0);
 }
 await page.getByTestId('tab.plaza').click();
 const photos=catalog.posts.filter(post=>post.photoAssets.some(asset=>asset.startsWith('MoodPhoto')));
 expect(photos.map(post=>post.photoAssets)).toEqual([['MoodPhotoMarket'],['MoodPhotoBus']]);
 for(const post of photos) {
   const src='./images/'+post.photoAssets[0]+'.jpg';
   const card=page.getByTestId('moment.open.'+post.id);
   await expect(page.locator('article').filter({has:card}).locator('img[src="'+src+'"]')).toHaveCount(1);
   await card.click();
   const zoom=page.locator('.detail-photo');
   await expect(zoom).toBeEnabled();
   await expect(zoom.locator('img')).toHaveAttribute('src',src);
   await zoom.click();
   const full=page.getByRole('dialog').locator('img[src="'+src+'"]');
   await expect.poll(()=>full.evaluate((i:HTMLImageElement)=>[i.naturalWidth,i.naturalHeight])).toEqual([1200,900]);
   await page.getByRole('dialog').getByRole('button',{name:en.close}).click();
   await page.getByTestId('navigation.back').click();
   await expect(card).toBeVisible();
 }
});

test('升级只下架原包河畔和陶艺样例，保留原始数据和真实账号的内容',async()=>{
 const platform=new MemoryPlatform(auth);
 platform.document=base();
 const doc=platform.document,owner=doc.accounts[0]!.id;
 doc.session={userID:owner};
 doc.wemuaEULAAccepted=true;
 for(const item of catalog.retiredPhotos) {
   const post={...doc.community!.posts[0]!,id:item.id,authorID:item.authorID,photoAssets:[item.asset]};
   doc.community!.posts.push(post);
   doc.community!.likes.push({postID:item.id,userID:owner});
   expect(isRetiredPhoto({...post,authorID:owner},doc)).toBe(false);
   expect(isRetiredPhoto({...post,photoMediaIDs:['private-upload']},doc)).toBe(false);
 }
 const before=clone(doc.community!);
 const service=new BusinessRuntime(platform.call,auth,platform.clock);
 const snapshot=await service.execute('bootstrap',{},owner);
 expect(snapshot.posts.filter(post=>post.photoAssets.includes('MoodPhotoMarket'))).toHaveLength(1);
 for(const item of catalog.retiredPhotos) {
   expect(snapshot.posts.some(post=>post.id===item.id)).toBe(false);
   expect(platform.document.community!.posts.find(post=>post.id===item.id)).toEqual(before.posts.find(post=>post.id===item.id));
 }
 expect(platform.document.community!.likes).toEqual(before.likes);
});

test('升级原有作者只换预设名称，已有头像、帖子归属、关系和自选昵称保留', () => {
 const doc=base(), c=doc.community!, user=doc.accounts[0]!;
 const oldPosts=structuredClone(c.posts);
 c.authors[2]!.name={en:'Custom June',th:'Custom June'};
 expect(accountNickname(user)).toBe('Robin K.');
 expect(accountNickname({...user,nickname:'Pat'})).toBe('Pat');
 expect(accountNickname({...user,publicProfile:{revision:1,operationID:'edit',bio:'',interestIDs:[]}})).toBe('Little Cloud');
 expect(accountNickname({...user,id:'other'})).toBe('Little Cloud');
 appendFeedDemos(doc);
 expect(c.authors.slice(0,3).map(a=>a.name.en)).toEqual(['Mira Lin','Tao Beats','Custom June']);
 expect(c.posts.slice(0,oldPosts.length)).toEqual(oldPosts);
 const removed=c.authors.pop()!;
 appendFeedDemos(doc);
 expect(c.authors.find(a=>a.id===removed.id)).toBeUndefined();
});

test('作者交错保留全部帖子、每人内部顺序、单一来源以及跨页边界', () => {
 const sample = {id:'', authorID:''} as import('../src/services/state').Post;
 for (const counts of [[14],[4,1,2,2],[6,3,2],[3,5,1,1,1],[15,1,2],[4,4,4,4]]) {
   const input=counts.flatMap((count,author)=>Array.from({length:count},(_,i)=>({...sample,id:author+'-'+i,authorID:String(author)})));
   const ordered=interleaveAuthors(input);
   expect(interleaveAuthors(input)).toEqual(ordered);
   expect(ordered).toHaveLength(input.length);
   for (const author of new Set(input.map(p=>p.authorID))) {
     expect(ordered.filter(p=>p.authorID===author)).toEqual(input.filter(p=>p.authorID===author));
   }
   const largest=Math.max(...counts),limit=Math.ceil(largest / (input.length-largest+1));
   let run=0, previous='';
   for(const post of ordered) {
     run=post.authorID===previous?run+1:1;
     expect(run).toBeLessThanOrEqual(limit);
     previous=post.authorID;
   }
 }
});
