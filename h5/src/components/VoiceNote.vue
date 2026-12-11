<script setup lang="ts">
import {computed,watch} from 'vue';
import {t,image} from '../services/state';
import {useAudioPlayback} from '../composables/audioPlayback';
import type {PublishedVoice} from '../business/voicePolicy';
import TouchButton from './TouchButton.vue';
const props=defineProps<{voice:PublishedVoice;disabled?:boolean;published?:boolean}>();
const player=useAudioPlayback(()=>props.voice.mediaID);
watch(()=>props.disabled,disabled=>{if(disabled)player.pause();});
const time=computed(()=>{const n=player.playing.value?player.current.value:props.voice.duration;return Number.isFinite(n)?Math.max(0,Math.floor(n)):0;});
const clock=(n:number)=>`${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`;
</script>
<template>
 <div class="voice-note">
  <TouchButton class="voice-note-play" :disabled="disabled" :busy="player.busy.value" :aria-label="t(player.playing.value?'voice.pausePlayback':'voice.play')" @activate="player.toggle">
   <span class="voice-note-heading"><img :src="image(player.playing.value?'VoicePause':'VoicePlay')" alt=""/><strong>{{t('voice.note')}} · {{clock(time)}}</strong></span>
   <small>{{t(player.playing.value?'voice.playing':published?'voice.tapListen':'voice.readyToShare')}}</small>
  </TouchButton>
  <TouchButton v-if="player.busy.value" data-testid="voice.cancelPlayback" @activate="player.pause">{{t('cancel')}}</TouchButton>
  <p v-if="player.error.value" class="error" role="alert">{{t(player.error.value)}}</p>
  <TouchButton v-if="player.error.value" :disabled="disabled" @activate="player.toggle">{{t('retry')}}</TouchButton>
 </div>
</template>
