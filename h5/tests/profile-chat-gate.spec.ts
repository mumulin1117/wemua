import { test, expect, type Page } from '@playwright/test';
import { BusinessRuntime } from '../src/business/runtime';
import { MemoryPlatform } from './memory-platform';
import { chatFixture } from './chat-fixture';
import auth from '../src/data/local-auth.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
const target=seed.community.authors[1]!.id;
const conversationID='E8C00000-0000-4000-8000-000000000001';

async function business() {
 const platform=new MemoryPlatform(auth),runtime=new BusinessRuntime(platform.call,auth,platform.clock);
 let state=await runtime.execute('bootstrap');
 const call=async(method:string,p:any={})=>state=await runtime.execute(method,p,state.account?.id??null);
 await call('consent',{accepted:true});await call('login',auth);const a=state.account!.id;
 await call('logout');await call('registration.begin',{email:qa.newEmail,password:qa.password});await call('registration.verify',{code:qa.verificationCode});
 await call('registration.profile',{nickname:qa.nickname,avatarID:'sunny',adult:true});await call('registration.mood',{mood:'rainy'});await call('registration.finish');const b=state.account!.id;
 const login=async(id:string)=>{await call('logout');await call('login',id===a?auth:{email:qa.newEmail,password:qa.password});};
 await login(a);
 return {platform,runtime,call,a,b,login,state:()=>state};
}

test('主页Chat须双方真实互关；拒绝不写入，已有历史也须重查；Inbox历史保留',async()=>{
 const s=await business(),params={userID:s.b,conversationID};
 const unchanged=structuredClone(s.platform.document);await expect(s.call('direct.profileOpen',params)).rejects.toThrow('connections.mutualRequired');expect(s.platform.document).toEqual(unchanged);
 await s.call('connections.follow',{userID:s.b,following:true});
 const oneWay=structuredClone(s.platform.document);await expect(s.call('direct.profileOpen',params)).rejects.toThrow('connections.mutualRequired');expect(s.platform.document).toEqual(oneWay);
 await s.login(s.b);await s.call('connections.follow',{userID:s.a,following:true});await s.login(s.a);
 await s.call('direct.profileOpen',params);await s.call('direct.profileOpen',params);
 expect(s.platform.document.directMessages?.conversations).toHaveLength(1);expect(s.platform.document.directMessages?.messages).toHaveLength(0);
 await s.login(s.b);await s.call('connections.follow',{userID:s.a,following:false});await s.login(s.a);
 const old=structuredClone(s.platform.document);await expect(s.call('direct.profileOpen',params)).rejects.toThrow('connections.mutualRequired');expect(s.platform.document).toEqual(old);
 await s.call('direct.open',params);expect(s.platform.document).toEqual(old);
});

test('过时互关、双向限制、保存失败和重试均在业务层校验',async()=>{
 const s=await business();await s.call('connections.follow',{userID:s.b,following:true});await s.login(s.b);await s.call('connections.follow',{userID:s.a,following:true});await s.login(s.a);
 s.platform.failWrite=true;const before=structuredClone(s.platform.document);
 await expect(s.call('direct.profileOpen',{userID:s.b,conversationID})).rejects.toThrow('Injected write failure');expect(s.platform.document).toEqual(before);
 s.platform.failWrite=false;await s.call('direct.profileOpen',{userID:s.b,conversationID});
 await s.login(s.b);await s.call('safety.block',{userID:s.a});await s.login(s.a);
 await expect(s.call('direct.profileOpen',{userID:s.b,conversationID})).rejects.toThrow('connections.unavailable');
 expect(s.platform.document.directMessages?.conversations).toHaveLength(1);
});

async function setup(page:Page,width:number,language:string,mutual:boolean) {
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id;
 doc.community.follows=mutual?[{userID:owner,authorID:target},{userID:target,authorID:owner}]:[];
 doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'profile',id:target}]},offsets:{},search:{}}};
 await chatFixture(page,width,language,doc,async()=>{
  await page.addInitScript(()=>{
   const w=window as any,base=w.webkit.messageHandlers.wemua.postMessage;
   w.removeReverseFollow=async()=>{
    const reply=await base({id:crypto.randomUUID(),method:'storage.read',params:{}}),env=reply.data;
    const owner=env.document.session.userID;
    env.document.community.follows=env.document.community.follows.filter((row:any)=>row.authorID!==owner);
    await base({id:crypto.randomUUID(),method:'storage.commit',params:env});
   };
  });
 });
 await expect(page.getByTestId('profile.page')).toBeVisible();
}
for(const language of ['en','th']) for(const width of [320,375,390,430]) {
 test(`${language} ${width}: 非互关Chat弹窗，互关可进，失去互关立即拦截`,async({page},info)=>{
  const locale=language==='en'?en:th;
  await setup(page,width,language,false);
  await page.getByTestId('profile.chat').click();await expect(page.getByTestId('profile.mutual')).toBeVisible();
  await expect(page.getByTestId('profile.mutual')).toContainText(locale['profile.public.mutualChatDetail']);
  expect(await page.getByTestId('profile.chat').evaluate(el=>!!el.closest('[inert]'))).toBe(true);
  await page.screenshot({path:info.outputPath('chat-mutual-required.png')});
  await page.getByTestId('profile.mutual.close').click();await expect(page.getByTestId('profile.page')).toBeVisible();
  const other=await page.context().newPage();await setup(other,width,language,true);
  await other.getByTestId('profile.chat').click();await expect(other.getByTestId('direct.page')).toBeVisible();
  await other.getByTestId('direct.page').getByTestId('navigation.back').click();await expect(other.getByTestId('profile.page')).toBeVisible();
  await other.evaluate(()=>(window as any).removeReverseFollow());
  await other.getByTestId('profile.chat').click();await expect(other.getByTestId('profile.mutual')).toBeVisible();
  expect((await other.evaluate(()=>(window as any).chatDocument)).directMessages.conversations).toHaveLength(1);
  await other.close();
 });
}

test('分页范围按账号持久化，异常范围拒绝且不影响其他业务',async()=>{
 const s=await business(),navigation=s.state().navigation!;
 await s.call('navigation.save',{...navigation,selectedTab:'plaza',circleLimit:16});
 expect((await s.runtime.execute('bootstrap',{},s.a)).navigation?.circleLimit).toBe(16);
 for(const circleLimit of [0,7,9,-8,8.5,'8',1_000_008]) {
  const before=structuredClone(s.platform.document);
  await expect(s.call('navigation.save',{...navigation,circleLimit})).rejects.toThrow('h5.invalidRequest');
  expect(s.platform.document).toEqual(before);
 }
 await s.login(s.b);expect(s.state().navigation?.circleLimit).toBeUndefined();
 await s.login(s.a);expect(s.state().navigation?.circleLimit).toBeUndefined();
 expect(s.platform.document.h5NavigationByAccount?.[s.a]?.circleLimit).toBeUndefined();
});
