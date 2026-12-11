import type {Page} from '@playwright/test';
import {photoFixture} from './photo-fixture';
import qa from './fixtures/platform.json' with {type:'json'};
import voice from './fixtures/voice.json' with {type:'json'};
export async function voiceFixture(page:Page,width=375,language='en'){
 await photoFixture(page,width,language);
 await installVoicePlatform(page);
 await page.reload();
}
export async function installVoicePlatform(page:Page,documentName="photoDocument",initialFiles:any[]=[]){
 await page.route('**/media/*.m4a*',route=>route.fulfill({status:200,contentType:'audio/mp4',body:Buffer.from(qa.audioProbe.sourceBase64,'base64')}));
 await page.addInitScript(({voice,qa,documentName,initialFiles})=>{
  const w=window as any,low=w.webkit.messageHandlers.wemua.postMessage,receipts=new Map<string,any>(),files=new Map<string,any>(initialFiles.map(f=>[f.id,f]));
  w.voiceReceipts=receipts;w.voiceFiles=files;w.recordedSeconds=0;w.voiceStarts=0;w.voiceAcks=0;w.voiceProcesses=0;w.voiceEvents=[];
  const ok=(r:any,data:any)=>({id:r.id,ok:true,data:structuredClone(data)}),error=(r:any,key:string)=>({id:r.id,ok:false,error:{code:'audio',messageKey:key}});
  function ready(job:any){const id=job.sourceMediaID?voice.processedID:w.voiceStarts===1?voice.rawID:crypto.randomUUID().toUpperCase();const file={id,duration:1.5,bytes:qa.audioProbe.sourceBase64.length,sampleRate:24000,channels:1,mime:'audio/mp4'};files.set(id,file);job.file=file;job.state='ready';job.duration=file.duration;job.level=0;}
  w.advanceVoice=(seconds:number)=>{w.recordedSeconds=seconds;for(const job of receipts.values())if(job.state==='recording'){job.duration=seconds;if(seconds>=60)ready(job);}};
  const refs=(o:any):string[]=>!o||typeof o!=='object'?[]:Object.entries(o).flatMap(([k,v])=>['mediaID','rawMediaID','processedMediaID'].includes(k)&&typeof v==='string'?[v]:refs(v));
  w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{
   const p=r.params??{};
   if(r.method==='audio.status')return ok(r,{receipts:[...receipts.values()]});
   if(r.method==='audio.capture'){
    if(p.action==='start'){
     w.voiceStarts++;if(w.voicePermissionDenied)return error(r,'audio.permissionDenied');
     const job={captureID:p.captureID,contextID:p.contextID,state:'recording',duration:0,level:0.2};receipts.set(p.captureID,job);return ok(r,job);
    }
    const job=receipts.get(p.captureID);if(!job)return error(r,'audio.fileMissing');
    if(p.action==='stop'||p.action==='recover')ready(job);else if(p.action==='pause')job.state='paused';else if(p.action==='resume')job.state='recording';return ok(r,job);
   }
   if(r.method==='audio.process'){
    w.voiceProcesses++;if(w.voiceProcessFail)return error(r,'audio.captureFailed');
    const job={captureID:p.captureID,contextID:p.contextID,sourceMediaID:p.sourceMediaID,preset:p.preset,state:'processing',duration:0,level:0};receipts.set(p.captureID,job);if(!w.holdVoiceProcess)ready(job);return ok(r,job);
   }
   if(r.method==='audio.cancel'){const job=receipts.get(p.captureID);if(job&&job.state!=='ready'){receipts.delete(p.captureID);return ok(r,{cancelled:true});}return ok(r,{cancelled:false});}
   if(r.method==='audio.receipt'){
    const job=receipts.get(p.captureID);if(!job)return ok(r,{completed:true});
    const referenced=refs(w[documentName]).includes(job.file?.id);
    if(p.action==='ack'){if(!referenced)return error(r,'audio.notSaved');w.voiceAcks++;w.voiceEvents.push('ack');}
    else if(referenced)return error(r,'audio.alreadySaved');else if(job.file)files.delete(job.file.id);
    receipts.delete(p.captureID);return ok(r,{completed:true});
   }
   if(r.method==='media.inspect'){
    const remaining=p.ids.filter((id:string)=>!files.has(id));const old=remaining.length?await low({...r,params:{ids:remaining}}):{data:{items:[]}};
    return ok(r,{items:p.ids.map((id:string)=>w.voiceMissing?.includes(id)?undefined:files.get(id)??old.data.items.find((v:any)=>v.id===id)).filter(Boolean)});
   }
   if(r.method==='media.release'){
    const used=refs(w[documentName]),other:string[]=[];
    for(const id of p.ids){if(files.has(id)){if(used.includes(id))return error(r,'audio.alreadySaved');files.delete(id);}else other.push(id);}
    return other.length?low({...r,params:{ids:other}}):ok(r,{released:true});
   }
   if(r.method==='storage.commit'&&(r.params.document.publishingByAccount?.[qa.accountA]?.draft?.voiceEditor?.rawMediaID||[...Object.values(r.params.document.roomChatByAccount?.[qa.accountA]?.voiceEditors??{}),...Object.values(r.params.document.directByAccount?.[qa.accountA]?.voiceEditors??{})].some((v:any)=>v.editor?.rawMediaID))&&w.failVoiceSave)return error(r,'save.failed');
   const result=await low(r);if(r.method==='storage.commit'&&result.ok)w.voiceEvents.push('commit');
   if(r.method==='storage.commit'&&w.holdVoiceEditorSave&&[...Object.values(r.params.document.roomChatByAccount?.[qa.accountA]?.voiceEditors??{}),...Object.values(r.params.document.directByAccount?.[qa.accountA]?.voiceEditors??{})].some((v:any)=>v.editor?.capturePending&&!v.editor?.rawMediaID)){
    w.holdVoiceEditorSave=false;return new Promise(resolve=>{w.releaseVoiceEditorWrite=()=>resolve(result);});
   }
   if(r.method==='storage.commit'&&w.holdRoomTextSave&&[...Object.values(r.params.document.roomChatByAccount?.[qa.accountA]?.drafts??{}),...Object.values(r.params.document.directByAccount?.[qa.accountA]?.drafts??{})].some((v:any)=>v.text)){
    w.holdRoomTextSave=false;return new Promise(resolve=>{w.releaseRoomTextWrite=()=>resolve(result);});
   }
   return result;
  };
 },{voice,qa,documentName,initialFiles});
}
