import {test,expect} from '@playwright/test';
import {PurchaseSession} from '../src/services/purchases';
import {bridgeCall,guardBusinessRequest} from '../src/services/bridge';
import f from './fixtures/purchase-intents.json' with {type:'json'};
const owner='A0000000-0000-4000-8000-000000000001';let oldWindow:any,oldDocument:any;
test.beforeEach(()=>{oldWindow=(globalThis as any).window;oldDocument=(globalThis as any).document;(globalThis as any).window=new EventTarget();(globalThis as any).document=Object.assign(new EventTarget(),{hidden:false});});
test.afterEach(()=>{(globalThis as any).window=oldWindow;(globalThis as any).document=oldDocument;});
test('capability is native typed data; a verified UI response is never a Coin grant',async()=>{
 const calls:any[]=[],s=new PurchaseSession(owner,()=>owner,async(m,p)=>{calls.push([m,p]);return m==='iap.status'?{version:1,results:[],purchaseAllowed:true,systemBusy:false}:{coins:999999,state:'credited'};});
 try{expect(await s.capability()).toEqual({purchaseAllowed:true,systemBusy:false});await expect(s.execute(f.intentID)).rejects.toThrow('h5.invalidResponse');expect(calls).toEqual([['iap.status',{}],['iap.purchase',{intentID:f.intentID}]]);}finally{s.close();}
});
for(const kind of ['boolean','extra','version','amount','sku','duplicate'])test('reject malformed native capability '+kind,async()=>{
 const row={intentID:f.intentID,productID:f.products[0]!.productID,state:'notStarted'},raw:any={version:1,results:[row],purchaseAllowed:true,systemBusy:false};
 if(kind==='boolean')raw.purchaseAllowed='true';if(kind==='extra')raw.token='secret';if(kind==='version')raw.version=2;if(kind==='amount')raw.results[0].coins=500;if(kind==='sku')raw.results[0].productID='other';if(kind==='duplicate')raw.results.push({...row});
 const s=new PurchaseSession(owner,()=>owner,async()=>raw);try{await expect(s.capability()).rejects.toThrow('h5.invalidResponse');}finally{s.close();}
});
test('closing/account change cannot accept a late system result',async()=>{
 let resolve!:(v:any)=>void,current=owner;const s=new PurchaseSession(owner,()=>current,async()=>new Promise(r=>resolve=r)),pending=s.execute(f.intentID);current=f.otherIntentID;resolve({state:'credited'});await expect(pending).rejects.toThrow('h5.staleAccount');s.close();
});
test('aborting payment waiter never sends iap.cancel and does not lock business writes',async()=>{
 const calls:any[]=[];(window as any).webkit={messageHandlers:{wemua:{postMessage:(r:any)=>{calls.push(r);if(r.method==='iap.purchase')return new Promise(()=>{});return Promise.resolve({id:r.id,ok:true,data:{}});}}}};
 await bridgeCall('storage.read',{},owner);const s=new PurchaseSession(owner,()=>owner),c=new AbortController(),pending=s.execute(f.intentID,c.signal);await Promise.resolve();c.abort();await expect(pending).rejects.toThrow('Aborted');expect(calls.map(r=>r.method)).toEqual(['storage.read','iap.purchase']);expect(calls[1].params).toEqual({intentID:f.intentID});expect(()=>guardBusinessRequest('weather.save')).not.toThrow();s.close();
});
test('pagehide stops only the wait, preserves normal business access and removes listeners on close',async()=>{
 const calls:string[]=[];(window as any).webkit={messageHandlers:{wemua:{postMessage:(r:any)=>{calls.push(r.method);if(r.method==='iap.purchase')return new Promise(()=>{});return Promise.resolve({id:r.id,ok:true,data:{}});}}}};
 await bridgeCall('storage.read',{},owner);const s=new PurchaseSession(owner,()=>owner),pending=s.execute(f.intentID);await Promise.resolve();window.dispatchEvent(new Event('pagehide'));await expect(pending).rejects.toThrow('Aborted');expect(calls).toEqual(['storage.read','iap.purchase']);expect(()=>guardBusinessRequest('navigation.save')).not.toThrow();s.close();await expect(s.execute(f.intentID)).rejects.toThrow('Closed');
});
