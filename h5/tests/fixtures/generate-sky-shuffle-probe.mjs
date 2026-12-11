import fs from 'node:fs';
import {createHash} from 'node:crypto';
const here=new URL('./',import.meta.url),path=new URL('platform.json',here),fixture=JSON.parse(fs.readFileSync(path,'utf8'));
const spec=JSON.parse(fs.readFileSync(new URL('../../resources/sky-shuffle.json',here),'utf8'));
fixture.skyShufflePlatform={temporaryStoreOnly:true,document:fixture.skySecretsProductRenderFixture.document,durationMs:spec.durationMs,frames:spec.frames.length,sourceSHA256:Object.fromEntries(['../../src/components/SkyShufflePlayback.vue','../../src/services/pngSequence.ts','../../src/components/SkySecretsPage.vue','../../src/styles/sky-secrets.css'].map(name=>[name,createHash('sha256').update(fs.readFileSync(new URL(name,here))).digest('hex')]))};
fs.writeFileSync(path,JSON.stringify(fixture,null,2)+'\n');console.log('Generated real WK sequence cases, temporary stores only, no actual product draw');
