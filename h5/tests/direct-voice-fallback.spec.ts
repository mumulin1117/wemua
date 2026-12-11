import {test,expect} from '@playwright/test';
import {roomPhotoFixture} from './room-photo-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import demo from '../src/data/demo.json' with {type:'json'};
import direct from './fixtures/direct-messages.json' with {type:'json'};
import voice from './fixtures/direct-voice.json' with {type:'json'};
import en from '../src/locales/en.json' with {type:'json'};
import th from '../src/locales/th.json' with {type:'json'};
for(const language of ['en','th'])test(`private voice ${language}: saved typed voice uses the actual shared player and real inbox preview`,async({page})=>{
 const doc:any=structuredClone(seed),owner=doc.accounts[0].id,peer=demo.community.authors[1]!.id,[leftUserID,rightUserID]=[owner,peer].sort();
 doc.directMessages={version:1,conversations:[{id:direct.conversationAB,leftUserID,rightUserID,createdAt:820000000}],messages:[{id:voice.submissionID,conversationID:direct.conversationAB,authorID:owner,kind:'voice',voice:{mediaID:voice.processedID,duration:voice.duration,disguise:true},createdAt:820000010}]};
 doc.h5NavigationByAccount={[owner]:{selectedTab:'messages',directory:'room',feed:'forYou',stacks:{messages:[{page:'direct',id:direct.conversationAB}]},offsets:{},search:{}}};
 await roomPhotoFixture(page,320,language,doc,[]);const words=language==='en'?en:th;
 await expect(page.getByTestId('direct.message.'+voice.submissionID)).toContainText(words['voice.note']);await expect(page.getByTestId('direct.message.'+voice.submissionID).locator('.voice-note-play')).toBeEnabled();
 await page.getByTestId('navigation.back').click();await expect(page.getByTestId('conversation.'+direct.conversationAB)).toContainText(words['voice.note']);
});
