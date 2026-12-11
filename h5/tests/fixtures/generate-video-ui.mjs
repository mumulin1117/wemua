import fs from 'node:fs';
const here=new URL('./',import.meta.url),read=name=>JSON.parse(fs.readFileSync(new URL(name,here),'utf8'));
const fixture=read('platform.json'),en=read('../../src/locales/en.json'),th=read('../../src/locales/th.json');
const people=fixture.directPhotoProductUI;
const spec={emailA:people.emailA,emailB:people.emailB,nameA:people.nameA,nameB:people.nameB};
for(const [suffix,dict]of [['EN',en],['TH',th]]){
 for(const key of ['back','cancel','settings','tab.me','tab.messages','chat.placeholder','profile.public.video','profile.public.mutualTitle','profile.public.gotIt','video.ui.title','video.ui.start','video.ui.idle','video.ui.connecting','video.ui.offline','video.ui.end','video.ui.mute','video.ui.unmute','video.ui.enableCamera','video.ui.disableCamera','video.cameraUnavailable','moment.more','safety.report','retry']){if(!dict[key])throw Error('Missing QA label '+key);spec[key+suffix]=dict[key];}
 for(const person of ['A','B']){spec['follow'+person+suffix]=dict['profile.public.follow'].replace('%@',people['name'+person]);spec['unfollow'+person+suffix]=dict['profile.public.unfollow'].replace('%@',people['name'+person]);}
}
const document=structuredClone(fixture.directPlatform.document),a=fixture.accountA,b=fixture.accountB;
document.community.follows=[{userID:a,authorID:b},{userID:b,authorID:a}];
document.h5NavigationByAccount={[a]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'profile',id:b},{page:'video',id:b}]},offsets:{},search:{}}};
fixture.videoProductUI=spec;fixture.videoProductFixture={document,targetID:b,fixtureDriverOnly:true,noRealCameraClaim:true};
fs.writeFileSync(new URL('platform.json',here),JSON.stringify(fixture,null,2)+'\n');
console.log('Generated H5-owned local-preview product labels and temporary product fixture');
