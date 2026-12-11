import fs from 'node:fs';
const p=new URL('./platform.json',import.meta.url),fixture=JSON.parse(fs.readFileSync(p,'utf8'));
const room=JSON.parse(fs.readFileSync(new URL('../../src/data/demo.json',import.meta.url),'utf8')).roomDirectory.rooms.find(r=>r.id==='D2B00000-0000-4000-8000-000000000006');
const result={roomID:room.id,searchQuery:'Wemua QA quiet sky 20261113'};
for(const [language,suffix] of [['en','EN'],['th','TH']]){
 const labels=JSON.parse(fs.readFileSync(new URL(`../../src/locales/${language}.json`,import.meta.url),'utf8'));
 result['title'+suffix]=room.title[language];
 for(const key of ['rooms.search.clear','location.searchHint','location.retryMap','location.mapReady','location.view','location.mapHint','location.search','location.locate','location.sendSelected','location.sendCurrent','location.permissionDenied','location.loadingMap','location.choose','location.noPlaces','location.pending','location.discard','close','cancel','chat.location','chat.attachments','chat.placeholder','chat.location.label']) result[key+suffix]=labels[key];
}
if(Object.values(result).some(v=>typeof v!=='string'||!v))throw new Error('Missing local location label');
fixture.roomLocationUI=result;fs.writeFileSync(p,JSON.stringify(fixture,null,2)+'\n');
