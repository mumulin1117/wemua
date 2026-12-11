<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import {computed,onMounted,onBeforeUnmount,watch,ref,nextTick} from 'vue';
import {snapshot,image,t} from '../services/state';
import {bridgeCall,BridgeError} from '../services/bridge';
import {VoiceSession} from '../services/voice';
import {useAudioPlayback} from '../composables/audioPlayback';
import {voicePolicy,type VoiceAttachment,type VoiceEditor} from '../business/voicePolicy';
import TouchButton from './TouchButton.vue';
import PageHeader from './PageHeader.vue';
import TaskStatus from './TaskStatus.vue';
const props=defineProps<{draftID:string;useHint?:string;editor:VoiceEditor|null;busy:boolean;taskBusy:boolean;error:string;uncertain:boolean;saveEditor:(editor:VoiceEditor)=>Promise<void>;reconcile:()=>Promise<void>}>();
const emit=defineEmits<{back:[];use:[VoiceAttachment];cancelTask:[];reloadTask:[]}>();
const owner=snapshot.value!.account!.id;
const session=new VoiceSession({contextID:props.draftID,editor:props.editor,save:props.saveEditor,call:(method,params)=>{
 if(snapshot.value?.account?.id!==owner)return Promise.reject(new BridgeError('h5.staleAccount'));
 return bridgeCall(method,params,owner);
}});
const state=session.state,confirmAgain=ref(false),scroll=ref<HTMLElement>(),feedback=ref<HTMLElement>();
const changingDisguise=ref(false);
watch(()=>props.editor,v=>session.sync(v),{deep:true});
const phase=computed(()=>state.receipt?.state??'idle');
const recording=computed(()=>['recording','paused'].includes(phase.value));
const disguiseReceipt=computed(()=>!!state.receipt?.sourceMediaID);
const pending=computed(()=>state.busy||phase.value==='processing'||(disguiseReceipt.value&&phase.value==='ready'));
const captureControls=computed(()=>recording.value||(pending.value&&!changingDisguise.value&&!disguiseReceipt.value));
const preview=computed(()=>!!state.editor.rawMediaID&&!captureControls.value);
const canCancelDisguise=computed(()=>disguiseReceipt.value&&phase.value==='processing'&&!state.busy);
const player=useAudioPlayback(()=>state.editor.useProcessed?state.editor.processedMediaID:state.editor.rawMediaID);
watch(()=>[state.error,player.error.value,player.busy.value,props.error,props.uncertain],async()=>{
 await nextTick();const pane=scroll.value,target=feedback.value;
 if(!pane||!target||!target.getBoundingClientRect().height)return;
 const box=pane.getBoundingClientRect(),rect=target.getBoundingClientRect();
 if(rect.bottom>box.bottom-8)pane.scrollTop+=rect.bottom-box.bottom+8;
 else if(rect.top<box.top+8)pane.scrollTop-=box.top+8-rect.top;
});

const clock=(n:number)=>{const s=Math.max(0,Math.floor(n));return `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;};
const selectedDuration=computed(()=>(state.editor.useProcessed?state.editor.processedDuration:state.editor.rawDuration)??0);
const elapsed=computed(()=>recording.value?state.receipt!.duration:player.playing.value?player.current.value:(state.editor.useProcessed?state.editor.processedDuration:state.editor.rawDuration)??0);
const icon=computed(()=>recording.value?phase.value==='paused'?'VoiceStart':'VoicePause':state.editor.rawMediaID?player.playing.value?'VoicePause':'VoicePlay':'VoiceStart');
const status=computed(()=>{
 if(phase.value==='recording')return 'voice.recording';
 if(phase.value==='paused')return 'voice.paused';
 if(pending.value&&(!changingDisguise.value||preview.value))return 'voice.processing';
 if(player.playing.value)return 'voice.playing';
 if(state.editor.capturePending)return 'voice.finishFirst';
 if(!state.editor.rawMediaID)return 'voice.tapStart';
 if(selectedDuration.value<voicePolicy.minDuration)return 'voice.tooShort';
 if(selectedDuration.value>voicePolicy.maxDuration)return 'voice.invalid';
 return 'voice.ready';
});
const primaryLabel=computed(()=>recording.value?phase.value==='paused'?'voice.resume':'voice.pause':state.editor.rawMediaID?player.playing.value?'voice.pausePlayback':'voice.play':'voice.start');
async function toggleDisguise(){
 if(props.busy||state.busy||changingDisguise.value)return;
 player.pause();
 changingDisguise.value=true;
 try{await session.disguise(!state.editor.disguiseRequested);}
 finally{changingDisguise.value=false;}
}
async function primary(){if(recording.value)await session.pauseResume();else if(state.editor.rawMediaID)await player.toggle();else await session.start();}
async function back(){player.pause();if(recording.value){await session.stop();if(state.error)return;}else if(state.busy&&!state.receipt)await session.cancelCurrent();if(!state.busy)emit('back');}
async function cancelRecording(){const processing=!!state.receipt?.sourceMediaID;player.pause();await session.cancelCurrent();if(!state.error&&!processing)emit('back');}
async function retry(){
 try{await props.reconcile();session.sync(props.editor);await session.refresh();await session.retry();}
 catch(error){state.error=error instanceof BridgeError?error.key:'save.failed';}
}
async function again(){confirmAgain.value=false;player.pause();await session.start();}
let timer:ReturnType<typeof setInterval>|undefined;
const hide=()=>{player.pause();if(recording.value)void session.stop();};
const visibility=()=>{if(document.visibilityState==='hidden')hide();else void session.refresh();};
onMounted(()=>{void session.refresh();timer=setInterval(()=>{if(document.visibilityState==='visible'&&!state.error)void session.refresh();},250);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',hide);});
onBeforeUnmount(()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide);session.dispose();});
</script>
<template>
 <section class="voice-recorder" data-testid="voice.screen">
  <PageHeader :inert="confirmAgain" :title="t(preview?'voice.listenTitle':'voice.title')" back :busy="props.busy||(state.busy&&!!state.receipt)" @back="back"/>
  <div ref="scroll" class="voice-scroll" :inert="confirmAgain">
   <h2>{{t('voice.heading')}}</h2><p class="voice-detail">{{preview && useHint ? useHint : t('voice.detail')}}</p>
   <div class="voice-center">
    <TouchButton class="voice-main" :busy="player.busy.value" :disabled="props.busy||pending" :aria-label="t(primaryLabel)" data-testid="voice.primary" @activate="primary"><img :src="image(icon)" alt=""/></TouchButton>
    <strong class="voice-clock" data-testid="voice.time">{{clock(elapsed)}}</strong>
    <p class="voice-status" role="status" data-testid="voice.status">{{t(status)}}</p>
    <img class="voice-wave" :src="image('VoiceWave')" :style="{opacity:recording?(0.35+Math.min(1,state.receipt?.level??0)*0.65):state.editor.rawMediaID?1:0.25}" alt=""/>
   </div>
   <div class="voice-settings">
    <div><strong>{{t('voice.disguise')}}</strong><p>{{t('voice.disguiseDetail')}}</p></div>
    <TouchButton class="voice-switch" role="switch" :aria-checked="state.editor.disguiseRequested" :aria-label="t('voice.disguise')" :disabled="props.busy||state.busy" data-testid="voice.disguise" @activate="toggleDisguise"><span/></TouchButton>
   </div>
   <div ref="feedback" class="voice-feedback">
   <TouchButton v-if="player.busy.value" data-testid="voice.cancelPlayback" @activate="player.pause">{{t('cancel')}}</TouchButton>
   <p v-if="state.error||player.error.value" class="error" role="alert">{{t(state.error||player.error.value)}}</p>
   <TouchButton v-if="state.error" :disabled="props.busy||state.busy" data-testid="voice.retry" @activate="retry">{{t('retry')}}</TouchButton>
   <TouchButton v-if="player.error.value" @activate="player.toggle">{{t('retry')}}</TouchButton>
   <TaskStatus :busy="props.taskBusy" :error="props.error" :uncertain="props.uncertain" @cancel="emit('cancelTask')" @reload="emit('reloadTask')"/>
   </div>
   <TouchButton
    v-if="preview"
    class="voice-again"
    :disabled="props.busy||(pending&&!canCancelDisguise)"
    :data-testid="canCancelDisguise?'voice.cancel':'voice.again'"
    @activate="canCancelDisguise?cancelRecording():confirmAgain=true"
   >{{t(canCancelDisguise?'cancel':'voice.again')}}</TouchButton>
  </div>
  <footer class="compose-footer voice-footer" :inert="confirmAgain">
   <div v-if="captureControls" class="voice-live-controls">
    <div class="voice-live-buttons"><TouchButton class="voice-cancel" :disabled="props.busy" :aria-label="t('voice.cancel')" data-testid="voice.cancel" @activate="cancelRecording"><img :src="image('VoiceCancel')" alt=""/></TouchButton><TouchButton class="voice-stop" :disabled="props.busy||state.busy||phase==='processing'" :aria-label="t('voice.stop')" data-testid="voice.stop" @activate="session.stop()"><img :src="image('VoiceStop')" alt=""/></TouchButton><span/></div>
    <p>{{t('voice.stop')}}</p>
   </div>
   <TouchButton v-else-if="preview" kind="primary gradient" :disabled="props.busy||pending||!session.candidate||!!state.error||!!state.receipt" data-testid="voice.use" @activate="player.pause();session.candidate&&emit('use',session.candidate)">{{t('voice.use')}}</TouchButton>
   <TouchButton v-else kind="primary gradient" :disabled="props.busy" :busy="state.busy" data-testid="voice.start" @activate="session.start()">{{t('voice.start')}}</TouchButton>
  </footer>
  <ScreenTransition kind="alert">
    <div v-if="confirmAgain" class="modal-mask notice-mask"><section class="notice-dialog" role="dialog" aria-modal="true" :aria-label="t('voice.again')"><p>{{t('voice.againPrompt')}}</p><TouchButton kind="primary" data-testid="voice.confirmAgain" @activate="again">{{t('voice.again')}}</TouchButton><TouchButton @activate="confirmAgain=false">{{t('cancel')}}</TouchButton></section></div>
  </ScreenTransition>
 </section>
</template>
