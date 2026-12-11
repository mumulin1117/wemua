// Test-only current Vue runtime through the production Bridge and temporary store.
import {BusinessRuntime} from '../../src/business/runtime';
import {bridgeCall} from '../../src/services/bridge';
import {defaultNotificationFlags} from '../../src/business/notificationPreferences';
import auth from '../../src/data/local-auth.json' with {type:'json'};
import qa from './connections.json' with {type:'json'};
(window as any).runNotificationRuntimeProbe=async()=>{
 let runtime=new BusinessRuntime(bridgeCall,auth),state=await runtime.execute('bootstrap');
 const call=async(m:string,p:any={})=>state=await runtime.execute(m,p,state.account?.id??null);
 const check=(v:unknown,key:string)=>{if(!v)throw new Error('Notification QA: '+key);};
 const read=()=>bridgeCall<any>('storage.read',{},state.account?.id??null);
 check(state.account?.id===qa.accountA,'owner A');
 const defaults=JSON.stringify(defaultNotificationFlags());
 check(JSON.stringify(state.account!.notificationPreferences)===defaults,'old default');
 const initial=await read();check(!Object.hasOwn(initial.document.accounts.find((a:any)=>a.id===qa.accountA),'notificationPreferences'),'default did not create a saved row');
 await call('notifications.set',{key:'messages',value:false});
 const revision=(await read()).revision;
 await call('notifications.set',{key:'messages',value:false});check((await read()).revision===revision,'desired no-op');
 await call('notifications.set',{key:'push',value:false});
 let refused='';try{await call('notifications.set',{key:'roomUpdates',value:false});}catch(e:any){refused=e.key;}
 check(refused==='notifications.masterOff','master service guard');
 await call('notifications.set',{key:'push',value:true});check(!state.account!.notificationPreferences!.messages,'category preserved');
 runtime=new BusinessRuntime(bridgeCall,auth);state=await runtime.execute('bootstrap');check(!state.account!.notificationPreferences!.messages,'fresh runtime');
 await call('logout');await call('login',{email:qa.newEmail,password:qa.password});
 check(state.account?.id===qa.accountB&&JSON.stringify(state.account.notificationPreferences)===defaults,'B independent default');
 let raw=await read();check(!Object.hasOwn(raw.document.accounts.find((a:any)=>a.id===qa.accountA),'notificationPreferences'),'A private projection');
 await call('notifications.set',{key:'productUpdates',value:false});await call('language',{language:'th'});check(!state.account!.notificationPreferences!.productUpdates,'Thai unchanged flags');
 await call('logout');await call('login',auth);check(!state.account!.notificationPreferences!.messages&&state.account!.notificationPreferences!.productUpdates,'A unchanged');
 raw=await read();check(!Object.hasOwn(raw.document.accounts.find((a:any)=>a.id===qa.accountB),'notificationPreferences'),'B private projection');
 check(!JSON.stringify(state.profiles).includes('notificationPreferences'),'public DTO excludes preferences');
 (window as any).finishNotificationRuntimeProbe=async()=>{
 await call('logout');await call('login',{email:qa.newEmail,password:qa.password});
 const operationID=crypto.randomUUID().toUpperCase();await call('deletion.begin',{operationID,password:qa.password,confirmed:true});
 if(state.ownershipRemoval?.phase==='cleanup')await call('deletion.continue',{operationID});
 check(state.ownershipRemoval?.phase==='complete','native removal complete');await call('deletion.ack',{operationID});
 await call('login',auth);check(!state.account!.notificationPreferences!.messages,'other owner survives deletion');
 raw=await read();check(!raw.document.accounts.some((a:any)=>a.id===qa.accountB),'removed account has no preference row');
 return {actualVueRuntime:true,singleProductionBridge:true,protectedTemporaryStore:true,oldDefaultsWithoutInitialization:true,desiredRetryNoWrite:true,masterGuard:true,categoryRetained:true,newRuntimeReadsSaved:true,accountBIndependent:true,privateAExcluded:true,privateBExcluded:true,languageKeepsFlags:true,publicDTOExcluded:true,nativeOwnerDeletionCompleted:true,otherAccountPreferencesPreserved:true};
 };
 return {readyToRemove:true};
};
