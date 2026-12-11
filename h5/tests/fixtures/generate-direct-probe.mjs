import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'vite';
const here=new URL('./',import.meta.url),path=new URL('platform.json',here);
const fixture=JSON.parse(fs.readFileSync(path,'utf8')),data=JSON.parse(fs.readFileSync(new URL('direct-messages.json',here),'utf8'));
const document=structuredClone(fixture.legacyDocument),a=fixture.accountA,b=fixture.accountB,c=data.thirdUserID;
document.accounts.push({...structuredClone(document.accounts.find(u=>u.id===b)),id:c,email:data.thirdEmail,nickname:data.thirdName});
const conversation=(id,left,right)=>({id,leftUserID:[left,right].sort()[0],rightUserID:[left,right].sort()[1],createdAt:820000000});
document.directMessages={version:1,conversations:[conversation(data.conversationAB,a,b),conversation(data.conversationBC,b,c)],messages:[
 {id:data.messageA,conversationID:data.conversationAB,authorID:a,body:data.messageText,createdAt:820000001},
 {id:data.messageB,conversationID:data.conversationAB,authorID:b,body:data.replyText,createdAt:820000002},
 {id:data.messageC,conversationID:data.conversationBC,authorID:c,body:data.thirdText,createdAt:820000003}]};
document.directByAccount={
 [a]:{drafts:{[data.conversationAB]:{text:data.privateA,submissionID:data.nextMessage}},readIDs:{},dismissedPrompts:[]},
 [b]:{drafts:{[data.conversationAB]:{text:data.privateB,submissionID:data.alternativeID}},readIDs:{[data.conversationAB]:[data.messageA,data.messageB]},dismissedPrompts:[]}};
const built=await build({configFile:false,root:fileURLToPath(new URL('../../',here)),publicDir:false,logLevel:'silent',build:{write:false,minify:true,target:'es2022',lib:{entry:fileURLToPath(new URL('direct-runtime-probe.ts',here)),name:'WemuaDirectQA',formats:['iife']}}});
const chunk=(Array.isArray(built)?built[0]:built).output.find(x=>x.type==='chunk');if(!chunk)throw new Error('Missing direct runtime');
fixture.directPlatform={...data,document,runtimeJavascript:chunk.code};fs.writeFileSync(path,JSON.stringify(fixture,null,2)+'\n');console.log('Generated test-only direct-message fixture and current Vue probe: '+chunk.code.length+' chars');
