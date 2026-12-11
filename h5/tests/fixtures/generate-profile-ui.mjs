import fs from 'node:fs';
const here=new URL('./',import.meta.url),read=name=>JSON.parse(fs.readFileSync(new URL(name,here),'utf8'));
const fixture=read('platform.json'),demo=read('../../src/data/demo.json'),en=read('../../src/locales/en.json'),th=read('../../src/locales/th.json');
const target=demo.community.authors[1],post=demo.community.posts[0],spec={targetID:target.id,postID:post.id};
for(const [suffix,lang,dict] of [['EN','en',en],['TH','th',th]]){
 spec['targetName'+suffix]=target.name[lang];spec['postText'+suffix]=post.body[lang];
 for(const key of ['tab.plaza','tab.me','back','settings','profile.public.video','profile.public.mutualTitle','profile.public.gotIt','profile.public.dismissPrompt','profile.public.noBio','moment.title'])spec[key+suffix]=dict[key];
 spec['follow'+suffix]=dict['profile.public.follow'].replace('%@',target.name[lang]);spec['unfollow'+suffix]=dict['profile.public.unfollow'].replace('%@',target.name[lang]);
}
fixture.profileProductUI=spec;fs.writeFileSync(new URL('platform.json',here),JSON.stringify(fixture,null,2)+'\n');console.log('Generated profile product QA labels from H5 data/locales');
