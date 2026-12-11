import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'vite';
const here=new URL('./',import.meta.url),path=new URL('platform.json',here),fixture=JSON.parse(fs.readFileSync(path,'utf8'));
const data=JSON.parse(fs.readFileSync(new URL('direct-voice.json',here),'utf8')),direct=JSON.parse(fs.readFileSync(new URL('direct-messages.json',here),'utf8'));
const built=await build({configFile:false,root:fileURLToPath(new URL('../../',here)),publicDir:false,logLevel:'silent',build:{write:false,minify:true,target:'es2022',lib:{entry:fileURLToPath(new URL('direct-voice-runtime-probe.ts',here)),name:'WemuaPrivateVoiceQA',formats:['iife']}}});
const chunk=(Array.isArray(built)?built[0]:built).output.find(x=>x.type==='chunk');if(!chunk)throw Error('Missing private voice runtime');
fixture.directVoicePlatform={...data,messageTemplate:{id:data.submissionID,conversationID:direct.conversationAB,authorID:fixture.accountA,kind:'voice',voice:{},createdAt:820000201},runtimeJavascript:chunk.code,expectedFlags:['actualCurrentVueRuntime','uniqueBridge','temporaryProtectedStore','realAAC','coldEditor','pendingRejected','actualReadyReceiptRequired','ackAfterSavedReference','idempotentCandidate','idempotentSend','textPreserved','recipientSelectedOnly','privateSourcesHidden','htmlAudioMetadataDecoded','recipientNotOwner','thirdPartyDenied','languageIDsStable']};
fs.writeFileSync(path,JSON.stringify(fixture,null,2)+'\n');console.log('Generated H5-owned private AAC fixture/current runtime: '+chunk.code.length+' chars');
