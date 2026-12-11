import {test,expect} from '@playwright/test';
import {BusinessRuntime} from '../src/business/runtime';
import {MemoryPlatform} from './memory-platform';
import {directState} from '../src/business/directMessages';
import {applyAccountRemoval,planAccountRemoval} from '../src/business/accountRemoval';
import auth from '../src/data/local-auth.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import f from './fixtures/direct-messages.json' with {type:'json'};
import photo from './fixtures/direct-photos.json' with {type:'json'};

async function setup(){
 const platform=new MemoryPlatform(auth),runtime=new BusinessRuntime(platform.call,auth,platform.clock);let state=await runtime.execute('bootstrap');
 const call=async(method:string,p:any={})=>state=await runtime.execute(method,p,state.account?.id??null);
 await call('consent',{accepted:true});await call('login',auth);const a=state.account!.id;
 const register=async(email:string,nickname:string)=>{await call('logout');await call('registration.begin',{email,password:qa.password});await call('registration.verify',{code:qa.verificationCode});await call('registration.profile',{nickname,avatarID:'sunny',adult:true});await call('registration.mood',{mood:'rainy'});await call('registration.finish');return state.account!.id;};
 const b=await register(qa.newEmail,qa.nickname),c=await register(f.thirdEmail,f.thirdName);
 const login=async(owner:string)=>{await call('logout');await call('login',owner===a?auth:{email:owner===b?qa.newEmail:f.thirdEmail,password:qa.password});};await login(a);await call('direct.open',{userID:b,conversationID:f.conversationAB});
 const params={conversationID:f.conversationAB,mediaOperationID:photo.operationID};
 const file=(patch:any={})=>platform.media.set(photo.photoID,{id:photo.photoID,ownerID:a,operationID:photo.operationID,width:1160,height:1500,bytes:12345,mime:'image/jpeg',...patch});
 const begin=()=>call('direct.photo.begin',params),resolve=()=>call('direct.photo.resolve',params),send=()=>call('direct.photo.send',{...params,mediaID:photo.photoID});
 return {platform,runtime,call,a,b,c,login,params,file,begin,resolve,send,state:()=>state,thread:()=>state.direct!.conversations.find(c=>c.id===f.conversationAB)!};
}
test('selected photo must come from an owned picker operation and can be replayed only as the original message',async()=>{
 const s = await setup();
 const send = (mediaID = photo.photoID) => s.call('direct.photo.sendSelected', {...s.params, mediaID});
 s.file({ownerID:s.b});
 await expect(send()).rejects.toThrow('media.missing');
 s.file();
 s.platform.pickingOperations.set(photo.operationID,s.a);
 await expect(send()).rejects.toThrow('chat.photo.picking');
 s.platform.pickingOperations.clear();
 await expect(send(photo.secondPhotoID)).rejects.toThrow('media.missing');
 await Promise.all([send(),send()]);
 expect(s.thread().messages).toHaveLength(1);
 expect(s.platform.document.directByAccount?.[s.a]?.photoSelections).toBeUndefined();
 await expect(send(photo.secondPhotoID)).rejects.toThrow('direct.conflictingSubmission');
});
test('private operation and resolved candidate preserve text and never create recipient unread or follow',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.messageA,text:f.privateA});const community=structuredClone(s.platform.document.community);
 await s.begin();s.file();await s.resolve();expect(s.thread().photoSelection).toEqual({mediaOperationID:photo.operationID,mediaID:photo.photoID});expect(s.thread().draft?.text).toBe(f.privateA);expect(s.thread().messages).toEqual([]);
 const cold=new BusinessRuntime(s.platform.call,auth,s.platform.clock);expect((await cold.execute('bootstrap')).direct?.conversations[0]?.photoSelection?.mediaID).toBe(photo.photoID);
 await s.login(s.b);expect(s.thread().photoSelection).toBeNull();expect(s.thread().draft).toBeNull();expect(s.thread().unread).toBe(0);expect(JSON.stringify(s.state().direct)).not.toContain(photo.photoID);expect(s.platform.document.community).toEqual(community);
});
test('explicit photo send atomically clears only its candidate, preserves text, and recipient reads the stable message',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.messageA,text:f.privateA});await s.begin();s.file();await s.resolve();await s.send();
 expect(s.thread().photoSelection).toBeNull();expect(s.thread().draft?.text).toBe(f.privateA);expect(s.thread().messages[0]).toMatchObject({id:photo.operationID,kind:'photo',photoMediaIDs:[photo.photoID],own:true});
 expect(s.platform.document.directMessages!.messages[0]).not.toHaveProperty('body');await s.login(s.b);expect(s.thread().unread).toBe(1);await s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[photo.operationID]});expect(s.thread().unread).toBe(0);
 await s.call('language',{language:'th'});expect(s.thread().messages[0]?.photoMediaIDs).toEqual([photo.photoID]);await s.login(s.c);expect(s.state().direct?.conversations).toEqual([]);
});
test('failed write retains exact candidate/text and simultaneous or late retries append just one photo',async()=>{
 const s=await setup();await s.begin();s.file();await s.resolve();const before=structuredClone(s.platform.document);s.platform.failWrite=true;await expect(s.send()).rejects.toThrow();expect(s.platform.document).toEqual(before);
 s.platform.failWrite=false;await Promise.all([s.send(),s.send()]);expect(s.thread().messages).toHaveLength(1);await s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:photo.secondOperationID});await s.send();expect(s.thread().photoSelection?.mediaOperationID).toBe(photo.secondOperationID);
 await expect(s.call('direct.photo.send',{...s.params,mediaID:photo.secondPhotoID})).rejects.toThrow('direct.conflictingSubmission');
 await expect(s.call('direct.send',{conversationID:f.conversationAB,submissionID:photo.operationID,text:f.messageText})).rejects.toThrow('direct.conflictingSubmission');
});
test('unknown outcome reconciles saved photo through fresh runtime without a second file or message',async()=>{
 const s=await setup();await s.begin();s.file();await s.resolve();let lost=true;const runtime=new BusinessRuntime(async(m,p)=>{const v=await s.platform.call(m,p);if(m==='storage.commit'&&lost){lost=false;throw Error('lost after save');}return v;},auth,s.platform.clock);
 await expect(runtime.execute('direct.photo.send',{...s.params,mediaID:photo.photoID},s.a)).rejects.toThrow('lost after save');const cold=new BusinessRuntime(s.platform.call,auth,s.platform.clock);await cold.execute('direct.photo.send',{...s.params,mediaID:photo.photoID},s.a);expect(s.platform.document.directMessages?.messages).toHaveLength(1);expect(s.platform.media.size).toBe(1);
});
test('caller proof is rejected and actual inspection must match the saved operation and candidate',async()=>{
 const s=await setup();await s.begin();s.file({operationID:photo.secondOperationID});await s.resolve();expect(s.thread().photoSelection).toBeNull();await s.begin();
 await expect(s.call('direct.photo.resolve',{...s.params,items:[{id:photo.photoID}]})).rejects.toThrow('direct.invalid');
 await expect(s.send()).rejects.toThrow('chat.photo.stale');s.file();await s.resolve();s.platform.unavailableMedia.add(photo.photoID);await expect(s.send()).rejects.toThrow('media.missing');expect(s.thread().messages).toEqual([]);
});
test('empty cancellation removes only photo operation; failed cancel persistence retains it for retry',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.messageA,text:f.privateA});await s.begin();s.platform.pickingOperations.set(photo.operationID,s.a);s.platform.failWrite=true;
 await expect(s.call('direct.photo.cancel',s.params)).rejects.toThrow();expect(s.platform.document.directByAccount?.[s.a]?.photoSelections?.[f.conversationAB]).toBeDefined();s.platform.failWrite=false;await s.call('direct.photo.cancel',s.params);await s.call('direct.photo.cancel',s.params);expect(s.thread().photoSelection).toBeNull();expect(s.thread().draft?.text).toBe(f.privateA);expect(s.thread().messages).toEqual([]);
});
test('picking, multiple, invalid dimensions/bytes and wrong owner cannot produce a valid single photo',async()=>{
 const s=await setup();await s.begin();s.file();s.platform.pickingOperations.set(photo.operationID,s.a);await expect(s.resolve()).rejects.toThrow('chat.photo.picking');s.platform.pickingOperations.clear();
 for(const patch of [{width:0},{height:2049},{bytes:10000001}]){s.file(patch);await expect(s.resolve()).rejects.toThrow('media.missing');}
 s.file();s.platform.media.set(photo.secondPhotoID,{...s.platform.media.get(photo.photoID)!,id:photo.secondPhotoID});await expect(s.resolve()).rejects.toThrow('chat.photo.single');s.platform.media.delete(photo.secondPhotoID);
 s.file({ownerID:s.b});await s.resolve();expect(s.thread().photoSelection).toBeNull();expect(s.thread().messages).toEqual([]);
});
test('text IDs, other conversation operations and room photo operations cannot be reused',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:photo.operationID,text:f.privateA});await expect(s.begin()).rejects.toThrow('direct.conflictingSubmission');
 await s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:photo.secondOperationID});await expect(s.call('direct.draft',{conversationID:f.conversationAB,submissionID:photo.secondOperationID,text:f.privateA})).rejects.toThrow('direct.conflictingSubmission');
 const roomID=qa.roomChatPlatform.roomID;await expect(s.call('chat.photo.begin',{roomID,mediaOperationID:photo.secondOperationID})).rejects.toThrow('chat.conflictingSubmission');
});
test('either-direction block prevents new photo actions but permits discarding owned unsent candidate and replay',async()=>{
 const s=await setup();await s.begin();s.file();await s.resolve();await s.send();await s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:photo.secondOperationID});await s.login(s.b);await s.call('safety.block',{userID:s.a,blocked:true});await s.login(s.a);
 await s.send();expect(s.platform.document.directMessages!.messages).toHaveLength(1);await expect(s.call('direct.photo.resolve',{conversationID:f.conversationAB,mediaOperationID:photo.secondOperationID})).rejects.toThrow('direct.unavailable');await s.call('direct.photo.cancel',{conversationID:f.conversationAB,mediaOperationID:photo.secondOperationID});expect(s.platform.document.directByAccount?.[s.a]?.photoSelections?.[f.conversationAB]).toBeUndefined();expect(s.thread()).toBeUndefined();
});
test('removal schema clears deleted-author photo rows and invalid peer candidate while preserving peer photo history',async()=>{
 const s=await setup();await s.begin();s.file();await s.resolve();await s.send();await s.login(s.b);s.platform.media.set(photo.secondPhotoID,{...s.platform.media.get(photo.photoID)!,id:photo.secondPhotoID,ownerID:s.b,operationID:photo.secondOperationID});
 const params={conversationID:f.conversationAB,mediaOperationID:photo.secondOperationID};await s.call('direct.photo.begin',params);await s.call('direct.photo.resolve',params);await s.call('direct.photo.send',{...params,mediaID:photo.secondPhotoID});await s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:photo.thirdOperationID});
 const doc=s.platform.document,owner=doc.accounts.find(a=>a.id===s.a)!,plan=planAccountRemoval([doc],owner),after=applyAccountRemoval(doc,plan);expect(after.directMessages?.messages.map(m=>m.id)).toEqual([photo.secondOperationID]);expect(after.directByAccount?.[s.a]).toBeUndefined();expect(after.directByAccount?.[s.b]?.photoSelections?.[f.conversationAB]).toBeUndefined();expect(after.directMessages?.conversations).toHaveLength(1);
});
test('malformed optional photo records are reported without mutating legacy messages or unrelated data',async()=>{
 const s=await setup(),original=structuredClone(s.platform.document);for(const state of [null,{mediaOperationID:photo.operationID,mediaID:'bad'}]){
  const doc=structuredClone(original);doc.directByAccount={[s.a]:{drafts:{},readIDs:{},dismissedPrompts:[],photoSelections:{[f.conversationAB]:state as any}}};expect(()=>directState(doc,s.a)).toThrow('direct.loadFailed');expect(doc.directMessages).toEqual(original.directMessages);
 }
});
