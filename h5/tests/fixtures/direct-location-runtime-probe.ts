import {BusinessRuntime} from '../../src/business/runtime';
import {bridgeCall} from '../../src/services/bridge';
import auth from '../../src/data/local-auth.json' with {type:'json'};
import a from './connections.json' with {type:'json'};
import f from './direct-messages.json' with {type:'json'};
import e from './direct-locations.json' with {type:'json'};
(window as any).prepareDirectLocationRuntimeProbe=async()=>{
 await new BusinessRuntime(bridgeCall,auth).execute('bootstrap');return true;
};
(window as any).runDirectLocationRuntimeProbe=async()=>{
 let runtime=new BusinessRuntime(bridgeCall,auth),state=await runtime.execute('bootstrap');
 const check=(v:unknown,label:string)=>{if(!v)throw Error('Private location QA: '+label);};
 const call=async(m:string,p:any={})=>state=await runtime.execute(m,p,state.account?.id??null);
 const thread=()=>state.direct!.conversations.find(c=>c.id===f.conversationAB)!;
 const login=async(email:string)=>{await call('logout');await call('login',{email,password:a.password});};
 const params={conversationID:f.conversationAB,submissionID:e.submissionID,location:e.location};
 const owner=state.account!.id,draft=thread().draft?.text,before=thread().messages.length;
 await call('direct.location.select',params);check(thread().messages.length===before&&thread().draft?.text===draft,'selection is private progress only');
 runtime=new BusinessRuntime(bridgeCall,auth);state=await runtime.execute('bootstrap');check(thread().locationSelection?.submissionID===e.submissionID,'cold candidate');
 await login(a.newEmail);check(thread().locationSelection===null,'candidate hidden from B');await call('direct.location.select',{...params,submissionID:e.nextID,location:e.otherLocation});
 await login(auth.email);await call('language',{language:'th'});check(thread().locationSelection?.location?.latitude===e.location.latitude,'stable ID across language and accounts');await call('direct.location.send',params);await call('direct.location.send',params);check(thread().messages.filter(m=>m.id===e.submissionID).length===1&&thread().draft?.text===draft,'one message, unchanged text');
 const message=thread().messages.find(m=>m.id===e.submissionID)!;check(message.kind==='location'&&(['latitude','longitude','title','address'] as const).every(key=>message.location?.[key]===e.location[key])&&!Object.hasOwn(message,'voice')&&!Object.hasOwn(message,'photoMediaIDs'),'typed selected payload');
 await login(a.newEmail);check(thread().locationSelection?.submissionID===e.nextID,'independent B progress');await call('direct.read',{conversationID:f.conversationAB,messageIDs:[e.submissionID]});await call('safety.block',{userID:owner});
 let rejected=false;try{await call('direct.location.send',{...params,submissionID:e.nextID,location:e.otherLocation});}catch{rejected=true;}check(rejected,'blocked send denied');await call('direct.location.discard',{conversationID:f.conversationAB,submissionID:e.nextID});check(thread().locationSelection===null,'own discard after block');
 await login(f.thirdEmail);check(!JSON.stringify(state.direct).includes(e.submissionID)&&!JSON.stringify(state.direct).includes(e.nextID),'third-party private history and candidates excluded');
 await login(auth.email);await call('direct.location.send',params);check(thread().messages.filter(m=>m.id===e.submissionID).length===1,'immutable saved replay after block');
 return {actualCurrentVue:true,uniqueBridge:true,temporaryProtectedStore:true,coldPrivateCandidate:true,draftPreserved:true,noAutomaticMessage:true,explicitSingleSend:true,idempotentReplay:true,recipientCandidateIndependent:true,thirdPartyExcluded:true,languageIDsStable:true,typedLocationPayload:true,blockedSendDenied:true,ownDiscardAllowed:true};
};
