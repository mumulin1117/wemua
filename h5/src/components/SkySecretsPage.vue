<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import {computed,nextTick,onMounted,onBeforeUnmount,ref} from 'vue';
import {snapshot,request,t,local,image,type Route} from '../services/state';
import {requestID} from '../services/bridge';
import {characterArtwork,characterAvatars} from '../business/characters';
import {useTask} from '../composables/task';
import catalog from '../data/character-catalog.json';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';
import SkyCard from './SkyCard.vue';
import SkyCompletionPlayback from './SkyCompletionPlayback.vue';
import SkyShufflePlayback from './SkyShufflePlayback.vue';
import CoinRechargePrompt from './CoinRechargePrompt.vue';
import {skyCompletion} from '../services/skyCompletion';
const props=defineProps<{route:Route;navigationBusy:boolean}>();
const emit=defineEmits<{back:[];open:[Route];replace:[Route];scrolling:[]}>();
const {busy,error,uncertain,run,cancel}=useTask();
const owner=snapshot.value!.account!.id,page=ref<HTMLElement>(),used=ref(false);
const presentation=ref<{id:string;characterID:string}>();
const shuffling=ref<{id:string;replace:boolean}>();
const rechargePrompt=ref(false);
let active=true,timer:ReturnType<typeof setTimeout>|undefined;
const book=computed(()=>snapshot.value?.skySecrets),locked=computed(()=>busy.value||uncertain.value||props.navigationBusy);
const selection=computed(()=>book.value?.selection),draw=computed(()=>book.value?.draws.find(d=>d.id===props.route.id));
const filter=computed(()=>['common','hidden'].includes(props.route.id??'')?props.route.id!:'all');
const characters=computed(()=>[...book.value?.characters??[]].sort((a,b)=>['cloud_friend','moon_dreamer','aurora_muse','eclipse_prince','frost_empress'].indexOf(a.id)-['cloud_friend','moon_dreamer','aurora_muse','eclipse_prince','frost_empress'].indexOf(b.id)));
const poolCharacter=computed(()=>characters.value.find(c=>c.id===(draw.value?.characterID??props.route.id)));
const character=computed(()=>poolCharacter.value??(['sunny','rain'].includes(props.route.id??'')?{id:props.route.id!,rarity:'starter',name:{en:t('character.'+props.route.id),th:t('character.'+props.route.id)},owned:0,new:false,usable:snapshot.value!.account!.starterCharacterIDs.includes(props.route.id!),current:snapshot.value!.account!.avatarID===props.route.id}:undefined));
const screen=computed(()=>{
 if(shuffling.value&&selection.value?.id===shuffling.value.id)return 'shuffle';
 const p=props.route.page;
 if(p==='skyExtra'&&book.value?.freeAvailable)return 'home';
 if(['skyDraw','skyChosen','skyReveal','skyResult'].includes(p)){
  if(book.value?.pendingDraw)return 'resume';
  if(draw.value)return 'result';
  if(['skyDraw','skyChosen'].includes(p)&&selection.value&&selection.value.id===props.route.id)return p==='skyChosen'&&selection.value.slot!==null?'chosen':'choose';
  return 'invalid';
 }
 return ({skySecrets:'home',skyExtra:'extra',skyInsufficient:'insufficient',skyCollection:'collection',skyCharacter:'character',skyRules:'rules',skyAvatars:'avatars'} as Record<string,string>)[p]??'invalid';
});
const staleQuote=computed(()=>selection.value?.dayKey!==book.value?.dayKey);
const title=computed(()=>t('secrets.nav.'+screen.value));
function go(page:string,id?:string,replace=false){if(!active||snapshot.value?.account?.id!==owner)return;if(replace)emit('replace',{page,id});else emit('open',{page,id});}
function checkBalanceError(){if(active&&snapshot.value?.account?.id===owner&&!uncertain.value&&error.value==='secrets.insufficient'){error.value='';rechargePrompt.value=true;}}
async function action(method:string,p:any={}){const saved=await run(signal=>request(method,p,signal));checkBalanceError();return saved;}
async function refresh(){const method=uncertain.value?'bootstrap':'secrets.observe';const saved=await action(method);if(saved&&active){schedule();if(props.route.page==='skyExtra'&&saved.skySecrets?.freeAvailable)go('skySecrets',undefined,true);if(props.route.page==='skyCharacter'&&saved.skySecrets?.characters.some(c=>c.id===props.route.id&&c.new))await action('secrets.characterViewed',{characterID:props.route.id});}}
function schedule(){clearTimeout(timer);if(!active||!book.value)return;timer=setTimeout(()=>{if(document.visibilityState==='visible'&&!locked.value)void refresh();else schedule();},Math.max(100,Math.min(60000,book.value.nextResetAt-book.value.now+30)));}
function visibility(){if(document.visibilityState==='visible'&&!locked.value)void refresh();else clearTimeout(timer);}
onMounted(async()=>{await refresh();document.addEventListener('visibilitychange',visibility);});
onBeforeUnmount(()=>{active=false;clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);});
async function start(){
 if(locked.value||!book.value)return;
 if(book.value.pendingDraw){go('skyReveal',book.value.pendingDraw.id);return;}
 if(selection.value){if(selection.value.mode==='coins'&&book.value.coins<catalog.coinCost){rechargePrompt.value=true;return;}go(selection.value.slot===null?'skyDraw':'skyChosen',selection.value.id);return;}
 if(!book.value.freeAvailable){if(book.value.coins<catalog.coinCost)rechargePrompt.value=true;else go('skyExtra');return;}
 await begin('free');
}
async function begin(mode:'free'|'coins'){
 if(locked.value||!book.value)return;
 if(mode==='coins'&&book.value.coins<catalog.coinCost){rechargePrompt.value=true;return;}
 const id=requestID().toUpperCase(),replace=screen.value==='extra',saved=await action('secrets.begin',{selectionID:id,mode});
 if(saved&&active&&snapshot.value?.account?.id===owner){if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.hidden){shuffling.value={id,replace};restore(0);}else go('skyDraw',id,replace);}
}
function finishShuffle(){const pending=shuffling.value;shuffling.value=undefined;if(pending)go('skyDraw',pending.id,pending.replace);}
async function select(slot:number){const id=selection.value?.id;if(!id||locked.value)return;const saved=await action('secrets.select',{selectionID:id,slot});if(saved)go('skyChosen',id,true);}
async function flip(){
 const s=selection.value;if(!s||s.slot===null||locked.value)return;
 const saved=await run(async signal=>{await request('secrets.confirm',{selectionID:s.id,mode:s.mode,dayKey:s.dayKey,slot:s.slot},signal);return request('secrets.reveal',{drawID:s.id},signal);});
 checkBalanceError();
 if(saved)present(s.id);
}
function present(id:string){const result=book.value?.draws.find(d=>d.id===id);if(active&&snapshot.value?.account?.id===owner&&result&&skyCompletion(result.characterID)&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)presentation.value={id,characterID:result.characterID};else go('skyResult',id,true);}
function finishPresentation(){const id=presentation.value?.id;presentation.value=undefined;if(id)go('skyResult',id,true);}
async function resume(){const id=book.value?.pendingDraw?.id;if(!id||locked.value)return;const saved=await action('secrets.reveal',{drawID:id});if(saved)present(id);}
async function back(){
 if(locked.value)return;
 if(['choose','chosen','shuffle'].includes(screen.value)&&selection.value){shuffling.value=undefined;const saved=await action('secrets.cancel',{selectionID:selection.value.id});if(!saved)return;}
 emit('back');
}
function detail(id:string){
 if(locked.value)return;
 // Opening the route must succeed before a mounted detail marks NEW as viewed.
 go('skyCharacter',id);
}
function viewCollection() {
 const navigation = snapshot.value?.navigation;
 const previous = navigation?.stacks[navigation.selectedTab]?.at(-2);
 go('skyCollection', previous?.page === 'skyCollection' ? previous.id : undefined, true);
}
async function use(){if(!character.value||locked.value)return;used.value=false;const saved=await action('characters.use',{characterID:character.value.id});if(saved&&active)used.value=true;}
function scrollTop(){return page.value?.scrollTop??0;}
function restore(value:number){void nextTick(()=>{if(page.value)page.value.scrollTop=value;});}
defineExpose({scrollTop,restore});
</script>
<template>
 <section class="sky-page" data-testid="sky.page" :data-screen="screen">
  <header class="sky-toolbar"><TouchButton :disabled="locked" :aria-label="t('back')" data-swipe-back data-testid="navigation.back" @activate="back"><img :src="image('SkyBack')" alt=""/></TouchButton><h1>{{title}}</h1><TouchButton v-if="['home','insufficient'].includes(screen)" class="sky-balance" :disabled="locked" :aria-label="t('secrets.balance',book?.coins??0)" data-testid="sky.balance" @activate="go('wallet')"><img :src="image('SkyCoin')" alt=""/><span>{{book?.coins??'—'}}</span></TouchButton></header>
  <div ref="page" class="sky-scroll" @scroll.passive="$emit('scrolling')">
   <div v-if="!book||snapshot?.skySecretsError" class="sky-failure"><p role="alert">{{error?t(error):snapshot?.skySecretsError?t('secrets.loadFailed'):t('h5.loading')}}</p><TouchButton :disabled="locked" data-testid="sky.retry" @activate="refresh">{{t('retry')}}</TouchButton></div>
   <SkyShufflePlayback v-else-if="screen==='shuffle'" @finish="finishShuffle"/>
   <div v-else class="sky-flow" :class="'sky-'+screen">
    <template v-if="screen==='home'">
     <div class="sky-heading"><h2>{{t('secrets.home.title')}}</h2><p>{{t('secrets.home.subtitle')}}</p></div>
     <div class="sky-home-links">
      <TouchButton class="sky-collection-link" :disabled="locked" data-testid="sky.collection" @activate="go('skyCollection')">
       <span>{{t('secrets.collection')}}</span>
       <img :src="image('SkyCollectionChevron')" alt="" />
      </TouchButton>
      <TouchButton class="sky-pill" :disabled="locked" data-testid="sky.rules" @activate="go('skyRules')">{{t('secrets.rules')}}</TouchButton>
     </div>
     <div class="sky-deck"><SkyCard deck/></div>
     <div class="sky-hidden-title">{{t('secrets.hiddenTitle')}}</div><div class="sky-hidden-preview"><img class="sky-original-hidden-preview" :src="image('SkyHiddenPreview')" alt=""/></div>
     <footer class="sky-footer"><TouchButton class="sky-primary" :disabled="locked" data-testid="sky.start" @activate="start">{{book.pendingDraw?t('secrets.resume'):selection?t('secrets.continueSelection',selection.mode==='free'?t('secrets.free'):t('secrets.tenCoins')):book.freeAvailable?t('secrets.drawFree'):t('secrets.drawPaid')}}</TouchButton><p>{{t('secrets.dailyDetail')}}</p></footer>
    </template>
    <template v-else-if="screen==='choose'">
     <div class="sky-heading"><h2>{{t('secrets.choose.title')}}</h2><p>{{t('secrets.choose.subtitle')}}</p></div><div class="sky-pill sky-mode">{{t(selection?.mode==='free'?'secrets.dailyFree':'secrets.tenCoins')}}</div>
     <div class="sky-card-grid"><TouchButton v-for="slot in 6" :key="slot" :disabled="locked" :aria-label="t('secrets.cardNumber',slot)" :aria-pressed="selection?.slot===slot-1" :data-testid="'sky.slot.'+(slot-1)" @activate="select(slot-1)"><SkyCard/></TouchButton></div><p class="sky-six-caption">{{t('secrets.choose.caption')}}</p>
     <footer class="sky-footer"><TouchButton class="sky-primary" :disabled="locked||selection?.slot===null" data-testid="sky.chooseNext" @activate="go('skyChosen',selection!.id,true)">{{t(selection?.slot===null?'secrets.choose.disabled':'secrets.continue')}}</TouchButton></footer>
    </template>
    <template v-else-if="screen==='chosen'">
     <div class="sky-heading"><h2>{{t('secrets.chosen.title')}}</h2><p>{{t('secrets.chosen.subtitle')}}</p></div><div class="sky-chosen-art"><SkyCard/></div><div class="sky-pill sky-selected-label">{{t('secrets.selected',String((selection?.slot??0)+1).padStart(2,'0'))}}</div><p class="sky-gold sky-charge-note">{{t(selection?.mode==='free'?'secrets.freeWillUse':'secrets.coinsWillUse')}}</p>
     <footer class="sky-footer"><template v-if="staleQuote"><p role="status">{{t('secrets.dayChanged')}}</p><TouchButton class="sky-primary" :disabled="locked" data-testid="sky.requote" @activate="action('secrets.requote',{selectionID:selection!.id})">{{t('secrets.refreshQuote')}}</TouchButton></template><TouchButton v-else class="sky-primary" :disabled="locked" data-testid="sky.confirm" @activate="flip">{{t(selection?.mode==='free'?'secrets.confirmFree':'secrets.confirmPaid')}}</TouchButton><TouchButton class="sky-text" :disabled="locked" data-testid="sky.different" @activate="go('skyDraw',selection!.id,true)">{{t('secrets.different')}}</TouchButton></footer>
    </template>
    <template v-else-if="screen==='extra'||screen==='insufficient'">
     <div class="sky-heading"><h2>{{t(screen==='extra'?'secrets.extra.title':'secrets.insufficient.title')}}</h2><p>{{screen==='extra'?t('secrets.extra.subtitle'):t('secrets.insufficient.subtitle',book.coins)}}</p></div><SkyCard class="sky-mini-card"/>
     <div class="sky-info-panel"><template v-if="screen==='extra'"><h3>{{t('secrets.extra.panel')}}</h3><strong class="sky-price">{{t('secrets.tenCoins')}}</strong><p>{{t('secrets.balanceAfter',book.coins,book.coins-10)}}</p><p class="sky-secondary">{{t('secrets.extra.detail')}}</p></template><template v-else><h3>{{t('secrets.insufficient.need',Math.max(0,10-book.coins))}}</h3><p class="sky-secondary">{{t('secrets.insufficient.detail')}}</p></template></div>
     <footer class="sky-footer"><TouchButton class="sky-primary" :disabled="locked" :data-testid="screen==='extra'?'sky.extraContinue':'sky.returnFree'" @activate="screen==='extra'?begin('coins'):go('skySecrets',undefined,true)">{{t(screen==='extra'?'secrets.extra.continue':'secrets.insufficient.return')}}</TouchButton><TouchButton v-if="screen==='insufficient'" class="sky-text" :disabled="locked" @activate="go('skyCollection',undefined,true)">{{t('secrets.browseCollection')}}</TouchButton></footer>
    </template>
    <template v-else-if="screen==='resume'">
     <div class="sky-heading"><h2>{{t('secrets.resume.title')}}</h2><p>{{t('secrets.resume.subtitle')}}</p></div><SkyCard class="sky-mini-card"/><div class="sky-info-panel"><h3>{{t('secrets.resume.saved')}}</h3><p>{{t('secrets.resume.detail')}}</p></div><footer class="sky-footer"><TouchButton class="sky-primary" :disabled="locked" data-testid="sky.resume" @activate="resume">{{t('secrets.resume')}}</TouchButton><TouchButton class="sky-text" :disabled="locked" @activate="$emit('back')">{{t('secrets.revealLater')}}</TouchButton></footer>
    </template>
    <template v-else-if="screen==='collection'||screen==='avatars'">
     <div class="sky-heading"><h2>{{t(screen==='avatars'?'secrets.avatars.title':'secrets.collection.title')}}</h2><p>{{screen==='avatars'?t('secrets.avatars.subtitle'):t('secrets.discovered',book.discovered,book.hiddenDiscovered)}}</p></div>
     <div v-if="screen==='collection'" class="sky-filters" role="group" :aria-label="t('secrets.collection')"><TouchButton v-for="kind in ['all','common','hidden']" :key="kind" class="sky-pill" :aria-pressed="filter===kind" :disabled="locked" :data-testid="'sky.filter.'+kind" @activate="go('skyCollection',kind,true)">{{t('secrets.filter.'+kind)}}</TouchButton></div>
     <div class="sky-collection-grid"><template v-if="screen==='avatars'"><TouchButton v-for="id in snapshot!.account!.starterCharacterIDs" :key="id" class="sky-character-tile" :aria-label="t('character.'+id)" :disabled="locked" @activate="detail(id)"><img :src="image(characterArtwork[id]!)" alt=""/><span>{{t('character.'+id)}}</span><small>{{t('secrets.included')}}</small></TouchButton></template><TouchButton v-for="c in characters.filter(c=>screen==='avatars'?c.rarity==='hidden':filter==='all'||filter===c.rarity)" :key="c.id" class="sky-character-tile" :class="{hidden:c.rarity==='hidden',undiscovered:c.owned===0}" :disabled="locked" :data-testid="'sky.character.'+c.id" @activate="detail(c.id)"><img :src="image(characterArtwork[c.id]!)" alt=""/><span>{{local(c.name)}}</span><small>{{t('secrets.rarity.'+c.rarity)}} · {{c.owned?c.new?t('secrets.new'):'×'+c.owned:t(c.rarity==='hidden'?'secrets.lockedLabel':'secrets.notDrawn')}}</small></TouchButton></div>
     <p class="sky-grid-caption">{{t('secrets.goldFrames')}}</p><footer class="sky-footer"><TouchButton class="sky-primary" :disabled="locked" @activate="go('skySecrets',undefined,true)">{{t('secrets.drawNew')}}</TouchButton></footer>
    </template>
    <template v-else-if="(screen==='character'||screen==='result')&&character">
     <div class="sky-pill sky-edition">{{screen==='result'?t(draw?.isFirstDiscovery?'secrets.newDiscovery':'secrets.anotherFriend'):t('secrets.edition.'+character.id)}}</div><h2 v-if="screen==='result'" class="sky-result-headline">{{t('secrets.result.'+character.id)}}</h2><div class="sky-character-art"><img :src="image(characterArtwork[character.id]!)" alt=""/></div><h2 class="sky-character-name">{{local(character.name)}}</h2><p class="sky-character-description">{{t((screen==='result'?'secrets.edition.':'secrets.description.')+character.id)}}</p><p class="sky-ownership" :class="{'sky-gold':character.owned}">{{character.owned?t('secrets.owned',character.owned):t(character.usable?'secrets.included':'secrets.preview')}}</p>
     <footer class="sky-footer">
      <template v-if="screen==='result'">
       <p class="sky-secondary">{{t('secrets.saved')}}</p>
       <TouchButton class="sky-primary" :disabled="locked" data-testid="sky.resultCollection" @activate="go('skyCollection',undefined,true)">{{t('secrets.viewCollection')}}</TouchButton>
       <TouchButton class="sky-text" :disabled="locked" @activate="go('skySecrets',undefined,true)">{{t(book.freeAvailable?'secrets.drawFree':'secrets.drawAgain')}}</TouchButton>
      </template>
      <template v-else>
       <TouchButton v-if="character.usable" class="sky-pill sky-use" :disabled="locked||character.current" data-testid="sky.use" @activate="use">{{t(character.current?'secrets.current':'secrets.use')}}</TouchButton>
       <p v-if="used" role="status" data-testid="sky.useSuccess">{{t('secrets.used')}}</p>
       <TouchButton class="sky-primary" :disabled="locked" data-testid="sky.characterPrimary" @activate="character.owned ? viewCollection() : go('skySecrets',undefined,true)">{{t(character.owned ? 'secrets.viewMyCollection' : 'secrets.tryLuck')}}</TouchButton>
      </template>
     </footer>
    </template>
    <template v-else-if="screen==='rules'"><div class="sky-heading"><h2>{{t('secrets.rules.title')}}</h2><p>{{t('secrets.rules.subtitle')}}</p></div><div class="sky-info-panel sky-rule-panel"><div v-for="i in 4" :key="i"><h3>{{String(i).padStart(2,'0')}} &nbsp;{{t('secrets.rule.'+i+'.title')}}</h3><p>{{t('secrets.rule.'+i+'.detail')}}</p></div><p class="sky-gold" data-testid="sky.timeZone">{{t('secrets.accountZone',book.zone)}}</p></div><div class="sky-info-panel sky-odds"><h3>{{t('secrets.odds.title')}}</h3><p>{{t('secrets.odds.detail')}}</p></div><footer class="sky-footer"><TouchButton class="sky-primary" :disabled="locked" @activate="$emit('back')">{{t('secrets.gotIt')}}</TouchButton></footer></template>
    <template v-else><div class="sky-failure"><p role="alert">{{t('secrets.invalidRoute')}}</p><TouchButton :disabled="locked" @activate="$emit('back')">{{t('back')}}</TouchButton><TouchButton :disabled="locked" @activate="go('skySecrets',undefined,true)">{{t('secrets.home')}}</TouchButton></div></template>
   </div>
  </div>
  <div v-if="uncertain&&!busy" class="sky-task"><TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="refresh"/></div>
  <ScreenTransition kind="fade">
    <SkyCompletionPlayback v-if="presentation&&snapshot?.account?.id===owner" :key="presentation.id" :drawID="presentation.id" :characterID="presentation.characterID" @close="finishPresentation"/>
  </ScreenTransition>
  <ScreenTransition kind="alert">
    <CoinRechargePrompt v-if="rechargePrompt&&snapshot?.account?.id===owner" :return-focus-id="screen==='chosen'?'sky.confirm':screen==='extra'?'sky.extraContinue':'sky.start'" @close="rechargePrompt=false" @recharge="rechargePrompt=false;go('wallet')"/>
  </ScreenTransition>
 </section>
</template>
