import {test,expect} from '@playwright/test';
import {BusinessRuntime} from '../src/business/runtime';
import {MemoryPlatform} from './memory-platform';
import auth from '../src/data/local-auth.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import type {Snapshot} from '../src/services/state';
const f=qa.ownershipRemoval,op='D1976561-69AF-4E44-B48E-ECC15E35ECE1';
async function setup(){
 const platform=new MemoryPlatform(auth);platform.document=structuredClone(f.document) as any;platform.revision=1;
 for(const a of platform.document.accounts){a.credentialRef='qa-'+a.id;platform.credentials.set(a.credentialRef,{key:a.email,password:qa.password});}
 const calls:{method:string;params:any}[]=[];
 const transport=async(m:string,p:any)=>{calls.push({method:m,params:structuredClone(p)});return platform.call(m,p);};
 const runtime=new BusinessRuntime(transport,auth,platform.clock);let state=await runtime.execute('bootstrap');
 const call=async(m:string,p:any={})=>(state=await runtime.execute(m,p,state.account?.id??null));
 return {platform,runtime,calls,call,state:()=>state,begin:()=>call('deletion.begin',{operationID:op,password:qa.password,confirmed:true})};
}
test('Vue requires current password and explicit confirmation before any deletion write',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document);
 for(const [p,error] of [[{confirmed:false,password:qa.password},'deletion.confirmRequired'],[{confirmed:true,password:''},'password.required'],[{confirmed:true,password:'wrong'},'password.incorrect']] as const){
  await expect(s.call('deletion.begin',{operationID:op,...p})).rejects.toThrow(error);expect(s.platform.document).toEqual(before);expect(s.platform.removal).toBeUndefined();
 }
});
test('Vue rejects arbitrary owner/policy, malformed operation and already cancelled requests',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document);
 for(const extra of [{ownerID:f.otherID},{operationID:'x'},{policy:{}},{confirmed:'true'}])await expect(s.call('deletion.begin',{operationID:op,password:qa.password,confirmed:true,...extra})).rejects.toThrow();
 const stop=new AbortController();stop.abort();await expect(s.runtime.execute('deletion.begin',{operationID:op,password:qa.password,confirmed:true},f.ownerID,stop.signal)).rejects.toThrow();expect(s.platform.document).toEqual(before);
});
test('accepted begin exposes only cleanup and disables every ordinary business write',async()=>{
 const s=await setup(),state=await s.begin();expect(state.route).toBe('accountRemoval');expect(state.ownershipRemoval).toEqual({operationID:op,phase:'cleanup'});expect(state.account).toBeNull();expect(state.pending).toBeNull();expect(state.emailDraft).toBe('');expect(state.posts).toEqual([]);expect(state.navigation).toBeNull();
 for(const m of ['login','logout','language','registration.open','weather.save'])await expect(s.call(m,{})).rejects.toThrow('deletion.inProgress');
 expect(JSON.stringify(state.ownershipRemoval)).not.toContain(f.ownerID);expect(JSON.stringify(s.platform.document)).not.toContain(qa.password);
});
test('deletion uses only the existing verify/commit methods and sends no business document or nominated owner',async()=>{
 const s=await setup();s.calls.length=0;await s.begin();
 expect(s.calls.map(x=>x.method)).toEqual(['storage.read','vault.verify','storage.commit']);
 expect(s.calls[1]!.params).toEqual({key:f.ownerEmail,password:qa.password,purpose:'removeOwnership',operationID:op});
 expect(s.calls[2]!.params.ownershipRemoval).toEqual({action:'begin',operationID:op,schemaVersion:1});expect(s.calls[2]!.params.document).toBeUndefined();
});
test('first write failure leaves account intact and exact same operation can retry',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document);s.platform.failWrite=true;await expect(s.begin()).rejects.toThrow();expect(s.platform.document).toEqual(before);expect(s.platform.removal).toBeUndefined();s.platform.failWrite=false;await s.begin();expect(s.platform.removal?.phase).toBe('cleanup');
});
test('cold bootstrap prioritizes persisted cleanup without initialization or other account activation',async()=>{
 const s=await setup();await s.begin();const before=structuredClone(s.platform.document);s.calls.length=0;
 const cold=await new BusinessRuntime(async(m,p)=>{s.calls.push({method:m,params:p});return s.platform.call(m,p);},auth,s.platform.clock).execute('bootstrap',{appLaunch:true});
 expect(cold.ownershipRemoval?.phase).toBe('cleanup');expect(cold.account).toBeNull();expect(cold.pending).toBeNull();expect(s.platform.document).toEqual(before);expect(s.calls.map(x=>x.method)).toEqual(['storage.read']);
});
test('file cleanup failure remains recoverable, completion and acknowledgement are separate',async()=>{
 const s=await setup();await s.begin();s.platform.failCleanup=true;await expect(s.call('deletion.continue',{operationID:op})).rejects.toThrow();await s.call('bootstrap');expect(s.state().ownershipRemoval?.phase).toBe('cleanup');await expect(s.call('deletion.ack',{operationID:op})).rejects.toThrow('deletion.inProgress');
 s.platform.failCleanup=false;await s.call('deletion.continue',{operationID:op});expect(s.state().ownershipRemoval?.phase).toBe('complete');expect(s.state().account).toBeNull();
 s.platform.failAck=true;await expect(s.call('deletion.ack',{operationID:op})).rejects.toThrow();await s.call('bootstrap');expect(s.state().ownershipRemoval?.phase).toBe('complete');s.platform.failAck=false;await s.call('deletion.ack',{operationID:op});expect(s.state().route).toBe('welcome');expect(s.state().language).toBe('th');expect(s.state().consent).toBe(true);
});
test('repeated begin reconciles accepted operation without another verify or commit',async()=>{
 const s=await setup();await s.begin();s.calls.length=0;await s.begin();expect(s.calls.map(x=>x.method)).toEqual(['storage.read']);await expect(s.call('deletion.continue',{operationID:'D1976561-69AF-4E44-B48E-ECC15E35ECE2'})).rejects.toThrow('deletion.invalid');
});
test('complete receipt survives fresh runtime until user returns to welcome',async()=>{
 const s=await setup();await s.begin();await s.call('deletion.continue',{operationID:op});const cold=new BusinessRuntime(s.platform.call,auth,s.platform.clock),state=await cold.execute('bootstrap');expect(state.route).toBe('accountRemoval');expect(state.ownershipRemoval?.phase).toBe('complete');await cold.execute('deletion.ack',{operationID:op});expect((await cold.execute('bootstrap')).route).toBe('welcome');
});
test('deleted email is absent, another account still logs in, same email registers as a new ID',async()=>{
 const s=await setup(),other=structuredClone(s.platform.document.accounts.find(a=>a.id===f.otherID));await s.begin();await s.call('deletion.continue',{operationID:op});await s.call('deletion.ack',{operationID:op});
 await expect(s.call('login',{email:f.ownerEmail,password:qa.password})).rejects.toThrow('account.missing');await s.call('login',{email:f.otherEmail,password:qa.password});expect(s.state().account?.id).toBe(f.otherID);expect(s.platform.document.accounts.find(a=>a.id===f.otherID)).toEqual(other);await s.call('logout');
 await s.call('registration.begin',{email:f.ownerEmail,password:qa.password});await s.call('registration.verify',{code:auth.verificationCode});expect(s.platform.document.pendingRegistration?.verifiedUserID).not.toBe(f.ownerID);expect(s.platform.document.seedInitialized).toBe(true);
});
test('a lost begin response is recovered by bootstrap and never returned as a live account',async()=>{
 const s=await setup();let fail=true;
 const runtime=new BusinessRuntime(async(m,p)=>{const result=await s.platform.call(m,p);if(fail&&m==='storage.commit'&&p.ownershipRemoval?.action==='begin'){fail=false;throw new Error('Lost response after committed bytes');}return result;},auth,s.platform.clock);
 await runtime.execute('bootstrap');await expect(runtime.execute('deletion.begin',{operationID:op,password:qa.password,confirmed:true},f.ownerID)).rejects.toThrow();const state:Snapshot=await runtime.execute('bootstrap');expect(state.ownershipRemoval?.phase).toBe('cleanup');expect(state.account).toBeNull();
});
