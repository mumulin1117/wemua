import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {build} from 'vite';
const here=new URL('./',import.meta.url),path=new URL('platform.json',here);
const result=await build({configFile:false,root:fileURLToPath(new URL('../../',here)),publicDir:false,logLevel:'silent',build:{write:false,minify:true,target:'es2022',lib:{entry:fileURLToPath(new URL('feedback-runtime-probe.ts',here)),name:'WemuaFeedbackQA',formats:['iife']}}});
const chunk=(Array.isArray(result)?result[0]:result).output.find(x=>x.type==='chunk');if(!chunk)throw new Error('Missing feedback probe');
const fixture=JSON.parse(fs.readFileSync(path,'utf8'));fixture.feedbackPlatform={runtimeJavascript:chunk.code};fixture.feedbackQA=JSON.parse(fs.readFileSync(new URL('feedback.json',here),'utf8'));fs.writeFileSync(path,JSON.stringify(fixture,null,2)+'\n');console.log('Generated current Vue feedback runtime; test target only');
