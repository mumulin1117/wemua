import type {RawAccount} from './models';
import {count,emailKey,requireRule,trimInput,validEmail} from './rules';
export type FeedbackDraft={id:string;submissionID:string;revision:number;source:'general';email:string;body:string;updatedAt:number};
export type FeedbackReceipt={id:string;draftID:string;revision:number;source:'general';email:string;body:string;createdAt:number};
export type FeedbackRecord={version:1;draft?:FeedbackDraft;receipts:FeedbackReceipt[];activeReceiptID?:string};
const id=(v:unknown):v is string=>typeof v==='string'&&/^[\dA-F]{8}(?:-[\dA-F]{4}){3}-[\dA-F]{12}$/.test(v);
const revision=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0;
const exact=(p:Record<string,unknown>,keys:string[])=>p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).sort().join(',')===keys.sort().join(',');
function record(a:RawAccount){
 const r=a.feedback;if(r===undefined)return;
 requireRule(r&&r.version===1&&Array.isArray(r.receipts)&&Object.keys(r).every(k=>['version','draft','receipts','activeReceiptID'].includes(k)),'feedback.loadFailed');
 requireRule(r.receipts.every(v=>v&&id(v.id)&&id(v.draftID)&&revision(v.revision)&&v.source==='general'&&typeof v.email==='string'&&typeof v.body==='string'&&Number.isFinite(v.createdAt))&&new Set(r.receipts.map(v=>v.id)).size===r.receipts.length&&new Set(r.receipts.map(v=>v.draftID)).size===r.receipts.length,'feedback.loadFailed');
 const d=r.draft;
 requireRule(!d||(id(d.id)&&id(d.submissionID)&&revision(d.revision)&&d.source==='general'&&typeof d.email==='string'&&typeof d.body==='string'&&Number.isFinite(d.updatedAt)&&!r.receipts.some(v=>v.draftID===d.id||v.id===d.submissionID)),'feedback.loadFailed');
 requireRule(r.activeReceiptID===undefined||id(r.activeReceiptID)&&r.receipts.some(v=>v.id===r.activeReceiptID),'feedback.loadFailed');
 requireRule(!(r.activeReceiptID&&d),'feedback.loadFailed');return r;
}
export function feedbackSnapshot(a:RawAccount){const r=record(a);return {draft:r?.draft,receipt:r?.receipts.find(v=>v.id===r.activeReceiptID),latestReceipt:r?.receipts.at(-1),receiptCount:r?.receipts.length??0};}
export function feedbackIntent(a:RawAccount,method:string,raw:unknown,now:number){
 const p=raw as Record<string,any>,old=record(a);
 if(method==='feedback.draft'){
  requireRule(exact(p,['id','submissionID','revision','source','email','body'])&&id(p.id)&&id(p.submissionID)&&revision(p.revision)&&p.source==='general'&&typeof p.email==='string'&&p.email.length<=1000&&typeof p.body==='string'&&p.body.length<=16384&&count(p.body)<=2000,'feedback.invalidDraft');
  requireRule(!old?.activeReceiptID,'feedback.ackFirst');requireRule(!old?.receipts.some(v=>v.id===p.submissionID||v.draftID===p.id),'feedback.alreadySaved');
  const d=old?.draft;
  if(d){requireRule(d.id===p.id&&d.submissionID===p.submissionID,'feedback.conflict');if(d.revision===p.revision){requireRule(d.email===p.email&&d.body===p.body&&d.source===p.source,'feedback.conflict');return;}requireRule(p.revision>d.revision,'feedback.conflict');}
  const r=old??{version:1,receipts:[]};r.draft={...p,updatedAt:now} as FeedbackDraft;a.feedback=r;return;
 }
 if(method==='feedback.submit'){
  requireRule(exact(p,['draftID','submissionID','revision'])&&id(p.draftID)&&id(p.submissionID)&&revision(p.revision),'feedback.invalid');
  const receipt=old?.receipts.find(v=>v.id===p.submissionID||v.draftID===p.draftID);
  if(receipt){requireRule(receipt.id===p.submissionID&&receipt.draftID===p.draftID&&receipt.revision===p.revision,'feedback.conflict');return;}
  const d=old?.draft;requireRule(d&&d.id===p.draftID&&d.submissionID===p.submissionID&&d.revision===p.revision,'feedback.conflict');
  const body=trimInput(d.body),email=emailKey(d.email);
  requireRule(count(body)>0&&count(body)<=500&&!/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/u.test(body),'feedback.bodyError');
  requireRule(!email||email.length<=254&&validEmail(email),'feedback.emailError');
  old!.receipts.push({id:p.submissionID,draftID:d.id,revision:d.revision,source:d.source,email,body,createdAt:now});old!.activeReceiptID=p.submissionID;delete old!.draft;return;
 }
 if(method==='feedback.ack'){
  requireRule(exact(p,['receiptID'])&&id(p.receiptID),'feedback.invalid');requireRule(old&&old.receipts.some(v=>v.id===p.receiptID),'feedback.invalid');
  requireRule(!old.activeReceiptID||old.activeReceiptID===p.receiptID,'feedback.conflict');delete old.activeReceiptID;return;
 }
 requireRule(false,'feedback.invalid');
}
