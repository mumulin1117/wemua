import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'vite';
const here=new URL('./',import.meta.url),root=new URL('../../',here),path=new URL('platform.json',here),platform=JSON.parse(fs.readFileSync(path,'utf8'));
const photo=platform.directPhotoProductUI,voice=JSON.parse(fs.readFileSync(new URL('direct-voice.json',here),'utf8'));
const spec={emailA:photo.emailA,emailB:photo.emailB,nameA:photo.nameA,nameB:photo.nameB,password:platform.password,draft:'QA private voice draft.',prepareEditorID:voice.editorID,clipRepeats:'6',clipBitRate:'48000'};
const keys=['back','close','cancel','retry','settings','tab.me','tab.messages','chat.voice','chat.voice.pending','chat.voice.title','chat.voice.detail','chat.placeholder','chat.send','chat.photo.keep','voice.start','voice.play','voice.pausePlayback','voice.use','voice.disguise','voice.ready','voice.note','voice.tapListen','voice.playing','voice.discardCandidate','voice.remove','voice.finishFirst','audio.permissionDenied','audio.inputUnavailable','audio.startFailed'];
for(const [language,suffix]of[['en','EN'],['th','TH']]){const words=JSON.parse(fs.readFileSync(new URL(`src/locales/${language}.json`,root),'utf8'));for(const key of keys){if(!words[key])throw Error('Missing '+key);spec[key+suffix]=words[key];}}
fs.writeFileSync(new URL('direct-voice-product.json',here),JSON.stringify(spec,null,2)+'\n');
const built=await build({configFile:false,root:fileURLToPath(root),publicDir:false,logLevel:'silent',build:{write:false,minify:true,target:'es2022',lib:{entry:fileURLToPath(new URL('direct-voice-product-preparation.ts',here)),name:'WemuaPrivateVoiceProductQA',formats:['iife']}}});
const chunk=(Array.isArray(built)?built[0]:built).output.find(x=>x.type==='chunk');if(!chunk)throw Error('Missing product QA preparation');
platform.directVoiceProductUI=spec;platform.directVoiceProductPreparation={javascript:chunk.code};fs.writeFileSync(path,JSON.stringify(platform,null,2)+'\n');console.log('Generated test-only EN/TH private voice labels and explicit dedicated-QA import operation');
