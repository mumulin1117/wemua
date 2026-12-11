import fs from 'node:fs';
const here=new URL('./',import.meta.url),read=name=>JSON.parse(fs.readFileSync(new URL(name,here),'utf8'));
const fixture=read('platform.json'),auth=read('../../src/data/local-auth.json'),demo=read('../../src/data/demo.json'),en=read('../../src/locales/en.json'),th=read('../../src/locales/th.json');
const spec={emailA:fixture.removalUI.email,emailB:auth.email,nameA:fixture.removalUI.newNickname,nameB:demo.account.nickname,
 messageEN:'QA private hello under one sky.',replyEN:'QA private reply under one sky.',messageTH:'QA private hello in Thai UI.',replyTH:'QA private reply in Thai UI.',draftProbe:'QA draft probe.'};
for(const [suffix,dict] of [['EN',en],['TH',th]])for(const key of ['back','settings','tab.me','tab.plaza','tab.messages','chat.placeholder','chat.send','chat.voice','chat.attachments','profile.public.chat','profile.public.video','profile.public.mutualTitle','profile.public.gotIt','direct.empty','direct.voice.pending','direct.media.pending','chat.expression','chat.location','direct.attachment.pending','direct.outgoing','direct.incoming','safety.report','safety.title','moment.more','ok'])spec[key+suffix]=dict[key];
fixture.directProductUI=spec;fs.writeFileSync(new URL('platform.json',here),JSON.stringify(fixture,null,2)+'\n');console.log('Generated direct product labels and dedicated QA texts from H5 sources');
