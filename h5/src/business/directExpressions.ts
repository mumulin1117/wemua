import type {Document,RawAccount} from './models';
import {directAccess,ensureDirectPrivate} from './directMessages';
import {isExpression} from './roomExpressions';
import {containsSubmissionID} from './submissionIDs';
import {requireRule} from './rules';

const uuid=(v:unknown):string=>{requireRule(typeof v==='string'&&/^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/.test(v),'direct.invalid');return v;};
/** A private candidate is never a message or room membership. All display and
 * replay uses bundled expression IDs; no new native or public-media grant. */
export function directExpressionIntent(doc:Document,user:RawAccount,method:string,p:any,date:number,unavailable:string[]=[]){
 requireRule(['direct.expression.select','direct.expression.send','direct.expression.post','direct.expression.discard'].includes(method)&&p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===3&&['conversationID','submissionID','emojiID'].every(k=>Object.hasOwn(p,k)),'direct.invalid');
 const cid=uuid(p.conversationID),id=uuid(p.submissionID);requireRule(isExpression(p.emojiID),'expression.invalid');
 const {data,canSend}=directAccess(doc,user.id,cid,unavailable),own=data.private,selected=own?.expressionSelections?.[cid],previous=data.messages.find(m=>m.id===id);
 if(previous){
  requireRule(previous.authorID===user.id&&previous.conversationID===cid&&previous.kind==='expression'&&previous.emojiID===p.emojiID,'direct.conflictingSubmission');
  requireRule(method!=='direct.expression.discard','expression.alreadySent');return;
 }
 requireRule(canSend||method==='direct.expression.discard','direct.unavailable');
 const immediate = method === 'direct.expression.post';
 requireRule(!selected||(immediate && selected.submissionID!==id)||selected.submissionID===id&&selected.emojiID===p.emojiID,'expression.stale');
 if(method==='direct.expression.discard'){
  requireRule(selected,'expression.stale');delete ensureDirectPrivate(doc,user.id).expressionSelections![cid];return;
 }
 requireRule(!containsSubmissionID(data.conversations,id)&&!containsSubmissionID(own?.drafts,id)&&!containsSubmissionID(own?.photoSelections,id)&&!containsSubmissionID(own?.voiceSelections,id)&&!containsSubmissionID(own?.voiceEditors,id)&&!containsSubmissionID(own?.locationSelections,id)&&!Object.entries(own?.expressionSelections??{}).some(([key,s])=>key!==cid&&s.submissionID===id)&&!containsSubmissionID(doc.roomChatByAccount?.[user.id],id)&&!containsSubmissionID(doc.roomChats?.messages,id)&&!containsSubmissionID(doc.publishingByAccount?.[user.id],id),'direct.conflictingSubmission');
 if(method==='direct.expression.select'){
  (ensureDirectPrivate(doc,user.id).expressionSelections??={})[cid]??={submissionID:id,emojiID:p.emojiID};return;
 }
 requireRule(immediate || selected,'expression.stale');
 doc.directMessages!.messages.push({id,conversationID:cid,authorID:user.id,kind:'expression',emojiID:p.emojiID,createdAt:date});
 if (selected?.submissionID === id) delete ensureDirectPrivate(doc,user.id).expressionSelections![cid];
}
