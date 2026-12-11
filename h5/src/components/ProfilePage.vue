<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import {computed,ref,onBeforeUnmount,nextTick} from 'vue';
import {snapshot,request,t,local,originalText,image,type Route,type SafetySubject} from '../services/state';
import {useTask} from '../composables/task';
import {BridgeError,requestID} from '../services/bridge';
import interests from '../data/demo-profiles.json' with {type:'json'};
import videoIcon from '../assets/ProfileVideo.svg';
import sunnyPanel from '../assets/ProfileSunnyPanel.svg';
import rainPanel from '../assets/ProfileRainPanel.svg';
import moonPanel from '../assets/ProfileMoonPanel.svg';
import cloudPanel from '../assets/ProfileCloudPanel.svg';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';
import MutualFollowDialog from './MutualFollowDialog.vue';
const props=defineProps<{route:Route;navigationBusy:boolean}>();
const emit=defineEmits<{back:[];open:[Route];scrolling:[];safety:[SafetySubject];notice:[string]}>();
const {busy,error,uncertain,run,cancel}=useTask();
const mutualKind=ref<'chat'|'video'>('video');
const owner=snapshot.value!.account!.id,page=ref<HTMLElement>(),mutual=ref(false),dismissed=ref(false);
let active=true;onBeforeUnmount(()=>{active=false;});
const person=computed(()=>snapshot.value?.profiles?.find(p=>p.id===props.route.id));
const failed=computed(()=>!!snapshot.value?.profileError);
const name=computed(()=>person.value?.name ?? '');
const locked=computed(()=>busy.value||uncertain.value||props.navigationBusy);
const theme=computed(()=>({sunny:{asset:'ProfileSunnyHero',height:262,plateTop:42,panel:sunnyPanel},rain:{asset:'ProfileRainHero',height:269,plateTop:39,panel:rainPanel},moon_dreamer:{asset:'ProfileMoonHero',height:265,plateTop:34,panel:moonPanel},cloud_friend:{asset:'ProfileCloudHero',height:289,plateTop:39,panel:cloudPanel}})[person.value?.characterID as 'sunny']??{asset:'',height:262,plateTop:42,panel:moonPanel});
const tags=computed(()=>person.value?.interestIDs.flatMap(id=>{const title=(interests.interests as Record<string,{en:string;th:string}>)[id];return title?[{id,title}]:[];})??[]);
async function execute(method:string,p:any,signal:AbortSignal){
 try{return await request(method,p,signal);}
 catch(e){if(e instanceof BridgeError&&['connections.unavailable','direct.unavailable'].includes(e.key))await request('bootstrap',{},signal);throw e;}
}
async function chat(){
 const id=person.value?.id;if(!id||locked.value||person.value?.own)return;
 const saved=await run(async signal => {
  try { return await execute('direct.profileOpen',{userID:id,conversationID:requestID().toUpperCase()},signal); }
  catch (failure) {
   if (active && !signal.aborted && snapshot.value?.account?.id===owner && failure instanceof BridgeError && failure.key==='connections.mutualRequired') {
    mutualKind.value='chat';mutual.value=true;return;
   }
   throw failure;
  }
 });
 if(saved&&active&&saved.account?.id===owner){const conversation=saved.direct?.conversations.find(c=>c.userID===id);if(conversation)emit('open',{page:'direct',id:conversation.id});else error.value='direct.loadFailed';}
}
async function follow(){const id=person.value?.id;if(!id||locked.value)return;const desired=!person.value!.following;await run(s=>execute('connections.follow',{userID:id,following:desired},s));}
async function video(){
 const id=person.value?.id;if(!id||locked.value)return;
 await run(async(signal)=>{
  try{await execute('connections.video',{userID:id},signal);if(active&&!signal.aborted&&snapshot.value?.account?.id===owner)emit('open',{page:'video',id});}
  catch(e){
   if(!active||snapshot.value?.account?.id!==owner)return;
   if(e instanceof BridgeError&&e.key==='connections.mutualRequired'){mutualKind.value='video';mutual.value=true;return;}
   throw e;
  }
 });
}
function safety(){if(person.value&&!person.value.own&&!locked.value)emit('safety',{kind:'user',id:person.value.id,userID:person.value.id,name:name.value});}
function scrollTop(){return page.value?.scrollTop??0;}
function restore(value:number){void nextTick(()=>{if(page.value)page.value.scrollTop=value;});}
defineExpose({scrollTop,restore});
</script>
<template>
 <section class="public-profile" data-testid="profile.page">
  <header class="profile-toolbar">
   <TouchButton :disabled="locked" :aria-label="t('back')" data-swipe-back data-testid="navigation.back" @activate="$emit('back')"><img :src="image('ChatBack')" alt=""/></TouchButton>
   <h1 class="sr-only">{{t('profile.public.title')}}</h1>
   <TouchButton :disabled="locked||!person||person.own" :aria-label="t('moment.more')" data-testid="profile.more" @activate="safety"><img :src="image('MomentMore')" alt=""/></TouchButton>
  </header>
  <div ref="page" class="profile-scroll" @scroll.passive="$emit('scrolling')">
   <template v-if="person&&!failed">
    <section class="profile-hero" :style="{'--plate-top':theme.plateTop,'--plate-tail':theme.height-theme.plateTop-172,'--hero-height':theme.height,'--plate-bg':`url('${theme.panel}')`}" data-testid="profile.hero">
     <img v-if="theme.asset" class="profile-hero-art" :src="image(theme.asset)" alt=""/>
     <img v-else class="profile-hero-fallback" :src="image(person.avatar)" alt=""/>
     <div class="profile-hero-details">
      <h2 data-testid="profile.name">{{name}}</h2>
      <p>{{t('profile.public.friend')}} ·<br/>{{t('profile.public.weatherUnshared')}}</p>
      <div class="profile-connect-actions">
       <TouchButton :disabled="locked||person.own" :aria-label="t('profile.public.chat')" data-testid="profile.chat" @activate="chat"><span><img :src="image('TabMessagesOff')" alt=""/>{{t('profile.public.chat')}}</span></TouchButton>
       <TouchButton class="profile-video" :disabled="locked||person.own" :aria-label="t('profile.public.video')" data-testid="profile.video" @activate="video"><span><img :src="videoIcon" alt=""/></span></TouchButton>
      </div>
     </div>
    </section>
    <p class="profile-biography" data-testid="profile.bio">{{person.bio?originalText(person.bio):t('profile.public.noBio')}}</p>
    <div class="profile-interest-tags" data-testid="profile.interests"><span v-for="tag in tags" :key="tag.id">{{local(tag.title)}}</span><span v-if="!tags.length">{{t('profile.public.noInterests')}}</span></div>
    <section v-if="!dismissed" class="profile-prompt" data-testid="profile.prompt">
     <img class="profile-prompt-robot" :src="image('ChatRobot')" alt=""/>
     <div><h3>{{t('profile.public.starter')}}</h3><p>{{t('profile.public.question')}}</p></div>
     <TouchButton class="profile-prompt-close" :disabled="locked" :aria-label="t('profile.public.dismissPrompt')" data-testid="profile.prompt.close" @activate="dismissed=true"><img :src="image('ChatPromptClose')" alt=""/></TouchButton>
    </section>
    <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="()=>run(s=>request('bootstrap',{},s))"/>
    <TouchButton kind="primary gradient" class="profile-follow" :busy="busy" :disabled="locked||person.own" :aria-label="person.own?t('profile.public.own'):t(person.following?'profile.public.unfollow':'profile.public.follow',name)" data-testid="profile.follow" @activate="follow">{{t(person.own?'profile.public.own':person.following?'profile.public.followed':'moment.follow')}}</TouchButton>
   </template>
   <section v-else class="profile-unavailable" data-testid="profile.unavailable"><p role="status">{{t(failed?'connections.loadFailed':'connections.unavailable')}}</p><TouchButton v-if="failed" kind="primary" :busy="busy" :disabled="locked" data-testid="profile.retry" @activate="()=>run(s=>request('bootstrap',{},s))">{{t('retry')}}</TouchButton><TouchButton :disabled="locked" @activate="$emit('back')">{{t('back')}}</TouchButton><TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="()=>run(s=>request('bootstrap',{},s))"/></section>
  </div>
  <ScreenTransition kind="alert">
    <MutualFollowDialog v-if="mutual" :kind="mutualKind" @close="mutual=false"/>
  </ScreenTransition>
 </section>
</template>
