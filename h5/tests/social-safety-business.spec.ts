import {test,expect} from '@playwright/test';
import {BusinessRuntime} from '../src/business/runtime';
import {MemoryPlatform} from './memory-platform';
import {nativeDate} from '../src/business/rules';
import auth from '../src/data/local-auth.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import fixture from './fixtures/social-safety.json' with {type:'json'};
async function setup(){
 const platform=new MemoryPlatform(auth),runtime=new BusinessRuntime(platform.call,auth,platform.clock);let state=await runtime.execute('bootstrap');
 const call=async(method:string,params:any={})=>state=await runtime.execute(method,params,state.account?.id??null);
 await call('consent',{accepted:true});await call('login',auth);const a=state.account!.id;await call('logout');
 await call('registration.begin',{email:qa.newEmail,password:qa.password});await call('registration.verify',{code:qa.verificationCode});await call('registration.profile',{nickname:qa.nickname,avatarID:'sunny',adult:true});await call('registration.mood',{mood:'sunny'});await call('registration.finish');const b=state.account!.id;
 const switchTo=async(id:string)=>{await call('logout');await call('login',id===a?auth:{email:qa.newEmail,password:qa.password});};
 const c=platform.document.community!,date=nativeDate(platform.time);
 for(const [id,authorID,body] of [[fixture.postA,a,fixture.bodyA],[fixture.postB,b,fixture.bodyB]])c.posts.push({id:id!,authorID:authorID!,body:{en:body!,th:body!},mood:'sunny',createdAt:date,photoAssets:[],poll:{question:{en:'Read or walk?',th:'Read or walk?'},options:[{en:'Read',th:'Read'},{en:'Walk',th:'Walk'}],closesAt:nativeDate(platform.time+86400000)}});
 c.replies.push({id:fixture.replyA,postID:fixture.postB,authorID:a,body:{en:fixture.bodyA,th:fixture.bodyA},createdAt:date},{id:fixture.replyB,postID:fixture.postA,authorID:b,body:{en:fixture.bodyB,th:fixture.bodyB},createdAt:date});
 c.follows.push({userID:a,authorID:b},{userID:b,authorID:a});c.likes.push({postID:fixture.postB,userID:a});c.votes.push({postID:fixture.postB,userID:a,option:1});
 await switchTo(a);
 const report=(extra:any={})=>({submissionID:fixture.submissionID,target:{kind:'post',id:fixture.postB},reasonID:fixture.reasonID,details:fixture.details,alsoBlock:false,...extra});
 return {platform,runtime,call,a,b,switchTo,report,state:()=>state};
}
test('report binds the actual target author and stays private, with no implicit block',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document.community!.follows);
 await s.call('safety.report',s.report({target:{kind:'post',id:fixture.postB,userID:s.a},details:'  '+fixture.details+'  '}));
 const reports=s.state().safety!.reports;expect(reports).toHaveLength(1);expect(reports[0]!.target).toEqual({kind:'post',id:fixture.postB,userID:s.b});expect(reports[0]!.details).toBe(fixture.details);expect(s.state().safety!.blockedUsers).toHaveLength(0);expect(s.platform.document.community!.follows).toEqual(before);
 await s.switchTo(s.b);expect(s.state().safety!.reports).toHaveLength(0);const visible=await s.platform.call('storage.read',{});expect(JSON.stringify(visible)).not.toContain(fixture.details);
});
test('report and optional block fail atomically and retry once without losing old interactions',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document),p=s.report({alsoBlock:true}),rooms=s.state().rooms;
 s.platform.failWrite=true;await expect(s.call('safety.report',p)).rejects.toThrow();expect(s.platform.document).toEqual(before);
 s.platform.failWrite=false;await s.call('safety.report',p);await s.call('safety.report',p);expect(s.state().safety!.reports).toHaveLength(1);expect(s.state().safety!.blockedUsers.map(x=>x.id)).toEqual([s.b]);
 expect(s.platform.document.community!.follows.some(f=>(f.userID===s.a&&f.authorID===s.b)||(f.userID===s.b&&f.authorID===s.a))).toBe(false);
 expect(s.platform.document.community!.likes).toEqual(before.community!.likes);expect(s.platform.document.community!.votes).toEqual(before.community!.votes);expect(s.state().rooms).toEqual(rooms);
});
test('either direction hides posts and replies and rejects new direct interactions',async()=>{
 const s=await setup();await s.call('safety.block',{userID:s.b});expect(s.state().posts.some(p=>p.id===fixture.postB)).toBe(false);expect(s.state().posts.find(p=>p.id===fixture.postA)!.replies).toHaveLength(0);
 await s.switchTo(s.b);expect(s.state().safety!.blockedUsers).toHaveLength(0);expect(s.state().posts.some(p=>p.id===fixture.postA)).toBe(false);expect(s.state().posts.find(p=>p.id===fixture.postB)!.replies).toHaveLength(0);
 for(const method of ['moment.like','moment.vote','moment.reply','moment.draft'])await expect(s.call(method,{postID:fixture.postA,option:0,submissionID:fixture.submissionID,text:fixture.details})).rejects.toThrow('safety.unavailable');
});
test('unblock removes only the current edge, never restores old follows or votes',async()=>{
 const s=await setup();await s.call('safety.block',{userID:s.b});await s.switchTo(s.b);await s.call('safety.block',{userID:s.a});await s.switchTo(s.a);await s.call('safety.unblock',{userID:s.b});
 expect(s.state().safety!.blockedUsers).toHaveLength(0);expect(s.state().posts.some(p=>p.id===fixture.postB)).toBe(false);
 await s.switchTo(s.b);await s.call('safety.unblock',{userID:s.a});expect(s.state().posts.some(p=>p.id===fixture.postA)).toBe(true);expect(s.state().posts.find(p=>p.id===fixture.postB)!.counts).toEqual([0,1]);expect(s.platform.document.community!.follows.filter(f=>[s.a,s.b].includes(f.userID)&&[s.a,s.b].includes(f.authorID))).toHaveLength(0);
});
test('concurrent identical submissions are idempotent; changing the reason or details is rejected',async()=>{
 const s=await setup(),p=s.report();await Promise.all([s.call('safety.report',p),s.call('safety.report',p)]);
 for(const next of [{...p,details:fixture.detailsTH},{...p,reasonID:'spam'},{...p,alsoBlock:true}])await expect(s.call('safety.report',next)).rejects.toThrow('safety.conflictingSubmission');
 expect(s.state().safety!.reports).toHaveLength(1);expect(s.platform.document.socialSafetyByAccount![s.a]!.blocks).toHaveLength(0);
});
test('own account, absent targets, invalid reason, nonboolean block and oversized transport input cannot write',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document);
 const invalid=[s.report({target:{kind:'user',id:s.a}}),s.report({target:{kind:'post',id:fixture.foreignUserID}}),s.report({reasonID:'unknown'}),s.report({alsoBlock:1}),s.report({details:'x'.repeat(5001)})];
 for(const p of invalid){await expect(s.call('safety.report',p)).rejects.toThrow();expect(s.platform.document).toEqual(before);}
 await expect(s.call('safety.block',{userID:s.a})).rejects.toThrow('safety.self');await expect(s.call('safety.block',{userID:fixture.foreignUserID})).rejects.toThrow('safety.unavailable');
});
test('reply target uses its stable author and keeps the parent post binding',async()=>{
 const s=await setup();await s.call('safety.report',s.report({target:{kind:'reply',id:fixture.replyB}}));expect(s.state().safety!.reports[0]!.target).toEqual({kind:'reply',id:fixture.replyB,userID:s.b,postID:fixture.postA});
});
test('demo identities can be blocked and cold recovery never initializes other account state',async()=>{
 const s=await setup(),demo=s.platform.document.community!.authors[0]!,before=structuredClone(s.platform.document.accounts);await Promise.all([s.call('safety.block',{userID:demo.id}),s.call('safety.block',{userID:demo.id})]);
 const cold=await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('bootstrap');expect(cold.safety!.blockedUsers.map(x=>x.id)).toEqual([demo.id]);expect(cold.posts.every(p=>p.authorID!==demo.id)).toBe(true);expect(s.platform.document.accounts).toEqual(before);
});
test('language changes only safety display, preserving report IDs and user-entered text',async()=>{
 const s=await setup();await s.call('safety.report',s.report({details:fixture.detailsTH}));const before=structuredClone(s.platform.document.socialSafetyByAccount);await s.call('language',{language:'th'});expect(s.platform.document.socialSafetyByAccount).toEqual(before);expect(s.state().safety!.reports[0]!.reasonID).toBe(fixture.reasonID);expect(s.state().safety!.reports[0]!.details).toBe(fixture.detailsTH);
});
test('native JSON property reordering does not turn a saved report retry into a conflict',async()=>{
 const s=await setup(),p=s.report({alsoBlock:true});await s.call('safety.report',p);const saved=s.platform.document.socialSafetyByAccount![s.a]!.reports[0]!;
 saved.target={userID:saved.target.userID,id:saved.target.id,kind:saved.target.kind};await s.call('safety.report',p);expect(s.state().safety!.reports).toHaveLength(1);expect(s.state().safety!.blockedUsers).toHaveLength(1);
});
test('an already cancelled intent cannot create a report or block',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document),controller=new AbortController();controller.abort();await expect(s.runtime.execute('safety.report',s.report({alsoBlock:true}),s.a,controller.signal)).rejects.toThrow();expect(s.platform.document).toEqual(before);
});

test('聊天室举报按房间归属，重试幂等，禁止拉黑及套用用户举报理由', async () => {
 const s = await setup();
 const room = s.platform.document.roomDirectory!.rooms[0]!;
 const input = s.report({target:{kind:'room',id:room.id},reasonID:'room_spam'});
 const before = structuredClone(s.platform.document);
 for (const invalid of [
  {...input,alsoBlock:true}, {...input,reasonID:'fake_profile'},
  {...input,target:{kind:'room',id:s.b}}, {...input,target:{kind:'user',id:s.b}},
 ]) {
  await expect(s.call('safety.report',invalid)).rejects.toThrow();
  expect(s.platform.document).toEqual(before);
 }
 await s.call('safety.report',input);
 await s.call('safety.report',input);
 expect(s.state().safety!.reports).toHaveLength(1);
 expect(s.state().safety!.reports[0]!.target).toEqual({kind:'room',id:room.id});
 expect(s.state().safety!.blockedUsers).toEqual([]);
 expect(s.platform.document.roomDirectory).toEqual(before.roomDirectory);
 expect(s.platform.document.community).toEqual(before.community);
 expect(s.platform.document.roomChats).toEqual(before.roomChats);
 await s.switchTo(s.b);
 expect(s.state().safety!.reports).toEqual([]);
});

test('拉黑与返回原子提交，跨 Tab 只清理受限页面，重复拉黑不会多退一层', async () => {
 const s = await setup();
 await s.call('navigation.save', {
   selectedTab:'plaza', directory:'room', feed:'following', circleLimit:16,
   offsets:{plaza:88}, search:{home:'cloud'},
   stacks:{
     plaza:[{page:'moment', id:fixture.postA}, {page:'profile', id:s.b}],
     home:[{page:'moment', id:fixture.postB}, {page:'report', id:fixture.submissionID, targetKind:'reply', targetID:fixture.replyB}],
     me:[{page:'settings'}]
   }
 });
 const before = structuredClone(s.platform.document);
 s.platform.failWrite = true;
 await expect(s.call('safety.block', {userID:s.b})).rejects.toThrow();
 expect(s.platform.document).toEqual(before);
 s.platform.failWrite = false;
 await s.call('safety.block', {userID:s.b});
 const saved = s.state().navigation;
 expect(saved).toMatchObject({
   selectedTab:'plaza', feed:'following', circleLimit:16, offsets:{plaza:88}, search:{home:'cloud'},
   stacks:{plaza:[{page:'moment',id:fixture.postA}], home:[], me:[{page:'settings'}]}
 });
 await s.call('safety.block', {userID:s.b});
 expect(s.state().navigation).toEqual(saved);
});
