<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import {computed,nextTick,onBeforeUnmount,onMounted,ref,watch} from 'vue';
import {snapshot,request,t,image,characterPortrait,language,type Route,type SafetySubject} from '../services/state';
import {BridgeError,requestID} from '../services/bridge';
import {sendChatPhoto} from '../services/photos';
import {clockLocale} from '../locales/language';
import {count,trimInput} from '../business/rules';
import {useTask} from '../composables/task';
import {useBlankTapDismiss} from '../composables/blankTapDismiss';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';
import ChatVoiceComposer from './ChatVoiceComposer.vue';
import VoiceNote from './VoiceNote.vue';
import LocationSelector from './LocationSelector.vue';
import LocationMessageCard from './LocationMessageCard.vue';
import type {SharedLocation} from '../business/models';
import ChatExpressionDrawer from './ChatExpressionDrawer.vue';
import ExpressionPlayback from './ExpressionPlayback.vue';
import {expressions} from '../business/roomExpressions';
import PhotoImage from './PhotoImage.vue';
import PhotoViewer from './PhotoViewer.vue';
import MutualFollowDialog from './MutualFollowDialog.vue';
import videoIcon from '../assets/ProfileVideo.svg';
const props=defineProps<{route:Route;navigationBusy:boolean;obscured:boolean}>();
const emit=defineEmits<{back:[];open:[Route];scrolling:[];notice:[string];safety:[SafetySubject]}>();
const {busy,error,uncertain,run,cancel}=useTask(),data=computed(()=>snapshot.value!);
const owner=data.value.account!.id,conversation=computed(()=>data.value.direct?.conversations.find(c=>c.id===props.route.id));
const person=computed(()=>data.value.profiles?.find(p=>p.id===conversation.value?.userID));
const name=computed(()=>person.value?.name ?? t('direct.unavailableTitle'));
const failed=computed(()=>!!data.value.directError||!data.value.direct||!!data.value.profileError);
const messages=computed(()=>conversation.value?.messages??[]),available=computed(()=>!!conversation.value?.available&&!!person.value&&!failed.value);
const page=ref<HTMLElement>(),scroll=ref<HTMLElement>(),editor=ref<HTMLTextAreaElement>(),mutual=ref(false);
const text=ref(conversation.value?.draft?.text??''),submissionID=ref(conversation.value?.draft?.submissionID??requestID().toUpperCase());
const draftSaving=ref(false),draftFeedback=ref(false),draftFailed=ref(false),dismiss=useBlankTapDismiss();
const tray=ref(false),openingPhoto=ref(false),viewPhoto=ref<string>(),photoAttempt=ref(0);
const locationOpen=ref(false),openingLocation=ref(false),viewLocation=ref<SharedLocation>();let locationOpeningGeneration=0;
const locationSelection=computed(()=>conversation.value?.locationSelection);
function cancelLocationOpening(){locationOpeningGeneration++;openingLocation.value=false;}
const expressionOpen=ref(false),openingExpression=ref(false),playingExpression=ref('');let expressionOpeningGeneration=0;
const expressionSelection=computed(()=>conversation.value?.expressionSelection);
const expressionAsset=(id:string|undefined)=>expressions.find(e=>e.id===id)?.grid;
function cancelExpressionOpening(){expressionOpeningGeneration++;openingExpression.value=false;}
const voiceOpen=ref(false),openingVoice=ref(false);let voiceOpeningGeneration=0;
const voicePending=computed(()=>conversation.value?.voiceEditor||conversation.value?.voiceSelection);
function cancelVoiceOpening(){voiceOpeningGeneration++;openingVoice.value=false;}
const locked=computed(()=>busy.value||uncertain.value||props.navigationBusy||props.obscured||mutual.value||!!viewPhoto.value||openingPhoto.value||openingVoice.value||voiceOpen.value||expressionOpen.value||openingExpression.value||!!playingExpression.value||locationOpen.value||openingLocation.value||!!viewLocation.value);
const length=computed(()=>count(trimInput(text.value))),canSend=computed(()=>available.value&&!locked.value&&length.value>0&&length.value<=500);
let active=true,writes=Promise.resolve(),readWrites=Promise.resolve(),sequence=0,readController:AbortController|undefined,readTimer:ReturnType<typeof setTimeout>|undefined;
let draftFeedbackTimer:ReturnType<typeof setTimeout>|undefined;
const controllers=new Set<AbortController>(),marked=new Set<string>();
function saveDraft(){
 if(!available.value||uncertain.value)return;
 const value=text.value,id=submissionID.value,seq=++sequence,controller=new AbortController();controllers.add(controller);draftSaving.value=true;
 clearTimeout(draftFeedbackTimer);draftFeedbackTimer=setTimeout(()=>{if(active&&draftSaving.value)draftFeedback.value=true;},400);
 writes=request('direct.draft',{conversationID:props.route.id,submissionID:id,text:value},controller.signal).then(()=>{
  if(active&&seq===sequence){draftFailed.value=false;if(error.value==='save.failed')error.value='';}
 }).catch((e)=>{if(active&&seq===sequence){draftFailed.value=true;error.value=e instanceof BridgeError?e.key:'save.failed';uncertain.value=controller.signal.aborted||e instanceof BridgeError&&e.uncertain;}}).finally(()=>{controllers.delete(controller);if(active&&seq===sequence){draftSaving.value=false;draftFeedback.value=false;clearTimeout(draftFeedbackTimer);}});
}
function cancelDraft(){for(const c of controllers)c.abort();clearTimeout(draftFeedbackTimer);draftSaving.value=false;draftFeedback.value=false;draftFailed.value=true;error.value='h5.uncertain';uncertain.value=true;}
async function flushDraft(){
 if(busy.value||uncertain.value||mutual.value||viewPhoto.value||voiceOpen.value||expressionOpen.value||playingExpression.value||locationOpen.value||viewLocation.value)return false;
 clearTimeout(readTimer);await readWrites;await writes;
 if(draftFailed.value&&available.value){saveDraft();await writes;}
 return !draftFailed.value;
}
function resize(){const el=editor.value;if(el){el.style.height='0px';el.style.height=Math.max(45,Math.min(105,el.scrollHeight))+'px';}}
function input(){saveDraft();resize();}
function focus(){tray.value=false;}
async function send(){
 if(!canSend.value)return;
 const value=text.value,id=submissionID.value;
 const saved=await run(async(signal)=>{await writes;return request('direct.send',{conversationID:props.route.id,submissionID:id,text:value},signal);});
 if(saved&&active&&saved.account?.id===owner){text.value='';submissionID.value=requestID().toUpperCase();draftFailed.value=false;await nextTick();resize();if(scroll.value)scroll.value.scrollTop=scroll.value.scrollHeight;queueRead();}
}
async function reload(){
 const saved=await run(s=>request('bootstrap',{},s));
 if(saved&&active){
  if(messages.value.some(m=>m.id===submissionID.value&&m.own)){text.value='';submissionID.value=requestID().toUpperCase();draftFailed.value=false;}
  else draftFailed.value=available.value&&!!text.value&&(conversation.value?.draft?.text!==text.value||conversation.value.draft.submissionID!==submissionID.value);
  await nextTick();resize();queueRead();
 }
}
async function video(){
 if(locked.value||!available.value)return;editor.value?.blur();
 const userID=conversation.value!.userID;
 const saved=await run(async(signal)=>{try{return await request('connections.video',{userID},signal);}catch(e){
  if(!active||snapshot.value?.account?.id!==owner)return;
  if(e instanceof BridgeError&&e.key==='connections.mutualRequired'){mutual.value=true;return;}
  if(e instanceof BridgeError&&e.key==='connections.unavailable')await request('bootstrap',{},signal);throw e;
 }});
 if(saved&&active&&snapshot.value?.account?.id===owner)emit('open',{page:'video',id:userID});
}
function safety(){if(available.value&&!locked.value){editor.value?.blur();emit('safety',{kind:'user',id:conversation.value!.userID,userID:conversation.value!.userID,name:name.value});}}
function profile(own=false){if(locked.value||!own&&!available.value)return;emit('open',{page:'profile',id:own?owner:conversation.value!.userID});}
function pending(key:string){if(locked.value||!available.value)return;editor.value?.blur();emit('notice',key);}
function toggleTray(){if(locked.value||!available.value)return;tray.value=!tray.value;if(tray.value)editor.value?.blur();}
async function openPhoto(source: 'library' | 'camera') {
 const id = conversation.value?.id;
 if (!id || locked.value || !available.value) return;
 openingPhoto.value = true;
 try {
  if (!(await flushDraft()) || !active || !available.value || snapshot.value?.account?.id !== owner) return;
  editor.value?.blur();
  tray.value = false;
  const sent = await run(signal => sendChatPhoto({kind:'direct', id}, source, signal));
  if (sent && active) await photoSent();
 } finally {
  openingPhoto.value = false;
 }
}
async function openVoice(){
 if(locked.value||(!available.value&&!voicePending.value))return;
 const generation=++voiceOpeningGeneration;openingVoice.value=true;
 try{if(!(await flushDraft())||!active||generation!==voiceOpeningGeneration||snapshot.value?.account?.id!==owner||(!available.value&&!voicePending.value))return;editor.value?.blur();tray.value=false;voiceOpen.value=true;}
 finally{if(generation===voiceOpeningGeneration)openingVoice.value=false;}
}
function attachment(key:string){
 if(key==='photos'||key==='camera')void openPhoto(key==='photos'?'library':'camera');
 else if(key==='expression')void openExpressions();
 else if(key==='location')void openLocation();
 else pending('direct.attachment.pending');
}
async function openExpressions(){
 if(locked.value||(!available.value&&!expressionSelection.value))return;
 const generation=++expressionOpeningGeneration;openingExpression.value=true;
 try{if(!(await flushDraft())||!active||generation!==expressionOpeningGeneration||snapshot.value?.account?.id!==owner||(!available.value&&!expressionSelection.value))return;editor.value?.blur();tray.value=false;expressionOpen.value=true;}
 finally{if(generation===expressionOpeningGeneration)openingExpression.value=false;}
}
async function expressionSent(id:string){expressionOpen.value=false;await photoSent();if(active&&snapshot.value?.account?.id===owner)playingExpression.value=id;}
async function openLocation(){
 if(locked.value||(!available.value&&!locationSelection.value))return;
 const generation=++locationOpeningGeneration;openingLocation.value=true;
 try{if(!(await flushDraft())||!active||generation!==locationOpeningGeneration||snapshot.value?.account?.id!==owner||(!available.value&&!locationSelection.value))return;editor.value?.blur();tray.value=false;locationOpen.value=true;}
 finally{if(generation===locationOpeningGeneration)openingLocation.value=false;}
}
async function photoSent(){tray.value=false;await nextTick();if(scroll.value)scroll.value.scrollTop=scroll.value.scrollHeight;queueRead();}
function closeViewer(){viewPhoto.value=undefined;photoAttempt.value++;queueRead();}
function time(value:number){return new Intl.DateTimeFormat(clockLocale[language.value],{hour:'2-digit',minute:'2-digit',hour12:false}).format(value);}
function timestamp(index:number){return index===messages.value.length-1||messages.value[index+1]!.createdAt-messages.value[index]!.createdAt>600000;}
async function markVisible(){
 if(!active||failed.value||!conversation.value||props.obscured||mutual.value||props.navigationBusy||openingPhoto.value||viewPhoto.value||voiceOpen.value||expressionOpen.value||playingExpression.value||locationOpen.value||viewLocation.value||readController||document.visibilityState==='hidden'||page.value?.closest('[inert]'))return;
 const box=scroll.value?.getBoundingClientRect();if(!box)return;
 const ids=[...scroll.value!.querySelectorAll<HTMLElement>('[data-message-id]')].filter(el=>{const b=el.getBoundingClientRect();return b.top<box.bottom&&b.bottom>box.top;}).map(el=>el.dataset.messageId!).filter(id=>!marked.has(id)&&messages.value.some(m=>m.id===id&&!m.own));
 if(!ids.length)return;
 const controller=new AbortController();readController=controller;
 try{await request('direct.read',{conversationID:props.route.id,messageIDs:ids},controller.signal);if(active)ids.forEach(id=>marked.add(id));}
 catch(e){if(active&&!controller.signal.aborted){error.value=e instanceof BridgeError?e.key:'save.failed';uncertain.value=e instanceof BridgeError&&e.uncertain;}}
 finally{if(readController===controller)readController=undefined;}
}
function queueRead(){clearTimeout(readTimer);readTimer=setTimeout(()=>{readWrites=markVisible();},150);}
function scrolling(){emit('scrolling');queueRead();}
function scrollTop(){return scroll.value?.scrollTop??0;}
function restore(value=0){if(scroll.value)scroll.value.scrollTop=value;queueRead();}
async function dismissPrompt(){await run(s=>request('direct.dismissPrompt',{conversationID:props.route.id},s));}
function visibility(){if(document.visibilityState==='hidden')readController?.abort();else queueRead();}
watch([()=>messages.value.length,()=>props.obscured,()=>props.navigationBusy,mutual,openingPhoto,viewPhoto,voiceOpen,expressionOpen,playingExpression,locationOpen,viewLocation],()=>{void nextTick().then(queueRead);});
onMounted(async()=>{await nextTick();resize();queueRead();document.addEventListener('visibilitychange',visibility);visualViewport?.addEventListener('resize',queueRead);});
onBeforeUnmount(()=>{active=false;locationOpeningGeneration++;voiceOpeningGeneration++;expressionOpeningGeneration++;clearTimeout(readTimer);clearTimeout(draftFeedbackTimer);readController?.abort();for(const c of controllers)c.abort();document.removeEventListener('visibilitychange',visibility);visualViewport?.removeEventListener('resize',queueRead);});
defineExpose({scrollTop,restore,flushDraft});
</script>
<template>
 <section ref="page" class="page chat-page direct-page" :class="{'tray-open':tray,'expression-open':expressionOpen}" data-keyboard-contained data-testid="direct.page" @pointerdown="event=>{event.stopPropagation();dismiss(event);}">
  <header class="direct-header">
   <TouchButton class="direct-nav direct-back" :disabled="locked" :aria-label="t('back')" data-swipe-back data-testid="navigation.back" @activate="$emit('back')"><img :src="image('ChatBack')" alt=""/></TouchButton>
   <h1 data-testid="direct.title">{{name}}</h1>
   <TouchButton class="direct-nav direct-video" :disabled="locked||!available" :aria-label="t('profile.public.video')" data-testid="direct.video" @activate="video"><span><img :src="videoIcon" alt=""/></span></TouchButton>
   <TouchButton class="direct-nav direct-more" :disabled="locked||!available" :aria-label="t('moment.more')" data-testid="direct.more" @activate="safety"><img :src="image('MomentMore')" alt=""/></TouchButton>
  </header>
  <div ref="scroll" class="chat-scroll direct-scroll" data-testid="direct.scroll" @scroll.passive="scrolling">
   <section v-if="failed||!conversation" class="direct-unavailable"><p role="status">{{t(failed?'direct.loadFailed':'direct.missing')}}</p><TouchButton v-if="failed" :disabled="locked" @activate="reload">{{t('retry')}}</TouchButton><TouchButton :disabled="locked" @activate="$emit('back')">{{t('back')}}</TouchButton></section>
   <template v-else>
    <p v-if="!messages.length" class="direct-empty" data-testid="direct.empty">{{t('direct.empty')}}</p>
    <article v-for="(message,index) in messages" :key="message.id" class="direct-entry" :class="{'last-entry':index===messages.length-1}">
     <div class="chat-message direct-message" role="group" :aria-label="t(message.own?'direct.outgoing':'direct.incoming',message.kind==='photo'?t('chat.photo.label'):message.kind==='voice'?t('voice.note'):message.kind==='expression'?t('expression.label'):message.kind==='location'?t('chat.location.label'):message.body)" :class="{own:message.own}" :data-message-id="message.id" :data-testid="'direct.message.'+message.id">
      <TouchButton class="chat-avatar" :disabled="locked||!message.own&&!available" :aria-label="message.own?data.account!.nickname:name" @activate="profile(message.own)"><img :src="image(message.own?data.account!.avatar:person?characterPortrait(person.characterID,person.avatar):'AvatarCloud')" alt=""/></TouchButton>
      <TouchButton v-if="message.kind==='photo'" class="chat-photo direct-photo" :disabled="locked" :aria-label="t('chat.photo.open')" :data-testid="'direct.photo.view.'+message.id" @activate="viewPhoto='media:'+message.photoMediaIDs![0];editor?.blur()"><PhotoImage :reference="'media:'+message.photoMediaIDs![0]" :attempt="photoAttempt" :alt="t('chat.photo.label')"/></TouchButton>
      <TouchButton v-else-if="message.kind==='expression'" class="chat-expression-message" :disabled="locked" :aria-label="t('expression.replay',t(message.emojiID!))" :data-testid="'expression.replay.'+message.id" @activate="playingExpression=message.emojiID!"><img :src="expressionAsset(message.emojiID)" :alt="t(message.emojiID!)"/></TouchButton>
      <LocationMessageCard v-else-if="message.kind==='location'&&message.location" :location="message.location" :disabled="locked" :suspended="props.obscured||props.navigationBusy||!!viewPhoto||voiceOpen||expressionOpen||!!playingExpression||locationOpen||!!viewLocation" @open="viewLocation=message.location"/>
      <VoiceNote v-else-if="message.kind==='voice'&&message.voice" published :voice="message.voice" :disabled="locked"/>
      <p v-else class="chat-bubble direct-bubble">{{message.body}}</p>
     </div>
     <p v-if="timestamp(index)" class="direct-time"><time :datetime="new Date(message.createdAt).toISOString()">{{time(message.createdAt)}}</time></p>
    </article>
    <section v-if="available&&!conversation.promptDismissed" class="chat-prompt direct-prompt" data-testid="direct.prompt"><img class="chat-robot" :src="image('ChatRobot')" alt=""/><strong>{{t('direct.prompt')}}</strong><TouchButton class="chat-close" :disabled="locked" :aria-label="t('profile.public.dismissPrompt')" data-testid="direct.prompt.close" @activate="dismissPrompt"><img :src="image('ChatPromptClose')" alt=""/></TouchButton></section>
   </template>
  </div>
  <footer class="chat-footer direct-footer">
   <div v-if="!expressionOpen" class="chat-feedback" aria-live="polite"><TouchButton v-if="locationSelection" :disabled="locked" :busy="openingLocation" data-testid="direct.location.continue" @activate="openLocation">{{t("location.pending")}}</TouchButton><TouchButton v-if="expressionSelection" :disabled="locked" :busy="openingExpression" data-testid="direct.expression.continue" @activate="openExpressions">{{t("expression.pending")}}</TouchButton><TouchButton v-if="voicePending" class="chat-photo-continue" :disabled="locked" :busy="openingVoice" data-testid="direct.voice.continue" @activate="openVoice">{{t('chat.voice.pending')}}</TouchButton><span v-if="draftSaving" class="sr-only" role="status">{{t('direct.savingDraft')}}</span><TaskStatus :busy="busy||draftFeedback||openingVoice||openingExpression||openingLocation" :error="error" :uncertain="uncertain" @cancel="openingLocation?cancelLocationOpening():openingExpression?cancelExpressionOpening():openingVoice?cancelVoiceOpening():busy?cancel():cancelDraft()" @reload="reload"/><TouchButton v-if="draftFailed&&!uncertain&&!draftSaving&&!busy&&available" data-testid="direct.draft.retry" @activate="saveDraft">{{t('direct.retryDraft')}}</TouchButton></div>
   <ChatExpressionDrawer v-if="expressionOpen&&route.id" :target="{kind:'direct',id:route.id}" @sent="expressionSent" @close="expressionOpen=false"/>
   <form v-else-if="conversation&&!failed&&available" class="chat-composer direct-composer" @submit.prevent="send">
    <TouchButton class="chat-mic" :disabled="locked" :busy="openingVoice" :aria-label="t('chat.voice')" data-testid="direct.voice" @activate="openVoice"><img :src="image('ChatMic')" alt=""/></TouchButton>
    <label for="direct-input" class="sr-only">{{t('chat.placeholder')}}</label><textarea id="direct-input" ref="editor" v-model="text" :placeholder="t('chat.placeholder')" :aria-busy="draftSaving" :disabled="locked" autocapitalize="sentences" data-testid="direct.input" @focus="focus" @input="input"/>
    <TouchButton class="chat-add" :disabled="locked" :aria-label="t(tray?'chat.attachments.close':'chat.attachments')" :aria-expanded="tray" data-testid="direct.attachments" @activate="toggleTray"><img :src="image(tray?'ChatTrayClose':'ChatAdd')" alt=""/></TouchButton>
    <TouchButton class="chat-send" :disabled="!canSend" :busy="busy" :aria-label="t('chat.send')" data-testid="direct.send" @activate="send"><img :src="image('ChatSend')" alt=""/></TouchButton>
   </form>
   <p v-else-if="conversation&&!failed" class="direct-readonly" role="status" data-testid="direct.readonly">{{t('direct.readOnly')}}</p>
   <p v-if="length>500" class="chat-limit" role="alert">{{t('direct.textInvalid')}}</p>
   <div v-if="tray&&available" class="chat-tray" data-testid="direct.tray"><TouchButton v-for="item in [{key:'photos',icon:'ChatPhotos'},{key:'camera',icon:'ChatCamera'},{key:'expression',icon:'ChatExpression'},{key:'location',icon:'ChatLocation'}]" :key="item.key" :disabled="locked" :data-testid="'direct.'+item.key" @activate="attachment(item.key)"><img :src="image(item.icon)" alt=""/><span>{{t('chat.'+item.key)}}</span></TouchButton></div>
  </footer>
  <ScreenTransition kind="cover">
    <ChatVoiceComposer v-if="voiceOpen&&route.id" :target="{kind:'direct',id:route.id}" @close="voiceOpen=false" @sent="photoSent"/>
  </ScreenTransition>
  <ScreenTransition kind="cover">
    <LocationSelector v-if="(locationOpen||viewLocation)&&route.id" :target="{kind:'direct',id:route.id}" :viewing="viewLocation" @sent="photoSent" @close="locationOpen=false;viewLocation=undefined"/>
  </ScreenTransition>
  <ScreenTransition kind="fade">
    <ExpressionPlayback v-if="playingExpression" :emoji-i-d="playingExpression" @close="playingExpression=''"/>
  </ScreenTransition>
  <ScreenTransition kind="fade">
    <PhotoViewer v-if="viewPhoto" :reference="viewPhoto" @close="closeViewer"/>
  </ScreenTransition>
  <ScreenTransition kind="alert">
    <MutualFollowDialog v-if="mutual" @close="mutual=false"/>
  </ScreenTransition>
 </section>
</template>
