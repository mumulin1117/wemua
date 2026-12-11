import {BusinessRuntime} from '../../src/business/runtime';
import {bridgeCall} from '../../src/services/bridge';
import auth from '../../src/data/local-auth.json' with {type:'json'};
import spec from './direct-voice-product.json' with {type:'json'};
let runtime:BusinessRuntime,state:any,cid='',owner='';
const check=(value:unknown,label:string)=>{if(!value)throw Error('Dedicated QA preparation refused: '+label);};
const call=async(method:string,p:any={})=>state=await runtime.execute(method,p,state.account?.id??null);
(window as any).beginPrivateVoiceProductPreparation=async(input:{peerID:string})=>{
 runtime=new BusinessRuntime(bridgeCall,auth);state=await runtime.execute('bootstrap');check(!state.account,'must begin logged out');await call('login',{email:spec.emailA,password:spec.password});owner=state.account.id;check(state.account.email===spec.emailA,'dedicated owner');
 const conversations=state.direct.conversations.filter((c:any)=>c.userID===input.peerID);check(conversations.length===1,'existing exact pair, never create another');const c=conversations[0];cid=c.id;
 check(c.available&&c.draft?.text===spec.draft,'preserve exact dedicated test draft');check(!c.messages.some((m:any)=>m.kind==='voice'),'no previous voice message; never append twice');check(!c.voiceSelection,'no confirmed candidate to overwrite');
 const e=c.voiceEditor;check(!e||e.id===spec.prepareEditorID&&!e.editor.captureID&&!e.editor.processID&&!e.editor.useProcessed,'do not overwrite another editor');
 return {ownerID:owner,conversationID:cid,existingMediaID:e?.editor.rawMediaID??null};
};
(window as any).finishPrivateVoiceProductPreparation=async(input:{mediaID:string;duration:number})=>{
 check(state?.account?.id===owner,'same authenticated owner');check(input.duration>=1&&input.duration<=60,'actual decoder duration');let c=state.direct.conversations.find((c:any)=>c.id===cid);
 if(!c.voiceEditor)await call('direct.voice.openEditor',{conversationID:cid,editorID:spec.prepareEditorID});
 c=state.direct.conversations.find((c:any)=>c.id===cid);const e=c.voiceEditor;check(e.id===spec.prepareEditorID,'same editor');
 if(e.editor.rawMediaID)check(e.editor.rawMediaID===input.mediaID&&Math.abs(e.editor.rawDuration-input.duration)<0.001,'existing saved import, no replacement');
 else await call('direct.voice.saveEditor',{conversationID:cid,editorID:e.id,revision:e.revision,editor:{rawMediaID:input.mediaID,rawDuration:input.duration,disguiseRequested:false,useProcessed:false}});
 check(state.direct.conversations.find((c:any)=>c.id===cid).draft.text===spec.draft,'text unchanged');await call('logout');
 return {ownerID:owner,conversationID:cid,editorID:spec.prepareEditorID,rawMediaID:input.mediaID,duration:input.duration,privateEditorSaved:true,loggedOut:!state.account,fixtureImportNotMicrophone:true};
};
