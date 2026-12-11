import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'vite';
const here=new URL('./',import.meta.url),path=new URL('platform.json',here);
const result=await build({configFile:false,root:fileURLToPath(new URL('../../',here)),publicDir:false,logLevel:'silent',build:{write:false,minify:true,target:'es2022',lib:{entry:fileURLToPath(new URL('notification-runtime-probe.ts',here)),name:'WemuaNotificationsQA',formats:['iife']}}});
const chunk=(Array.isArray(result)?result[0]:result).output.find(x=>x.type==='chunk');if(!chunk)throw new Error('Missing notification probe');
const fixture=JSON.parse(fs.readFileSync(path,'utf8'));fixture.notificationPreferencesPlatform={runtimeJavascript:chunk.code};fs.writeFileSync(path,JSON.stringify(fixture,null,2)+'\n');console.log('Generated current Vue notification runtime probe; test target only');
