import {test,expect} from '@playwright/test';
import {BusinessRuntime} from '../src/business/runtime';
import {MemoryPlatform} from './memory-platform';
import {applyAccountRemoval,planAccountRemoval} from '../src/business/accountRemoval';
import auth from '../src/data/local-auth.json' with {type:'json'};
import accounts from './fixtures/platform.json' with {type:'json'};
import f from './fixtures/direct-messages.json' with {type:'json'};
import v from './fixtures/direct-voice.json' with {type:'json'};
import photo from './fixtures/direct-photos.json' with {type:'json'};

async function setup(){
 const platform=new MemoryPlatform(auth),runtime=new BusinessRuntime(platform.call,auth,platform.clock);let state=await runtime.execute('bootstrap');
 const call=async(method:string,p:any={})=>state=await runtime.execute(method,p,state.account?.id??null);
 await call('consent',{accepted:true});await call('login',auth);const a=state.account!.id;
 const register=async(email:string,nickname:string)=>{await call('logout');await call('registration.begin',{email,password:accounts.password});await call('registration.verify',{code:accounts.verificationCode});await call('registration.profile',{nickname,avatarID:'sunny',adult:true});await call('registration.mood',{mood:'rainy'});await call('registration.finish');return state.account!.id;};
 const b=await register(accounts.newEmail,accounts.nickname),c=await register(f.thirdEmail,f.thirdName);
 const login=async(owner:string)=>{await call('logout');await call('login',owner===a?auth:{email:owner===b?accounts.newEmail:f.thirdEmail,password:accounts.password});};await login(a);await call('direct.open',{userID:b,conversationID:f.conversationAB});
 for(const id of [v.rawID,v.processedID,v.otherRawID])platform.media.set(id,{ownerID:a,id,mime:'audio/mp4',bytes:20000,duration:v.duration,sampleRate:24000,channels:1});
 const voice={rawMediaID:v.rawID,processedMediaID:v.processedID,mediaID:v.processedID,duration:v.duration,disguise:true},params={conversationID:f.conversationAB,submissionID:v.submissionID,voice};
 const thread=()=>state.direct!.conversations.find(c=>c.id===f.conversationAB)!;
 const select=(patch:any={})=>call('direct.voice.select',{...params,...patch}),send=(patch:any={})=>call('direct.voice.send',{...params,...patch});
 const editor=(patch:any={})=>({rawMediaID:v.rawID,rawDuration:v.duration,disguiseRequested:false,useProcessed:false,...patch});
 const open=()=>call('direct.voice.openEditor',{conversationID:f.conversationAB,editorID:v.editorID});
 const save=(revision:number,value:any)=>call('direct.voice.saveEditor',{conversationID:f.conversationAB,editorID:v.editorID,revision,editor:value});
 const use=(revision:number,patch:any={})=>call('direct.voice.useEditor',{conversationID:f.conversationAB,editorID:v.editorID,revision,submissionID:v.submissionID,...patch});
 return {platform,runtime,call,a,b,c,login,voice,params,thread,select,send,editor,open,save,use,state:()=>state};
}
test('private voice candidate cold-restores without joining, messaging or modifying text/photo candidates',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.nextMessage,text:f.privateA});await s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:photo.operationID});
 const before=structuredClone(s.platform.document);await s.select();expect(s.thread().voiceSelection?.voice).toEqual(s.voice);expect(s.platform.document.directMessages).toEqual(before.directMessages);expect(s.platform.document.roomDirectory).toEqual(before.roomDirectory);expect(s.thread().draft?.text).toBe(f.privateA);expect(s.thread().photoSelection).not.toBeNull();
 const cold=await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('bootstrap');expect(cold.direct!.conversations[0]!.voiceSelection?.voice).toEqual(s.voice);await s.login(s.b);expect(s.thread().voiceSelection).toBeNull();expect(s.thread().voiceEditor).toBeNull();expect(s.thread().unread).toBe(0);await s.login(s.c);expect(s.state().direct!.conversations).toEqual([]);
});
test('failed and concurrent sends preserve exact candidate and text until one atomic selected-only message is saved',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.nextMessage,text:f.privateA});await s.select();const before=structuredClone(s.platform.document);s.platform.failWrite=true;await expect(s.send()).rejects.toThrow();expect(s.platform.document).toEqual(before);s.platform.failWrite=false;
 await Promise.all([s.send(),s.send()]);expect(s.thread().messages).toHaveLength(1);expect(s.thread().voiceSelection).toBeNull();expect(s.thread().draft?.text).toBe(f.privateA);const m=s.platform.document.directMessages!.messages[0]!;expect(m).toEqual({id:v.submissionID,conversationID:f.conversationAB,authorID:s.a,kind:'voice',voice:{mediaID:v.processedID,duration:v.duration,disguise:true},createdAt:expect.any(Number)});
 await s.login(s.b);expect(s.thread().unread).toBe(1);expect(JSON.stringify(s.state().direct)).not.toContain(v.rawID);await s.call('direct.read',{conversationID:f.conversationAB,messageIDs:[v.submissionID]});expect(s.thread().unread).toBe(0);
});
test('owned AAC proof is mandatory at select and send; caller proof, missing, foreign, JPEG and wrong duration are rejected',async()=>{
 const s=await setup();await expect(s.select({proof:{items:[]}})).rejects.toThrow('direct.invalid');
 for(const patch of [{ownerID:s.b},{mime:'image/jpeg'},{duration:61},{duration:v.duration+0.1}]){const old=structuredClone(s.platform.media.get(v.processedID)!);Object.assign(s.platform.media.get(v.processedID)!,patch);await expect(s.select()).rejects.toThrow();s.platform.media.set(v.processedID,old);}
 await s.select();s.platform.unavailableMedia.add(v.rawID);await expect(s.send()).rejects.toThrow('voice.missing');expect(s.thread().voiceSelection).not.toBeNull();s.platform.unavailableMedia.clear();await s.send();
});
test('replacement requires explicit old selection ID; stale discard cannot remove the new candidate',async()=>{
 const s=await setup();await s.select();await expect(s.select({submissionID:v.nextID})).rejects.toThrow('chat.voice.stale');await s.select({submissionID:v.nextID,replacesSubmissionID:v.submissionID});await expect(s.call('direct.voice.discard',{conversationID:f.conversationAB,submissionID:v.submissionID})).rejects.toThrow('chat.voice.stale');expect(s.thread().voiceSelection?.submissionID).toBe(v.nextID);await s.call('direct.voice.discard',{conversationID:f.conversationAB,submissionID:v.nextID});expect(s.thread().voiceSelection).toBeNull();expect(s.thread().messages).toEqual([]);
});
test('saved-payload replay preserves newer private candidate but changing selected file or reusing text/photo IDs fails',async()=>{
 const s=await setup();await s.select();await s.send();await s.select({submissionID:v.nextID});await s.send();expect(s.thread().voiceSelection?.submissionID).toBe(v.nextID);await expect(s.send({voice:{...s.voice,mediaID:v.otherRawID,processedMediaID:v.otherRawID}})).rejects.toThrow('direct.conflictingSubmission');
 await expect(s.call('direct.draft',{conversationID:f.conversationAB,submissionID:v.submissionID,text:'x'})).rejects.toThrow('direct.conflictingSubmission');await expect(s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:v.nextID})).rejects.toThrow('direct.conflictingSubmission');
});
test('text, photo, room and publishing intents cannot lend their submission IDs to private voice',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.nextMessage,text:f.privateA});await expect(s.select({submissionID:f.nextMessage})).rejects.toThrow('direct.conflictingSubmission');await s.open();await expect(s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:v.editorID})).rejects.toThrow('direct.conflictingSubmission');await expect(s.call('direct.draft',{conversationID:f.conversationAB,submissionID:v.editorID,text:'x'})).rejects.toThrow('direct.conflictingSubmission');
 await s.call('direct.voice.discardEditor',{conversationID:f.conversationAB,editorID:v.editorID,revision:0});s.platform.document.publishingByAccount??={};s.platform.document.publishingByAccount[s.a]={draft:{id:v.submissionID} as any};await expect(s.select()).rejects.toThrow('direct.conflictingSubmission');
});
test('either-direction blocking denies new voice intents but allows own discard and immutable saved history replay',async()=>{
 const s=await setup();await s.select();await s.send();await s.select({submissionID:v.nextID});await s.login(s.b);await s.call('safety.block',{userID:s.a});await s.login(s.a);expect(s.thread()).toBeUndefined();await expect(s.send({submissionID:v.nextID})).rejects.toThrow('direct.unavailable');await expect(s.open()).rejects.toThrow('direct.unavailable');await s.send();expect(s.platform.document.directMessages!.messages).toHaveLength(1);await s.call('direct.voice.discard',{conversationID:f.conversationAB,submissionID:v.nextID});expect(s.platform.document.directByAccount?.[s.a]?.voiceSelections?.[f.conversationAB]).toBeUndefined();
});
test('unknown saved outcome reconciles in a fresh runtime without a second audio message',async()=>{
 const s=await setup();await s.select();let once=true;const runtime=new BusinessRuntime(async(m,p)=>{const result=await s.platform.call(m,p);if(m==='storage.commit'&&once){once=false;throw Error('lost after save');}return result;},auth,s.platform.clock);await expect(runtime.execute('direct.voice.send',s.params,s.a)).rejects.toThrow('lost after save');await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('direct.voice.send',s.params,s.a);expect(s.platform.document.directMessages!.messages).toHaveLength(1);
});
test('editor revisions, private cold progress and language preserve stable file/option IDs',async()=>{
 const s=await setup();await s.open();await s.save(0,s.editor());await expect(s.save(0,s.editor())).rejects.toThrow('chat.voice.stale');const cold=await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('bootstrap');expect(cold.direct!.conversations[0]!.voiceEditor?.revision).toBe(1);await s.call('language',{language:'th'});expect(s.thread().voiceEditor?.editor.rawMediaID).toBe(v.rawID);await s.login(s.b);expect(s.thread().voiceEditor).toBeNull();
});
test('unfinished re-recording cannot clear pending with an old original; actual same-context ready receipt is required',async()=>{
 const s=await setup();await s.open();await s.save(0,s.editor({capturePending:true,captureID:v.captureID}));await expect(s.save(1,s.editor({captureID:v.captureID}))).rejects.toThrow('voice.finishFirst');
 s.platform.audioReceipts.set(v.captureID,{captureID:v.captureID,contextID:v.secondEditorID,state:'ready',file:{id:v.rawID}});await expect(s.save(1,s.editor({captureID:v.captureID}))).rejects.toThrow('voice.finishFirst');
 s.platform.audioReceipts.set(v.captureID,{captureID:v.captureID,contextID:v.editorID,state:'ready',file:{id:v.rawID}});await s.save(1,s.editor({captureID:v.captureID}));await expect(s.use(2)).rejects.toThrow('voice.finishFirst');s.platform.audioReceipts.clear();await s.use(2);expect(s.thread().voiceEditor).toBeNull();expect(s.thread().voiceSelection?.voice.mediaID).toBe(v.rawID);
});
test('confirmed use is exact-origin idempotent and never removes a newer editor or old completed candidate',async()=>{
 const s=await setup();await s.open();await s.save(0,s.editor());await s.use(1);await s.use(1);await expect(s.call('direct.photo.begin',{conversationID:f.conversationAB,mediaOperationID:v.editorID})).rejects.toThrow('direct.conflictingSubmission');await expect(s.select({submissionID:v.editorID,replacesSubmissionID:v.submissionID})).rejects.toThrow('direct.conflictingSubmission');await expect(s.use(2)).rejects.toThrow('direct.conflictingSubmission');await s.call('direct.voice.openEditor',{conversationID:f.conversationAB,editorID:v.secondEditorID});await s.use(1);expect(s.thread().voiceEditor?.id).toBe(v.secondEditorID);expect(s.thread().voiceSelection?.voice.mediaID).toBe(v.rawID);await expect(s.send({...s.params,voice:{rawMediaID:v.rawID,mediaID:v.rawID,duration:v.duration,disguise:false}})).rejects.toThrow('voice.finishFirst');
});
test('incomplete disguise, pending capture and same editor/submission identity cannot be confirmed',async()=>{
 const s=await setup();await s.open();await s.save(0,s.editor({disguiseRequested:true}));await expect(s.use(1)).rejects.toThrow('voice.finishFirst');await s.save(1,s.editor());await expect(s.use(2,{submissionID:v.editorID})).rejects.toThrow('direct.conflictingSubmission');await s.use(2);expect(s.thread().voiceSelection?.origin).toEqual({editorID:v.editorID,revision:2});
});
test('discard stops current producers before commit, keeps failed persisted editor and can retry without deleting text',async()=>{
 const s=await setup();await s.call('direct.draft',{conversationID:f.conversationAB,submissionID:f.nextMessage,text:f.privateA});await s.open();await s.save(0,s.editor({capturePending:true,captureID:v.captureID}));s.platform.audioReceipts.set(v.captureID,{captureID:v.captureID,contextID:v.editorID,state:'recording'});s.platform.failWrite=true;await expect(s.call('direct.voice.discardEditor',{conversationID:f.conversationAB,editorID:v.editorID,revision:1})).rejects.toThrow();expect(s.platform.audioReceipts.size).toBe(0);s.platform.failWrite=false;await s.call('direct.voice.discardEditor',{conversationID:f.conversationAB,editorID:v.editorID,revision:1});expect(s.thread().voiceEditor).toBeNull();expect(s.thread().draft?.text).toBe(f.privateA);
});
test('corrupt optional voice state surfaces error but unrelated weather does not reset or initialize it',async()=>{
 const s=await setup();s.platform.document.directByAccount??={};s.platform.document.directByAccount[s.a]={drafts:{},readIDs:{},dismissedPrompts:[],voiceEditors:{[f.conversationAB]:{id:v.editorID,revision:-1,editor:s.editor()}}};const before=structuredClone(s.platform.document.directByAccount);await s.call('bootstrap');expect(s.state().directError).toBe(true);await s.call('weather.save',{mood:'sunny'});expect(s.platform.document.directByAccount).toEqual(before);
});
test('single removal policy clears invalid peer voice candidates/editors and own messages in main/backup, keeps peer authorship',async()=>{
 const s=await setup();await s.select();await s.send();await s.login(s.b);for(const id of [v.rawID,v.processedID])s.platform.media.get(id)!.ownerID=s.b;await s.select({submissionID:v.nextID});await s.send({submissionID:v.nextID});await s.open();await s.save(0,s.editor());const before=structuredClone(s.platform.document),backup=structuredClone(before);const owner=before.accounts.find(a=>a.id===s.a)!;const plan=planAccountRemoval([before,backup],owner);
 for(const doc of [before,backup]){const clean=applyAccountRemoval(doc,plan);expect(clean.directMessages!.messages.map(m=>m.id)).toEqual([v.nextID]);expect(clean.directByAccount?.[s.a]).toBeUndefined();expect(clean.directByAccount![s.b]!.voiceEditors).toEqual({});expect(clean.directMessages!.conversations).toEqual(doc.directMessages!.conversations);expect(clean.accounts.find(a=>a.id===s.b)).toEqual(doc.accounts.find(a=>a.id===s.b));}
});

test('私信使用录音时仅发送选定文件，重复点击和过期编辑版本不会新增消息', async () => {
 const s = await setup();
 await s.open();
 await s.save(0, s.editor({processedMediaID:v.processedID, processedDuration:v.duration, disguiseRequested:true, useProcessed:true}));
 const params = {...s.params, editorID:v.editorID, revision:1};
 await expect(s.call('direct.voice.sendEditor',{...params,revision:0})).rejects.toThrow();
 await Promise.all([s.call('direct.voice.sendEditor',params),s.call('direct.voice.sendEditor',params)]);
 expect(s.thread().messages).toHaveLength(1);
 expect(s.thread().messages[0]!.voice).toEqual({mediaID:v.processedID,duration:v.duration,disguise:true});
 expect(s.thread().voiceEditor).toBeNull();
});
