import fs from 'node:fs';
const here = new URL('./',import.meta.url),root=new URL('../../',here),path=new URL('platform.json',here);
const v=JSON.parse(fs.readFileSync(path,'utf8')),demo=JSON.parse(fs.readFileSync(new URL('src/data/demo.json',root),'utf8'));
const roomID=v.roomVoicePlatform.roomID,rooms=demo.rooms??demo.roomDirectory?.rooms;
if(!rooms)throw new Error('Missing demo room directory');
const room=rooms.find(r=>r.id===roomID);if(!room)throw new Error('Missing QA room');
const keys=['chat.voice','chat.voice.title','chat.voice.pending','voice.start','voice.retry','voice.title','voice.discardCandidate','chat.photo.keep','audio.permissionDenied','back','close','voice.finishFirst','voice.note','voice.pausePlayback'];
const ui={roomID,titleEN:room.title.en,titleTH:room.title.th};
for(const [language,suffix] of [['en','EN'],['th','TH']]){const words=JSON.parse(fs.readFileSync(new URL(`src/locales/${language}.json`,root),'utf8'));for(const key of keys)ui[key+suffix]=words[key];}
v.roomVoiceUI=ui;fs.writeFileSync(path,JSON.stringify(v,null,2)+'\n');console.log('Generated room voice QA labels from production EN/TH');
