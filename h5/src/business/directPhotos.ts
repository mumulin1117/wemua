import type {Document,RawAccount} from './models';
import {directAccess,ensureDirectPrivate} from './directMessages';
import {validateSelectedPhoto,validatedSinglePhoto,type PhotoProof} from './roomPhotos';
import {requireRule} from './rules';

const uuid=(value:unknown)=>{requireRule(typeof value==='string'&&/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value),'direct.invalid');return value.toUpperCase();};
import {containsSubmissionID as reserved} from './submissionIDs';
export function directPhotoContext(doc:Document,user:RawAccount,method:string,p:any,unavailable:string[]=[]){
 const fromPicker=method==='direct.photo.sendSelected';
 const sending=method==='direct.photo.send'||fromPicker;
 requireRule(p&&typeof p==='object'&&!Array.isArray(p)&&['direct.photo.begin','direct.photo.resolve','direct.photo.cancel','direct.photo.send','direct.photo.sendSelected'].includes(method),'direct.invalid');
 const expected=['conversationID','mediaOperationID',...(sending?['mediaID']:[])];
 requireRule(Object.keys(p).length===expected.length&&expected.every(k=>Object.hasOwn(p,k)),'direct.invalid');
 const conversationID=uuid(p.conversationID),operationID=uuid(p.mediaOperationID),mediaID=sending?uuid(p.mediaID):undefined;
 const {data,canSend}=directAccess(doc,user.id,conversationID,unavailable),selection=data.private?.photoSelections?.[conversationID],previous=data.messages.find(m=>m.id===operationID);
 if(previous){
  requireRule(previous.authorID===user.id&&previous.conversationID===conversationID&&previous.kind==='photo','direct.conflictingSubmission');
  if(sending)requireRule(previous.photoMediaIDs[0]===mediaID,'direct.conflictingSubmission');
  requireRule(method!=='direct.photo.cancel','chat.photo.alreadySent');
 }else{
  requireRule(method==='direct.photo.cancel'||canSend,'direct.unavailable');
  requireRule(!data.conversations.some(c=>c.id===operationID)&&!reserved(data.private?.drafts,operationID)&&!reserved(data.private?.voiceSelections,operationID)&&!reserved(data.private?.voiceEditors,operationID)&&!reserved(data.private?.expressionSelections,operationID)&&!reserved(data.private?.locationSelections,operationID)&&!reserved(doc.roomChatByAccount?.[user.id],operationID)&&!reserved(doc.publishingByAccount?.[user.id],operationID)&&!doc.roomChats?.messages.some(m=>m.id===operationID),'direct.conflictingSubmission');
  if(fromPicker)requireRule(!reserved(data.private?.photoSelections,operationID),'direct.conflictingSubmission');
  else requireRule(!selection||selection.mediaOperationID===operationID,'chat.photo.stale');
  requireRule(!Object.entries(data.private?.photoSelections??{}).some(([cid,s])=>cid!==conversationID&&s.mediaOperationID===operationID),'direct.conflictingSubmission');
 }
 return {conversationID,operationID,mediaID,selection,previous};
}
/** 新流程使用系统选图证明直接发送，旧候选走既有校验。 */
export function directPhotoIntent(doc:Document,user:RawAccount,method:string,p:any,date:number,proof:PhotoProof|undefined,unavailable:string[]=[]){
 const {conversationID,operationID,mediaID,selection,previous}=directPhotoContext(doc,user,method,p,unavailable);
 if(previous)return;
 if(method==='direct.photo.begin'){
  (ensureDirectPrivate(doc,user.id).photoSelections??={})[conversationID]??={mediaOperationID:operationID};return;
 }
 if(method==='direct.photo.cancel'){
  if(dataSelections(doc,user.id))delete dataSelections(doc,user.id)![conversationID];return;
 }
 if(method==='direct.photo.resolve'){
  requireRule(selection,'chat.photo.stale');
  requireRule(proof&&['idle','picking'].includes(proof.status??'')&&Array.isArray(proof.items)&&Array.isArray(proof.missingIDs),'media.missing');
  requireRule(proof.status!=='picking','chat.photo.picking');requireRule(!proof.missingIDs.length,'media.missing');
  if(!proof.items.length){requireRule(!selection.mediaID,'media.missing');delete dataSelections(doc,user.id)![conversationID];return;}
  selection.mediaID=validatedSinglePhoto(proof,selection.mediaID);return;
 }
 if(method==='direct.photo.sendSelected'){
  validateSelectedPhoto(proof,mediaID!);
 }else{
  requireRule(selection&&selection.mediaID===mediaID,'chat.photo.stale');
  validatedSinglePhoto(proof,mediaID);
 }
 doc.directMessages!.messages.push({id:operationID,conversationID,authorID:user.id,kind:'photo',photoMediaIDs:[mediaID!],createdAt:date});
 if(method==='direct.photo.send')delete dataSelections(doc,user.id)![conversationID];
}
const dataSelections=(doc:Document,owner:string)=>doc.directByAccount?.[owner]?.photoSelections;
