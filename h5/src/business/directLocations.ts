import type {Document,RawAccount} from './models';
import {directAccess,ensureDirectPrivate} from './directMessages';
import {isSharedLocation,sameLocation} from './roomLocations';
import {containsSubmissionID} from './submissionIDs';
import {requireRule} from './rules';
const uuid=(v:unknown):string=>{requireRule(typeof v==='string'&&/^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/.test(v),'direct.invalid');return v;};
/** The point is private progress until an explicit send. System freshness,
 * accuracy, permissions and map bitmaps are never part of persisted location. */
export function directLocationIntent(doc:Document,user:RawAccount,method:string,p:any,date:number,unavailable:string[]=[]){
 const select=method==='direct.location.select',discard=method==='direct.location.discard';
 requireRule(["direct.location.select","direct.location.send","direct.location.discard"].includes(method)&&p&&typeof p==='object'&&!Array.isArray(p),'direct.invalid');
 const required=['conversationID','submissionID',...(discard?[]:['location'])],allowed=[...required,...(select?['replacesSubmissionID']:[])];
 requireRule(required.every(k=>Object.hasOwn(p,k))&&Object.keys(p).every(k=>allowed.includes(k)),'direct.invalid');
 const cid=uuid(p.conversationID),id=uuid(p.submissionID),{data,canSend}=directAccess(doc,user.id,cid,unavailable),own=data.private,selected=own?.locationSelections?.[cid],previous=data.messages.find(m=>m.id===id);
 if(!discard)requireRule(isSharedLocation(p.location),'chat.location.invalid');
 const replaces=p.replacesSubmissionID===undefined?undefined:uuid(p.replacesSubmissionID);
 if(previous){
  requireRule(previous.authorID===user.id&&previous.conversationID===cid&&previous.kind==='location','direct.conflictingSubmission');
  requireRule(!discard,'chat.location.alreadySent');requireRule(sameLocation(previous.location,p.location),'direct.conflictingSubmission');return;
 }
 requireRule(canSend||discard,'direct.unavailable');
 if(discard){requireRule(selected?.submissionID===id,'chat.location.stale');delete ensureDirectPrivate(doc,user.id).locationSelections![cid];return;}
 requireRule(!containsSubmissionID(data.conversations,id)&&!containsSubmissionID(own?.drafts,id)&&!containsSubmissionID(own?.photoSelections,id)&&!containsSubmissionID(own?.voiceSelections,id)&&!containsSubmissionID(own?.voiceEditors,id)&&!containsSubmissionID(own?.expressionSelections,id)&&!Object.entries(own?.locationSelections??{}).some(([key,s])=>key!==cid&&s.submissionID===id)&&!containsSubmissionID(doc.roomChatByAccount?.[user.id],id)&&!containsSubmissionID(doc.roomChats?.messages,id)&&!containsSubmissionID(doc.publishingByAccount?.[user.id],id),'direct.conflictingSubmission');
 if(select){
  if(selected?.submissionID===id){requireRule(sameLocation(selected.location,p.location),'direct.conflictingSubmission');return;}
  requireRule(selected?replaces===selected.submissionID:replaces===undefined,'chat.location.stale');
  (ensureDirectPrivate(doc,user.id).locationSelections??={})[cid]={submissionID:id,location:{...p.location}};return;
 }
 requireRule(selected?.submissionID===id&&sameLocation(selected.location,p.location),'chat.location.stale');
 doc.directMessages!.messages.push({id,conversationID:cid,authorID:user.id,kind:'location',location:{...selected.location},createdAt:date});
 delete ensureDirectPrivate(doc,user.id).locationSelections![cid];
}
