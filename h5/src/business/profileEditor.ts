import type { RawAccount } from './models';
import presetAccount from '../data/demo.json' with {type:'json'};
import interests from '../data/demo-profiles.json' with {type:'json'};
import { canUseCharacter } from './characters';
import { count, requireRule, trimInput } from './rules';

/** 只迁移预置账号的旧默认昵称，保留用户已保存的资料。 */
export function accountNickname(account: RawAccount): string {
  if (account.id === presetAccount.account.id && account.nickname === 'Little Cloud' && !account.publicProfile) {
    return presetAccount.account.nickname;
  }
  return account.nickname;
}

/** Explicitly published fields only. Legacy private interests are never inferred. */
export function publishedProfile(a: RawAccount) {
  const p=a.publicProfile;
  return p && typeof p.bio==='string' && Array.isArray(p.interestIDs)
    ? {bio:p.bio,interestIDs:p.interestIDs.filter(id=>Object.hasOwn(interests.interests,id))}
    : null;
}
export function profileBase(a:Pick<RawAccount,'nickname'|'avatarID'|'publicProfile'>) {
  return {nickname:a.nickname,avatarID:a.avatarID,revision:a.publicProfile?.revision??0};
}
/** Desired values and a durable operation ID make a lost acknowledgement retry safe.
 * Compare editor baseline as well as storage CAS: a stale form cannot overwrite
 * a character change or a later edit saved through another runtime. */
export function saveProfile(a:RawAccount,params:unknown) {
  const p=params as Record<string,any>;
  requireRule(p && typeof p==='object' && !Array.isArray(p) &&
    Object.keys(p).sort().join(',')==='avatarID,base,bio,interestIDs,nickname,operationID','profile.edit.invalid');
  requireRule(typeof p.operationID==='string' && /^[\dA-F]{8}(?:-[\dA-F]{4}){3}-[\dA-F]{12}$/.test(p.operationID),'profile.edit.invalid');
  requireRule(typeof p.nickname==='string' && p.nickname.length<=1000,'profile.nicknameError');
  const nickname=trimInput(p.nickname);
  requireRule(count(nickname)>=2 && count(nickname)<=20 && !/[\p{Cc}\p{Cf}]/u.test(nickname),'profile.nicknameError');
  requireRule(typeof p.bio==='string' && p.bio.length<=4000,'profile.edit.bioError');
  const bio=trimInput(p.bio.replace(/\r\n?/g,'\n'));
  requireRule(count(bio)<=200 && !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/u.test(bio),'profile.edit.bioError');
  requireRule(Array.isArray(p.interestIDs) && p.interestIDs.length<=5 && p.interestIDs.every((id:unknown)=>typeof id==='string' && Object.hasOwn(interests.interests,id)),'profile.edit.interestError');
  const interestIDs=[...new Set<string>(p.interestIDs)];
  requireRule(typeof p.avatarID==='string' && canUseCharacter(a,p.avatarID),'secrets.characterUnavailable');
  if(a.publicProfile?.operationID===p.operationID){
    requireRule(a.nickname===nickname && a.avatarID===p.avatarID && a.publicProfile.bio===bio && JSON.stringify(a.publicProfile.interestIDs)===JSON.stringify(interestIDs),'profile.edit.conflict');
    return;
  }
  const base=p.base;
  requireRule(base && Object.keys(base).sort().join(',')==='avatarID,nickname,revision' && Number.isSafeInteger(base.revision) && base.revision>=0,'profile.edit.invalid');
  requireRule(JSON.stringify(profileBase(a))===JSON.stringify({nickname:base.nickname,avatarID:base.avatarID,revision:base.revision}),'profile.edit.conflict');
  a.nickname=nickname;a.avatarID=p.avatarID;
  a.publicProfile={bio,interestIDs,revision:base.revision+1,operationID:p.operationID};
}
