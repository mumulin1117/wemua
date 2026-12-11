import { expirePendingOperation } from "./task-feedback";
import {test,expect} from "./task-feedback";
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import demo from '../src/data/demo.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
import {readFileSync} from 'node:fs';
const target=demo.community.authors[1]!.id;
const directory=process.env.WEMUA_PROFILE_EVIDENCE_DIR??'test-results/profile';
const documentState=(page:any)=>page.evaluate(()=>(window as any).chatDocument);
async function setup(page:any,width=375,language='en',id=target,change?:(doc:any)=>void){
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id;doc.h5NavigationByAccount??={};doc.h5NavigationByAccount[owner]={selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'profile',id}]},offsets:{},search:{}};change?.(doc);
 await chatFixture(page,width,language,doc);await expect(page.getByTestId('profile.page')).toBeVisible();
}
for(const width of [320,375,390,430])for(const language of ['en','th'])test(`profile ${width} ${language}: local hero, actual one-way follow, mutual guard and source return`,async({page})=>{
 await setup(page,width,language);await expect(page.getByTestId('profile.name')).toHaveText('Tao Beats');await expect(page.locator('.tabbar')).toHaveCount(0);
 await page.screenshot({path:`${directory}/${width}-${language}-profile.png`});const before=await documentState(page);
 await page.getByTestId('profile.video').click();
 const dialog = page.getByTestId('profile.mutual');
 const close = dialog.getByTestId('profile.mutual.close');
 const face = close.locator('span');
 await expect(close).toHaveAccessibleName((language === 'en' ? en : th)['profile.public.gotIt']);
 await expect(close).toHaveCSS('height', '44px');
 await expect(face).toHaveCSS('width', '163px');
 await expect(face).toHaveCSS('height', '42px');
 await expect(face).toHaveCSS('border-radius', '12px');
 await expect(face).toHaveCSS('font-weight', '700');
 // 在同一帧读取面板与按钮，并等入场动画结束后核对最终间距。
 await expect.poll(() => face.evaluate(el => {
  const button = el.getBoundingClientRect();
  const panel = el.closest('.profile-mutual-panel')!.getBoundingClientRect();
  return [button.x + button.width / 2, panel.bottom - button.bottom];
 })).toEqual([width / 2, 26]);
 await page.screenshot({path:`${directory}/${width}-${language}-mutual.png`, animations:'disabled'});
 expect(await page.getByTestId('profile.follow').evaluate(el=>!!el.closest('[inert]'))).toBe(true);
 await page.getByTestId('profile.mutual.close').click();expect((await documentState(page)).community.follows).toEqual(before.community.follows);
 await page.getByTestId('profile.follow').click();await expect(page.getByTestId('profile.follow')).toHaveText(language==='en'?en['profile.public.followed']:th['profile.public.followed']);
 const after=await documentState(page);expect(after.community.follows.filter((f:any)=>f.userID===after.session.userID&&f.authorID===target)).toHaveLength(1);expect(after.community.follows.some((f:any)=>f.userID===target&&f.authorID===after.session.userID)).toBe(false);expect(after.roomChats).toEqual(before.roomChats);
 await page.getByTestId('profile.chat').click();await expect(page.getByTestId('profile.mutual')).toBeVisible();await expect(page.getByTestId('profile.mutual')).toContainText(language==='en'?en['profile.public.mutualChatDetail']:th['profile.public.mutualChatDetail']);expect((await documentState(page)).directMessages?.conversations??[]).toHaveLength(0);await page.getByTestId('profile.mutual.close').click();await expect(page.getByTestId('profile.page')).toBeVisible();
 await page.getByTestId('navigation.back').click();await expect(page.locator('.tabbar')).toBeVisible();await expect(page.getByTestId('tab.plaza')).toHaveAttribute('aria-current','page');
 const post=demo.community.posts[0]!,reply=seed.community.replies.find(r=>r.postID===post.id&&r.authorID===target)!;await page.getByTestId('moment.open.'+post.id).click();await page.getByTestId('reply.profile.'+reply.id).click();await expect(page.getByTestId('profile.follow')).toHaveText(language==='en'?en['profile.public.followed']:th['profile.public.followed']);await page.getByTestId('profile.follow').click();await expect(page.getByTestId('profile.follow')).toHaveText(language==='en'?en['moment.follow']:th['moment.follow']);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('failed follow retains public state and retries once without duplicating the edge',async({page})=>{
 await setup(page);await page.evaluate(()=>(window as any).chatFail=true);await page.getByTestId('profile.follow').click();await expect(page.getByRole('alert')).toContainText(en['save.failed']);await expect(page.getByTestId('profile.follow')).toHaveText(en['moment.follow']);
 await page.evaluate(()=>(window as any).chatFail=false);await page.getByTestId('profile.follow').click();await expect(page.getByTestId('profile.follow')).toHaveText(en['profile.public.followed']);
 const d=await documentState(page);expect(d.community.follows.filter((f:any)=>f.authorID===target)).toHaveLength(1);
});
test('actual account profile never borrows demo bio, interests or private weather; self controls are disabled',async({page})=>{
 const own=seed.accounts[0]!.id;await setup(page,375,'en',own,d=>{d.accounts[0].interestIDs=['music'];d.accounts[0].firstMood='rainy';});
 await expect(page.getByTestId('profile.follow')).toBeDisabled();await expect(page.getByTestId('profile.more')).toBeDisabled();await expect(page.getByTestId('profile.video')).toBeDisabled();await expect(page.getByTestId('profile.bio')).toHaveText(en['profile.public.noBio']);await expect(page.getByTestId('profile.interests')).toHaveText(en['profile.public.noInterests']);await expect(page.getByText(en['profile.public.weatherUnshared'],{exact:false})).toBeVisible();
});
test('blocked profile does not leak identity and can return to its source',async({page})=>{
 await setup(page,375,'en',target,d=>{d.socialSafetyByAccount={[d.accounts[0].id]:{blocks:[{userID:target,createdAt:0}],reports:[]}};});await expect(page.getByTestId('profile.unavailable')).toBeVisible();await expect(page.getByTestId('profile.name')).toHaveCount(0);await page.getByTestId('navigation.back').click();await expect(page.locator('.tabbar')).toBeVisible();
});
test('Thai long actual nickname wraps inside the hero with every control reachable and no distorted image',async({page})=>{
 const own=seed.accounts[0]!.id;await setup(page,320,'th',own,d=>{d.accounts[0].nickname='ท้องฟ้าที่มีความรู้สึก';});await expect(page.getByTestId('profile.name')).toHaveText('ท้องฟ้าที่มีความรู้สึก');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const image=page.locator('.profile-hero-art');const metrics=await image.evaluate((el:HTMLImageElement)=>({w:el.clientWidth,h:el.clientHeight,nw:el.naturalWidth,nh:el.naturalHeight}));expect(Math.abs(metrics.w/metrics.h-metrics.nw/metrics.nh)).toBeLessThan(.01);await page.screenshot({path:`${directory}/320-th-long-name.png`});await page.getByTestId('profile.follow').scrollIntoViewIfNeeded();await expect(page.getByTestId('profile.follow')).toBeVisible();
});
test('profile report and block bind the real author and remove visible identity after saved block',async({page})=>{
 await setup(page);
 await page.getByTestId('profile.more').click();
 await page.getByTestId('safety.block.open').click();
 await page.getByTestId('safety.block.confirm').click();
 await expect(page.getByTestId('safety.menu')).toHaveCount(0);
 await expect(page.locator('.tabbar')).toBeVisible();
 await expect(page.getByTestId('profile.unavailable')).toHaveCount(0);
 expect((await documentState(page)).socialSafetyByAccount[seed.accounts[0]!.id].blocks[0].userID).toBe(target);
});
test('missing and damaged profiles expose return/retry without resetting data or opening another user',async({page})=>{
 await setup(page,375,'en','FFFFFFFF-FFFF-4FFF-8FFF-FFFFFFFFFFFF');await expect(page.getByTestId('profile.unavailable')).toContainText(en['connections.unavailable']);await expect(page.getByTestId('profile.name')).toHaveCount(0);
 const second=await page.context().newPage();try {await setup(second,375,'en',target,d=>{d.community.follows=[{userID:d.accounts[0].id,authorID:42}];});await expect(second.getByTestId('profile.retry')).toBeVisible();await second.getByTestId('profile.retry').click();await expect(second.getByTestId('profile.unavailable')).toContainText(en['connections.loadFailed']);expect((await documentState(second)).community.follows[0].authorID).toBe(42);}finally{await second.close();}
});
test('private follow state and profile route survive a fresh WebView without creating a reverse edge',async({page})=>{
 await setup(page);await page.getByTestId('profile.follow').click();await expect(page.getByTestId('profile.follow')).toHaveText(en['profile.public.followed']);const saved=await documentState(page);
 const second=await page.context().newPage();try {await chatFixture(second,375,'en',saved);await expect(second.getByTestId('profile.follow')).toHaveText(en['profile.public.followed']);await expect(second.getByTestId('profile.name')).toHaveText('Tao Beats');expect((await documentState(second)).community.follows).toEqual(saved.community.follows);}finally{await second.close();}
});
test('cancelled pending follow is uncertain, then reconciles a late commit without reversing the intended edge',async({page})=>{
 await page.clock.install();

 await setup(page);await page.evaluate(()=>{const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;w.holdProfileFollow=true;w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{if(r.method==='storage.commit'&&w.holdProfileFollow){await new Promise(resolve=>w.releaseProfileFollow=()=>{w.holdProfileFollow=false;resolve(null);});}return base(r);};});
 await page.getByTestId('profile.follow').click();await expect.poll(()=>page.evaluate(()=>typeof (window as any).releaseProfileFollow)).toBe('function');await expirePendingOperation(page);await expect(page.getByTestId('profile.follow')).toBeDisabled();await page.evaluate(()=>(window as any).releaseProfileFollow());await page.getByRole('button',{name: en["feedback.checkSaved"],exact:true}).click();await expect(page.getByTestId('profile.follow')).toHaveText(en['profile.public.followed']);expect((await documentState(page)).community.follows.filter((f:any)=>f.authorID===target)).toHaveLength(1);
});
const originalPanels=JSON.parse(readFileSync(new URL('../../docs/verification/p4f-connections/ui/design/hero-panel-derivation.json',import.meta.url),'utf8')) as {role:string;originalPlateTop:number}[];
for(const original of originalPanels)for(const [width,language] of [[375,'en'],[320,'th']] as const)test(`original ${original.role} hero ${width} ${language}: full portrait, source SVG plate and safe header anchors`,async({page})=>{
 const id=({Sunny:'sunny',Rain:'rain',Moon:'moon_dreamer',Cloud:'cloud_friend'} as Record<string,string>)[original.role]!;
 await setup(page,width,language,seed.accounts[0]!.id,d=>{d.accounts[0].avatarID=id;});
 const back=(await page.locator('.profile-toolbar>.touch-button').first().locator('img').boundingBox())!;
 expect(back.x).toBeCloseTo(15,0);expect(back.y).toBeCloseTo(width===375?53:29,0);
 const picture=page.locator('.profile-hero-art');await expect.poll(()=>picture.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
 const image=await picture.boundingBox(),hero=(await page.getByTestId('profile.hero').boundingBox())!;expect(image!.y).toBeCloseTo(width===375?54:30,0);expect(image!.y).toBeGreaterThanOrEqual(width===375?44:20);
 const plate=await page.getByTestId('profile.hero').evaluate(el=>parseFloat(getComputedStyle(el,'::before').top));expect(plate).toBeCloseTo(original.originalPlateTop*(width-30)/345,0);
 const title=(await page.getByTestId('profile.name').boundingBox())!;expect(title.y).toBeGreaterThanOrEqual(hero.y+plate);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`${directory}/${width}-${language}-${original.role.toLowerCase()}-hero.png`});
});

test('failed relationship data is shown as unknown on Me rather than fabricated zero counts',async({page})=>{
 await setup(page,375,'en',target,d=>{d.community.follows=[{userID:d.accounts[0].id,authorID:42}];});await page.getByTestId('navigation.back').click();await page.getByTestId('tab.me').click();const stats=page.locator('.profile-stats strong');await expect(stats.nth(1)).toHaveText('—');await expect(stats.nth(2)).toHaveText('—');expect((await documentState(page)).community.follows[0].authorID).toBe(42);
});

test('profile modal keeps a visible purple focus indicator instead of the system blue frame',async({page})=>{
 await setup(page,375,'th');await page.getByTestId('profile.video').click();const action=page.getByTestId('profile.mutual.close');await page.keyboard.press('Tab');await expect(action).toBeFocused();expect(await action.evaluate(el=>el.matches(':focus-visible'))).toBe(true);await expect(action).toHaveCSS('outline-color','rgb(119, 86, 246)');await expect(action).toHaveCSS('outline-width','2px');await expect(action).toHaveCSS('outline-style','solid');await page.screenshot({path:`${directory}/375-th-purple-focus.png`});
});
