import {BusinessRuntime} from '../../src/business/runtime';
import {bridgeCall} from '../../src/services/bridge';
import auth from '../../src/data/local-auth.json' with {type:'json'};
import qa from './connections.json' with {type:'json'};
import spec from './sky-secrets.json' with {type:'json'};
let runtime:BusinessRuntime,state:any,time=Date.parse(spec.clockISO),rolls=0;
const check=(value:unknown,key:string)=>{if(!value)throw Error('Sky Secrets actual bridge: '+key);};
const call=async(method:string,p:any={})=>state=await runtime.execute(method,p,state.account?.id??null);
const login=async(id:string)=>{await call('logout');await call('login',id===qa.accountA?auth:{email:qa.newEmail,password:qa.password});};
const intent=(id:string,mode:'free'|'coins')=>({selectionID:id,mode,slot:spec.slot,dayKey:state.skySecrets!.selection!.dayKey});
const begin=async(id:string,mode:'free'|'coins')=>{await call('secrets.begin',{selectionID:id,mode});await call('secrets.select',{selectionID:id,slot:spec.slot});return intent(id,mode);};
(window as any).prepareSkySecretsProbe=async()=>{
 runtime=new BusinessRuntime(bridgeCall,auth,()=>time,()=>{rolls++;return spec.freeTicket;},()=>0);state=await runtime.execute('bootstrap');check(state.account?.id===qa.accountA,'A session');
 return true;
};
(window as any).runSkySecretsProbe=async()=>{
 const avatar=state.account.avatarID,starters=JSON.stringify(state.account.starterCharacterIDs),mood=state.todayMood;
 await call('secrets.observe');check(state.skySecrets.coins===spec.coins&&state.skySecrets.discovered===0,'native fixture credits; empty collection');
 const first=await begin(spec.drawID,'free');await call('secrets.confirm',first);check(state.skySecrets.pendingDraw?.id===spec.drawID&&!('characterID'in state.skySecrets.pendingDraw),'saved before reveal');await call('secrets.confirm',first);check(rolls===1,'no reroll');await call('secrets.reveal',{drawID:spec.drawID});
 check(state.skySecrets.discovered===1&&state.skySecrets.totalOwned===1&&!state.skySecrets.freeAvailable&&state.account.avatarID===avatar&&JSON.stringify(state.account.starterCharacterIDs)===starters&&state.todayMood===mood,'independent grants and weather');
 await login(qa.accountB);check(state.skySecrets.coins===0&&state.skySecrets.totalOwned===0,'B no A grant');
 const projection=await bridgeCall<any>('storage.read',{},qa.accountB);const raw=JSON.stringify({book:projection.document.skySecretsByAccount,credits:projection.document.coinCreditsByAccount});check(!raw.includes(spec.drawID)&&!raw.includes(spec.transactionID),'private financial DTO');
 await call('weather.save',{mood:'rainy'}); // B has no book yet: unrelated save must preserve A.
 await call('secrets.observe');await begin(spec.otherDrawID,'free');await call('secrets.cancel',{selectionID:spec.otherDrawID});
 await login(qa.accountA);
 runtime=new BusinessRuntime(bridgeCall,auth,()=>time,()=>{rolls++;return spec.paidTicket;},()=>0);state=await runtime.execute('bootstrap');await call('secrets.confirm',first);check(state.skySecrets.totalOwned===1&&rolls===1,'fresh Vue runtime replays saved result');
 const paid=await begin(spec.paidDrawID,'coins');await call('secrets.confirm',paid);await call('secrets.confirm',paid);check(state.skySecrets.coins===spec.coins-10&&state.skySecrets.totalOwned===2&&rolls===2,'one protected debit and award');
 let blocked='';try{await begin(spec.selectionID,'coins');}catch(e:any){blocked=e.key;}check(blocked==='secrets.revealFirst','recover before new draw');
 await call('language',{language:'th'});await call('secrets.reveal',{drawID:spec.paidDrawID});check(state.skySecrets.draws.at(-1).characterID==='eclipse_prince'&&state.skySecrets.hiddenDiscovered===1,'language stable result');
 await call('secrets.characterViewed',{characterID:'eclipse_prince'});check(!state.skySecrets.characters.find((c:any)=>c.id==='eclipse_prince').new,'NEW read separate');
 await call('characters.use',{characterID:'eclipse_prince'});check(state.account.avatar==='SkyEclipseArt'&&state.profiles.find((p:any)=>p.own).avatar==='SkyEclipseArt','explicit hidden portrait use');
 runtime=new BusinessRuntime(bridgeCall,auth,()=>time,()=>{throw Error('No new draw');},()=>0);state=await runtime.execute('bootstrap');check(state.account.avatarID==='eclipse_prince'&&state.account.avatar==='SkyEclipseArt','cold explicit avatar persists');await call('characters.use',{characterID:avatar});check(state.account.avatarID===avatar&&state.todayMood===mood,'restore by explicit service');
 return {actualVueBusinessRuntime:true,uniqueBridge:true,protectedStore:true,nativeFixtureCreditsOnly:true,notStoreKit:true,selectionPersisted:true,confirmBeforeReveal:true,noDoubleGrant:true,paidDebitOnce:true,privateFinancialDTO:true,unrelatedBSaveBeforeBook:true,coldVueRuntimeReplayed:true,initialRightsIndependent:true,avatarWeatherUnchanged:true,languageStableIDs:true,viewedFlagIndependent:true,explicitHiddenCharacterUse:true,coldPublicPortraitSynchronized:true};
};
(window as any).deleteSkySecretsOwnerProbe=async()=>{
 await call('deletion.begin',{operationID:spec.deletionID,password:auth.password,confirmed:true});await call('deletion.continue',{operationID:spec.deletionID});await call('deletion.ack',{operationID:spec.deletionID});
 check(!state.account,'deleted A');return true;
};
