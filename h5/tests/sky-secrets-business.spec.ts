import {test,expect} from '@playwright/test';
import {BusinessRuntime} from '../src/business/runtime';
import {MemoryPlatform} from './memory-platform';
import {characterForTicket,nextAccountMidnight,secureDrawTicket} from '../src/business/skySecrets';
import {dayKey,millis,nativeDate} from '../src/business/rules';
import auth from '../src/data/local-auth.json' with {type:'json'};
import catalog from '../src/data/character-catalog.json' with {type:'json'};
import {applyAccountRemoval,planAccountRemoval} from '../src/business/accountRemoval';
import {BridgeError} from '../src/services/bridge';
const uuid=()=>crypto.randomUUID().toUpperCase();
async function setup(){
 const platform=new MemoryPlatform(auth);platform.time=Date.parse('2026-11-16T04:00:00Z');let ticket=0,mono=0,calls=0;
 const runtime=new BusinessRuntime(platform.call,auth,platform.clock,()=>{calls++;return ticket;},()=>mono);
 let state=await runtime.execute('bootstrap');
 const call=async(method:string,p:any={})=>state=await runtime.execute(method,p,state.account?.id??null);
 await call('consent',{accepted:true});await call('login',auth);const owner=state.account!.id;
 const begin=async(mode:'free'|'coins'='free',slot=2)=>{const selectionID=uuid();await call('secrets.begin',{selectionID,mode});await call('secrets.select',{selectionID,slot});return{selectionID,mode,slot,dayKey:state.skySecrets!.selection!.dayKey};};
 const grant=(coins:number)=>{platform.document.coinCreditsByAccount={[owner]:[{id:uuid(),transactionID:'explicit-native-qa-'+uuid(),productID:'qa.native.credit',coins,createdAt:nativeDate(platform.time)}]};};
 return{platform,runtime,owner,call,begin,grant,setTicket:(value:number)=>ticket=value,setMono:(value:number)=>mono=value,rolls:()=>calls,state:()=>state};
}
test('explicit observation initializes only missing private finance, with four starter rights and 0/5 collection',async()=>{
 const s=await setup(),before=structuredClone(s.platform.document);expect(s.state().skySecrets).toBeUndefined();await s.call('secrets.observe');expect(s.state().skySecrets).toMatchObject({coins:0,freeAvailable:true,discovered:0,hiddenDiscovered:0,totalOwned:0,selection:null,pendingDraw:null});expect(s.state().skySecrets!.characters.filter(c=>c.usable).map(c=>c.id)).toEqual(['cloud_friend','moon_dreamer']);expect(s.state().account!.starterCharacterIDs).toHaveLength(4);expect(s.platform.document.accounts).toEqual(before.accounts);expect(s.rolls()).toBe(0);
});
test('all 60 deterministic tickets encode exact 27/27/2/2/2 weights; card slots never affect the result',async()=>{
 const counts:Record<string,number>={};for(let i=0;i<60;i++){const id=characterForTicket(i);counts[id]=(counts[id]??0)+1;}expect(counts).toEqual(Object.fromEntries(catalog.characters.map(c=>[c.id,c.weight])));
 for(const slot of [0,1,2,3,4,5]){const s=await setup();s.setTicket(55);await s.call('secrets.confirm',await s.begin('free',slot));expect(s.platform.document.skySecretsByAccount![s.owner]!.draws[0]!.characterID).toBe('frost_empress');expect(s.rolls()).toBe(1);}
 for(const invalid of [-1,60,1.1,NaN,Infinity])expect(()=>characterForTicket(invalid)).toThrow('secrets.randomFailed');
});
test('secure random uses rejection sampling rather than a biased modulo or Math.random',()=>{
 const old=globalThis.crypto,values=[0xffffffff,54];let reads=0;
 Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues:(buffer:Uint32Array)=>{buffer[0]=values[reads++]!;return buffer;}}});
 try{expect(secureDrawTicket()).toBe(54);expect(reads).toBe(2);Object.defineProperty(globalThis,'crypto',{configurable:true,value:{getRandomValues:()=>{throw Error('Unavailable system entropy');}}});expect(()=>secureDrawTicket()).toThrow('secrets.randomFailed');}finally{Object.defineProperty(globalThis,'crypto',{configurable:true,value:old});}
});
test('insufficient balance refuses a new paid selection without initializing finance or replacing a free selection',async()=>{
 const s=await setup();s.grant(6);const before=structuredClone(s.platform.document);await expect(s.begin('coins')).rejects.toThrow('secrets.insufficient');expect(s.platform.document).toEqual(before);expect(s.rolls()).toBe(0);
 const free=await s.begin('free');const saved=structuredClone(s.platform.document);await expect(s.call('secrets.begin',{selectionID:uuid(),mode:'coins',replaces:free.selectionID})).rejects.toThrow('secrets.insufficient');expect(s.platform.document).toEqual(saved);
});
test('begin/select/cancel never consume and a legacy low-balance quote is checked again before any draw',async()=>{
 const s=await setup();s.grant(20);const p=await s.begin('coins');await s.call('secrets.select',{selectionID:p.selectionID,slot:5});
 // Explicit stale-quote fixture only; this is not a refund or a production credit API.
 s.grant(6);const before=structuredClone(s.platform.document);await expect(s.call('secrets.confirm',{...p,slot:5})).rejects.toThrow('secrets.insufficient');expect(s.platform.document).toEqual(before);expect(s.rolls()).toBe(0);
 await s.call('secrets.cancel',{selectionID:p.selectionID});await s.call('secrets.cancel',{selectionID:p.selectionID});expect(s.state().skySecrets).toMatchObject({coins:6,freeAvailable:true,discovered:0,selection:null});
});
test('confirm atomically stores one result/count/free use; retries and reveal never re-roll or grant twice',async()=>{
 const s=await setup(),p=await s.begin(),initial=structuredClone(s.state().account),initialMood=s.state().todayMood;await s.call('secrets.confirm',p);expect(s.state().skySecrets).toMatchObject({discovered:1,totalOwned:1,freeAvailable:false,draws:[]});expect(s.state().skySecrets!.pendingDraw?.id).toBe(p.selectionID);expect(s.state().skySecrets!.pendingDraw).not.toHaveProperty('characterID');expect(s.state().account).toMatchObject({avatarID:initial!.avatarID});expect(s.state().todayMood).toBe(initialMood);await s.call('secrets.confirm',p);expect(s.rolls()).toBe(1);await s.call('secrets.reveal',{drawID:p.selectionID});await s.call('secrets.reveal',{drawID:p.selectionID});expect(s.state().skySecrets).toMatchObject({pendingDraw:null,totalOwned:1});expect(s.state().skySecrets!.draws).toHaveLength(1);await expect(s.call('secrets.confirm',{...p,slot:4})).rejects.toThrow('secrets.conflict');expect(s.rolls()).toBe(1);
});
test('paid draws deduct exactly 10 from native credits, free and paid share odds, duplicate counts and NEW are independent',async()=>{
 const s=await setup(),originalAvatar=s.state().account!.avatarID;s.grant(20);const first=await s.begin();await s.call('secrets.confirm',first);await s.call('secrets.reveal',{drawID:first.selectionID});await s.call('secrets.characterViewed',{characterID:'cloud_friend'});expect(s.state().skySecrets!.characters.find(c=>c.id==='cloud_friend')!.new).toBe(false);
 const second=await s.begin('coins');await s.call('secrets.confirm',second);await s.call('secrets.reveal',{drawID:second.selectionID});await s.call('secrets.confirm',second);expect(s.state().skySecrets).toMatchObject({coins:10,totalOwned:2,discovered:1});expect(s.state().skySecrets!.characters.find(c=>c.id==='cloud_friend')).toMatchObject({owned:2,new:false});
 s.setTicket(56);await s.call('secrets.confirm',await s.begin('coins'));expect(s.state().skySecrets).toMatchObject({coins:0,discovered:2,hiddenDiscovered:1,totalOwned:3});expect(s.state().skySecrets!.characters.find(c=>c.id==='aurora_muse')).toMatchObject({new:true,usable:true});expect(s.state().account!.avatarID).toBe(originalAvatar);
});
test('known write failure retains exact selection and grants nothing, retry and cold restore retain the saved result',async()=>{
 const s=await setup(),p=await s.begin();s.platform.failWrite=true;await expect(s.call('secrets.confirm',p)).rejects.toThrow('Injected write failure');expect(s.platform.document.skySecretsByAccount![s.owner]!.selection!.id).toBe(p.selectionID);expect(s.platform.document.accounts.find(a=>a.id===s.owner)!.collectedCharacters).toEqual({});s.platform.failWrite=false;s.setTicket(58);await s.call('secrets.confirm',p);
 const cold=new BusinessRuntime(s.platform.call,auth,s.platform.clock,()=>{throw Error('Never reroll committed draw');},()=>0);const result=await cold.execute('bootstrap');expect(result.skySecrets!.pendingDraw!.id).toBe(p.selectionID);await cold.execute('secrets.confirm',p,s.owner);await cold.execute('secrets.reveal',{drawID:p.selectionID},s.owner);expect((await cold.execute('bootstrap')).skySecrets!.draws[0]!.characterID).toBe('eclipse_prince');
});
test('unrevealed draw must resume first across midnight; old confirm cannot clear the next selection',async()=>{
 const s=await setup(),p=await s.begin();await s.call('secrets.confirm',p);s.platform.time+=24*60*60*1000;await s.call('bootstrap');expect(s.state().skySecrets!.freeAvailable).toBe(true);await expect(s.begin()).rejects.toThrow('secrets.revealFirst');await s.call('secrets.reveal',{drawID:p.selectionID});const next=await s.begin();await s.call('secrets.confirm',p);expect(s.state().skySecrets!.selection!.id).toBe(next.selectionID);expect(s.rolls()).toBe(1);await expect(s.call('secrets.cancel',{selectionID:p.selectionID})).rejects.toThrow('secrets.selectionChanged');
});
test('midnight expires an old quote without silently charging; explicit requote preserves the slot and mode',async()=>{
 const s=await setup();s.platform.time=Date.parse('2026-11-16T16:59:59Z');const p=await s.begin();s.platform.time+=2000;await expect(s.call('secrets.confirm',p)).rejects.toThrow('secrets.dayChanged');expect(s.platform.document.skySecretsByAccount![s.owner]!.draws).toEqual([]);await s.call('secrets.requote',{selectionID:p.selectionID});const updated={...p,dayKey:s.state().skySecrets!.selection!.dayKey};expect(updated.dayKey).toBe('2026-11-17');await s.call('secrets.confirm',updated);expect(s.state().skySecrets!.coins).toBe(0);expect(s.rolls()).toBe(1);
});
test('DST day boundaries use the account calendar, including 23h, 25h and skipped local dates',()=>{
 for(const [start,end,zone]of [['2026-03-08T05:00:00Z','2026-03-09T04:00:00Z','America/New_York'],['2026-11-01T04:00:00Z','2026-11-02T05:00:00Z','America/New_York'],['2011-12-29T10:00:00Z','2011-12-30T10:00:00Z','Pacific/Apia']])expect(nextAccountMidnight(Date.parse(start!),zone!)).toBe(Date.parse(end!));
});
test('wall clock rollback uses saved observations and running monotonic elapsed time; language/device zone do not reset',async()=>{
 const s=await setup(),p=await s.begin();await s.call('secrets.confirm',p);await s.call('secrets.reveal',{drawID:p.selectionID});const original=s.state().account!.timeZoneID,stamp=s.platform.document.skySecretsByAccount![s.owner]!.observedAt;
 s.platform.time-=4*24*60*60*1000;s.setMono(60000);await s.call('secrets.observe');expect(s.platform.document.skySecretsByAccount![s.owner]!.observedAt).toBe(stamp+60);s.platform.zone='Pacific/Honolulu';await s.call('language',{language:'th'});expect(s.state().account!.timeZoneID).toBe(original);expect(s.state().skySecrets!.freeAvailable).toBe(false);
 const cold=await new BusinessRuntime(s.platform.call,auth,s.platform.clock,()=>0,()=>0).execute('bootstrap');expect(cold.skySecrets!.dayKey).toBe(dayKey(millis(stamp+60),original));expect(cold.skySecrets!.freeAvailable).toBe(false);
});
test('selection replacements are explicit and conflicting IDs or extra amount/price/result inputs are refused',async()=>{
 const s=await setup(),p=await s.begin(),next=uuid();await expect(s.call('secrets.begin',{selectionID:next,mode:'free'})).rejects.toThrow('secrets.selectionChanged');await s.call('secrets.begin',{selectionID:next,mode:'free',replaces:p.selectionID});for(const bad of [{selectionID:next,slot:6},{selectionID:next,slot:0,coins:99}])await expect(s.call('secrets.select',bad)).rejects.toThrow('secrets.invalid');await expect(s.call('secrets.confirm',{...p,amount:0})).rejects.toThrow('secrets.invalid');await expect(s.call('secrets.credit',{coins:999})).rejects.toThrow('secrets.invalid');expect(s.rolls()).toBe(0);
});
test('invalid randomness cannot grant or consume, and corrupt history fails locally without reseeding on unrelated actions',async()=>{
 const s=await setup(),p=await s.begin();s.setTicket(99);await expect(s.call('secrets.confirm',p)).rejects.toThrow('secrets.randomFailed');expect(s.platform.document.skySecretsByAccount![s.owner]!.draws).toHaveLength(0);s.platform.document.skySecretsByAccount![s.owner]!.unseen=['not-a-character'];const old=structuredClone(s.platform.document.skySecretsByAccount);await s.call('bootstrap');expect(s.state().skySecretsError).toBe(true);await s.call('weather.save',{mood:'sunny'});expect(s.platform.document.skySecretsByAccount).toEqual(old);await expect(s.call('secrets.observe')).rejects.toThrow('secrets.loadFailed');
});
test('account removal shares the single ownership manifest and preserves another account finance in primary/backup',async()=>{
 const s=await setup(),p=await s.begin();await s.call('secrets.confirm',p);const other=uuid();s.platform.document.skySecretsByAccount![other]=structuredClone(s.platform.document.skySecretsByAccount![s.owner]!);s.platform.document.coinCreditsByAccount={[s.owner]:[],[other]:[{id:uuid(),transactionID:'explicit-other-native-qa',productID:'qa',coins:1,createdAt:0}]};const before=structuredClone(s.platform.document),owner=before.accounts.find(a=>a.id===s.owner)!,plan=planAccountRemoval([before,before],owner),after=applyAccountRemoval(before,plan);expect(after.skySecretsByAccount?.[s.owner]).toBeUndefined();expect(after.coinCreditsByAccount?.[s.owner]).toBeUndefined();expect(after.skySecretsByAccount?.[other]).toEqual(before.skySecretsByAccount?.[other]);expect(after.coinCreditsByAccount?.[other]).toEqual(before.coinCreditsByAccount?.[other]);expect(plan.sets.cardDraws).toContain(p.selectionID);
});
test('an unknown acknowledgement after an actual commit is reconciled before any retry can produce another result',async()=>{
 const s=await setup(),p=await s.begin();let committed=false;
 const transport=async(m:string,args:any)=>{const result=await s.platform.call(m,args);if(m==='storage.commit'&&!committed&&args.document.skySecretsByAccount?.[s.owner]?.draws.length){committed=true;throw new BridgeError('h5.uncertain',true);}return result;};
 const first=new BusinessRuntime(transport,auth,s.platform.clock,()=>54,()=>0);await first.execute('bootstrap');await expect(first.execute('secrets.confirm',p,s.owner)).rejects.toMatchObject({key:'h5.uncertain',uncertain:true});expect(s.platform.document.skySecretsByAccount![s.owner]!.draws).toHaveLength(1);
 const cold=new BusinessRuntime(s.platform.call,auth,s.platform.clock,()=>{throw Error('Cannot reroll committed award');},()=>0);expect((await cold.execute('bootstrap')).skySecrets!.pendingDraw!.id).toBe(p.selectionID);await cold.execute('secrets.confirm',p,s.owner);await cold.execute('secrets.reveal',{drawID:p.selectionID},s.owner);expect((await cold.execute('bootstrap')).skySecrets!.characters.find(c=>c.id==='frost_empress')!.owned).toBe(1);
});
test('two runtimes competing for one confirmation store only one result, one debit and one award',async()=>{
 const s=await setup();s.grant(20);const p=await s.begin('coins'),other=new BusinessRuntime(s.platform.call,auth,s.platform.clock,()=>58,()=>0);await other.execute('bootstrap');const result=await Promise.allSettled([s.call('secrets.confirm',p),other.execute('secrets.confirm',p,s.owner)]);expect(result.some(r=>r.status==='fulfilled')).toBe(true);expect(s.platform.document.skySecretsByAccount![s.owner]!.draws).toHaveLength(1);const restored=await other.execute('bootstrap');expect(restored.skySecrets).toMatchObject({coins:10,totalOwned:1,discovered:1});await other.execute('secrets.confirm',p,s.owner);expect((await other.execute('bootstrap')).skySecrets!.coins).toBe(10);
});
test('A/B private selections, free dates, balances and collection remain independent through logout/login',async()=>{
 const s=await setup();s.grant(20);const a=await s.begin();await s.call('secrets.confirm',a);await s.call('logout');
 await s.call('registration.begin',{email:'qa-sky-secrets-b@example.com',password:auth.password});await s.call('registration.verify',{code:auth.verificationCode});await s.call('registration.profile',{nickname:'Card Sky B',avatarID:'sunny',adult:true});await s.call('registration.mood',{mood:'rainy'});await s.call('registration.finish');const b=s.state().account!.id;
 expect(b).not.toBe(s.owner);expect(s.state().skySecrets).toMatchObject({coins:0,totalOwned:0,freeAvailable:true,pendingDraw:null});const second=await s.begin();await s.call('secrets.confirm',second);expect(s.state().skySecrets!.pendingDraw!.id).toBe(second.selectionID);await s.call('logout');await s.call('login',auth);expect(s.state().skySecrets).toMatchObject({coins:20,totalOwned:1,freeAvailable:false,pendingDraw:{id:a.selectionID}});expect(s.platform.document.skySecretsByAccount![b]!.draws[0]!.id).toBe(second.selectionID);
});
test('legacy collected quantities are preserved once as the baseline rather than regranted or reset',async()=>{
 const s=await setup();s.platform.document.accounts.find(a=>a.id===s.owner)!.collectedCharacters={cloud_friend:2};await s.call('secrets.observe');expect(s.state().skySecrets).toMatchObject({discovered:1,totalOwned:2});const before=structuredClone(s.platform.document.skySecretsByAccount);await s.call('bootstrap');expect(s.platform.document.skySecretsByAccount).toEqual(before);const p=await s.begin();await s.call('secrets.confirm',p);expect(s.state().skySecrets).toMatchObject({discovered:1,totalOwned:3});expect(s.state().skySecrets!.characters.find(c=>c.id==='cloud_friend')).toMatchObject({new:false,owned:3});
});
test('explicit avatar use checks starter-or-drawn eligibility and synchronizes all author DTOs without altering grants or weather',async()=>{
 const s=await setup(),initial=structuredClone(s.platform.document.accounts.find(a=>a.id===s.owner)!);
 await expect(s.call('characters.use',{characterID:'aurora_muse'})).rejects.toThrow('secrets.locked');await expect(s.call('characters.use',{characterID:'invented'})).rejects.toThrow('secrets.invalid');
 for(const characterID of ['sunny','rain','cloud_friend','moon_dreamer'])await s.call('characters.use',{characterID});
 const p=await s.begin();s.setTicket(56);await s.call('secrets.confirm',p);await s.call('secrets.reveal',{drawID:p.selectionID});const history=structuredClone(s.platform.document.skySecretsByAccount),mood=s.state().todayMood;
 s.platform.failWrite=true;await expect(s.call('characters.use',{characterID:'aurora_muse'})).rejects.toThrow('Injected write failure');expect(s.platform.document.accounts.find(a=>a.id===s.owner)!.avatarID).toBe('moon_dreamer');s.platform.failWrite=false;
 // 快照按发布时间排序，验证本人帖子时应使用业务ID，不依赖数组位置。
 const ownPost = s.platform.document.community!.posts[0]!;
 const ownPostID = ownPost.id;
 ownPost.authorID = s.owner;
 await s.call('characters.use', {characterID:'aurora_muse'});
 expect(s.state().account).toMatchObject({avatarID:'aurora_muse',avatar:'SkyAuroraArt'});
 expect(s.state().profiles!.find(profile => profile.own)!.avatar).toBe('SkyAuroraArt');
 expect(s.state().posts.find(post => post.id === ownPostID)).toMatchObject({
  authorID:s.owner,avatar:'SkyAuroraArt',characterAsset:'SkyAuroraArt',
 });
 expect(s.state().todayMood).toBe(mood);
 expect(s.platform.document.skySecretsByAccount).toEqual(history);
 expect(s.platform.document.accounts.find(account => account.id === s.owner)!.starterCharacterIDs).toEqual(initial.starterCharacterIDs);
 const cold=await new BusinessRuntime(s.platform.call,auth,s.platform.clock).execute('bootstrap');expect(cold.account!.avatar).toBe('SkyAuroraArt');expect(cold.skySecrets).toMatchObject({discovered:1,totalOwned:1});
});
test('first discovery on a saved result is immutable even after NEW is viewed and duplicates are drawn',async()=>{
 const s=await setup();s.grant(20);const p=await s.begin();await s.call('secrets.confirm',p);await s.call('secrets.reveal',{drawID:p.selectionID});await s.call('secrets.characterViewed',{characterID:'cloud_friend'});await s.call('secrets.confirm',await s.begin('coins'));const id=s.state().skySecrets!.pendingDraw!.id;await s.call('secrets.reveal',{drawID:id});expect(s.state().skySecrets!.draws.map(d=>[d.isFirstDiscovery,d.ownedAfter])).toEqual([[true,1],[false,2]]);expect(s.state().skySecrets!.characters.find(c=>c.id==='cloud_friend')!.new).toBe(false);
});
