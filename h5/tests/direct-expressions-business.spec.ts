import {test,expect} from '@playwright/test';
import {BusinessRuntime} from '../src/business/runtime';
import {MemoryPlatform} from './memory-platform';
import {applyAccountRemoval,planAccountRemoval} from '../src/business/accountRemoval';
import auth from '../src/data/local-auth.json' with {type:'json'};
import accounts from './fixtures/platform.json' with {type:'json'};
import f from './fixtures/direct-messages.json' with {type:'json'};
import e from './fixtures/direct-expressions.json' with {type:'json'};
import v from './fixtures/direct-voice.json' with {type:'json'};
import photo from './fixtures/direct-photos.json' with {type:'json'};
async function setup(){
 const platform=new MemoryPlatform(auth),runtime=new BusinessRuntime(platform.call,auth,platform.clock);let state=await runtime.execute('bootstrap');
 const call=async(m:string,p:any={})=>state=await runtime.execute(m,p,state.account?.id??null);
 await call('consent',{accepted:true});await call('login',auth);const a=state.account!.id;
 const register=async(email:string,nickname:string)=>{await call('logout');await call('registration.begin',{email,password:accounts.password});await call('registration.verify',{code:accounts.verificationCode});await call('registration.profile',{nickname,avatarID:'sunny',adult:true});await call('registration.mood',{mood:'rainy'});await call('registration.finish');return state.account!.id;};
 const b=await register(accounts.newEmail,accounts.nickname),c=await register(f.thirdEmail,f.thirdName);
 const login=async(owner:string)=>{await call('logout');await call('login',owner===a?auth:{email:owner===b?accounts.newEmail:f.thirdEmail,password:accounts.password});};await login(a);await call('direct.open',{userID:b,conversationID:f.conversationAB});
 const params={conversationID:f.conversationAB,submissionID:e.submissionID,emojiID:e.emojiID};
 const thread=()=>state.direct!.conversations.find(c=>c.id===f.conversationAB)!;
 return {platform,runtime,call,a,b,c,login,params,thread,select:(patch:any={})=>call('direct.expression.select',{...params,...patch}),send:(patch:any={})=>call('direct.expression.send',{...params,...patch}),discard:(patch:any={})=>call('direct.expression.discard',{...params,...patch}),state:()=>state};
}
test('optional expression state is not initialized by bootstrap, browsing or weather writes',async()=>{
 const s=await setup();expect(s.platform.document.directByAccount).toBeUndefined();await s.call('bootstrap');await s.call('weather.save',{mood:'sunny'});expect(s.platform.document.directByAccount).toBeUndefined();expect(s.thread().expressionSelection).toBeNull();
});
test('select and cold restore preserve independent text/photo/editor, room membership and messages; B/C see no candidate',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.nextMessage,text:f.privateA});await s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:photo.operationID});await s.call('direct.voice.openEditor',{conversationID:f.conversationAB,editorID:v.editorID});const before=structuredClone(s.platform.document);await s.select();
 expect(s.platform.document.directMessages).toEqual(before.directMessages);expect(s.platform.document.roomDirectory).toEqual(before.roomDirectory);expect(s.thread().draft?.text).toBe(f.privateA);expect(s.thread().photoSelection?.mediaOperationID).toBe(photo.operationID);expect(s.thread().voiceEditor?.id).toBe(v.editorID);
 const cold=await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('bootstrap');expect(cold.direct!.conversations[0]!.expressionSelection).toEqual({submissionID:e.submissionID,emojiID:e.emojiID});await s.login(s.b);expect(s.thread().expressionSelection).toBeNull();await s.login(s.c);expect(s.state().direct!.conversations).toEqual([]);
});
test('failed select/send remain atomic; concurrent sends save exactly one typed message and keep text',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.nextMessage,text:f.privateA});const before=structuredClone(s.platform.document);s.platform.failWrite=true;await expect(s.select()).rejects.toThrow();expect(s.platform.document).toEqual(before);s.platform.failWrite=false;await s.select();s.platform.failWrite=true;await expect(s.send()).rejects.toThrow();expect(s.platform.document.directMessages!.messages).toEqual([]);s.platform.failWrite=false;await Promise.all([s.send(),s.send()]);
 expect(s.platform.document.directMessages!.messages).toEqual([{id:e.submissionID,conversationID:f.conversationAB,authorID:s.a,kind:'expression',emojiID:e.emojiID,createdAt:expect.any(Number)}]);expect(s.thread().draft?.text).toBe(f.privateA);expect(s.thread().expressionSelection).toBeNull();
});
test('late saved retries never clear a newer candidate; emoji/target changes and saved discard are rejected',async()=>{
 const s=await setup();await s.select();await s.send();await s.select({submissionID:e.nextID,emojiID:e.otherEmojiID});await s.send();await s.select();expect(s.thread().expressionSelection?.submissionID).toBe(e.nextID);await expect(s.send({emojiID:e.otherEmojiID})).rejects.toThrow('direct.conflictingSubmission');await expect(s.discard()).rejects.toThrow('expression.alreadySent');await s.call('direct.open',{userID:s.c,conversationID:f.conversationAC});await expect(s.send({conversationID:f.conversationAC})).rejects.toThrow('direct.conflictingSubmission');expect(s.thread().messages).toHaveLength(1);
});
test('strict parameter fields, stable catalog IDs and participant target are required at the service boundary',async()=>{
 const s=await setup();for(const patch of [{emojiID:'😀'},{emojiID:'weather-expression-13'},{submissionID:'not-a-uuid'},{confirmJoin:true},{proof:{}},{conversationID:f.conversationBC}])await expect(s.select(patch)).rejects.toThrow();await expect(s.call('direct.expression.unknown',s.params)).rejects.toThrow('direct.invalid');await expect(s.call('direct.expression.select',{conversationID:f.conversationAB,submissionID:e.submissionID})).rejects.toThrow('direct.invalid');expect(s.platform.document.directMessages!.messages).toEqual([]);
});
test('either direction block denies new select/send but allows own discard and immutable saved-result replay',async()=>{
 const s=await setup();await s.select();await s.send();await s.select({submissionID:e.nextID});await s.login(s.b);await s.call('safety.block',{userID:s.a});await s.login(s.a);await expect(s.send({submissionID:e.nextID})).rejects.toThrow('direct.unavailable');await expect(s.select({submissionID:e.otherID})).rejects.toThrow('direct.unavailable');await s.send();await s.discard({submissionID:e.nextID});expect(s.thread()).toBeUndefined();expect(s.platform.document.directMessages!.messages).toHaveLength(1);expect(s.platform.document.directByAccount?.[s.a]?.expressionSelections?.[f.conversationAB]).toBeUndefined();
});
test('new expression IDs cannot reuse text, photo, voice-editor or own publishing/room intents',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.nextMessage,text:f.privateA});await expect(s.select({submissionID:f.nextMessage})).rejects.toThrow('direct.conflictingSubmission');await s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:photo.operationID});await expect(s.select({submissionID:photo.operationID})).rejects.toThrow('direct.conflictingSubmission');await s.call('direct.voice.openEditor',{conversationID:f.conversationAB,editorID:v.editorID});await expect(s.select({submissionID:v.editorID})).rejects.toThrow('direct.conflictingSubmission');s.platform.document.publishingByAccount??={};s.platform.document.publishingByAccount[s.a]={draft:{id:e.submissionID} as any};await expect(s.select()).rejects.toThrow('direct.conflictingSubmission');
});
test('pending expression IDs symmetrically reserve new text, photos, voice editor and voice selections',async()=>{
 const s=await setup();await s.select();await expect(s.call('direct.draft',{conversationID:f.conversationAB,submissionID:e.submissionID,text:'x'})).rejects.toThrow('direct.conflictingSubmission');await expect(s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:e.submissionID})).rejects.toThrow('direct.conflictingSubmission');await expect(s.call('direct.voice.openEditor',{conversationID:f.conversationAB,editorID:e.submissionID})).rejects.toThrow('direct.conflictingSubmission');await expect(s.call('direct.voice.select',{conversationID:f.conversationAB,submissionID:e.submissionID,voice:{rawMediaID:v.rawID,mediaID:v.rawID,duration:9,disguise:false}})).rejects.toThrow('direct.conflictingSubmission');
});
test('legacy conflicting intent does not trap an owned candidate; discard leaves the other draft untouched',async()=>{
 const s=await setup();await s.select();const roomID=s.platform.document.roomDirectory!.rooms[0]!.id;s.platform.document.roomChatByAccount??={};s.platform.document.roomChatByAccount[s.a]={drafts:{[roomID]:{text:'A separate room draft.',submissionID:e.submissionID}},readIDs:{},dismissedPrompts:[]};const room=structuredClone(s.platform.document.roomChatByAccount);await s.discard();expect(s.thread().expressionSelection).toBeNull();expect(s.platform.document.roomChatByAccount).toEqual(room);expect(s.thread().messages).toEqual([]);
});
test('A/B candidates and unread/read are independent; language only changes display, never emoji or message identity',async()=>{
 const s=await setup();await s.select();await s.login(s.b);await s.select({submissionID:e.nextID,emojiID:e.otherEmojiID});await s.call('language',{language:'th'});await s.send({submissionID:e.nextID,emojiID:e.otherEmojiID});await s.login(s.a);expect(s.thread().expressionSelection?.submissionID).toBe(e.submissionID);expect(s.thread().unread).toBe(1);await s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[e.nextID]});expect(s.thread().unread).toBe(0);s.platform.time+=1000;await s.send();expect(s.thread().messages.map(m=>m.emojiID)).toEqual([e.otherEmojiID,e.emojiID]);await s.login(s.b);expect(s.thread().unread).toBe(1);
});
test('lost saved outcome reconciles through a fresh runtime without another message or clearing a newer candidate',async()=>{
 const s=await setup();await s.select();let once=true;const r=new BusinessRuntime(async(m,p)=>{const result=await s.platform.call(m,p);if(m==='storage.commit'&&once){once=false;throw Error('lost after save');}return result;},auth,s.platform.clock);await expect(r.execute('direct.expression.send',s.params,s.a)).rejects.toThrow('lost after save');await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('direct.expression.send',s.params,s.a);expect(s.platform.document.directMessages!.messages).toHaveLength(1);
});
test('corrupt optional candidate shows a load error and unrelated weather preserves it without initialization/reset',async()=>{
 const s=await setup();await s.select();s.platform.document.directByAccount![s.a]!.expressionSelections![f.conversationAB]!.emojiID='unknown';const old=structuredClone(s.platform.document.directByAccount);await s.call('bootstrap');expect(s.state().directError).toBe(true);await s.call('weather.save',{mood:'sunny'});expect(s.platform.document.directByAccount).toEqual(old);
});
test('one ownership policy clears deleted sender messages and invalid peer candidate in main/backup while preserving peer authorship',async()=>{
 const s=await setup();await s.select();await s.send();await s.login(s.b);await s.select({submissionID:e.nextID});await s.send({submissionID:e.nextID});await s.select({submissionID:e.otherID});const before=structuredClone(s.platform.document),backup=structuredClone(before),plan=planAccountRemoval([before,backup],before.accounts.find(a=>a.id===s.a)!);
 for(const doc of [before,backup]){const clean=applyAccountRemoval(doc,plan);expect(clean.directMessages!.messages.map(m=>m.id)).toEqual([e.nextID]);expect(clean.directByAccount?.[s.a]).toBeUndefined();expect(clean.directByAccount![s.b]!.expressionSelections).toEqual({});expect(clean.directMessages!.conversations).toEqual(doc.directMessages!.conversations);expect(clean.accounts.find(a=>a.id===s.b)).toEqual(doc.accounts.find(a=>a.id===s.b));}
});

test('直接发送保留其他旧候选，重复请求幂等，拉黑后拒绝新消息',async()=>{
 const s=await setup();
 await s.select();
 const params={...s.params,submissionID:e.nextID,emojiID:e.otherEmojiID};
 await s.call('direct.expression.post',params);
 await s.call('direct.expression.post',params);
 expect(s.thread().messages.map(m=>m.id)).toEqual([e.nextID]);
 expect(s.thread().expressionSelection?.submissionID).toBe(e.submissionID);
 await s.call('safety.block',{userID:s.b});
 await expect(s.call('direct.expression.post',s.params)).rejects.toThrow('direct.unavailable');
 expect(s.thread()).toBeUndefined();
 expect(s.platform.document.directMessages!.messages).toHaveLength(1);
});
