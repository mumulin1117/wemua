<script setup lang="ts">
import {computed,nextTick,onBeforeUnmount,onMounted,ref,watch} from 'vue';
import {snapshot,request,t,image,type Route,type SafetySubject} from '../services/state';
import {characterArtwork} from '../business/characters';
import {showToast} from '../services/feedback';
import {BridgeError} from '../services/bridge';
import {requestVideoMicrophonePermission,VideoSession,type PreviewState,type VideoRect} from '../services/video';
import TouchButton from './TouchButton.vue';

const props=defineProps<{route:Route;navigationBusy:boolean;obscured:boolean;startPreviewOnEntry:boolean}>();
const emit=defineEmits<{back:[offline:boolean];safety:[SafetySubject]}>();
const owner=snapshot.value!.account!.id,target=props.route.id!;
const frame=ref<HTMLElement>(),tile=ref<HTMLElement>(),busy=ref(false),closing=ref(false),cleanupPending=ref(false),error=ref(''),preview=ref<PreviewState>();
const checkingMicrophone=ref(false);
const person=computed(()=>snapshot.value?.profiles?.find(p=>p.id===target));
const name=computed(()=>person.value?.name ?? '');
const eligible=computed(()=>snapshot.value?.account?.id===owner&&!snapshot.value?.profileError&&!!person.value?.mutual&&!person.value?.own);
const peerAvatar = computed(() => {
  const peer = person.value;
  if (!eligible.value || !peer) return '';
  return image(characterArtwork[peer.characterID] ?? peer.avatar);
});
const selfAvatar = computed(() => {
  const account = snapshot.value?.account;
  if (!account || account.id !== owner) return '';
  return image(characterArtwork[account.avatarID] ?? account.avatar);
});
const unavailable=computed(()=>snapshot.value?.profileError?'connections.loadFailed':!person.value?'connections.unavailable':!eligible.value?'connections.mutualRequired':'');
const ready=computed(()=>preview.value?.state==='ready'&&!cleanupPending.value);
const locked=computed(()=>checkingMicrophone.value||busy.value||closing.value||props.navigationBusy||props.obscured);
const statusKey=computed(()=>closing.value?'video.ui.stopping':cleanupPending.value?'video.ui.stopFailed':busy.value||checkingMicrophone.value?'video.ui.working':ready.value?'video.ui.ready':preview.value?.state==='closed'?'video.ui.stopped':'video.ui.idle');
let session:VideoSession|undefined,active=true,generation=0,polling=false,lastRect='',dirty=false;
let observer:ResizeObserver|undefined,timer:ReturnType<typeof setInterval>|undefined;
let deadline = 0;
let dialExpired = false;
let dialTimer: ReturnType<typeof setTimeout> | undefined;
const controllers=new Set<AbortController>();
const key=(e:unknown)=>e instanceof BridgeError?e.key:'video.unavailable';
function showVideoError(reason: string, announce = true) {
 error.value = reason;
 if (announce) showToast(reason, 'error');
}
function rect():VideoRect {
 if(!tile.value||!frame.value)throw new BridgeError('video.unavailable');
 const box=tile.value.getBoundingClientRect();
 const origin=frame.value.getBoundingClientRect();
 // 页面入场时会平移，原生预览使用小窗在页面内的位置。
 return {x:box.x-origin.x,y:box.y-origin.y,width:box.width,height:box.height,radius:16};
}
async function check(signal:AbortSignal){
 if(snapshot.value?.account?.id!==owner)throw new BridgeError('h5.staleAccount');
 try{await request('connections.video',{userID:target},signal);}
 catch(e){
  if(e instanceof BridgeError&&['connections.unavailable','connections.mutualRequired'].includes(e.key))await request('bootstrap',{},signal).catch(()=>{});
  throw e;
 }
 if(!eligible.value)throw new BridgeError(unavailable.value||'connections.unavailable');
}
async function stop():Promise<boolean>{
 if(closing.value)return false;
 generation++;closing.value=true;cleanupPending.value=!!session;
 for(const controller of controllers)controller.abort();controllers.clear();busy.value=false;
 try {
  const stopped=await session?.close();
  if(active){preview.value=stopped;session=undefined;lastRect='';cleanupPending.value=false;}
  return true;
 }catch(e){if(active)showVideoError(key(e));return false;}
 finally{if(active)closing.value=false;}
}
async function exit() {
  if (!active || closing.value || props.navigationBusy) return;
  resetDial();
  if (await stop() && active && snapshot.value?.account?.id === owner)
    emit('back', dialExpired && eligible.value);
}
function resetDial() {
  clearTimeout(dialTimer);
  deadline = 0;
}
function endExpiredCall() {
  if (!deadline || document.hidden || locked.value || ready.value || Date.now() < deadline) return;
  dialExpired = true;
  void exit();
}
watch(locked, endExpiredCall, { flush: 'post' });
async function more(){
 if(!person.value||person.value.own||locked.value)return;
 if(await stop())if(active&&person.value)emit('safety',{kind:'user',id:target,userID:target,name:name.value});
}
async function perform(action:'start'|'camera'|'microphone'|'switch'|'layout', {announceError = true} = {}){
 if(locked.value||!eligible.value)return;
 if(action!=='start'&&!ready.value)return;
 const controller=new AbortController(),currentGeneration=++generation;controllers.add(controller);busy.value=true;error.value='';
 try {
  await check(controller.signal);await nextTick();
  if(controller.signal.aborted||!active||currentGeneration!==generation)return;
  if(action==='start'){
   if(session)throw new BridgeError('video.busy');
   session=new VideoSession(owner,()=>snapshot.value?.account?.id??null);
  }
  const geometry=action==='start'||action==='layout'?rect():undefined;
  const args=action==='start'?{camera:true,microphone:false,position:'front',rect:geometry}:
   action==='layout'?{rect:geometry}:action==='switch'?{position:preview.value?.position==='front'?'back':'front'}:
   {enabled:action==='camera'?!preview.value?.camera:!preview.value?.microphone};
  const result=await session!.request(action,args,controller.signal);
  if(active&&!controller.signal.aborted&&currentGeneration===generation){
   preview.value=result;
   if(geometry)lastRect=JSON.stringify(geometry);
   if(action==='start'){resetDial();dialExpired=false;dirty=true;}
  }
 }catch(e){
  if(active&&!controller.signal.aborted&&currentGeneration===generation){
   showVideoError(key(e), announceError);
   if(action==='start'){await stop();}
  }
 }finally{
  controllers.delete(controller);
  if(active&&currentGeneration===generation)busy.value=false;
  if(active&&dirty&&!busy.value&&!closing.value){dirty=false;void updateLayout();}
 }
}
async function updateLayout(){
 if(!active||!ready.value)return;
 if(locked.value){dirty=true;return;}
 if(JSON.stringify(rect())!==lastRect)await perform('layout');
}
async function heartbeat(){
 if(!active||polling||locked.value||!session||!ready.value)return;
 polling=true;const controller=new AbortController(),current=session,version=generation;controllers.add(controller);
 try{
  await check(controller.signal);
  const result=await current.status(controller.signal);
  if(active&&!controller.signal.aborted&&current===session&&version===generation){
   preview.value=result;
   if(['closed','idle','stopping'].includes(result.state)){showVideoError(result.reason||'video.closed');await stop();}
  }
 }catch(e){if(active&&!controller.signal.aborted&&version===generation){showVideoError(key(e));await stop();}}
 finally{controllers.delete(controller);polling=false;}
}
watch(eligible,(value)=>{if(!value&&session){showVideoError(unavailable.value||'connections.unavailable');void stop();}});
watch(()=>props.obscured,(value)=>{if(value&&session)void stop();});
function resumed(){if(document.visibilityState==='visible'){endExpiredCall();if(!closing.value)void heartbeat();}}
async function prepareEntry() {
 if (!eligible.value) return;
 const controller = new AbortController();
 controllers.add(controller);
 checkingMicrophone.value = true;
 let microphoneDenied = false;
 try {
  await check(controller.signal);
  const permission = await requestVideoMicrophonePermission(owner, controller.signal);
  microphoneDenied = permission === 'denied' || permission === 'restricted';
 } catch (reason) {
  if (active && !controller.signal.aborted && snapshot.value?.account?.id === owner) {
   showVideoError(key(reason));
  }
 } finally {
  controllers.delete(controller);
  if (active) checkingMicrophone.value = false;
 }

 if (!active || controller.signal.aborted || !eligible.value || closing.value) return;
 if (props.startPreviewOnEntry && !document.hidden && !props.obscured) {
  await perform('start', {announceError: !microphoneDenied});
 }
 if (!active || closing.value || props.navigationBusy || props.obscured || !eligible.value) return;
 // 等相机授权弹窗关闭后再提示，避免短暂的 Toast 被系统弹窗遮挡。
 if (microphoneDenied) showToast('video.microphoneDenied', 'error');
 if (!ready.value && !cleanupPending.value) {
  deadline = Date.now() + 4000;
  dialTimer = setTimeout(endExpiredCall, 4000);
 }
}
onMounted(()=>{
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
 observer=new ResizeObserver(()=>void updateLayout());
 if (frame.value) observer.observe(frame.value);
 if (tile.value) observer.observe(tile.value);
 timer=setInterval(()=>void heartbeat(),4000);window.addEventListener('focus',resumed);document.addEventListener('visibilitychange',resumed);
 void prepareEntry();
});
onBeforeUnmount(()=>{
 active=false;generation++;for(const controller of controllers)controller.abort();controllers.clear();
 resetDial();
 observer?.disconnect();clearInterval(timer);window.removeEventListener('focus',resumed);document.removeEventListener('visibilitychange',resumed);
 void session?.close().catch(()=>{});
});
</script>
<template>
 <section ref="frame" class="video-page" data-testid="video.page" :aria-label="t('video.ui.title')">
  <div class="video-scene" aria-hidden="true">
   <img v-if="peerAvatar" class="video-portrait" data-testid="video.peerAvatar" :data-character="person?.characterID" :src="peerAvatar" alt=""/>
  </div>
  <header class="video-toolbar">
   <TouchButton class="video-round" :disabled="closing||navigationBusy" :aria-label="t('back')" data-swipe-back data-testid="video.back" @activate="exit"><img :src="image('ChatBack')" alt=""/></TouchButton>
   <div class="video-identity"><h1 data-testid="video.name">{{person?name:t('video.ui.title')}}</h1><p role="status" data-testid="video.connection">{{t(unavailable || 'video.ui.connecting')}}</p></div>
   <TouchButton class="video-round" :disabled="locked||!person||person.own" :aria-label="t('moment.more')" data-testid="video.more" @activate="more"><img :src="image('MomentMore')" alt=""/></TouchButton>
  </header>
  <div ref="tile" class="video-self" data-testid="video.self" :class="{'camera-visible':ready&&preview?.camera}">
   <img v-if="selfAvatar && (!ready || !preview?.camera)" class="video-portrait" data-testid="video.selfAvatar" :data-character="snapshot?.account?.avatarID" :src="selfAvatar" :alt="t('video.ui.you')"/>
   <TouchButton v-if="busy" class="video-tile-action" :disabled="closing" data-testid="video.cancel" @activate="stop">{{t('cancel')}}</TouchButton>
   <TouchButton v-else-if="session&&!ready" class="video-tile-action" :disabled="closing" data-testid="video.stop.retry" @activate="stop">{{t('video.ui.stopRetry')}}</TouchButton>
   <TouchButton v-else-if="!ready" class="video-tile-action" :disabled="locked||!eligible" :aria-label="t('video.ui.start')" data-testid="video.start" @activate="perform('start')">{{t('video.ui.you')}}</TouchButton>
   <TouchButton v-else class="video-tile-action" :disabled="locked||!preview?.camera" data-testid="video.switch" @activate="perform('switch')">{{t('video.ui.switch')}}</TouchButton>
  </div>
  <span v-if="preview || busy || checkingMicrophone || closing || cleanupPending" class="sr-only" data-testid="video.status">{{t(statusKey)}}</span>
  <span v-if="unavailable||error" class="sr-only" data-testid="video.error">{{t(unavailable||error)}}</span>
  <footer class="video-controls">
   <div><TouchButton class="video-control" :class="{off:!preview?.microphone}" :disabled="locked||!ready" :aria-label="t(preview?.microphone?'video.ui.mute':'video.ui.unmute')" :aria-pressed="!!preview?.microphone" data-testid="video.microphone" @activate="perform('microphone')"><img :src="image('VideoMic')" alt=""/><span v-if="!preview?.microphone" class="video-slash" aria-hidden="true"/></TouchButton></div>
   <div><TouchButton class="video-control" :class="{off:!preview?.camera}" :disabled="locked||!eligible||cleanupPending" :aria-label="t(preview?.camera?'video.ui.disableCamera':'video.ui.enableCamera')" :aria-pressed="!!preview?.camera" data-testid="video.camera" @activate="perform(ready?'camera':'start')"><img :src="image('VideoCamera')" alt=""/><span v-if="!preview?.camera" class="video-slash" aria-hidden="true"/></TouchButton></div>
   <div><TouchButton class="video-control" :disabled="closing||navigationBusy" :aria-label="t('video.ui.end')" data-testid="video.end" @activate="exit"><img :src="image('VideoEnd')" alt=""/></TouchButton></div>
  </footer>
 </section>
</template>
