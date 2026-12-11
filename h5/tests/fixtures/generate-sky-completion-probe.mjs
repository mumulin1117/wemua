import fs from 'node:fs';
import {createHash} from 'node:crypto';
const here=new URL('./',import.meta.url),path=new URL('platform.json',here),fixture=JSON.parse(fs.readFileSync(path,'utf8'));
const tickets={cloud_friend:0,moon_dreamer:27,aurora_muse:56,eclipse_prince:58};
const catalog=JSON.parse(fs.readFileSync(new URL('../../src/generated/sky-completions.json',here),'utf8'));
const characters=JSON.parse(fs.readFileSync(new URL('../../src/data/character-catalog.json',here),'utf8')).characters;
const hashes={};for(const name of ['../../src/components/SkyCompletionPlayback.vue','../../src/components/SkySecretsPage.vue','../../src/services/skyCompletion.ts','../../src/services/vapPlayer.ts','../../src/styles/sky-secrets.css'])hashes[name]=createHash('sha256').update(fs.readFileSync(new URL(name,here))).digest('hex');
fixture.skyCompletionPlatform={temporaryStoreOnly:true,document:fixture.skySecretsProductRenderFixture.document,catalog:catalog.map((item,i)=>({...item,ticket:tickets[item.id],language:i%2?'th':'en',name:characters.find(c=>c.id===item.id).name[i%2?'th':'en']})),sourceSHA256:hashes};
fs.writeFileSync(path,JSON.stringify(fixture,null,2)+'\n');console.log('Generated four H5-owned completion cases for real WK decoders and temporary NativeStore only');
