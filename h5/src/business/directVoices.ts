import type {Document,RawAccount} from './models';
import {directAccess,ensureDirectPrivate} from './directMessages';
import {containsSubmissionID} from './submissionIDs';
import {requireRule} from './rules';
import {voiceAttachment,voiceEditor,selectedVoice,type VoiceAttachment,type VoiceEditor} from './voicePolicy';

const uuid=(v:unknown):string=>{requireRule(typeof v==='string'&&/^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/.test(v),'direct.invalid');return v;};
const sameVoice=(a:VoiceAttachment,b:VoiceAttachment)=>a.rawMediaID===b.rawMediaID&&a.processedMediaID===b.processedMediaID&&a.mediaID===b.mediaID&&a.duration===b.duration&&a.disguise===b.disguise;
const revision=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0;
/** Private editor/confirmed candidate and explicit send stay in Vue. Native
 * owns actual file proof/receipt production, never a direct.voice command. */
export function directVoiceIntent(doc:Document,user:RawAccount,method:string,p:any,date:number,unavailable:string[]=[]):VoiceAttachment|VoiceEditor|undefined {
 if (method === 'direct.voice.sendEditor') {
  const {voice, ...editorParams} = p;
  const conversationID = uuid(p.conversationID), submissionID = uuid(p.submissionID);
  if (!doc.directMessages?.messages.some(message => message.id === submissionID)) {
   directVoiceIntent(doc, user, 'direct.voice.useEditor', editorParams, date, unavailable);
  }
  return directVoiceIntent(doc, user, 'direct.voice.send', {conversationID, submissionID, voice}, date, unavailable);
 }
 const fields:Record<string,string[]>={select:['conversationID','submissionID','voice','replacesSubmissionID'],send:['conversationID','submissionID','voice'],discard:['conversationID','submissionID'],openEditor:['conversationID','editorID'],saveEditor:['conversationID','editorID','revision','editor'],useEditor:['conversationID','editorID','revision','submissionID','replacesSubmissionID'],discardEditor:['conversationID','editorID','revision']};
 const action=method.slice('direct.voice.'.length),allowed=fields[action];
 requireRule(method.startsWith('direct.voice.')&&Object.hasOwn(fields,action)&&allowed&&p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).every(k=>allowed.includes(k)),'direct.invalid');
 const cid=uuid(p.conversationID),{data,canSend}=directAccess(doc,user.id,cid,unavailable),own=data.private,current=own?.voiceEditors?.[cid],selection=own?.voiceSelections?.[cid];
 const editorAction=action.endsWith('Editor'),intentID=uuid(editorAction?p.editorID:p.submissionID);
 if(editorAction&&action!=='openEditor')requireRule(revision(p.revision),'direct.invalid');
 const previous=action==='send'||action==='select'?data.messages.find(m=>m.id===intentID):undefined;
 const voice=action==='send'||action==='select'?voiceAttachment(p.voice):null;
 if(action==='send'||action==='select')requireRule(voice,'voice.invalid');
 if(previous){
  requireRule(previous.authorID===user.id&&previous.conversationID===cid&&previous.kind==='voice'&&previous.voice.mediaID===voice!.mediaID&&previous.voice.duration===voice!.duration&&previous.voice.disguise===voice!.disguise,'direct.conflictingSubmission');
  return; // Never adopt private IDs supplied in a replay of the saved payload.
 }
 requireRule(canSend||['discard','discardEditor'].includes(action),'direct.unavailable');
 const state=()=>ensureDirectPrivate(doc,user.id);
 const unused=(id:string,exceptSelection=false)=>{
  requireRule(!containsSubmissionID(data.conversations,id)&&!containsSubmissionID(data.messages,id)&&!containsSubmissionID(own?.drafts,id)&&!containsSubmissionID(own?.photoSelections,id)&&!containsSubmissionID(own?.expressionSelections,id)&&!containsSubmissionID(own?.locationSelections,id)&&
   !containsSubmissionID(own?.voiceEditors,id)&&!containsSubmissionID(Object.fromEntries(Object.entries(own?.voiceSelections??{}).filter(([key,s])=>!exceptSelection||key!==cid||s.submissionID!==id)),id)&&
   !containsSubmissionID(doc.roomChatByAccount?.[user.id],id)&&!containsSubmissionID(doc.roomChats?.messages,id)&&!containsSubmissionID(doc.publishingByAccount?.[user.id],id),'direct.conflictingSubmission');
 };
 if(action==='openEditor'){
  if(current){requireRule(current.id===intentID,'chat.voice.stale');return;}
  unused(intentID);(state().voiceEditors??={})[cid]={id:intentID,revision:0,editor:{disguiseRequested:false,useProcessed:false}};return;
 }
 if(editorAction){
  if(action==='useEditor'){
   uuid(p.submissionID);requireRule(p.submissionID!==intentID,'direct.conflictingSubmission');
   if(selection&&selection.submissionID===p.submissionID){requireRule(selection.origin?.editorID===intentID&&selection.origin.revision===p.revision,'direct.conflictingSubmission');return;}
  }
  requireRule(current?.id===intentID&&current.revision===p.revision,'chat.voice.stale');
  if(action==='discardEditor'){delete state().voiceEditors![cid];return;}
  if(action==='saveEditor'){
   const editor=voiceEditor(p.editor);requireRule(editor,'voice.invalid');requireRule(current.revision<Number.MAX_SAFE_INTEGER,'chat.voice.stale');current.editor=editor;current.revision++;return editor;
  }
  const selected=selectedVoice(current.editor);requireRule(selected,'voice.finishFirst');
  delete state().voiceEditors![cid];
  const result=directVoiceIntent(doc,user,'direct.voice.select',{conversationID:cid,submissionID:p.submissionID,voice:selected,...(p.replacesSubmissionID===undefined?{}:{replacesSubmissionID:p.replacesSubmissionID})},date,unavailable);
  state().voiceSelections![cid]!.origin={editorID:intentID,revision:p.revision};return result;
 }
 if(action==='discard'){
  requireRule(!data.messages.some(m=>m.id===intentID),'chat.voice.alreadySent');requireRule(selection?.submissionID===intentID,'chat.voice.stale');delete state().voiceSelections![cid];return;
 }
 requireRule(!current,'voice.finishFirst');unused(intentID,true);
 if(action==='select'){
  const replaces=p.replacesSubmissionID===undefined?undefined:uuid(p.replacesSubmissionID);
  if(selection?.submissionID===intentID)requireRule(sameVoice(selection.voice,voice!),'direct.conflictingSubmission');
  else {requireRule(selection?replaces===selection.submissionID:replaces===undefined,'chat.voice.stale');(state().voiceSelections??={})[cid]={submissionID:intentID,voice:voice!};}
  return voice!;
 }
 requireRule(selection?.submissionID===intentID&&sameVoice(selection.voice,voice!),'chat.voice.stale');
 doc.directMessages!.messages.push({id:intentID,conversationID:cid,authorID:user.id,kind:'voice',voice:{mediaID:voice!.mediaID,duration:voice!.duration,disguise:voice!.disguise},createdAt:date});
 delete state().voiceSelections![cid];return voice!;
}
