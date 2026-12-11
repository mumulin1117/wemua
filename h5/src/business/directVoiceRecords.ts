import {voiceAttachment,type VoiceAttachment,type VoiceEditing} from './voicePolicy';
export type DirectVoiceSelection={submissionID:string;voice:VoiceAttachment;origin?:{editorID:string;revision:number}};
export type DirectVoiceEditing=VoiceEditing;
export {isVoiceEditing as isDirectVoiceEditing} from './voicePolicy';
const uuid=(v:unknown):string=>{if(typeof v!=='string'||!(/^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/.test(v)))throw Error('invalid UUID');return v;};
const revision=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0;
export function isDirectVoiceSelection(value:unknown):value is DirectVoiceSelection {
 try {
  const s=value as DirectVoiceSelection;
  return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===(s.origin?3:2)&&Object.keys(s).every(k=>['submissionID','voice','origin'].includes(k))&&uuid(s.submissionID)===s.submissionID&&!!voiceAttachment(s.voice)&&
   (s.origin===undefined||!!s.origin&&Object.keys(s.origin).length===2&&Object.keys(s.origin).every(k=>['editorID','revision'].includes(k))&&uuid(s.origin.editorID)===s.origin.editorID&&revision(s.origin.revision));
 }catch{return false;}
}
