import { test, expect, type Page } from '@playwright/test';
import { chatFixture } from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};

async function setup(page: Page, width=375, language='en', route='plaza', saved?:any, appLaunch=false) {
 const doc:any=structuredClone(saved??seed),owner=doc.accounts[0].id;
 if(!saved) {
  doc.community.posts=Array.from({length:35},(_,index)=>({
   id:`E8E00000-0000-4000-8000-${(index+1).toString().padStart(12,'0')}`,authorID:owner,
   createdAt:(Date.now()-978307200000)/1000-index,
   body:{en:`Paged moment ${index+1}. A small moment under our shared sky.`,th:`โพสต์ที่ ${index+1} ช่วงเวลาเล็ก ๆ ใต้ท้องฟ้าเดียวกัน`},
   mood:['sunny','cloudy','rainy','quiet'][index%4],photoAssets:[],
  }));
  doc.community.likes=[];doc.community.replies=[];doc.community.votes=[];
  doc.h5NavigationByAccount={[owner]:{selectedTab:route,directory:'room',feed:'forYou',stacks:{},offsets:{},search:{}}};
 }
 await chatFixture(page,width,language,doc,async()=>{
  await page.addInitScript(()=>{
   const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;
   w.listReadCount=0;
   w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{
    if(r.method==='storage.read'){
     w.listReadCount++;
     if(w.holdListRead){w.holdListRead=false;await new Promise<void>(resolve=>{w.releaseListRead=resolve;});}
     if(w.failListRead){w.failListRead=false;return {id:r.id,ok:false,error:{code:'fixture',messageKey:'load.failed'}};}
    }
    if(r.method==='storage.commit'&&w.failListPageSave){
     const document=r.params.document,owner=document.session?.userID;
     if(document.h5NavigationByAccount?.[owner]?.circleLimit===16){w.failListPageSave=false;return {id:r.id,ok:false,error:{code:'fixture',messageKey:'save.failed'}};}
    }
    return base(r);
   };
  });
 }, appLaunch);
}
async function pull(page:Page, end='pointerup', distance=150) {
 // iOS 返回动画中旧页暂留在 DOM，只向当前可交互的列表派发手势。
 await page.locator('.main-page:not([inert], [inert] *)').evaluate((element,{end,distance})=>{
  element.scrollTop=0;
  element.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:99,pointerType:'mouse',isPrimary:true,button:0,clientX:80,clientY:140}));
  window.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerId:99,pointerType:'mouse',isPrimary:true,clientX:80,clientY:140+distance}));
  const target=end==='lostpointercapture'?element:window;
  target.dispatchEvent(new PointerEvent(end,{bubbles:true,pointerId:99,pointerType:'mouse',isPrimary:true,clientX:80,clientY:140+distance}));
 },{end,distance});
}
const raw=(page:Page)=>page.evaluate(()=>(window as any).chatDocument);

test('慢读取期间保留内容，超过 350 毫秒后成功即结束，正常追加只等待 250 毫秒', async ({page}, info) => {
 await setup(page);
 const cards=page.locator('.post-list .moment-card');
 await expect(cards).toHaveCount(8);
 await expect(page.getByTestId('list.refresh')).toHaveCount(0);
 const time=new Date();
 await page.clock.install({time});
 await page.clock.pauseAt(new Date(time.getTime()+1000));
 await page.evaluate(()=>(window as any).holdListRead=true);
 await pull(page);
 await page.clock.runFor(2000);
 await expect(cards).toHaveCount(8);
 await expect(page.getByTestId('list.pull')).toBeVisible();
 await expect(page.getByTestId('feedback.loading')).toHaveCount(0);
 await page.screenshot({path:info.outputPath('local-refresh.png')});
 await page.evaluate(()=>(window as any).releaseListRead());
 await expect(page.getByTestId('circle.loadMore')).toBeEnabled();
 await page.getByTestId('circle.loadMore').evaluate((b:HTMLButtonElement)=>b.click());
 await page.clock.runFor(240);
 await expect(cards).toHaveCount(8);
 await expect(page.getByTestId('circle.pagination')).toHaveAttribute('aria-busy','true');
 await page.clock.runFor(15);
 await expect(cards).toHaveCount(16);
 await expect(page.getByTestId('feedback.loading')).toHaveCount(0);
});

for(const language of ['en','th']) for(const width of [320,375,390,430]) {
 test(`${language} ${width}: Circle 8条、上拉8条、返回及冷恢复、下拉重置、消息刷新`,async({page},info)=>{
  await setup(page,width,language);
  const cards=page.locator('.post-list .moment-card');await expect(cards).toHaveCount(8);
  const refreshLabel = (language === 'th' ? th : en)['list.refresh'];
  await expect(page.getByRole('button', {name:refreshLabel, exact:true})).toHaveCount(0);
  const before=await raw(page);
  // 真实滚动到末端，使用用户输入标志排除初始布局恢复造成的自动连页。
  await page.locator('.main-page').dispatchEvent('wheel',{deltaY:500});
  await page.locator('.main-page').evaluate(el=>el.scrollTop=el.scrollHeight);
  await expect(cards).toHaveCount(16);
  expect(new Set(await cards.locator('[data-testid^="moment.open."]').evaluateAll(elements=>elements.map(el=>el.getAttribute('data-testid')))).size).toBe(16);
  await page.getByTestId('moment.open.E8E00000-0000-4000-8000-000000000010').click();
  await expect(page.getByTestId('moment.reply')).toBeVisible();await page.getByTestId('navigation.back').click();
  await expect(cards).toHaveCount(16);
  const saved=await raw(page);
  const other=await page.context().newPage();await setup(other,width,language,'plaza',saved,true);
  await expect(other.getByTestId('home.weather')).toBeVisible();
  await other.getByTestId('tab.plaza').click();
  await expect(other.locator('.post-list .moment-card')).toHaveCount(16);await other.close();
  await pull(page);await expect(cards).toHaveCount(8);
  await expect(page.getByTestId('list.pull')).toHaveCount(0);
  await expect.poll(()=>page.locator('.main-page').evaluate(el=>el.scrollTop)).toBe(0);
  await page.screenshot({path:info.outputPath('circle-refreshed.png')});
  await page.getByTestId('tab.messages').click();await expect(page.getByTestId('messages.screen')).toBeVisible();
  await expect(page.getByTestId('list.refresh')).toHaveCount(0);
  const reads=await page.evaluate(()=>(window as any).listReadCount);
  await pull(page);await expect.poll(()=>page.evaluate(()=>(window as any).listReadCount)).toBeGreaterThan(reads);
  await expect(page.getByTestId('list.pull')).toHaveCount(0);
  const after=await raw(page);
  for(const key of ['community','accounts','moodRecords','directMessages','directByAccount','roomChats','roomChatByAccount'])expect(after[key]).toEqual(before[key]);
  await page.screenshot({path:info.outputPath('messages-refreshed.png')});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 });
}

test('加载失败不追加、刷新失败不清空，重试成功；最后一页不重复读取',async({page})=>{
 await setup(page);const cards=page.locator('.post-list .moment-card');await expect(cards).toHaveCount(8);
 await page.evaluate(()=>(window as any).failListRead=true);await page.getByTestId('circle.loadMore').click();
 await expect(cards).toHaveCount(8);await expect(page.getByTestId('circle.loadMore')).toHaveText(en['retry']);
 await page.getByTestId('circle.loadMore').click();await expect(cards).toHaveCount(16);
 await expect(page.getByTestId('circle.loadMore')).toBeEnabled();
 await page.evaluate(()=>(window as any).failListRead=true);await pull(page);
 await expect(page.getByTestId('list.retryRefresh')).toBeVisible();await expect(cards).toHaveCount(16);
 await page.getByTestId('list.retryRefresh').click();await expect(cards).toHaveCount(8);
 await page.evaluate(()=>(window as any).failListPageSave=true);await page.getByTestId('circle.loadMore').click();
 await expect(cards).toHaveCount(8);await expect(page.getByTestId('circle.loadMore')).toHaveText(en['retry']);
 for(const count of [16,24,32,35]){await page.getByTestId('circle.loadMore').click();await expect(cards).toHaveCount(count);}
 await expect(page.getByTestId('circle.exhausted')).toHaveText(en['list.noMore']);await expect(page.getByTestId('circle.loadMore')).toHaveCount(0);
});

test('短拉、指针取消、丢失捕获不刷新；触摸完成只读一次；离页清理',async({page})=>{
 await setup(page);await expect(page.locator('.moment-card')).toHaveCount(8);
 const before=await page.evaluate(()=>(window as any).listReadCount);
 await pull(page,'pointerup',45);await pull(page,'pointercancel');await pull(page,'lostpointercapture');
 await expect(page.getByTestId('list.pull')).toHaveCount(0);
 expect(await page.evaluate(()=>(window as any).listReadCount)).toBe(before);
 await page.evaluate(()=>(window as any).holdListRead=true);
 await page.locator('.main-page').evaluate(element=>{
  // 桌面WebKit不提供Touch构造器，这里只模拟同形事件字段；实际触摸另由XCUITest验证。
  const touch={identifier:7,target:element,clientX:80,clientY:140};
  const moved={...touch,clientY:300};
  for (const [name, touches, changedTouches] of [
   ['touchstart',[touch],[]],['touchmove',[moved],[]],['touchend',[],[moved]],
  ] as const) {
   const event=new Event(name,{bubbles:true,cancelable:true});
   Object.defineProperties(event,{touches:{value:touches},changedTouches:{value:changedTouches}});
   element.dispatchEvent(event);
  }
 });
 await expect(page.getByTestId('list.pull')).toHaveText(en['list.refreshing']);
 const started=await page.evaluate(()=>(window as any).listReadCount);
 await pull(page);expect(await page.evaluate(()=>(window as any).listReadCount)).toBe(started);
 await page.getByTestId('tab.messages').click({noWaitAfter:true});
 await page.evaluate(()=>(window as any).releaseListRead());
 await expect(page.getByTestId('messages.screen')).toBeVisible();await expect(page.getByTestId('list.pull')).toHaveCount(0);
});


test('消息刷新读取新消息但不标已读，不改草稿；失败保留现有会话',async({page})=>{
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id,other=doc.community.authors[1].id;
 const cid='E8D00000-0000-4000-8000-000000000001',first='E8D00000-0000-4000-8000-000000000002',second='E8D00000-0000-4000-8000-000000000003';
 const [leftUserID,rightUserID]=[owner,other].sort(),date=(Date.now()-978307200000)/1000;
 doc.h5NavigationByAccount={[owner]:{selectedTab:'messages',directory:'room',feed:'forYou',stacks:{},offsets:{},search:{}}};
 doc.directMessages={version:1,conversations:[{id:cid,leftUserID,rightUserID,createdAt:date-10}],messages:[
  {id:first,conversationID:cid,authorID:other,body:'First incoming moment.',createdAt:date-2},
  {id:second,conversationID:cid,authorID:other,body:'Second incoming moment.',createdAt:date-1},
 ]};
 doc.directByAccount={[owner]:{drafts:{[cid]:{text:'Keep my draft.',submissionID:'E8D00000-0000-4000-8000-000000000004'}},readIDs:{[cid]:[first]},dismissedPrompts:[]}};
 await setup(page,390,'en','messages',doc);
 await expect(page.getByTestId('unread.'+cid)).toHaveText('1');
 await page.evaluate(async({cid,other,date})=>{
  // 只在测试边界模拟另一成员保存消息；产品刷新本身不创建消息。
  const native=(window as any).webkit.messageHandlers.wemua.postMessage;
  const read=await native({id:crypto.randomUUID(),method:'storage.read',params:{}}),env=read.data;
  env.document.directMessages.messages.push({id:'E8D00000-0000-4000-8000-000000000005',conversationID:cid,authorID:other,body:'Newly saved incoming moment.',createdAt:date});
  await native({id:crypto.randomUUID(),method:'storage.commit',params:env});
 },{cid,other,date});
 const privateBefore=(await raw(page)).directByAccount;
 await pull(page);
 await expect(page.getByTestId('conversation.'+cid)).toContainText('Newly saved incoming moment.');
 await expect(page.getByTestId('unread.'+cid)).toHaveText('2');
 expect((await raw(page)).directByAccount).toEqual(privateBefore);
 // 收到新快照后，上一轮刷新仍可能在保存滚动位置；本次故障只注入到下一次读取。
 await expect(page.getByTestId('list.pull')).toHaveCount(0);
 await page.evaluate(()=>(window as any).failListRead=true);await pull(page);
 await expect(page.getByTestId('list.retryRefresh')).toBeVisible();
 await expect(page.getByTestId('unread.'+cid)).toHaveText('2');expect((await raw(page)).directByAccount).toEqual(privateBefore);
 await page.getByTestId('list.retryRefresh').click();
 await expect(page.getByTestId('list.pull')).toHaveCount(0);
 await expect(page.getByTestId('list.retryRefresh')).toHaveCount(0);
 await expect(page.getByTestId('conversation.'+cid)).toContainText('Newly saved incoming moment.');
});
