import {test,expect} from '@playwright/test';
import {BusinessRuntime} from '../src/business/runtime';
import {MemoryPlatform} from './memory-platform';
import auth from '../src/data/local-auth.json' with {type:'json'};
import qa from './fixtures/platform.json' with {type:'json'};
import {canPublish} from '../src/business/publishing';
async function setup(){
 const platform=new MemoryPlatform(auth),service=new BusinessRuntime(platform.call,auth,platform.clock);let state=await service.execute('bootstrap');
 const call=async(method:string,params:any={})=>state=await service.execute(method,params,state.account?.id??null);
 await call('consent',{accepted:true});await call('login',auth);await call('publishing.open');
 for(const id of qa.media.browserIDs)platform.media.set(id,{id,ownerID:state.account!.id,width:2048,height:512,bytes:100000,mime:'image/jpeg'});
 const d=()=>state.publishing!.draft!;
 const save=(changes:any)=>call('publishing.save',{draftID:d().id,revision:d().revision,fields:{body:d().body,mood:d().mood,topicID:d().topicID,topicEditorID:d().topicEditorID,poll:d().poll,pollEditor:d().pollEditor,editorPage:d().editorPage,topicQuery:d().topicQuery,photoMediaIDs:d().photoMediaIDs??[],...changes}});
 const submit=()=>({draftID:d().id,submissionID:d().submissionID,revision:d().revision});
 return {platform,service,call,d,save,submit,state:()=>state};
}
test('photo-only publication keeps stable order, draft recovery, original input and one receipt',async()=>{
 const s=await setup(),ids=qa.media.browserIDs.slice(0,3);await s.save({mood:'quiet',photoMediaIDs:ids,topicID:'books'});
 const cold=new BusinessRuntime(s.platform.call,auth,s.platform.clock);expect((await cold.execute('bootstrap')).publishing!.draft!.photoMediaIDs).toEqual(ids);
 await s.save({photoMediaIDs:[ids[2],ids[0],ids[1]]});const request=s.submit();await s.call('publishing.submit',request);await s.call('publishing.submit',request);
 const post=s.state().posts.find(p=>p.id===request.submissionID)!;expect(post.body.en).toBe('');expect(post.photoMediaIDs).toEqual([ids[2],ids[0],ids[1]]);expect(s.state().posts.filter(p=>p.id===request.submissionID)).toHaveLength(1);expect(post.poll).toBeUndefined();
});
test('missing, foreign, oversized and malformed imports never replace a valid poll',async()=>{
 const s=await setup(),poll={question:'Choose?',options:['Walk','Read']};await s.save({mood:'sunny',body:'Kept words',poll,topicID:'books'});
 const old=structuredClone(s.platform.document),id=qa.media.browserIDs[0]!;
 await expect(s.save({photoMediaIDs:[id]})).rejects.toThrow('media.mutuallyExclusive');
 await expect(s.save({photoMediaIDs:qa.media.browserIDs,poll:null})).rejects.toThrow('media.photoLimit');
 await expect(s.save({photoMediaIDs:[id,id],poll:null})).rejects.toThrow('media.photoLimit');
 await expect(s.save({photoMediaIDs:['../file'],poll:null})).rejects.toThrow('media.photoLimit');
 for(const change of [{ownerID:qa.accountB},{width:2049},{bytes:10000001},{mime:'image/gif'}]){
  const original={...s.platform.media.get(id)!};s.platform.media.set(id,{...original,...change});await expect(s.save({photoMediaIDs:[id],poll:null})).rejects.toThrow('media.missing');expect(s.platform.document).toEqual(old);s.platform.media.set(id,original);
 }
 s.platform.media.delete(id);await expect(s.save({photoMediaIDs:[id],poll:null})).rejects.toThrow('media.missing');expect(s.platform.document).toEqual(old);
});
test('failed replacement and failed publication preserve the previous attachment transaction',async()=>{
 const s=await setup(),id=qa.media.browserIDs[0]!;await s.save({mood:'rainy',body:'A kept moment',poll:{question:'Pick?',options:['a','b']}});const original=structuredClone(s.platform.document);
 s.platform.failWrite=true;await expect(s.save({photoMediaIDs:[id],poll:null})).rejects.toThrow();expect(s.platform.document).toEqual(original);
 s.platform.failWrite=false;await s.save({photoMediaIDs:[id],poll:null});const photoDraft=structuredClone(s.platform.document),request=s.submit();s.platform.failWrite=true;await expect(s.call('publishing.submit',request)).rejects.toThrow();expect(s.platform.document).toEqual(photoDraft);
 s.platform.failWrite=false;await s.call('publishing.submit',request);expect(s.state().posts.filter(p=>p.id===request.submissionID)).toHaveLength(1);
});
test('a missing persisted file blocks publication but can be removed without losing other input',async()=>{
 const s=await setup(),ids=qa.media.browserIDs.slice(0,2);await s.save({mood:'quiet',body:'Keep these words',topicID:'music',photoMediaIDs:ids});s.platform.media.delete(ids[0]!);
 await expect(s.call('publishing.submit',s.submit())).rejects.toThrow('media.missing');expect(s.d().body).toBe('Keep these words');await s.save({photoMediaIDs:[ids[1]]});expect(s.d().body).toBe('Keep these words');expect(s.d().topicID).toBe('music');await s.call('publishing.submit',s.submit());
});
test('removing the last photo keeps body/topic and requires valid remaining content',async()=>{
 const s=await setup();await s.save({mood:'quiet',photoMediaIDs:[qa.media.browserIDs[0]],topicID:'music'});await s.save({photoMediaIDs:[]});expect(canPublish(s.d())).toBe(false);await expect(s.call('publishing.submit',s.submit())).rejects.toThrow('publishing.empty');expect(s.d().topicID).toBe('music');
});
