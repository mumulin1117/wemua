import {test,expect} from '@playwright/test';
import {BusinessRuntime} from '../src/business/runtime';
import type {PurchaseResults,PurchaseSystemState} from '../src/business/purchases';
import {MemoryPlatform} from './memory-platform';
import auth from '../src/data/local-auth.json' with {type:'json'};
import f from './fixtures/purchase-intents.json' with {type:'json'};
// Native facts are explicit injected transport fixtures, never SDK evidence.
async function setup(){
 const platform=new MemoryPlatform(auth);platform.time=Date.parse(f.clockISO);
 let facts:PurchaseResults|undefined,readFailure=false,abandonFailure=false;const calls:string[]=[];
 const transport=async(m:string,p:any)=>{
  calls.push(m);if(m==='iap.recover')return facts;
  if(m==='iap.abandon'){if(abandonFailure)throw Error('save.failed');facts={version:1,results:[{intentID:p.intentID,productID:f.products[0]!.productID,state:'notDispatched'}]};return facts;}
  const e=await platform.call(m,p);if(['storage.read','storage.commit'].includes(m)){if(readFailure)e.purchaseResultsError=true;else if(facts)e.purchaseResults=structuredClone(facts);}return e;
 };
 const runtime=new BusinessRuntime(transport,auth,platform.clock);let state=await runtime.execute('bootstrap');
 const call=async(m:string,p:any={})=>state=await runtime.execute(m,p,state.account?.id??null);
 await call('consent',{accepted:true});await call('login',auth);
 const payload={intentID:f.intentID,productID:f.products[0]!.productID,displayPrice:f.products[0]!.displayPrice};
 await call('purchase.begin',payload);await call('purchase.confirm',payload);
 return{platform,runtime,call,calls,payload,state:()=>state,facts:(state:PurchaseSystemState)=>{facts={version:1,results:[{intentID:f.intentID,productID:payload.productID,state}]};},rawFacts:(v:any)=>{facts=v;},fail:()=>{readFailure=true;},failAbandon:()=>{abandonFailure=true;}};
}
for(const phase of ['notDispatched','cancelled','unresolved','credited','revokedBeforeGrant','revocationPending'] as const)test(`native ${phase} releases only the confirmed hold, never writes client receipt or Coins`,async()=>{
 const s=await setup(),old=structuredClone(s.platform.document),revision=s.platform.revision;s.facts(phase);await s.call('purchase.observe');
 expect(s.state().purchases!.active).toBeNull();expect(s.state().purchases!.intents[0]).toMatchObject({state:phase,systemState:phase});expect(s.platform.document).toEqual(old);expect(s.platform.revision).toBe(revision);
 await s.call('purchase.begin',{...s.payload,intentID:f.nextIntentID});expect(s.state().purchases!.active!.id).toBe(f.nextIntentID);expect(s.platform.document.coinCreditsByAccount).toBeUndefined();
});
for(const phase of ['notStarted','claimed','pending','unknown'] as const)test(`native ${phase} holds request through cold runtime and never replays payment`,async()=>{
 const s=await setup();s.facts(phase);await s.call('purchase.recover');expect(s.state().purchases!.active!.systemState).toBe(phase);
 await expect(s.call('purchase.begin',{...s.payload,intentID:f.nextIntentID})).rejects.toThrow('purchase.inProgress');expect(s.calls.filter(c=>c.startsWith('iap.'))).toEqual(['iap.recover']);
});
test('explicit abandon uses native result, survives re-read and does not rewrite business history',async()=>{
 const s=await setup(),old=structuredClone(s.platform.document),revision=s.platform.revision;await s.call('purchase.abandon',{intentID:f.intentID});expect(s.state().purchases!.active).toBeNull();expect(s.platform.document).toEqual(old);expect(s.platform.revision).toBe(revision);
 await s.call('purchase.observe');expect(s.state().purchases!.intents[0]!.state).toBe('notDispatched');
});
test('failed abandon keeps confirmed input and may be retried without fabricated cancellation',async()=>{
 const s=await setup(),old=structuredClone(s.platform.document);s.failAbandon();await expect(s.call('purchase.abandon',{intentID:f.intentID})).rejects.toThrow('save.failed');await s.call('purchase.observe');expect(s.state().purchases!.active!.state).toBe('awaitingSystem');expect(s.platform.document).toEqual(old);
});
test('forged, partial, wrong-product and malformed native facts fail only this domain',async()=>{
 const s=await setup(),old=structuredClone(s.platform.document.purchaseIntentsByAccount);
 for(const result of [{version:2,results:[]},{version:1,results:[]},{version:1,results:[{intentID:f.intentID,productID:'foreign',state:'credited'}]},{version:1,results:[{intentID:f.intentID,productID:s.payload.productID,state:'credited',coins:999}]},{version:1,results:[{intentID:f.otherIntentID,productID:s.payload.productID,state:'credited'}]}]){
  s.rawFacts(result);await s.call('bootstrap');expect(s.state().purchasesError).toBe(true);await expect(s.call('purchase.begin',{...s.payload,intentID:f.nextIntentID})).rejects.toThrow('purchase.loadFailed');
 }
 expect(s.platform.document.purchaseIntentsByAccount).toEqual(old);
});
test('caller cannot nominate outcomes or credit and native failure keeps existing history',async()=>{
 const s=await setup();for(const p of [{intentID:f.intentID,state:'credited'},{intentID:f.intentID,coins:500}])await expect(s.call('purchase.abandon',p)).rejects.toThrow('purchase.invalid');
 s.fail();await s.call('bootstrap');expect(s.state().purchasesError).toBe(true);await expect(s.call('purchase.observe')).rejects.toThrow('purchase.loadFailed');expect(s.platform.document.coinCreditsByAccount).toBeUndefined();
});
