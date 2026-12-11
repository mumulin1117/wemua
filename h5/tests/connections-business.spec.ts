import { test, expect } from '@playwright/test';
import { BusinessRuntime } from '../src/business/runtime';
import { MemoryPlatform } from './memory-platform';
import { applyAccountRemoval, planAccountRemoval } from '../src/business/accountRemoval';
import auth from '../src/data/local-auth.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import safety from './fixtures/social-safety.json' with {type:'json'};
async function setup() {
  const platform=new MemoryPlatform(auth),runtime=new BusinessRuntime(platform.call,auth,platform.clock);
  let state=await runtime.execute('bootstrap');
  const call=async(method:string,p:any={})=>state=await runtime.execute(method,p,state.account?.id??null);
  await call('consent',{accepted:true});await call('login',auth);const a=state.account!.id;
  await call('logout');await call('registration.begin',{email:qa.newEmail,password:qa.password});await call('registration.verify',{code:qa.verificationCode});
  await call('registration.profile',{nickname:qa.nickname,avatarID:'sunny',adult:true});await call('registration.mood',{mood:'rainy'});await call('registration.finish');const b=state.account!.id;
  const login=async(id:string)=>{await call('logout');await call('login',id===a?auth:{email:qa.newEmail,password:qa.password});};
  await login(a);
  return {platform,runtime,call,a,b,login,state:()=>state,profile:(id:string)=>state.profiles!.find(p=>p.id===id)!,follow:(userID:string,following=true)=>call('connections.follow',{userID,following})};
}
test('desired follow is one-way, concurrent retries do not toggle, no-op does not write, and Following reads same relation',async()=>{
  const s=await setup(),demo=s.platform.document.community!.authors[0]!.id,before=structuredClone(s.platform.document);
  await Promise.all([s.follow(demo.toLowerCase()),s.follow(demo)]);
  expect(s.platform.document.community!.follows).toEqual([{userID:s.a,authorID:demo}]);expect(s.profile(demo)).toMatchObject({following:true,followedBy:false,mutual:false,followerCount:1});
  expect(s.state().posts.filter(p=>p.authorID===demo).every(p=>p.following)).toBe(true);
  const revision=s.platform.revision;await s.follow(demo);expect(s.platform.revision).toBe(revision);
  for(const key of ['roomChats','roomDirectory','moodRecords','publishingByAccount','accounts'] as const)expect(s.platform.document[key]).toEqual(before[key]);
});
test('real A/B mutual is derived from two actual edges; unfollow removes only current direction',async()=>{
  const s=await setup();await s.follow(s.b);expect(s.profile(s.b).mutual).toBe(false);
  await s.login(s.b);expect(s.profile(s.a)).toMatchObject({following:false,followedBy:true,mutual:false});await s.follow(s.a);expect(s.profile(s.a).mutual).toBe(true);
  await s.follow(s.a,false);expect(s.profile(s.a)).toMatchObject({following:false,followedBy:true,mutual:false});
  await s.login(s.a);expect(s.profile(s.b)).toMatchObject({following:true,followedBy:false,mutual:false});
});
test('cold runtime and language changes preserve edges and stable profile IDs without creating other data',async()=>{
  const s=await setup();await s.follow(s.b);const before=structuredClone(s.platform.document.community!.follows);
  const en=await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('bootstrap');
  expect(en.profiles!.find(p=>p.id===s.b)!.following).toBe(true);await s.call('language',{language:'th'});
  expect(s.state().profiles!.map(p=>p.id)).toEqual(en.profiles!.map(p=>p.id));expect(s.platform.document.community!.follows).toEqual(before);
  expect(s.profile(s.b).name).toBe(qa.nickname);
});
test('commit failure retains relation and counters; same desired retry saves once',async()=>{
  const s=await setup(),before=structuredClone(s.platform.document);s.platform.failWrite=true;
  await expect(s.follow(s.b)).rejects.toThrow();expect(s.platform.document).toEqual(before);expect(s.profile(s.b).following).toBe(false);
  s.platform.failWrite=false;await s.follow(s.b);s.platform.failWrite=true;await expect(s.follow(s.b,false)).rejects.toThrow();expect(s.platform.document.community!.follows).toEqual([{userID:s.a,authorID:s.b}]);
  s.platform.failWrite=false;await s.follow(s.b,false);expect(s.profile(s.b).following).toBe(false);
});
test('self, absent users, nonboolean or extra fields and stale account cannot create follows',async()=>{
  const s=await setup(),before=structuredClone(s.platform.document);
  for(const p of [{userID:s.a,following:true},{userID:safety.foreignUserID,following:true},{userID:s.b,following:'true'},{userID:s.b,following:true,authorID:s.a},{userID:'not-an-id',following:true}])await expect(s.call('connections.follow',p)).rejects.toThrow();
  await expect(s.runtime.execute('connections.follow',{userID:s.b,following:true},s.b)).rejects.toThrow('h5.staleAccount');expect(s.platform.document).toEqual(before);
});
test('either block direction hides profile and rejects follow; unblock does not restore follows',async()=>{
  const s=await setup();await s.follow(s.b);await s.login(s.b);await s.follow(s.a);await s.call('safety.block',{userID:s.a});
  expect(s.profile(s.a)).toBeUndefined();await expect(s.follow(s.a)).rejects.toThrow('connections.unavailable');
  await s.login(s.a);expect(s.profile(s.b)).toBeUndefined();await expect(s.follow(s.b)).rejects.toThrow('connections.unavailable');
  await s.login(s.b);await s.call('safety.unblock',{userID:s.a});expect(s.profile(s.a)).toMatchObject({following:false,followedBy:false,mutual:false});
  expect(s.platform.document.community!.follows).toEqual([]);
});
test('public connection DTO cannot export account secrets, private weather/test answers, draft or demo extras',async()=>{
  const s=await setup();const d=s.platform.document;const demo=d.community!.authors[0]!;
  (demo.name as any).private='DO_NOT_EXPORT';await s.call('bootstrap');
  const value=JSON.stringify(s.state().profiles);for(const word of [qa.newEmail,'credentialRef','firstMood','timeZoneID','mindRecords','DO_NOT_EXPORT','password','adultDeclaration','starterCharacterIDs'])expect(value).not.toContain(word);
  expect(s.profile(s.b)).toMatchObject({name:qa.nickname,characterID:'sunny',avatar:'AvatarSunny'});
});
test('same nickname never collapses stable identities, actual account overrides matching demo identity',async()=>{
  const s=await setup(),account=s.platform.document.accounts.find(a=>a.id===s.b)!;account.nickname=s.platform.document.accounts.find(a=>a.id===s.a)!.nickname;
  s.platform.document.community!.authors.push({id:s.b,name:{en:'Wrong demo',th:'Wrong demo'},avatarAsset:'AvatarMoon',characterID:'moon_dreamer'});
  await s.call('bootstrap');expect(s.profile(s.b).avatar).toBe('AvatarSunny');expect(s.profile(s.b).name).toBe(s.profile(s.a).name);expect(s.state().profiles!.filter(p=>p.id===s.b)).toHaveLength(1);
  await s.follow(s.b);expect(s.profile(s.b).following).toBe(true);expect(s.profile(s.a).following).toBe(false);
});
test('duplicate legacy edges count once; foreign, deleted and self edges do not fabricate visible profile statistics',async()=>{
  const s=await setup();s.platform.document.community!.follows=[{userID:s.a,authorID:s.b},{userID:s.a,authorID:s.b},{userID:s.a,authorID:s.a},{userID:safety.foreignUserID,authorID:s.b}];await s.call('bootstrap');
  expect(s.profile(s.b).followerCount).toBe(1);expect(s.profile(s.a).followingCount).toBe(1);await s.follow(s.b);expect(s.platform.document.community!.follows.filter(e=>e.userID===s.a&&e.authorID===s.b)).toHaveLength(1);
});
test('malformed relation fails feature locally, remains intact and cannot be silently reseeded',async()=>{
  const s=await setup();(s.platform.document.community!.follows as any)=[{userID:s.a,authorID:42}];const before=structuredClone(s.platform.document);await s.call('bootstrap');
  expect(s.state().account!.id).toBe(s.a);expect(s.state().profileError).toBe(true);expect(s.state().profiles).toEqual([]);
  await expect(s.follow(s.b)).rejects.toThrow('connections.loadFailed');expect(s.platform.document).toEqual(before);
});
test('account removal clears both relationship directions and retains unrelated edges',async()=>{
  const s=await setup(),demo=s.platform.document.community!.authors[0]!.id;await s.follow(s.b);await s.login(s.b);await s.follow(s.a);await s.follow(demo);
  const owner=s.platform.document.accounts.find(a=>a.id===s.a)!;const next=applyAccountRemoval(s.platform.document,planAccountRemoval([s.platform.document],owner));
  expect(next.community!.follows).toEqual([{userID:s.b,authorID:demo}]);expect(next.accounts.some(a=>a.id===s.a)).toBe(false);expect(next.accounts.some(a=>a.id===s.b)).toBe(true);
});

test('legacy identity catalogue missing demo speakers cannot seed phantom room messages or reset existing authors',async()=>{
  const s=await setup();s.platform.document.community!.authors=[];delete s.platform.document.roomChats;const before=structuredClone(s.platform.document.community);
  await s.call('bootstrap');expect(s.platform.document.roomChats!.messages).toEqual([]);expect(s.platform.document.community).toEqual(before);
});

test('legacy demo speaker colliding with a real account never seeds a message impersonating that account',async()=>{
  const s=await setup(),demo=s.platform.document.community!.authors[0]!.id;
  s.platform.document.accounts.find(a=>a.id===s.b)!.id=demo;delete s.platform.document.roomChats;
  await s.call('bootstrap');expect(s.platform.document.roomChats!.messages.some(m=>m.authorID===demo)).toBe(false);
  expect(s.profile(demo).name).toBe(qa.nickname);
});
test('video entry rechecks actual two-way edges and never creates a local or remote call result',async()=>{
  const s=await setup();await s.follow(s.b);
  let before=structuredClone(s.platform.document);await expect(s.call('connections.video',{userID:s.b})).rejects.toThrow('connections.mutualRequired');expect(s.platform.document).toEqual(before);
  await s.login(s.b);await s.follow(s.a);before=structuredClone(s.platform.document);
  await s.call('connections.video',{userID:s.a});expect(s.platform.document).toEqual(before);
  await s.call('safety.block',{userID:s.a});await expect(s.call('connections.video',{userID:s.a})).rejects.toThrow('connections.unavailable');
  await s.login(s.a);await expect(s.call('connections.video',{userID:s.b})).rejects.toThrow('connections.unavailable');
});
test('demo public biography is independent of private account interests, mood and test records',async()=>{
  const s=await setup(),demo=s.platform.document.community!.authors[1]!.id;
  expect(s.profile(demo).bio?.en).toContain('small joys');expect(s.profile(demo).interestIDs).toContain('quiet_walks');
  const account=s.platform.document.accounts.find(a=>a.id===s.b)!;account.interestIDs=['music'];account.firstMood='rainy';
  await s.call('bootstrap');expect(s.profile(s.b).bio).toBeNull();expect(s.profile(s.b).interestIDs).toEqual([]);
  const ids=s.profile(demo).interestIDs;await s.call('language',{language:'th'});expect(s.profile(demo).interestIDs).toEqual(ids);expect(s.profile(demo).bio?.th).toBeTruthy();
});
