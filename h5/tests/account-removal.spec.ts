import {test,expect} from '@playwright/test';
import {planAccountRemoval,applyAccountRemoval} from '../src/business/accountRemoval';
import {BusinessRuntime} from '../src/business/runtime';
import {MemoryPlatform} from './memory-platform';
import qa from './fixtures/platform.json' with {type:'json'};
import auth from '../src/data/local-auth.json' with {type:'json'};
import fs from 'node:fs';
import crypto from 'node:crypto';
const fixture=qa.ownershipRemoval,owner={id:fixture.ownerID,email:fixture.ownerEmail},ids=fixture.ids;
function remove(document:any=fixture.document,backup?:any){const plan=planAccountRemoval(backup?[document,backup]:[document],owner);return {plan,clean:applyAccountRemoval(document,plan)};}
test('removal erases A credentials and owned data, retaining B and installation preferences',()=>{
 const {clean}=remove();expect(clean.accounts).toEqual(fixture.document.accounts.filter(a=>a.id===fixture.otherID));expect(clean.session).toBeUndefined();expect(clean.moodRecords).toEqual(fixture.document.moodRecords.filter(r=>r.userID===fixture.otherID));
 for(const key of ['publishingByAccount','mindTests','navigationByAccount'] as const){if(key==='mindTests')expect(clean[key].recordsByAccount).toEqual({[fixture.otherID]:fixture.document[key].recordsByAccount[fixture.otherID]});else expect(clean[key]).toEqual({[fixture.otherID]:fixture.document[key][fixture.otherID]});}
 expect(clean.wemuaPreferredLanguage).toBe('th');expect(clean.wemuaEULAAccepted).toBe(fixture.document.wemuaEULAAccepted);expect(clean.seedInitialized).toBe(true);expect(clean.wemuaIsLoggedIn).toBe(false);
});
test('owned post dependencies are erased while B independent post, reply, like and vote remain',()=>{
 const {clean}=remove(),c=clean.community;expect(c.posts.map((p:any)=>p.id)).toEqual([ids.foreignPost]);expect(c.replies.map((r:any)=>r.id)).toEqual([ids.foreignReply]);expect(c.likes).toEqual([{userID:fixture.otherID,postID:ids.foreignPost}]);expect(c.votes).toEqual([{userID:fixture.otherID,postID:ids.foreignPost,option:1}]);expect(c.follows).toEqual([{userID:fixture.otherID,authorID:ids.thirdUser}]);expect(c.replyDrafts).toEqual({[fixture.otherID+':'+ids.foreignPost]:fixture.document.community.replyDrafts[fixture.otherID+':'+ids.foreignPost]});
});
test('foreign private blocks and reports referencing A disappear without deleting unrelated B safety data',()=>{
 const {clean}=remove();expect(clean.socialSafetyByAccount[owner.id]).toBeUndefined();expect(clean.socialSafetyByAccount[fixture.otherID].blocks.map((b:any)=>b.userID)).toEqual([ids.thirdUser]);expect(clean.socialSafetyByAccount[fixture.otherID].reports.map((r:any)=>r.id)).toEqual([ids.foreignReport]);
});
test('room membership and dependent navigation are pruned; search and unrelated offsets remain',()=>{
 const {clean}=remove();for(const room of clean.roomDirectory.rooms)expect(room.memberIDs).toEqual([fixture.otherID,ids.thirdUser]);const nav=clean.h5NavigationByAccount[fixture.otherID];expect(nav.stacks.plaza).toEqual([{page:'moment',id:ids.foreignPost}]);expect(nav.search).toEqual({plaza:'Keep my search'});expect(nav.offsets).toEqual({['plaza:moment:'+ids.foreignPost+':false']:8});
});
test('registration secrets and legacy current-account aliases are erased only for A',()=>{
 const {clean}=remove();expect(clean.pendingRegistration).toBeUndefined();expect(clean.registrationEmailDraft).toBeUndefined();expect(clean.registrationFormActive).toBe(false);expect(clean.wemuaCurrentEmail).toBeUndefined();expect(clean.wemuaCurrentUserID).toBeUndefined();expect(Object.keys(clean.registrationDrafts)).toEqual([fixture.otherEmail]);expect(Object.keys(clean.verificationChallenges)).toEqual([fixture.otherEmail]);expect(JSON.stringify(clean)).not.toContain(owner.id);expect(JSON.stringify(clean)).not.toContain(owner.email);expect(JSON.stringify(clean)).not.toContain('Erase My Sky');
});
test('backup-owned post IDs also remove dependencies retained in the primary file',()=>{
 const d:any=structuredClone(fixture.document);d.community.replies.push({...d.community.replies[2],id:ids.capture,postID:ids.oldPost});const {plan,clean}=remove(d,fixture.backup);expect(plan.sets.posts).toContain(ids.oldPost);expect(clean.community.replies.some((r:any)=>r.id===ids.capture)).toBe(false);expect(applyAccountRemoval(fixture.backup,plan).community.posts.map((p:any)=>p.id)).toEqual([ids.foreignPost]);
});
test('planning and applying do not mutate input; recovered cleanup is idempotent',()=>{
 const initial=structuredClone(fixture.document);const {plan,clean}=remove();expect(fixture.document).toEqual(initial);expect(applyAccountRemoval(clean,plan)).toEqual(clean);expect(planAccountRemoval([clean],owner,plan)).toEqual(plan);
});
test('the same policy removes B without changing A account fields or inventing replacement data',()=>{
 const other={id:fixture.otherID,email:fixture.otherEmail},plan=planAccountRemoval([fixture.document],other),clean=applyAccountRemoval(fixture.document,plan);expect(clean.accounts).toEqual(fixture.document.accounts.filter(a=>a.id===owner.id));expect(clean.community.posts.map(p=>p.id)).toEqual([ids.ownPost]);expect(clean.seedInitialized).toBe(true);
});
test('malformed affected records fail closed and preserve the supplied file graph',()=>{
 const d:any=structuredClone(fixture.document);d.community.posts[0].id='invalid';const before=structuredClone(d);expect(()=>remove(d)).toThrow('deletion.unsupportedState');expect(d).toEqual(before);expect(()=>planAccountRemoval([d],{id:'room',email:owner.email})).toThrow('deletion.invalid');
});
test('empty optional collections and null legacy fields are compatible',()=>{
 const d:any={accounts:[],seedInitialized:true,pendingRegistration:null,community:null};const {clean}=remove(d);expect(clean).toEqual(d);
});
test('a deleted seeded account is not recreated on Vue bootstrap',async()=>{
 const {clean}=remove();const platform=new MemoryPlatform(auth);platform.document=clean as any;platform.revision=1;const runtime=new BusinessRuntime(platform.call,auth,platform.clock);const state=await runtime.execute('bootstrap');expect(state.account).toBeNull();expect(platform.document.accounts.some(a=>a.id===owner.id||a.email===owner.email)).toBe(false);expect(platform.document.seedInitialized).toBe(true);
});
test('native policy payload is copied from the sole H5 schema source, without another rule list',()=>{
 const digest=(p:string)=>crypto.createHash('sha256').update(fs.readFileSync(new URL(p,import.meta.url))).digest('hex');expect(digest('../src/data/ownership-schema-v1.json')).toBe(digest('../public/ownership-schema-v1.json'));
});
test('another account pending registration is parked privately and cannot become the active account after A deletion',()=>{
 const d:any=structuredClone(fixture.document);const b=d.accounts.find((a:any)=>a.id===fixture.otherID);d.pendingRegistration={...b,verifiedUserID:b.id,stage:'profile',resumeOnLaunch:true,nickname:'Keep latest B input'};d.registrationEmailDraft=b.email;d.registrationDrafts[b.email]={...d.pendingRegistration,nickname:'Older B input'};
 const {clean}=remove(d);expect(clean.pendingRegistration).toBeUndefined();expect(clean.registrationEmailDraft).toBeUndefined();expect(clean.session).toBeUndefined();expect(clean.registrationDrafts[b.email].nickname).toBe('Keep latest B input');expect(clean.accounts.find((a:any)=>a.id===b.id)).toEqual(b);
});
