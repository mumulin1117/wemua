import type {Page} from '@playwright/test';
import {installNativeFixture} from './native-fixture';
import {applyAccountRemoval,planAccountRemoval} from '../src/business/accountRemoval';
import qa from './fixtures/platform.json' with {type:'json'};
export async function removalFixture(page:Page,width=375,language='en',resume?:{document:any;progress:any}){
 const f=qa.ownershipRemoval;
 const doc:any=JSON.parse(JSON.stringify(resume?.document??f.document,(key,value)=>['salt','passwordHash','token'].includes(key)?undefined:value));
 doc.wemuaPreferredLanguage=language;doc.pendingRegistration=undefined;doc.registrationEmailDraft=undefined;
 doc.h5NavigationByAccount??={};doc.h5NavigationByAccount[f.ownerID]={selectedTab:'me',directory:'room',feed:'forYou',stacks:{me:[{page:'settings'},{page:'deleteAccount'}]},search:{},offsets:{}};
 const clean=applyAccountRemoval(doc,planAccountRemoval([doc],{id:f.ownerID,email:f.ownerEmail}));
 await page.setViewportSize({width,height:width===320?568:width===375?812:width===390?844:932});
 await page.addInitScript(installNativeFixture);
 await page.addInitScript(({doc,clean,language,password,resume})=>{
  const w=window as any;w.installNativeFixture({language,consent:true,route:'account',posts:[],rooms:[],topics:[],document:doc});
  const base=w.webkit.messageHandlers.wemua.postMessage;
  let current:any={document:doc,revision:'0',scopeID:doc.session?.userID??null,environment:{languages:[language],timeZoneID:'Asia/Bangkok',now:Date.now()}};
  let detached=!!resume?.progress,progress=resume?.progress;
  const expose=()=>{w.removalDocument=structuredClone(current.document);w.removalProgress=structuredClone(progress??null);};expose();
  w.removalCalls=[];
  w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{
   w.removalCalls.push({method:r.method,action:r.params.ownershipRemoval?.action});
   const response=()=>{expose();return {id:r.id,ok:true,data:{...structuredClone(current),ownershipRemoval:progress?structuredClone(progress):undefined}};};
   const fail=(key='save.failed')=>({id:r.id,ok:false,error:{code:'fixture',messageKey:key}});
   if(r.method==='vault.verify'){
    const owner=current.document.accounts.find((a:any)=>a.email===r.params.key);
    return {id:r.id,ok:true,data:{status:!owner?'missing':r.params.password===password?'verified':'incorrect',userID:owner?.id}};
   }
   if(r.method==='storage.read'&&detached)return response();
   if(r.method==='storage.commit'&&r.params.ownershipRemoval){
    const {action,operationID}=r.params.ownershipRemoval;
    if(action==='begin'){
     if(w.removalFailBegin)return fail();detached=true;
     current.document={...structuredClone(clean),wemuaPreferredLanguage:current.document.wemuaPreferredLanguage};current.scopeID=null;
     progress={operationID,phase:'cleanup'};
    }else if(action==='continue'){
     if(w.removalFailCleanup)return fail();progress={operationID,phase:'complete'};
    }else if(action==='ack'){
     if(w.removalFailAck)return fail();progress=undefined;
    }
    current.revision=String(Number(current.revision)+1);const reply=response();
    if(w.removalHold===action){w.removalHold=undefined;return new Promise(resolve=>{w.releaseRemoval=()=>resolve(reply);});}
    return reply;
   }
   if(r.method==='storage.commit'&&detached){current.document=structuredClone(r.params.document);current.revision=String(Number(current.revision)+1);return response();}
   const reply=await base(r);if(reply.data?.document){current=reply.data;expose();}return reply;
  };
 },{doc,clean,language,password:qa.password,resume});
 await page.goto('/');
 await page.evaluate(({top,bottom})=>{document.documentElement.style.setProperty('--safe-top',top+'px');document.documentElement.style.setProperty('--safe-bottom',bottom+'px');},{top:width===320?20:width===375?44:width===390?47:59,bottom:width===320?0:34});
 await page.evaluate(()=>document.fonts.ready);
}
