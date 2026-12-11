import {test,expect} from '@playwright/test';
import {ProductCatalogSession,coinPacks} from '../src/services/products';
import {bridgeCall,guardBusinessRequest} from '../src/services/bridge';
const owner='A0000000-0000-4000-8000-000000000001';
let oldWindow:any,oldDocument:any;
test.beforeEach(()=>{oldWindow=(globalThis as any).window;oldDocument=(globalThis as any).document;(globalThis as any).window=new EventTarget();(globalThis as any).document=Object.assign(new EventTarget(),{hidden:false});});
test.afterEach(()=>{(globalThis as any).window=oldWindow;(globalThis as any).document=oldDocument;});
const response=(p:any)=>({operationID:p.operationID,products:coinPacks.map((v,i)=>({...v,displayPrice:'SDK '+i})),missingProductIDs:[]});
test('catalog preserves SDK strings, trusted pack mapping and stable order; no mutation method',async()=>{
 const calls:string[]=[],s=new ProductCatalogSession(owner,()=>owner,async(m,p)=>{calls.push(m);return response(p);});
 try{const rows=await s.load();expect(rows.map(r=>r.coins)).toEqual([500,900,2600,5300,11000,25000,52000]);expect(rows[0]!.displayPrice).toBe('SDK 0');expect(calls).toEqual(['iap.products']);}finally{s.close();}
});
for(const fault of ['amount','unknown','duplicate','missing','extra','price','operation'])test('catalog rejects malformed '+fault,async()=>{
 const s=new ProductCatalogSession(owner,()=>owner,async(_,p:any)=>{const r:any=response(p);if(fault==='amount')r.products[0].coins++;if(fault==='unknown')r.products[0].productID='foreign';if(fault==='duplicate')r.products[1]=r.products[0];if(fault==='missing')r.products.pop();if(fault==='extra')r.receipt='secret';if(fault==='price')r.products[0].displayPrice='';if(fault==='operation')r.operationID=owner;return r;});
 try{await expect(s.load()).rejects.toThrow('h5.invalidResponse');}finally{s.close();}
});
test('missing products are explicit; empty SDK catalog never gets reference prices',async()=>{
 const s=new ProductCatalogSession(owner,()=>owner,async(_,p:any)=>({operationID:p.operationID,products:[],missingProductIDs:coinPacks.map(v=>v.productID)}));try{expect(await s.load()).toEqual([]);}finally{s.close();}
});
test('account swap and late cancelled reply cannot populate a new session',async()=>{
 let current=owner,resolve!:(v:any)=>void,payload:any;const s=new ProductCatalogSession(owner,()=>current,async(_,p)=>{payload=p;return new Promise(r=>resolve=r);});
 const pending=s.load();current='B0000000-0000-4000-8000-000000000001';resolve(response(payload));await expect(pending).rejects.toThrow('h5.staleAccount');s.close();
 current=owner;const second=new ProductCatalogSession(owner,()=>current,async(_,p)=>{payload=p;return new Promise(r=>resolve=r);});const late=second.load();second.cancel();resolve(response(payload));await expect(late).rejects.toThrow('Aborted');second.close();
});
test('read abort sends exact native cancellation and does not poison unrelated writes',async()=>{
 const cancellations:any[]=[];(window as any).webkit={messageHandlers:{wemua:{postMessage:(r:any)=>{if(r.method==='iap.products')return new Promise(()=>{});if(r.method==='iap.cancel')cancellations.push(r.params);return Promise.resolve({id:r.id,ok:true,data:{}});}}}};
 await bridgeCall('storage.read',{},null);const c=new AbortController(),params={operationID:owner},pending=bridgeCall('iap.products',params,owner,c.signal);await Promise.resolve();c.abort();await expect(pending).rejects.toThrow('Aborted');await Promise.resolve();expect(cancellations).toEqual([params]);expect(()=>guardBusinessRequest('weather.save')).not.toThrow();await bridgeCall('storage.commit',{},owner);
});
test('purchase status/recovery waiter abort never cancels system delivery or poisons writes',async()=>{
 const calls:string[]=[];(window as any).webkit={messageHandlers:{wemua:{postMessage:(r:any)=>{calls.push(r.method);if(r.method==='iap.recover')return new Promise(()=>{});return Promise.resolve({id:r.id,ok:true,data:{}});}}}};
 await bridgeCall('storage.read',{},null);const c=new AbortController(),pending=bridgeCall('iap.recover',{},owner,c.signal);await Promise.resolve();c.abort();await expect(pending).rejects.toThrow('Aborted');expect(calls).toEqual(['storage.read','iap.recover']);expect(()=>guardBusinessRequest('weather.save')).not.toThrow();
});
test('abandon lost acknowledgement requires authoritative read and sends no purchase cancellation',async()=>{
 const calls:string[]=[];(window as any).webkit={messageHandlers:{wemua:{postMessage:(r:any)=>{calls.push(r.method);if(r.method==='iap.abandon')return new Promise(()=>{});return Promise.resolve({id:r.id,ok:true,data:{}});}}}};
 await bridgeCall('storage.read',{},null);const c=new AbortController(),pending=bridgeCall('iap.abandon',{intentID:owner},owner,c.signal);await Promise.resolve();c.abort();await expect(pending).rejects.toThrow('Aborted');expect(()=>guardBusinessRequest('purchase.begin')).toThrow('h5.uncertain');await bridgeCall('iap.status',{},owner);await bridgeCall('storage.read',{},owner);expect(()=>guardBusinessRequest('purchase.begin')).not.toThrow();expect(calls.some(x=>x==='iap.cancel'||x==='iap.purchase')).toBe(false);
});
