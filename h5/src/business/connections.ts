import demoProfiles from '../data/demo-profiles.json' with {type:'json'};
import {avatarAsset as avatar} from './characters';
import type { Document, RawAccount } from './models';
import type { LocalText } from '../services/state';
import { originalText, requireRule } from './rules';
import { restrictedUserIDs } from './socialSafety';
import {accountNickname, publishedProfile} from './profileEditor';

export type ProfileConnection = {
  id: string;
  name: string;
  avatar: string;
  characterID: string;
  own: boolean;
  following: boolean;
  followedBy: boolean;
  mutual: boolean;
  followerCount: number;
  followingCount: number;
  bio: LocalText | null;
  interestIDs: string[];
};
const uuid = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i;
function identities(doc: Document) {
  const people = new Map<string, {name:string;avatar:string;characterID:string}>();
  for (const user of doc.community?.authors ?? []) {
    requireRule(uuid.test(user.id) && typeof user.name?.en === 'string' && typeof user.name?.th === 'string', 'connections.loadFailed');
    people.set(user.id, {name:originalText(user.name),avatar:user.avatarAsset,characterID:user.characterID});
  }
  // Actual accounts always win a demo ID collision; never copy a demo bio,
  // weather or test result onto an actual identity with the same identifier.
  for (const user of doc.accounts) {
    const name = accountNickname(user);
    if (name?.trim()) people.set(user.id, {name, avatar:avatar(user.avatarID), characterID:user.avatarID});
    else people.delete(user.id);
  }
  return people;
}
function edges(doc: Document) {
  const rows = doc.community?.follows;
  requireRule(Array.isArray(rows) && rows.every(row => row && Object.keys(row).length === 2 &&
    typeof row.userID === 'string' && uuid.test(row.userID) && typeof row.authorID === 'string' && uuid.test(row.authorID)), 'connections.loadFailed');
  return rows;
}
/** Shared public identity/relationship DTO only. No email, weather history,
 * firstMood, private Mind Test result, timezone, credential or draft escapes. */
export function connectionProfiles(doc: Document, ownerID: string, unavailable: string[] = []): ProfileConnection[] {
  const people = identities(doc), hidden = restrictedUserIDs(doc,ownerID,unavailable);
  const visible = new Map([...people].filter(([id]) => !hidden.has(id)));
  const relations = new Set(edges(doc).filter(e => e.userID !== e.authorID && visible.has(e.userID) && visible.has(e.authorID)).map(e => e.userID + ':' + e.authorID));
  return [...visible].sort(([a],[b]) => a.localeCompare(b)).map(([id,person]) => {
    const following = id !== ownerID && relations.has(ownerID + ':' + id);
    const followedBy = id !== ownerID && relations.has(id + ':' + ownerID);
    const demo = !doc.accounts.some(a => a.id === id) ? (demoProfiles.people as Record<string,{bio:LocalText;interestIDs:string[]}>)[id] : undefined;
    const account=doc.accounts.find(a=>a.id===id),published=account?publishedProfile(account):null;
    return {...person,id,own:id === ownerID,following,followedBy,mutual:following && followedBy,
      bio:published?.bio ? {en:published.bio,th:published.bio} : demo?.bio ? {en:demo.bio.en,th:demo.bio.th} : null,interestIDs:[...(published?.interestIDs ?? demo?.interestIDs ?? [])],
      followerCount:[...relations].filter(e => e.endsWith(':' + id)).length,
      followingCount:[...relations].filter(e => e.startsWith(id + ':')).length};
  });
}
/** Desired-state command, not toggle: repeated/concurrent retries cannot turn
 * an already saved follow off or duplicate the edge. No reverse edge is made. */
export function followIntent(doc: Document, owner: RawAccount, params: unknown, unavailable: string[] = []) {
  const p = params as Record<string,unknown>;
  requireRule(p && typeof p === 'object' && !Array.isArray(p) && Object.keys(p).length === 2 &&
    typeof p.userID === 'string' && uuid.test(p.userID) && typeof p.following === 'boolean', 'connections.invalid');
  const id = (p.userID as string).toUpperCase();
  requireRule(id !== owner.id, 'connections.self');
  requireRule(identities(doc).has(id), 'connections.unavailable');
  if (p.following) requireRule(!restrictedUserIDs(doc,owner.id,unavailable).has(id), 'connections.unavailable');
  const rows = edges(doc), other = rows.filter(e => !(e.userID === owner.id && e.authorID === id));
  if (p.following) other.push({userID:owner.id,authorID:id});
  // Preserve an already canonical no-op byte for byte, including unrelated
  // ordering. Removing a follow never removes the recipient's reverse edge.
  const current = rows.filter(e => e.userID === owner.id && e.authorID === id);
  if (p.following && current.length === 1 || !p.following && current.length === 0) return;
  doc.community!.follows = other;
}

/** 从当前数据重查双方关系，聊天入口和视频入口共用；不创建关系或会话。 */
export function requireMutualConnection(doc: Document, ownerID: string, otherID: string, unavailable: string[] = []) {
  const target = connectionProfiles(doc, ownerID, unavailable).find(person => person.id === otherID);
  requireRule(target, 'connections.unavailable');
  requireRule(target.mutual, 'connections.mutualRequired');
  return target;
}

/** Fresh eligibility only; it creates neither a call nor a permission grant. */
export function videoEntryIntent(doc: Document, owner: RawAccount, params: unknown, unavailable: string[] = []) {
  const p=params as Record<string,unknown>;
  requireRule(p && typeof p==='object' && Object.keys(p).length===1 && typeof p.userID==='string' && uuid.test(p.userID),'connections.invalid');
  const id=(p.userID as string).toUpperCase();requireRule(id!==owner.id,'connections.self');
  return requireMutualConnection(doc, owner.id, id, unavailable);
}
