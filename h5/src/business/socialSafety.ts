import { count, legacyNavigation, requireRule, trimInput, validateDirectory } from './rules';
import type { Document, RawAccount } from './models';
import type { Route } from '../services/state';
export const reportReasons = ['harassment','spam','fake_profile','inappropriate_content','other'] as const;
export const roomReportReasons = ['room_harassment', 'room_spam', 'room_content', 'room_privacy', 'other'] as const;
export type ReportReason = typeof reportReasons[number] | typeof roomReportReasons[number];
export type SafetyTarget =
 | {kind:'user'|'post'|'reply';id:string;userID:string;postID?:string}
 | {kind:'room';id:string;userID?:never;postID?:never};
export type ReportRecord = {id:string;target:SafetyTarget;reasonID:ReportReason;details:string;alsoBlock:boolean;createdAt:number};
export function matchesReport(route: Route, report: ReportRecord) {
 return route.page === 'report' && route.id === report.id && route.targetKind === report.target.kind && route.targetID === report.target.id;
}
export type BlockRecord = {userID:string;createdAt:number};
export type SafetyRecord = {blocks:BlockRecord[];reports:ReportRecord[]};
const uuid=(value:unknown):string=>{requireRule(typeof value==='string'&&/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value),'safety.invalid');return value.toUpperCase();};
const record=(doc:Document,userID:string):SafetyRecord=>(doc.socialSafetyByAccount??={})[userID]??=({blocks:[],reports:[]});
export function restrictedUserIDs(doc:Document,userID:string,unavailableUserIDs:string[]=[]):Set<string>{
 return new Set([...unavailableUserIDs,...(doc.socialSafetyByAccount?.[userID]?.blocks??[]).map(b=>b.userID)].filter(id=>id!==userID));
}
function known(doc:Document,id:string){return doc.accounts.some(a=>a.id===id)||!!doc.community?.authors.some(a=>a.id===id);}
function target(doc:Document,value:any):SafetyTarget{
 requireRule(value&&['room','user','post','reply'].includes(value.kind),'safety.invalid');
 const id=uuid(value.id);
 if(value.kind==='room'){
  const directory=validateDirectory(doc.roomDirectory);
  requireRule(directory.rooms.some(room=>room.id===id),'safety.unavailable');
  return {kind:'room',id};
 }
 const reply=value.kind==='reply'?doc.community?.replies.find(r=>r.id===id&&!r.deleted):undefined;
 const userID=value.kind==='user'?id:value.kind==='post'?doc.community?.posts.find(p=>p.id===id)?.authorID:reply?.authorID;
 requireRule(userID&&known(doc,userID),'safety.unavailable');
 if(value.kind==='reply')requireRule(reply&&doc.community?.posts.some(p=>p.id===reply.postID),'safety.unavailable');
 return {kind:value.kind,id,userID,...(reply?{postID:reply.postID}:{})};
}
function block(doc:Document,userID:string,targetID:string,date:number){
 const row=record(doc,userID);
 const alreadyBlocked=row.blocks.some(b=>b.userID===targetID);
 if(!alreadyBlocked)row.blocks.push({userID:targetID,createdAt:date});
 // 屏蔽时移除双向关注；重复提交不会再次退出页面。
 if(doc.community)doc.community.follows=doc.community.follows.filter(f=>!((f.userID===userID&&f.authorID===targetID)||(f.userID===targetID&&f.authorID===userID)));
 if(alreadyBlocked || (!doc.h5NavigationByAccount?.[userID] && !doc.navigationByAccount?.[userID]))return;

 // 同次提交保存返回位置。若来源也是对方的内容，继续退到最近可见的页面。
 const nav = doc.h5NavigationByAccount?.[userID] ?? legacyNavigation(doc.navigationByAccount?.[userID]);
 const posts = new Set(doc.community?.posts.filter(post => post.authorID === targetID).map(post => post.id));
 const replies = new Set(doc.community?.replies.filter(reply => reply.authorID === targetID || posts.has(reply.postID)).map(reply => reply.id));
 const chats = new Set(doc.directMessages?.conversations?.filter(c =>
   c.leftUserID === targetID || c.rightUserID === targetID).map(c => c.id));
 nav.stacks[nav.selectedTab]?.pop();
 for (const tab of Object.keys(nav.stacks) as (keyof typeof nav.stacks)[]) {
   nav.stacks[tab] = nav.stacks[tab]?.filter(route => {
     if (route.page === 'profile' || route.page === 'video') return route.id !== targetID;
     if (route.page === 'direct' && route.id) return !chats.has(route.id);
     if (route.page === 'moment' && route.id) return !posts.has(route.id);
     if (route.page === 'report' && route.targetID) {
       return route.targetID !== targetID && !posts.has(route.targetID) && !replies.has(route.targetID);
     }
     return true;
   });
 }
 (doc.h5NavigationByAccount ??= {})[userID] = nav;
}
function closeSubmittedReport(doc: Document, userID: string, report: ReportRecord) {
 const nav = doc.h5NavigationByAccount?.[userID];
 const stack = nav?.stacks[nav.selectedTab];
 const current = stack?.at(-1);
 if(current && matchesReport(current, report)) stack?.pop();
}
/** 举报与同时拉黑共用一次写入，重复提交时校验原目标。 */
export function safetyIntent(doc:Document,user:RawAccount,method:string,p:any,date:number,unavailableUserIDs:string[]=[]){
 const restricted=restrictedUserIDs(doc,user.id,unavailableUserIDs);
 if(method==='safety.report'){
  const id=uuid(p.submissionID);
  requireRule(typeof p.details==='string'&&count(p.details)<=5000&&typeof p.alsoBlock==='boolean','safety.invalid');
  const details=trimInput(p.details),subject=target(doc,p.target);
  if(subject.kind==='room'){
   requireRule(roomReportReasons.includes(p.reasonID)&&!p.alsoBlock,'safety.invalid');
  }else{
   requireRule(reportReasons.includes(p.reasonID),'safety.invalid');
   requireRule(subject.userID!==user.id,'safety.self');
  }
  const previous=doc.socialSafetyByAccount?.[user.id]?.reports.find(r=>r.id===id);
  if(previous){
   requireRule(previous.target.kind===subject.kind&&previous.target.id===subject.id&&previous.target.userID===subject.userID&&previous.target.postID===subject.postID&&previous.reasonID===p.reasonID&&previous.details===details&&previous.alsoBlock===p.alsoBlock,'safety.conflictingSubmission');
   closeSubmittedReport(doc,user.id,previous);
   return;
  }
  if(subject.kind!=='room')requireRule(!restricted.has(subject.userID),'safety.unavailable');
  const report: ReportRecord = {id,target:subject,reasonID:p.reasonID,details,alsoBlock:p.alsoBlock,createdAt:date};
  record(doc,user.id).reports.push(report);
  if(subject.kind!=='room'&&p.alsoBlock)block(doc,user.id,subject.userID,date);
  closeSubmittedReport(doc,user.id,report);
  return;
 }
 const targetID=uuid(p.userID);requireRule(targetID!==user.id,'safety.self');
 if(method==='safety.block'){requireRule(known(doc,targetID),'safety.unavailable');block(doc,user.id,targetID,date);return;}
 if(method==='safety.unblock'){
  const row=doc.socialSafetyByAccount?.[user.id];if(row)row.blocks=row.blocks.filter(b=>b.userID!==targetID);return;
 }
 requireRule(false,'h5.invalidRequest');
}
