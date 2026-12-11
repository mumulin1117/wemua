import {bridgeCall,BridgeError,requestID} from './bridge';
import config from '../generated/iap-products.json' with {type:'json'};
export type CoinProduct={productID:string;coins:number;displayPrice:string};
export const coinPacks=[...config.products].sort((a,b)=>a.coins-b.coins);
type Transport=(method:string,params:unknown,owner:string,signal?:AbortSignal)=>Promise<unknown>;
const exact=(v:any,keys:string[])=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join('|')===[...keys].sort().join('|');
/** Account-bound read-only SDK lookup. Selection stays in Vue; never grants Coins. */
export class ProductCatalogSession {
 private closed=false;private generation=0;private controller?:AbortController;
 constructor(private owner:string,private current:()=>string|null,private call:Transport=bridgeCall){window.addEventListener('pagehide',this.cancel);document.addEventListener('visibilitychange',this.visibility);}
 private guard(){if(this.closed)throw new BridgeError('iap.cancelled');if(this.current()!==this.owner)throw new BridgeError('h5.staleAccount');}
 private visibility=()=>{if(document.hidden)this.cancel();};
 cancel=()=>{this.generation++;this.controller?.abort();this.controller=undefined;};
 async load(signal?:AbortSignal):Promise<CoinProduct[]> {
  this.guard();if(signal?.aborted)throw new DOMException('Aborted','AbortError');if(this.controller)throw new BridgeError('iap.busy');
  const controller=new AbortController(),generation=this.generation,operationID=requestID().toUpperCase(),abort=()=>controller.abort();this.controller=controller;signal?.addEventListener('abort',abort,{once:true});
  try {
   const raw:any=await this.call('iap.products',{operationID},this.owner,controller.signal);this.guard();
   if(controller.signal.aborted||generation!==this.generation)throw new DOMException('Aborted','AbortError');
   if(!exact(raw,['operationID','products','missingProductIDs'])||raw.operationID!==operationID||!Array.isArray(raw.products)||!Array.isArray(raw.missingProductIDs))throw new BridgeError('h5.invalidResponse');
   const seen=new Set<string>();
   for(const p of raw.products){const expected=coinPacks.find(e=>e.productID===p?.productID);if(!exact(p,['productID','coins','displayPrice'])||!expected||expected.coins!==p.coins||typeof p.displayPrice!=='string'||!p.displayPrice.trim()||p.displayPrice.length>256||seen.has(p.productID))throw new BridgeError('h5.invalidResponse');seen.add(p.productID);}
   for(const id of raw.missingProductIDs){if(typeof id!=='string'||!coinPacks.some(p=>p.productID===id)||seen.has(id))throw new BridgeError('h5.invalidResponse');seen.add(id);}
   if(seen.size!==coinPacks.length)throw new BridgeError('h5.invalidResponse');
   return [...raw.products].sort((a,b)=>a.coins-b.coins);
  } finally {signal?.removeEventListener('abort',abort);if(this.controller===controller)this.controller=undefined;}
 }
 close(){if(this.closed)return;this.closed=true;this.cancel();window.removeEventListener('pagehide',this.cancel);document.removeEventListener('visibilitychange',this.visibility);}
}
