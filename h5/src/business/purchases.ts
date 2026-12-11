import catalog from '../generated/iap-products.json' with {type:'json'};
import type {Document,RawAccount} from './models';
import {nativeDate,requireRule} from './rules';
import {containsSubmissionID} from './submissionIDs';
/** An app confirmation is never a StoreKit approval, payment or credit. */
export type PurchaseIntent={id:string;productID:string;displayPrice:string;createdAt:number;confirmedAt?:number;cancelledAt?:number};
export type PurchaseRecord={version:1;intents:PurchaseIntent[]};
export type PurchaseSystemState='notStarted'|'notDispatched'|'claimed'|'pending'|'cancelled'|'unknown'|'unresolved'|'credited'|'revokedBeforeGrant'|'revocationPending';
export type PurchaseResults={version:1;results:{intentID:string;productID:string;state:PurchaseSystemState}[]};
export const purchaseSystemStates:PurchaseSystemState[]=['notStarted','notDispatched','claimed','pending','cancelled','unknown','unresolved','credited','revokedBeforeGrant','revocationPending'];
const releases=(s:PurchaseSystemState|undefined)=>!!s&&['notDispatched','cancelled','unresolved','credited','revokedBeforeGrant','revocationPending'].includes(s);
const uuid=/^[\dA-F]{8}(-[\dA-F]{4}){3}-[\dA-F]{12}$/;
const object=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const exact=(v:unknown,required:string[],optional:string[]=[])=>object(v)&&required.every(k=>Object.hasOwn(v,k))&&Object.keys(v).every(k=>required.includes(k)||optional.includes(k));
const stamp=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=8_000_000_000_000;
const price=(v:unknown):v is string=>typeof v==='string'&&!!v.trim()&&v.length<=256&&!/[\u0000-\u001f\u007f]/.test(v);
export function purchaseRecord(doc:Document,owner:string,facts?:PurchaseResults):PurchaseRecord|undefined {
 const map=doc.purchaseIntentsByAccount;requireRule(map===undefined||object(map)&&Object.keys(map).every(k=>k===owner),'purchase.loadFailed');
 const value=map?.[owner];if(value===undefined){requireRule(facts===undefined||exact(facts,['version','results'])&&facts.version===1&&Array.isArray(facts.results)&&facts.results.length===0,'purchase.loadFailed');return;}
 requireRule(exact(value,['version','intents'])&&value.version===1&&Array.isArray(value.intents),'purchase.loadFailed');
 const results=new Map<string,PurchaseSystemState>();
 if(facts!==undefined){
  requireRule(exact(facts,['version','results'])&&facts.version===1&&Array.isArray(facts.results),'purchase.loadFailed');
  for(const row of facts.results){
   requireRule(exact(row,['intentID','productID','state'])&&typeof row.intentID==='string'&&!results.has(row.intentID)&&purchaseSystemStates.includes(row.state),'purchase.loadFailed');
   const intent=value.intents.find(i=>i.id===row.intentID);requireRule(intent&&intent.productID===row.productID&&intent.confirmedAt!==undefined&&intent.cancelledAt===undefined,'purchase.loadFailed');results.set(row.intentID,row.state);
  }
  requireRule(value.intents.filter(i=>i.confirmedAt!==undefined).every(i=>results.has(i.id)),'purchase.loadFailed');
 }
 const seen=new Set<string>();let active=0;
 for(const row of value.intents){
  requireRule(exact(row,['id','productID','displayPrice','createdAt'],['confirmedAt','cancelledAt'])&&typeof row.id==='string'&&uuid.test(row.id)&&!seen.has(row.id)&&catalog.products.some(product=>product.productID===row.productID)&&(row.displayPrice===''||price(row.displayPrice))&&stamp(row.createdAt),'purchase.loadFailed');
  seen.add(row.id);
  requireRule(row.confirmedAt===undefined||stamp(row.confirmedAt)&&row.confirmedAt>=row.createdAt,'purchase.loadFailed');
  requireRule(row.cancelledAt===undefined||stamp(row.cancelledAt)&&row.cancelledAt>=row.createdAt,'purchase.loadFailed');
  requireRule(row.confirmedAt===undefined||row.cancelledAt===undefined,'purchase.loadFailed');
  if(row.cancelledAt===undefined&&!releases(results.get(row.id)))active++;
 }
 requireRule(active<=1,'purchase.loadFailed');return value;
}
export function purchaseSnapshot(doc:Document,owner:string,facts?:PurchaseResults){
 const record=purchaseRecord(doc,owner,facts),intents=record?.intents.map(row=>{
  const systemState=facts?.results.find(r=>r.intentID===row.id)?.state;
  return {...row,state:row.cancelledAt!==undefined?'cancelled' as const:releases(systemState)?systemState!:row.confirmedAt!==undefined?'awaitingSystem' as const:'review' as const,...(systemState?{systemState}:{})};
 })??[];
 return {version:1,intents,active:intents.find(row=>row.state!=='cancelled'&&!releases(row.systemState))??null};
}
export function purchaseIntent(doc:Document,user:RawAccount,method:string,p:unknown,now:number,facts?:PurchaseResults){
 requireRule(object(p),'purchase.invalid');const previous=purchaseRecord(doc,user.id,facts);
 if(method==='purchase.observe'){requireRule(exact(p,[]),'purchase.invalid');return;}
 requireRule(['purchase.begin','purchase.confirm','purchase.cancel'].includes(method),'purchase.invalid');
 const purchasesPack=method!=='purchase.cancel';
 const hasQuote=Object.hasOwn(p,'displayPrice');
 requireRule(exact(p,purchasesPack?['intentID','productID']:['intentID'],purchasesPack?['displayPrice']:[])&&typeof p.intentID==='string'&&uuid.test(p.intentID)&&(!hasQuote||price(p.displayPrice)),'purchase.invalid');
 // 直接购买由 Apple 展示价格，空值只表示应用没有展示报价。
 const displayPrice=hasQuote?p.displayPrice:'';
 const record=previous??{version:1 as const,intents:[]},existing=record.intents.find(row=>row.id===p.intentID);
 if(method==='purchase.begin'){
  requireRule(catalog.products.some(row=>row.productID===p.productID),'purchase.invalid');
  if(existing){requireRule(existing.productID===p.productID&&existing.displayPrice===displayPrice,'purchase.conflict');return;}
  requireRule(!purchaseSnapshot(doc,user.id,facts).active,'purchase.inProgress');
  requireRule(!containsSubmissionID(doc,p.intentID),'purchase.conflict');const createdAt=nativeDate(now);requireRule(stamp(createdAt),'purchase.invalid');
  record.intents.push({id:p.intentID,productID:p.productID,displayPrice,createdAt});
 }else{
  requireRule(existing,'purchase.missing');
  if(method==='purchase.confirm'){
   requireRule(existing.productID===p.productID&&existing.displayPrice===displayPrice,'purchase.conflict');requireRule(existing.cancelledAt===undefined,'purchase.cancelled');
   if(existing.confirmedAt!==undefined)return;
   const confirmedAt=Math.max(existing.createdAt,nativeDate(now));requireRule(stamp(confirmedAt),'purchase.invalid');existing.confirmedAt=confirmedAt;
  }else{
   if(existing.cancelledAt!==undefined)return;requireRule(existing.confirmedAt===undefined,'purchase.alreadyConfirmed');
   const cancelledAt=Math.max(existing.createdAt,nativeDate(now));requireRule(stamp(cancelledAt),'purchase.invalid');existing.cancelledAt=cancelledAt;
  }
 }
 (doc.purchaseIntentsByAccount??={})[user.id]=record;
}
