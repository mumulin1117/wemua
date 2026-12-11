import { requireMutualConnection } from './connections';
import type { Document, RawAccount, SharedLocation } from './models';
import { count, millis, requireRule, trimInput } from './rules';
import { restrictedUserIDs } from './socialSafety';
import {isPublishedVoice,type PublishedVoice} from './voicePolicy';
import {isDirectVoiceSelection,isDirectVoiceEditing,type DirectVoiceSelection,type DirectVoiceEditing} from './directVoiceRecords';
export type {DirectVoiceSelection,DirectVoiceEditing} from './directVoiceRecords';
import {containsSubmissionID} from './submissionIDs';
import {isExpression} from './roomExpressions';
import {isSharedLocation} from './roomLocations';

export type DirectConversation = {id:string;leftUserID:string;rightUserID:string;createdAt:number};
export type DirectPhotoSelection = {mediaOperationID:string;mediaID?:string};
export type DirectMessage = {id:string;conversationID:string;authorID:string;createdAt:number} & ({body:string;kind?:never;photoMediaIDs?:never;voice?:never;emojiID?:never;location?:never}|{kind:'photo';photoMediaIDs:[string];body?:never;voice?:never;emojiID?:never;location?:never}|{kind:'voice';voice:PublishedVoice;body?:never;photoMediaIDs?:never;emojiID?:never;location?:never}|{kind:'expression';emojiID:string;body?:never;photoMediaIDs?:never;voice?:never;location?:never}|{kind:'location';location:SharedLocation;body?:never;voice?:never;photoMediaIDs?:never;emojiID?:never});
export type DirectPrivate = {drafts:Record<string,{text:string;submissionID:string}>;readIDs:Record<string,string[]>;dismissedPrompts:string[];photoSelections?:Record<string,DirectPhotoSelection>;voiceSelections?:Record<string,DirectVoiceSelection>;expressionSelections?:Record<string,{submissionID:string;emojiID:string}>;locationSelections?:Record<string,{submissionID:string;location:SharedLocation}>;voiceEditors?:Record<string,DirectVoiceEditing>};
export type DirectState = {version:1;conversations:DirectConversation[];messages:DirectMessage[]};
const pattern=/^[\dA-F]{8}(-[\dA-F]{4}){3}-[\dA-F]{12}$/;
const validID=(v:unknown):v is string=>typeof v==='string'&&pattern.test(v);
const record=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=(v:unknown,expected:string[])=>record(v)&&Object.keys(v).length===expected.length&&expected.every(k=>Object.hasOwn(v,k));
const id=(v:unknown)=>{requireRule(typeof v==='string'&&pattern.test(v.toUpperCase()),'direct.invalid');return v.toUpperCase();};
const participant=(c:DirectConversation,owner:string)=>c.leftUserID===owner||c.rightUserID===owner;
const peer=(c:DirectConversation,owner:string)=>c.leftUserID===owner?c.rightUserID:c.leftUserID;
const known=(doc:Document,userID:string)=>doc.accounts.some(a=>a.id===userID)||!!doc.community?.authors.some(a=>a.id===userID);

/** 校验当前账号可见的私信。缺表视为空，损坏表保留原样并提示错误。 */
export function directState(doc:Document,owner:string){
 const table=doc.directMessages;
 requireRule(table===undefined||(keys(table,['version','conversations','messages'])&&table.version===1&&Array.isArray(table.conversations)&&Array.isArray(table.messages)),'direct.loadFailed');
 const conversations=table?.conversations??[],messages=table?.messages??[];
 requireRule(conversations.every(c=>keys(c,['id','leftUserID','rightUserID','createdAt'])&&validID(c.id)&&validID(c.leftUserID)&&validID(c.rightUserID)&&c.leftUserID<c.rightUserID&&Number.isFinite(c.createdAt))&&new Set(conversations.map(c=>c.id)).size===conversations.length&&new Set(conversations.map(c=>c.leftUserID+':'+c.rightUserID)).size===conversations.length,'direct.loadFailed');
 requireRule(messages.every(m=>record(m)&&(m.kind==='photo'?keys(m,['id','conversationID','authorID','kind','photoMediaIDs','createdAt'])&&Array.isArray(m.photoMediaIDs)&&m.photoMediaIDs.length===1&&m.photoMediaIDs.every(validID):m.kind==='location'?keys(m,['id','conversationID','authorID','kind','location','createdAt'])&&isSharedLocation(m.location):m.kind==='expression'?keys(m,['id','conversationID','authorID','kind','emojiID','createdAt'])&&isExpression(m.emojiID):m.kind==='voice'?keys(m,['id','conversationID','authorID','kind','voice','createdAt'])&&isPublishedVoice(m.voice):keys(m,['id','conversationID','authorID','body','createdAt'])&&typeof m.body==='string')&&validID(m.id)&&validID(m.conversationID)&&validID(m.authorID)&&Number.isFinite(m.createdAt)&&conversations.some(c=>c.id===m.conversationID&&participant(c,m.authorID)))&&new Set(messages.map(m=>m.id)).size===messages.length&&!messages.some(m=>conversations.some(c=>c.id===m.id)),'direct.loadFailed');
 requireRule(doc.directByAccount===undefined||record(doc.directByAccount),'direct.loadFailed');
 const state=doc.directByAccount?.[owner];
 requireRule(state===undefined||(record(state)&&keys(state,['drafts','readIDs','dismissedPrompts',...(['photoSelections','voiceSelections','voiceEditors','expressionSelections','locationSelections'].filter(k=>Object.hasOwn(state,k)))])&&record(state.drafts)&&record(state.readIDs)&&Array.isArray(state.dismissedPrompts)&&Object.entries(state.drafts).every(([cid,d])=>validID(cid)&&keys(d,['text','submissionID'])&&typeof d.text==='string'&&count(d.text)<=5000&&validID(d.submissionID))&&Object.entries(state.readIDs).every(([cid,ids])=>validID(cid)&&Array.isArray(ids)&&ids.every(validID))&&state.dismissedPrompts.every(validID)&&(state.photoSelections===undefined||record(state.photoSelections)&&Object.entries(state.photoSelections).every(([cid,p])=>validID(cid)&&record(p)&&keys(p,['mediaOperationID',...(Object.hasOwn(p,'mediaID')?['mediaID']:[])])&&validID(p.mediaOperationID)&&(p.mediaID===undefined||validID(p.mediaID))))),'direct.loadFailed');
 requireRule(!state||(state.voiceSelections===undefined||record(state.voiceSelections)&&Object.entries(state.voiceSelections).every(([cid,v])=>validID(cid)&&isDirectVoiceSelection(v)))&&(state.voiceEditors===undefined||record(state.voiceEditors)&&Object.entries(state.voiceEditors).every(([cid,v])=>validID(cid)&&isDirectVoiceEditing(v))),'direct.loadFailed');
 requireRule(!state||state.expressionSelections===undefined||record(state.expressionSelections)&&Object.entries(state.expressionSelections).every(([cid,v])=>validID(cid)&&keys(v,['submissionID','emojiID'])&&validID(v.submissionID)&&isExpression(v.emojiID)),'direct.loadFailed');
 requireRule(!state||state.locationSelections===undefined||record(state.locationSelections)&&Object.entries(state.locationSelections).every(([cid,v])=>validID(cid)&&keys(v,['submissionID','location'])&&validID(v.submissionID)&&isSharedLocation(v.location)),'direct.loadFailed');
 return {conversations,messages,private:state};
}
export function ensureDirectPrivate(doc:Document,owner:string):DirectPrivate{return (doc.directByAccount??={})[owner]??={drafts:{},readIDs:{},dismissedPrompts:[]};}

/** Vue owns all conversation/product semantics. Native owns participant read,
 * immutable sender rows and atomic merge; no direct.* native methods exist. */
export function directIntent(doc:Document,user:RawAccount,method:string,p:unknown,date:number,unavailable:string[]=[]){
 requireRule(record(p),'direct.invalid');
 const data=directState(doc,user.id),restricted=restrictedUserIDs(doc,user.id,unavailable);
 if(method==='direct.open'||method==='direct.profileOpen'){
  requireRule(keys(p,['userID','conversationID']),'direct.invalid');const other=id(p.userID),cid=id(p.conversationID);
  requireRule(other!==user.id,'direct.self');
  // 主页Chat每次先验互关，已有会话也不能绕过；消息列表打开历史仍走原入口。
  if (method === 'direct.profileOpen') requireMutualConnection(doc, user.id, other, unavailable);
  requireRule(!restricted.has(other),'direct.unavailable');
  const existing=data.conversations.find(c=>participant(c,user.id)&&peer(c,user.id)===other);
  if(existing)return;
  requireRule(known(doc,other),'direct.unavailable');
  requireRule(!data.conversations.some(c=>c.id===cid)&&!data.messages.some(m=>m.id===cid),'direct.conflictingSubmission');
  const [leftUserID,rightUserID]=[user.id,other].sort() as [string,string];
  (doc.directMessages??={version:1,conversations:[],messages:[]}).conversations.push({id:cid,leftUserID,rightUserID,createdAt:date});return;
 }
 const cid=id(p.conversationID),conversation=data.conversations.find(c=>c.id===cid&&participant(c,user.id));
 requireRule(conversation,'direct.missing');const other=peer(conversation,user.id);
 const canSend=known(doc,other)&&!restricted.has(other);
 if(method==='direct.draft'||method==='direct.send'){
  requireRule(keys(p,['conversationID','submissionID','text'])&&typeof p.text==='string','direct.invalid');
  const mid=id(p.submissionID),previous=data.messages.find(m=>m.id===mid);
  requireRule(!data.conversations.some(c=>c.id===mid),'direct.conflictingSubmission');
  if(method==='direct.send'){
   const text=trimInput(p.text);requireRule(count(text)>0&&count(text)<=500,'direct.textInvalid');
   if(previous){requireRule(previous.authorID===user.id&&previous.conversationID===cid&&previous.body===text,'direct.conflictingSubmission');return;}
  }else{
   requireRule(count(p.text)<=5000,'direct.invalid');
   if(previous){requireRule(previous.authorID===user.id&&previous.conversationID===cid&&previous.kind===undefined,'direct.conflictingSubmission');return;}
  }
  requireRule(canSend,'direct.unavailable');
  requireRule(!Object.values(data.private?.photoSelections??{}).some(s=>s.mediaOperationID===mid)&&!containsSubmissionID(data.private?.voiceSelections,mid)&&!containsSubmissionID(data.private?.voiceEditors,mid)&&!containsSubmissionID(data.private?.expressionSelections,mid)&&!containsSubmissionID(data.private?.locationSelections,mid),'direct.conflictingSubmission');
  const draft=data.private?.drafts[cid];requireRule(!draft||draft.submissionID===mid,'direct.staleDraft');
  requireRule(!Object.entries(data.private?.drafts??{}).some(([otherID,d])=>otherID!==cid&&d.submissionID===mid),'direct.conflictingSubmission');
  if(method==='direct.draft'){ensureDirectPrivate(doc,user.id).drafts[cid]={text:p.text,submissionID:mid};return;}
  doc.directMessages!.messages.push({id:mid,conversationID:cid,authorID:user.id,body:trimInput(p.text),createdAt:date});
  delete ensureDirectPrivate(doc,user.id).drafts[cid];return;
 }
 if(method==='direct.read'){
  requireRule(!restricted.has(other),'direct.unavailable');
  requireRule(keys(p,['conversationID','messageIDs'])&&Array.isArray(p.messageIDs)&&p.messageIDs.length<=1000,'direct.invalid');
  const ids=p.messageIDs.map(id);requireRule(ids.every(mid=>data.messages.some(m=>m.id===mid&&m.conversationID===cid)),'direct.invalid');
  const incoming=ids.filter(mid=>data.messages.some(m=>m.id===mid&&m.authorID!==user.id));
  if(!incoming.length)return;
  const read=(ensureDirectPrivate(doc,user.id).readIDs[cid]??=[]);for(const mid of incoming)if(!read.includes(mid))read.push(mid);return;
 }
 if(method==='direct.dismissPrompt'){
  requireRule(!restricted.has(other),'direct.unavailable');
  requireRule(keys(p,['conversationID']),'direct.invalid');const dismissed=ensureDirectPrivate(doc,user.id).dismissedPrompts;if(!dismissed.includes(cid))dismissed.push(cid);return;
 }
 requireRule(false,'h5.invalidRequest');
}

export function directSnapshot(doc:Document,owner:string,unavailable:string[]=[]){
 const data=directState(doc,owner),restricted=restrictedUserIDs(doc,owner,unavailable);
 // 双向屏蔽的整段私信都不投影，双方的消息、草稿和已读记录继续留在本地。
 const conversations=data.conversations.filter(c=>participant(c,owner)&&!restricted.has(peer(c,owner))).map(c=>{
  const userID=peer(c,owner),available=known(doc,userID);
  const messages=data.messages.filter(m=>m.conversationID===c.id).sort((a,b)=>a.createdAt-b.createdAt||a.id.localeCompare(b.id));
  const read=new Set(data.private?.readIDs[c.id]??[]);
   return {id:c.id,userID,available,createdAt:millis(c.createdAt),messages:messages.map(m=>({
     ...m, kind:m.kind??'text', body:m.body??'', createdAt:millis(m.createdAt), own:m.authorID===owner,
   })),
   unread:available?messages.filter(m=>m.authorID!==owner&&!read.has(m.id)).length:0,
   locationSelection:data.private?.locationSelections?.[c.id]?structuredClone(data.private.locationSelections[c.id]):null,
   expressionSelection:data.private?.expressionSelections?.[c.id]?{...data.private.expressionSelections[c.id]}:null,
   voiceSelection:data.private?.voiceSelections?.[c.id]?structuredClone(data.private.voiceSelections[c.id]):null,
   voiceEditor:data.private?.voiceEditors?.[c.id]?structuredClone(data.private.voiceEditors[c.id]):null,
   photoSelection:data.private?.photoSelections?.[c.id]?{...data.private.photoSelections[c.id]}:null,
   draft:data.private?.drafts[c.id]?{...data.private.drafts[c.id]}:null,promptDismissed:data.private?.dismissedPrompts.includes(c.id)??false};
 }).sort((a,b)=>(b.messages.at(-1)?.createdAt??b.createdAt)-(a.messages.at(-1)?.createdAt??a.createdAt)||a.id.localeCompare(b.id));
 return {conversations,unread:conversations.reduce((sum,c)=>sum+c.unread,0)};
}

/** Shared sender eligibility; historical replay and cancel remain separate intents. */
export function directAccess(doc:Document,owner:string,conversationID:string,unavailable:string[]=[]){
 const data=directState(doc,owner),conversation=data.conversations.find(c=>c.id===conversationID&&participant(c,owner));requireRule(conversation,'direct.missing');
 return {data,conversation,canSend:known(doc,peer(conversation,owner))&&!restrictedUserIDs(doc,owner,unavailable).has(peer(conversation,owner))};
}
