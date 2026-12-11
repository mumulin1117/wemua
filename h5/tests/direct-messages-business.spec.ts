import {test,expect} from '@playwright/test';
import {BusinessRuntime} from '../src/business/runtime';
import {MemoryPlatform} from './memory-platform';
import {applyAccountRemoval,planAccountRemoval} from '../src/business/accountRemoval';
import auth from '../src/data/local-auth.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import f from './fixtures/direct-messages.json' with {type:'json'};

async function setup(){
 const platform=new MemoryPlatform(auth),runtime=new BusinessRuntime(platform.call,auth,platform.clock);let state=await runtime.execute('bootstrap');
 const call=async(method:string,p:any={})=>state=await runtime.execute(method,p,state.account?.id??null);
 await call('consent',{accepted:true});await call('login',auth);const a=state.account!.id;
 const register=async(email:string,nickname:string)=>{await call('logout');await call('registration.begin',{email,password:qa.password});await call('registration.verify',{code:qa.verificationCode});await call('registration.profile',{nickname,avatarID:'sunny',adult:true});await call('registration.mood',{mood:'rainy'});await call('registration.finish');return state.account!.id;};
 const b=await register(qa.newEmail,qa.nickname),c=await register(f.thirdEmail,f.thirdName);
 const login=async(owner:string)=>{await call('logout');await call('login',owner===a?auth:{email:owner===b?qa.newEmail:f.thirdEmail,password:qa.password});};await login(a);
 const open=(userID:string,conversationID=f.conversationAB)=>call('direct.open',{userID,conversationID});
 const draft=(text:string,submissionID=f.messageA,conversationID=f.conversationAB)=>call('direct.draft',{conversationID,submissionID,text});
 const send=(text:string,submissionID=f.messageA,conversationID=f.conversationAB)=>call('direct.send',{conversationID,submissionID,text});
 return {platform,runtime,call,a,b,c,login,open,draft,send,state:()=>state,thread:(cid=f.conversationAB)=>state.direct!.conversations.find(c=>c.id===cid)!};
}
test('从空会话测试夹具显式打开私信只创建一个空会话',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document);expect(s.platform.document.directMessages).toBeUndefined();expect(s.state().direct).toEqual({conversations:[],unread:0});
 await s.open(s.b);expect(s.thread()).toMatchObject({messages:[],unread:0,draft:null});expect(s.platform.document.directByAccount).toBeUndefined();
 for(const key of ['accounts','community','roomChats','roomDirectory','moodRecords','publishingByAccount'] as const)expect(s.platform.document[key]).toEqual(before[key]);
});
test('the same pair shares its stable conversation ID from either account, duplicate opens do not write',async()=>{
 const s=await setup();await s.open(s.b);const revision=s.platform.revision;await Promise.all([s.open(s.b),s.open(s.b,f.alternativeID)]);expect(s.platform.revision).toBe(revision);
 await s.login(s.b);await s.open(s.a,f.alternativeID);expect(s.platform.document.directMessages!.conversations).toHaveLength(1);expect(s.thread().userID).toBe(s.a);expect(s.thread().id).toBe(f.conversationAB);
});
test('drafts are per participant and conversation, persisted without creating messages or unread',async()=>{
 const s=await setup();await s.open(s.b);await s.draft(f.privateA);await s.login(s.b);expect(s.thread().draft).toBeNull();await s.draft(f.privateB,f.messageB);
 expect(JSON.stringify(s.state().direct)).not.toContain(f.privateA);await s.login(s.a);expect(s.thread().draft?.text).toBe(f.privateA);expect(JSON.stringify(s.state().direct)).not.toContain(f.privateB);
 expect(s.platform.document.directMessages!.messages).toEqual([]);expect(s.state().direct!.unread).toBe(0);
});
test('saved message keeps original input, clears matching draft and updates only recipient unread',async()=>{
 const s=await setup();await s.open(s.b);await s.draft('  '+f.messageText+'  ');await s.send('  '+f.messageText+'  ');
 expect(s.thread()).toMatchObject({draft:null,unread:0,messages:[{id:f.messageA,body:f.messageText,own:true}]});await s.login(s.b);expect(s.thread().unread).toBe(1);expect(s.thread().messages[0]!.own).toBe(false);
 await s.call('language',{language:'th'});expect(s.thread().messages[0]!.body).toBe(f.messageText);
});
test('only supplied visible message IDs are read; repeats and empty/own ranges do not write',async()=>{
 const s=await setup();await s.open(s.b);await s.send(f.messageText);await s.send(f.replyText,f.nextMessage);await s.login(s.b);
 expect(s.thread().unread).toBe(2);await s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[f.messageA]});expect(s.thread().unread).toBe(1);
 const rev=s.platform.revision;await s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[f.messageA,f.messageA]});await s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[]});expect(s.platform.revision).toBe(rev);
 await expect(s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[f.messageC]})).rejects.toThrow('direct.invalid');expect(s.thread().unread).toBe(1);
});
test('C never sees AB bodies, IDs, drafts or unread and cannot address that conversation',async()=>{
 const s=await setup();await s.open(s.b);await s.send(f.messageText);await s.draft(f.privateA,f.nextMessage);await s.login(s.c);
 expect(s.state().direct).toEqual({conversations:[],unread:0});const read=await s.platform.call('storage.read',{});expect(JSON.stringify(read.document.directMessages)).not.toContain(f.conversationAB);expect(JSON.stringify(read.document)).not.toContain(f.privateA);
 for(const method of ['direct.send','direct.draft'])await expect(s.call(method,{conversationID:f.conversationAB,submissionID:f.messageC,text:f.thirdText})).rejects.toThrow('direct.missing');
 await expect(s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[f.messageA]})).rejects.toThrow('direct.missing');
});
test('different conversation saves preserve hidden pair and unrelated private state',async()=>{
 const s=await setup();await s.open(s.b);await s.send(f.messageText);await s.draft(f.privateA,f.nextMessage);const before=structuredClone(s.platform.document.directByAccount![s.a]);
 await s.login(s.b);await s.open(s.c,f.conversationBC);await s.send(f.thirdText,f.messageB,f.conversationBC);await s.login(s.c);expect(s.state().direct!.conversations.map(c=>c.id)).toEqual([f.conversationBC]);
 expect(s.platform.document.directMessages!.messages).toHaveLength(2);expect(s.platform.document.directByAccount![s.a]).toEqual(before);
});
test('failed write keeps old state and persisted draft; retry/concurrent replay commits one message',async()=>{
 const s=await setup();await s.open(s.b);await s.draft(f.privateA);const before=structuredClone(s.platform.document);s.platform.failWrite=true;
 await expect(s.send(f.messageText)).rejects.toThrow();expect(s.platform.document).toEqual(before);expect(s.thread().draft?.text).toBe(f.privateA);
 s.platform.failWrite=false;await Promise.all([s.send(f.messageText),s.send(f.messageText)]);expect(s.platform.document.directMessages!.messages).toHaveLength(1);const rev=s.platform.revision;await s.send(f.messageText);expect(s.platform.revision).toBe(rev);
});
test('unknown outcome after actual commit is reconciled by cold runtime and same submission ID',async()=>{
 const s=await setup();await s.open(s.b);await s.draft(f.messageText);let lost=true;
 const runtime=new BusinessRuntime(async(method,p,scope,signal)=>{const value=await s.platform.call(method,p);if(method==='storage.commit'&&lost){lost=false;throw new Error('Lost reply after save');}return value;},auth,s.platform.clock);
 await expect(runtime.execute('direct.send',{conversationID:f.conversationAB,submissionID:f.messageA,text:f.messageText},s.a)).rejects.toThrow('Lost reply');
 const cold=new BusinessRuntime(s.platform.call,auth,s.platform.clock);await cold.execute('bootstrap');await cold.execute('direct.send',{conversationID:f.conversationAB,submissionID:f.messageA,text:f.messageText},s.a);expect(s.platform.document.directMessages!.messages).toHaveLength(1);
});
test('same ID cannot change saved author, target or text, and old draft replay cannot replace next draft',async()=>{
 const s=await setup();await s.open(s.b);await s.send(f.messageText);await s.draft(f.privateA,f.nextMessage);const before=structuredClone(s.platform.document);
 await s.draft(f.messageText);expect(s.platform.document).toEqual(before);await expect(s.send(f.replyText)).rejects.toThrow('direct.conflictingSubmission');
 await s.open(s.c,f.conversationAC);await expect(s.send(f.messageText,f.messageA,f.conversationAC)).rejects.toThrow('direct.conflictingSubmission');
 await s.login(s.b);await expect(s.send(f.messageText)).rejects.toThrow('direct.conflictingSubmission');
});
test('either block preserves history/draft but disallows new send and unread; unblock restores capability without follow',async()=>{
 const s=await setup();await s.open(s.b);await s.send(f.messageText);await s.draft(f.privateA,f.nextMessage);await s.login(s.b);await s.send(f.replyText,f.messageB);await s.call('safety.block',{userID:s.a});
 expect(s.thread()).toBeUndefined();expect(s.platform.document.directMessages!.messages).toHaveLength(2);await expect(s.open(s.a,f.alternativeID)).rejects.toThrow('direct.unavailable');
 await expect(s.send(f.thirdText,f.messageC)).rejects.toThrow('direct.unavailable');await s.login(s.a);expect(s.thread()).toBeUndefined();expect(s.platform.document.directByAccount?.[s.a]?.drafts[f.conversationAB]?.text).toBe(f.privateA);
 await expect(s.send(f.thirdText,f.nextMessage)).rejects.toThrow('direct.unavailable');await s.send(f.messageText); // An already saved receipt is still a no-op.
 await s.login(s.b);await s.call('safety.unblock',{userID:s.a});expect(s.thread().available).toBe(true);expect(s.platform.document.community!.follows).toEqual([]);
});
test('self, nonexistent, extra fields, wrong input, invalid IDs and stale account are rejected atomically',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document);
 for(const p of [{userID:s.a,conversationID:f.conversationAB},{userID:f.messageC,conversationID:f.conversationAB},{userID:s.b,conversationID:'bad'},{userID:s.b,conversationID:f.conversationAB,authorID:s.a}])await expect(s.call('direct.open',p)).rejects.toThrow();expect(s.platform.document).toEqual(before);
 await s.open(s.b);for(const p of [{text:'',submissionID:f.messageA},{text:'x'.repeat(501),submissionID:f.messageA},{text:23,submissionID:f.messageA},{text:'hello',submissionID:'bad'},{text:'hello',submissionID:f.conversationAB}])await expect(s.call('direct.send',{conversationID:f.conversationAB,...p})).rejects.toThrow();
 await expect(s.runtime.execute('direct.send',{conversationID:f.conversationAB,submissionID:f.messageA,text:f.messageText},s.b)).rejects.toThrow('h5.staleAccount');expect(s.platform.document.directMessages!.messages).toEqual([]);
});
test('500 visible graphemes are accepted; 5000 draft limit does not change delivery limit',async()=>{
 const s=await setup();await s.open(s.b);const grapheme='👨‍👩‍👧‍👦';await s.draft(grapheme.repeat(501));await expect(s.send(grapheme.repeat(501))).rejects.toThrow('direct.textInvalid');await s.send(grapheme.repeat(500));expect(s.thread().messages[0]!.body).toBe(grapheme.repeat(500));
 await expect(s.draft('x'.repeat(5001),f.nextMessage)).rejects.toThrow('direct.invalid');
});
test('cold runtime preserves draft, prompt state, read ranges, original text and language-independent IDs',async()=>{
 const s=await setup();await s.open(s.b);await s.send(f.messageText);await s.login(s.b);await s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[f.messageA]});await s.call('direct.dismissPrompt',{conversationID:f.conversationAB});await s.draft(f.privateB,f.messageB);await s.call('language',{language:'th'});
 const state=await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('bootstrap');expect(state.direct).toEqual(s.state().direct);expect(state.direct!.conversations[0]!).toMatchObject({id:f.conversationAB,unread:0,promptDismissed:true,draft:{text:f.privateB}});
});
test('corrupt optional table/private state fails locally, cannot be silently replaced and preserves authentication',async()=>{
 const s=await setup();await s.open(s.b);(s.platform.document.directMessages as any).version=7;const before=structuredClone(s.platform.document);await s.call('bootstrap');expect(s.state().directError).toBe(true);expect(s.state().account!.id).toBe(s.a);await expect(s.send(f.messageText)).rejects.toThrow('direct.loadFailed');expect(s.platform.document).toEqual(before);
 s.platform.document.directMessages!.version=1;(s.platform.document.directByAccount??={})[s.a]={drafts:[],readIDs:{},dismissedPrompts:[]} as any;await s.call('bootstrap');expect(s.state().directError).toBe(true);await expect(s.draft(f.privateA)).rejects.toThrow('direct.loadFailed');
});
test('deletion removes own messages and unsafe drafts, retains peer-authored archive and unrelated pair',async()=>{
 const s=await setup();await s.open(s.b);await s.send(f.messageText);await s.login(s.b);await s.send(f.replyText,f.messageB);await s.draft(f.privateB,f.nextMessage);await s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[f.messageA]});
 await s.open(s.c,f.conversationBC);await s.send(f.thirdText,f.messageC,f.conversationBC);const unrelated=structuredClone(s.platform.document.directMessages!.messages.find(m=>m.id===f.messageC));
 const owner=s.platform.document.accounts.find(a=>a.id===s.a)!;s.platform.document=applyAccountRemoval(s.platform.document,planAccountRemoval([s.platform.document],owner));
 expect(s.platform.document.directMessages!.messages.map(m=>m.id)).toEqual([f.messageB,f.messageC]);expect(s.platform.document.directMessages!.messages.find(m=>m.id===f.messageC)).toEqual(unrelated);expect(s.platform.document.directByAccount![s.b]!.drafts[f.conversationAB]).toBeUndefined();expect(s.platform.document.directByAccount![s.b]!.readIDs[f.conversationAB]).toEqual([]);
 s.platform.verified=undefined;await s.call('bootstrap');await s.login(s.b);expect(s.thread()).toMatchObject({available:false,unread:0});expect(s.thread().messages[0]!.body).toBe(f.replyText);await expect(s.send(f.messageText,f.nextMessage)).rejects.toThrow('direct.unavailable');
});

test('测试好友问候和用户私信均保留原文及已读状态', async () => {
 const {directSnapshot} = await import('../src/business/directMessages');
 const {default: catalog} = await import('../src/data/test-friends.json', {with:{type:'json'}});
 const {default: seed} = await import('./fixtures/legacy-seed.json', {with:{type:'json'}});
 const doc: any = structuredClone(seed);
 const friend = catalog.friends[0]!;
 const later = 'DB720000-0000-4000-8000-000000000001';
 doc.directMessages = {
  version:1,
  conversations:[{id:friend.conversationID,leftUserID:catalog.accountID,rightUserID:friend.userID,createdAt:10}],
  messages:[
   {id:friend.messageID,conversationID:friend.conversationID,authorID:friend.userID,createdAt:10,body:friend.body.en},
   {id:later,conversationID:friend.conversationID,authorID:catalog.accountID,createdAt:11,body:"ขอบคุณ ☁️"},
  ],
 };
 for (const lang of ['en','th'] as const) {
  doc.wemuaPreferredLanguage = lang;
  const result = directSnapshot(doc,catalog.accountID);
  expect(result.unread).toBe(1);
  expect(result.conversations[0]!.messages.map(m=>m.body)).toEqual([friend.body.en,'ขอบคุณ ☁️']);
 }
 doc.directByAccount = {[catalog.accountID]:{drafts:{},dismissedPrompts:[],readIDs:{[friend.conversationID]:[friend.messageID]}}};
 expect(directSnapshot(doc,catalog.accountID).unread).toBe(0);
 expect(directSnapshot(doc,seed.community.authors[0]!.id).conversations).toEqual([]);
});
