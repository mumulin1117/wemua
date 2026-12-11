import catalog from '../data/character-catalog.json' with {type:'json'};
import type {Document,RawAccount} from './models';
import {containsSubmissionID} from './submissionIDs';
import {millis,nativeDate,requireRule} from './rules';
import {characterAvatars,canUseCharacter} from './characters';

export type DrawMode='free'|'coins';
export type CardSelection={id:string;mode:DrawMode;dayKey:string;slot:number|null};
export type CardDraw={id:string;mode:DrawMode;slot:number;quoteDay:string;dayKey:string;confirmedAt:number;cost:number;characterID:string;revealedAt?:number};
export type SkySecretsRecord={version:1;zone:string;baseCollection:Record<string,number>;observedAt:number;draws:CardDraw[];unseen:string[];selection?:CardSelection};
/** Future credits are authored only by verified native transactions, never by a Vue command. */
export type CoinCredit={id:string;transactionID:string;productID:string;coins:number;createdAt:number};
const ids=new Set(catalog.characters.map(c=>c.id)),uuid=/^[\dA-F]{8}(-[\dA-F]{4}){3}-[\dA-F]{12}$/;
const object=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const exact=(v:unknown,keys:string[],optional:string[]=[])=>object(v)&&keys.every(k=>Object.hasOwn(v,k))&&Object.keys(v).every(k=>keys.includes(k)||optional.includes(k));
const natural=(v:unknown):v is number=>Number.isSafeInteger(v)&&Number(v)>=0;
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const date=(v:unknown):v is string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
const validID=(v:unknown):v is string=>typeof v==='string'&&uuid.test(v);
const mode=(v:unknown):v is DrawMode=>v==='free'||v==='coins';
const slot=(v:unknown):v is number=>natural(v)&&v<catalog.slots;
const formats=new Map<string,Intl.DateTimeFormat>(),boundaries=new Map<string,number>();
function formatter(zone:string){let value=formats.get(zone);if(!value){value=new Intl.DateTimeFormat('en-US',{timeZone:zone,calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit'});if(formats.size>=128)formats.clear();formats.set(zone,value);}return value;}
export function accountZone(value:string){try{return formatter(value).resolvedOptions().timeZone;}catch{return 'UTC';}}
function financialDay(now:number,zone:string){const parts=Object.fromEntries(formatter(zone).formatToParts(new Date(now)).map(p=>[p.type,p.value]));return parts.year+'-'+parts.month+'-'+parts.day;}
export function secureDrawTicket():number {
 const limit=Math.floor(0x100000000/catalog.ticketCount)*catalog.ticketCount,bytes=new Uint32Array(1);
 try{do{crypto.getRandomValues(bytes);}while(bytes[0]!>=limit);}catch{requireRule(false,'secrets.randomFailed');}
 return bytes[0]!%catalog.ticketCount;
}
export function characterForTicket(ticket:number){requireRule(natural(ticket)&&ticket<catalog.ticketCount,'secrets.randomFailed');let remaining=ticket;for(const c of catalog.characters){if(remaining<c.weight)return c.id;remaining-=c.weight;}throw Error('Invalid character catalogue');}
function collection(value:unknown):asserts value is Record<string,number>{requireRule(object(value)&&Object.entries(value).every(([id,n])=>ids.has(id)&&natural(n)),'secrets.loadFailed');}
function total(values:number[]){let n=0;for(const x of values){requireRule(natural(x)&&Number.isSafeInteger(n+x),'secrets.loadFailed');n+=x;}return n;}
function ownMap(doc:Document,key:'skySecretsByAccount'|'coinCreditsByAccount',owner:string){const value=doc[key];requireRule(value===undefined||object(value)&&Object.keys(value).every(id=>id===owner),'secrets.loadFailed');return value;}
export function skySecretsState(doc:Document,account:RawAccount):SkySecretsRecord|undefined {
 collection(account.collectedCharacters);
 const value=ownMap(doc,'skySecretsByAccount',account.id)?.[account.id] as SkySecretsRecord|undefined;
 if(value===undefined)return;
 requireRule(exact(value,['version','zone','baseCollection','observedAt','draws','unseen'],['selection'])&&value.version===1&&value.zone===accountZone(account.timeZoneID)&&finite(value.observedAt),'secrets.loadFailed');collection(value.baseCollection);
 requireRule(Array.isArray(value.draws)&&Array.isArray(value.unseen)&&new Set(value.unseen).size===value.unseen.length&&value.unseen.every(id=>ids.has(id)&&(account.collectedCharacters[id]??0)>0),'secrets.loadFailed');
 const seen=new Set<string>(),days=new Set<string>(),counts={...value.baseCollection};let pending=0;
 for(const d of value.draws){
  requireRule(exact(d,['id','mode','slot','quoteDay','dayKey','confirmedAt','cost','characterID'],['revealedAt'])&&validID(d.id)&&!seen.has(d.id)&&mode(d.mode)&&slot(d.slot)&&date(d.quoteDay)&&date(d.dayKey)&&finite(d.confirmedAt)&&d.confirmedAt<=value.observedAt&&ids.has(d.characterID)&&d.cost===(d.mode==='free'?0:catalog.coinCost)&&financialDay(millis(d.confirmedAt),value.zone)===d.dayKey,'secrets.loadFailed');
  seen.add(d.id);if(d.mode==='free'){requireRule(d.quoteDay===d.dayKey&&!days.has(d.dayKey),'secrets.loadFailed');days.add(d.dayKey);}
  if(d.revealedAt===undefined)pending++;else requireRule(finite(d.revealedAt)&&d.revealedAt>=d.confirmedAt&&d.revealedAt<=value.observedAt,'secrets.loadFailed');
  counts[d.characterID]=total([counts[d.characterID]??0,1]);
 }
 requireRule(pending<=1&&catalog.characters.every(c=>(counts[c.id]??0)===(account.collectedCharacters[c.id]??0)),'secrets.loadFailed');
 if(value.selection!==undefined){const s=value.selection;requireRule(exact(s,['id','mode','dayKey','slot'])&&validID(s.id)&&!seen.has(s.id)&&mode(s.mode)&&date(s.dayKey)&&(s.slot===null||slot(s.slot))&&pending===0,'secrets.loadFailed');}
 return value;
}
function creditTotal(doc:Document,owner:string){
 const rows=ownMap(doc,'coinCreditsByAccount',owner)?.[owner] as CoinCredit[]|undefined;
 if(rows===undefined)return 0;
 requireRule(Array.isArray(rows)&&rows.every(r=>exact(r,['id','transactionID','productID','coins','createdAt'])&&validID(r.id)&&typeof r.transactionID==='string'&&r.transactionID.length>0&&typeof r.productID==='string'&&r.productID.length>0&&natural(r.coins)&&r.coins>0&&finite(r.createdAt))&&new Set(rows.map(r=>r.id)).size===rows.length&&new Set(rows.map(r=>r.transactionID)).size===rows.length,'secrets.loadFailed');
 return total(rows.map(r=>r.coins));
}
function balance(doc:Document,owner:string,state:SkySecretsRecord|undefined){const result=creditTotal(doc,owner)-total(state?.draws.map(d=>d.cost)??[]);requireRule(natural(result),'secrets.loadFailed');return result;}
/** Find the next local date boundary, rather than adding a fixed 86400s. */
export function nextAccountMidnight(now:number,zone:string){
 const current=financialDay(now,zone),cacheKey=zone+'|'+current,cached=boundaries.get(cacheKey);if(cached&&cached>now)return cached;
 let low=Math.floor(now),high=low+72*60*60*1000;requireRule(financialDay(high,zone)!==current,'secrets.clockFailed');
 while(high-low>1){const middle=Math.floor((low+high)/2);if(financialDay(middle,zone)===current)low=middle;else high=middle;}
 if(boundaries.size>=128)boundaries.clear();boundaries.set(cacheKey,high);return high;
}
export function skySecretsSnapshot(doc:Document,account:RawAccount,now:number){
 requireRule(finite(now),'secrets.clockFailed');const state=skySecretsState(doc,account),effective=Math.max(now,state?millis(state.observedAt):now),zone=accountZone(account.timeZoneID),today=financialDay(effective,zone),coins=balance(doc,account.id,state);
 const pending=state?.draws.find(d=>d.revealedAt===undefined);
 return {version:catalog.version,zone,dayKey:today,now:effective,nextResetAt:nextAccountMidnight(effective,zone),coins,freeAvailable:!state?.draws.some(d=>d.mode==='free'&&d.dayKey===today),selection:state?.selection?structuredClone(state.selection):null,
  pendingDraw:pending?{id:pending.id,mode:pending.mode,slot:pending.slot,confirmedAt:millis(pending.confirmedAt),cost:pending.cost}:null,
  draws:state?.draws.filter(d=>d.revealedAt!==undefined).map(d=>{const earlier=state.draws.slice(0,state.draws.indexOf(d)).filter(x=>x.characterID===d.characterID).length,ownedBefore=(state.baseCollection[d.characterID]??0)+earlier;return {...d,isFirstDiscovery:ownedBefore===0,ownedAfter:ownedBefore+1,confirmedAt:millis(d.confirmedAt),revealedAt:millis(d.revealedAt!)};})??[],
  discovered:catalog.characters.filter(c=>(account.collectedCharacters[c.id]??0)>0).length,hiddenDiscovered:catalog.characters.filter(c=>c.rarity==='hidden'&&(account.collectedCharacters[c.id]??0)>0).length,totalOwned:total(Object.values(account.collectedCharacters)),
  characters:catalog.characters.map(c=>({...c,name:{...c.name},owned:account.collectedCharacters[c.id]??0,new:state?.unseen.includes(c.id)??false,usable:canUseCharacter(account,c.id),current:account.avatarID===c.id}))};
}
export function useCharacter(doc:Document,account:RawAccount,p:unknown){
 requireRule(object(p)&&exact(p,['characterID'])&&typeof p.characterID==='string'&&Object.hasOwn(characterAvatars,p.characterID),'secrets.invalid');
 skySecretsState(doc,account);
 requireRule(canUseCharacter(account,p.characterID),'secrets.locked');
 account.avatarID=p.characterID;
}
export function skySecretsIntent(doc:Document,account:RawAccount,method:string,raw:unknown,now:number,ticket=secureDrawTicket){
 requireRule(finite(now),'secrets.clockFailed');const p=raw as Record<string,unknown>,previous=skySecretsState(doc,account),effective=Math.max(now,previous?millis(previous.observedAt):now),zone=accountZone(account.timeZoneID),today=financialDay(effective,zone),when=nativeDate(effective);
 balance(doc,account.id,previous);
 const allowed=method==='secrets.observe'?[]:method==='secrets.begin'?['selectionID','mode']:method==='secrets.select'?['selectionID','slot']:method==='secrets.confirm'?['selectionID','mode','dayKey','slot']:method==='secrets.reveal'?['drawID']:method==='secrets.characterViewed'?['characterID']:['selectionID'];
 requireRule(['secrets.observe','secrets.begin','secrets.select','secrets.cancel','secrets.requote','secrets.confirm','secrets.reveal','secrets.characterViewed'].includes(method)&&exact(p,allowed,method==='secrets.begin'?['replaces']:[]),'secrets.invalid');
 const state:SkySecretsRecord=previous??{version:1,zone,baseCollection:{...account.collectedCharacters},observedAt:when,draws:[],unseen:[]};
 if(method==='secrets.begin'){
  requireRule(validID(p.selectionID)&&mode(p.mode)&&(p.replaces===undefined||validID(p.replaces)),'secrets.invalid');requireRule(!state.draws.some(d=>d.revealedAt===undefined),'secrets.revealFirst');
  if(state.selection?.id===p.selectionID){requireRule(state.selection.mode===p.mode,'secrets.conflict');return;}
  requireRule(!state.selection||p.replaces===state.selection.id,'secrets.selectionChanged');requireRule(!containsSubmissionID(doc,p.selectionID),'secrets.conflict');
  if(p.mode==='free')requireRule(!state.draws.some(d=>d.mode==='free'&&d.dayKey===today),'secrets.freeUsed');
  else requireRule(balance(doc,account.id,state)>=catalog.coinCost,'secrets.insufficient');
  state.selection={id:p.selectionID,mode:p.mode,dayKey:today,slot:null};
 }else if(method==='secrets.reveal'){
  requireRule(validID(p.drawID),'secrets.invalid');const d=state.draws.find(d=>d.id===p.drawID);requireRule(d,'secrets.drawMissing');if(d.revealedAt!==undefined)return;d.revealedAt=when;
 }else if(method==='secrets.characterViewed'){
  requireRule(typeof p.characterID==='string'&&ids.has(p.characterID),'secrets.invalid');state.unseen=state.unseen.filter(id=>id!==p.characterID);
 }else if(method!=='secrets.observe'){
  requireRule(validID(p.selectionID),'secrets.invalid');
  const completed=state.draws.find(d=>d.id===p.selectionID);
  if(completed&&method==='secrets.confirm'){requireRule(completed.mode===p.mode&&completed.slot===p.slot&&completed.quoteDay===p.dayKey,'secrets.conflict');return;}
  if(method==='secrets.cancel'&&!state.selection)return;
  const selection=state.selection;requireRule(selection?.id===p.selectionID,'secrets.selectionChanged');
  if(method==='secrets.cancel')delete state.selection;
  else if(method==='secrets.select'){requireRule(slot(p.slot),'secrets.invalid');selection.slot=p.slot;}
  else if(method==='secrets.requote')selection.dayKey=today;
  else{
   requireRule(mode(p.mode)&&slot(p.slot)&&date(p.dayKey),'secrets.invalid');requireRule(selection.mode===p.mode&&selection.slot===p.slot&&selection.dayKey===p.dayKey,'secrets.selectionChanged');requireRule(selection.dayKey===today,'secrets.dayChanged');
   if(selection.mode==='free')requireRule(!state.draws.some(d=>d.mode==='free'&&d.dayKey===today),'secrets.freeUsed');else requireRule(balance(doc,account.id,state)>=catalog.coinCost,'secrets.insufficient');
   const characterID=characterForTicket(ticket()),owned=account.collectedCharacters[characterID]??0;
   account.collectedCharacters[characterID]=total([owned,1]);if(!owned)state.unseen.push(characterID);
   state.draws.push({id:selection.id,mode:selection.mode,slot:p.slot,quoteDay:selection.dayKey,dayKey:today,confirmedAt:when,cost:selection.mode==='free'?0:catalog.coinCost,characterID});delete state.selection;
  }
 }
 state.observedAt=when;(doc.skySecretsByAccount??={})[account.id]=state;
}
