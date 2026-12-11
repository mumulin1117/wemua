import fs from 'node:fs';
const here=new URL('./',import.meta.url),read=name=>JSON.parse(fs.readFileSync(new URL(name,here),'utf8'));
const fixture=read('platform.json'),auth=read('../../src/data/local-auth.json'),demo=read('../../src/data/demo.json'),en=read('../../src/locales/en.json'),th=read('../../src/locales/th.json');
const spec={emailA:fixture.removalUI.email,emailB:auth.email,nameA:fixture.removalUI.newNickname,nameB:demo.account.nickname,draft:'QA photo draft.'};
for(const [suffix,dict] of [['EN',en],['TH',th]])for(const key of ['back','close','settings','tab.me','tab.messages','chat.placeholder','chat.attachments','chat.attachments.close','chat.photos','chat.camera','chat.expression','chat.location','chat.photo.title','chat.photo.send','chat.photo.open','chat.photo.label','chat.photo.keep','chat.photo.continue','chat.photo.discard','media.cameraUnavailable','direct.attachment.pending'])spec[key+suffix]=dict[key];
fixture.directPhotoProductUI=spec;fs.writeFileSync(new URL('platform.json',here),JSON.stringify(fixture,null,2)+'\n');console.log('Generated H5-owned private photo UI labels and probe draft');
