import type {Page} from '@playwright/test';
import {installNativeFixture} from './native-fixture';
import qa from './fixtures/platform.json' with {type:'json'};
import safety from './fixtures/social-safety.json' with {type:'json'};
export async function safetyFixture(page:Page,width=375,language='en',document?:unknown){
 await page.setViewportSize({width,height:width===320?568:width===375?812:width===390?844:932});
 await page.addInitScript(installNativeFixture);
 await page.addInitScript(({qa,safety,language,document})=>{
  const w=window as any;
  w.installNativeFixture({language,consent:true,route:'account',account:{id:qa.accountA,email:qa.email,nickname:qa.nickname,avatarID:'sunny',starterCharacterIDs:['sunny','rain','moon_dreamer','cloud_friend'],collectedCharacters:{}},rooms:[],topics:[],mindRecords:{},navigation:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{},offsets:{},search:{}},posts:[{id:safety.postB,authorID:qa.accountB,authorName:'Weather Pal',avatar:'AvatarSunny',createdAt:Date.now(),mood:'sunny',body:{en:safety.bodyB,th:safety.bodyB},photoAssets:[],replies:[{id:safety.replyB,authorID:qa.accountB,authorName:'Weather Pal',avatar:'AvatarSunny',body:{en:safety.details,th:safety.detailsTH},createdAt:Date.now()}]}],document});
  const low=w.webkit.messageHandlers.wemua.postMessage;
  w.webkit.messageHandlers.wemua.postMessage=async(r:any)=>{
   if(r.method==='storage.commit'&&w.safetyWriteFail)return {id:r.id,ok:false,error:{code:'write',messageKey:'save.failed'}};
   const result=await low(r);
   if(result.data?.document)w.safetyDocument=structuredClone(result.data.document);
   if(r.method==='storage.commit'&&w.safetyHold){w.safetyHold=false;return new Promise(resolve=>{w.releaseSafety=()=>resolve(result);});}
   return result;
  };
 },{qa,safety,language,document});
 await page.goto('/');
}
