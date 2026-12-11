import fs from 'node:fs';
const root=new URL('./',import.meta.url);
const fixturePath=new URL('platform.json',root);
const fixture=JSON.parse(fs.readFileSync(fixturePath,'utf8'));
const demo=JSON.parse(fs.readFileSync(new URL('../../src/data/demo.json',root),'utf8'));
const room=demo.roomDirectory.rooms.find(r=>r.id==='D2B00000-0000-4000-8000-000000000005');
if(!room)throw new Error('Recovery QA requires the existing stable group');
const visualRoom=demo.roomDirectory.rooms.find(r=>r.id==='D2B00000-0000-4000-8000-000000000006');
if(!visualRoom)throw new Error('Visual QA requires the existing unjoined group');
const selectedID='weather-expression-03',sentID='weather-expression-11';
const recovery={roomID:room.id,visualRoomID:visualRoom.id,largePhoneSafeBottom:'34',selectedID,sentID,draft:'QA keep a little expression draft.'};
for(const [language,suffix]of [['en','EN'],['th','TH']]){
  const labels=JSON.parse(fs.readFileSync(new URL(`../../src/locales/${language}.json`,root),'utf8'));
  recovery['title'+suffix]=room.title[language];
  recovery['visualTitle'+suffix]=visualRoom.title[language];
  recovery['selectedLabel'+suffix]=labels[selectedID];
  recovery['sentLabel'+suffix]=labels[sentID];
  recovery['joinDetail'+suffix]=labels['chat.join.detail'];
  recovery['sentSummary'+suffix]=labels['expression.label'];
}
for(const [key,value]of Object.entries(recovery)){
  if(typeof value!=='string'||!value)throw new Error(`Missing recovery QA value: ${key}`);
}
fixture.roomExpressionRecoveryUI=recovery;
fs.writeFileSync(fixturePath,JSON.stringify(fixture,null,2)+'\n');
