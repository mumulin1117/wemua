import type {Page} from '@playwright/test';
import {installNativeFixture} from './native-fixture';
import qa from './fixtures/platform.json' with {type:'json'};
import fs from 'node:fs';
const bytes=fs.readFileSync(new URL('./fixtures/photos-browser.jpg',import.meta.url));
export async function photoFixture(page:Page,width=375,language='en'){
 await page.setViewportSize({width,height:width===320?568:width===375?667:width===390?844:932});
 await page.route('**/media/*.jpg*',async route=>{
  const id=new URL(route.request().url()).pathname.split('/').at(-1)!.replace('.jpg','');
  const missing=await page.evaluate(id=>(window as any).photoMissing?.includes(id)||(window as any).photoImageMissing?.includes(id),id);
  await route.fulfill(missing?{status:404,body:''}:{status:200,contentType:'image/jpeg',body:bytes});
 });
 await page.addInitScript(installNativeFixture);
 await page.addInitScript(({qa,language,size})=>{
  const w=window as any;
  w.installNativeFixture({language,consent:true,route:'account',account:{id:qa.accountA,email:qa.email,nickname:qa.nickname,avatarID:'cloud_friend',starterCharacterIDs:['sunny','rain','moon_dreamer','cloud_friend'],collectedCharacters:{}},rooms:[],topics:[],posts:[],mindRecords:{},navigation:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{},offsets:{},search:{}}});
  const low=w.webkit.messageHandlers.wemua.postMessage,files=new Map<string,any>();
  w.photoIDs=qa.media.browserIDs;w.pickIDs=w.photoIDs.slice(0,2);w.photoPickCount=0;w.photoCancelCount=0;
  const response=(r:any,data:any)=>({id:r.id,ok:true,data:structuredClone(data)});
  w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{
   if(r.method==='media.pick'){
    w.photoPickCount++;w.lastPhotoParams=r.params;
    if(w.holdPicker)return new Promise(resolve=>{w.resolvePicker=()=>resolve(response(r,{status:'cancelled',items:[]}));});
    if(r.params.source==='camera'||w.failPicker)return {id:r.id,ok:false,error:{code:'photo',messageKey:r.params.source==='camera'?'media.cameraUnavailable':'media.readFailed'}};
    const ids=(w.pickIDs as string[]).slice(0,r.params.limit),items=ids.map(id=>({id,ownerID:qa.accountA,width:2048,height:512,bytes:size,mime:'image/jpeg'}));
    for(const file of items)files.set(file.id,file);return response(r,{status:w.cancelPicker?'cancelled':'selected',items:w.cancelPicker?[]:items});
   }
   if(r.method==='media.cancel'){w.photoCancelCount++;w.resolvePicker?.();return response(r,{cancelled:true});}
   if(r.method==='media.inspect')return response(r,{items:r.params.ids.map((id:string)=>files.get(id)).filter((file:any)=>file&&!w.photoMissing?.includes(file.id))});
   if(r.method==='media.release'){
    const refs=new Set<string>();const scan=(o:any)=>{if(!o||typeof o!=='object')return;if(Array.isArray(o.photoMediaIDs))for(const id of o.photoMediaIDs)refs.add(id);Object.values(o).forEach(scan);};scan(w.photoDocument);
    for(const id of r.params.ids){if(refs.has(id))throw new Error('Attempt to release referenced media');files.delete(id);}return response(r,{released:true});
   }
   if(r.method==='storage.commit'&&w.photoWriteFail)return {id:r.id,ok:false,error:{code:'write',messageKey:'save.failed'}};
   const result=await low(r);if(result.data?.document)w.photoDocument=structuredClone(result.data.document);
   if(r.method==='storage.commit'&&w.holdPhotoCommit&&r.params.document.publishingByAccount?.[qa.accountA]?.draft?.photoMediaIDs?.length){w.holdPhotoCommit=false;return new Promise(resolve=>{w.releasePhotoCommit=()=>resolve(result);});}
   return result;
  };
 },{qa,language,size:bytes.length});
 await page.goto('/');
}
