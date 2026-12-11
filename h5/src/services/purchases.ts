import {bridgeCall,BridgeError} from './bridge';
import {coinPacks} from './products';
import {purchaseSystemStates} from '../business/purchases';
export type PurchaseCapability={purchaseAllowed:boolean;systemBusy:boolean};
type Transport=(method:string,params:unknown,owner:string,signal?:AbortSignal)=>Promise<unknown>;
const exact=(v:any,keys:string[])=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join('|')===[...keys].sort().join('|');
function validate(raw:any,capability=false){
 if(!exact(raw,capability?['version','results','purchaseAllowed','systemBusy']:['version','results'])||raw.version!==1||!Array.isArray(raw.results)||capability&&(typeof raw.purchaseAllowed!=='boolean'||typeof raw.systemBusy!=='boolean'))throw new BridgeError('h5.invalidResponse');
 const seen=new Set<string>();for(const r of raw.results){if(!exact(r,['intentID','productID','state'])||typeof r.intentID!=='string'||!/^[\dA-F]{8}(-[\dA-F]{4}){3}-[\dA-F]{12}$/.test(r.intentID)||seen.has(r.intentID)||!coinPacks.some(product=>product.productID===r.productID)||!purchaseSystemStates.includes(r.state))throw new BridgeError('h5.invalidResponse');seen.add(r.intentID);}
}
/** System capability only. Vue BusinessRuntime owns review/confirmation and
 * authoritative re-read. A long system wait never locks its business queue. */
export class PurchaseSession {
 private closed=false;private waits=new Set<AbortController>();
 constructor(private owner:string,private current:()=>string|null,private call:Transport=bridgeCall){window.addEventListener('pagehide',this.cancelWaits);document.addEventListener('visibilitychange',this.visibility);}
 private guard(){if(this.closed)throw new DOMException('Closed','AbortError');if(this.current()!==this.owner)throw new BridgeError('h5.staleAccount');}
 private visibility=()=>{if(document.hidden)this.cancelWaits();};
 cancelWaits=()=>{for(const c of this.waits)c.abort();this.waits.clear();};
 private async wait(method:string,params:unknown,signal?:AbortSignal){
  this.guard();if(signal?.aborted)throw new DOMException('Aborted','AbortError');const c=new AbortController(),abort=()=>c.abort();this.waits.add(c);signal?.addEventListener('abort',abort,{once:true});
  try{const value=await this.call(method,params,this.owner,c.signal);this.guard();if(c.signal.aborted)throw new DOMException('Aborted','AbortError');return value as any;}
  finally{this.waits.delete(c);signal?.removeEventListener('abort',abort);}
 }
 async capability(signal?:AbortSignal):Promise<PurchaseCapability>{
  const raw=await this.wait('iap.status',{},signal);
  validate(raw,true);
  return{purchaseAllowed:raw.purchaseAllowed,systemBusy:raw.systemBusy};
 }
 async execute(intentID:string,signal?:AbortSignal){
  if(!/^[\dA-F]{8}(-[\dA-F]{4}){3}-[\dA-F]{12}$/.test(intentID))throw new BridgeError('purchase.invalid');
  // Ignore alleged payment data. Only the subsequent protected storage envelope
  // may refresh a balance or result; native independently verifies confirmation.
  const raw=await this.wait('iap.purchase',{intentID},signal);validate(raw);if(!raw.results.some((r:any)=>r.intentID===intentID))throw new BridgeError('h5.invalidResponse');
 }
 close(){if(this.closed)return;this.closed=true;this.cancelWaits();window.removeEventListener('pagehide',this.cancelWaits);document.removeEventListener('visibilitychange',this.visibility);}
}
