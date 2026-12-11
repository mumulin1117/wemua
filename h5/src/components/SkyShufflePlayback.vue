<script setup lang="ts">
import {nextTick,onBeforeUnmount,onMounted,ref} from 'vue';
import spec from '../generated/sky-shuffle.json';
import {PngSequencePlayer} from '../services/pngSequence';
import {t} from '../services/state';
import TouchButton from './TouchButton.vue';
const emit=defineEmits<{finish:[]}>();
const canvas=ref<HTMLCanvasElement>(),state=ref<'loading'|'playing'|'failed'>('loading');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let active=true,closed=false,epoch=0,player:PngSequencePlayer|undefined,timer:ReturnType<typeof setTimeout>|undefined;
function stop(){epoch++;clearTimeout(timer);player?.dispose();player=undefined;}
function finish(){if(!active||closed)return;closed=true;stop();emit('finish');}
function failed(token:number){if(!active||closed||token!==epoch)return;stop();state.value='failed';}
async function play(){
 stop();if(!active||closed)return;if(motion.matches||document.hidden){finish();return;}
 const token=epoch;state.value='loading';await nextTick();if(!active||closed||token!==epoch||!canvas.value)return;
 try{
  canvas.value.width=spec.width;canvas.value.height=spec.height;
  player=new PngSequencePlayer(canvas.value,spec.frames,spec.durationMs,finish,()=>failed(token));
  timer=setTimeout(()=>failed(token),15000);await player.play();
  if(active&&!closed&&token===epoch){clearTimeout(timer);state.value='playing';}
 }catch{failed(token);}
}
function visibility(){if(document.hidden)finish();}
function preference(){if(motion.matches)finish();}
onMounted(()=>{motion.addEventListener('change',preference);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',finish);void play();});
onBeforeUnmount(()=>{active=false;stop();motion.removeEventListener('change',preference);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',finish);});
</script>
<template>
 <div class="sky-flow sky-shuffle" :data-state="state" data-testid="sky.shuffle">
  <div class="sky-heading"><h2>{{t('secrets.shuffle.title')}}</h2><p>{{t('secrets.shuffle.subtitle')}}</p></div>
  <div class="sky-shuffle-stage"><canvas ref="canvas" :width="spec.width" :height="spec.height" :class="{visible:state==='playing'}" aria-hidden="true" data-testid="sky.shuffleCanvas"/></div>
  <div class="sky-shuffle-shadow" aria-hidden="true"/>
  <p class="sky-shuffle-status" role="status">{{t(state==='failed'?'secrets.shuffle.failed':state==='loading'?'loading':'secrets.shuffle.mixing')}}</p>
  <footer class="sky-footer"><TouchButton v-if="state==='failed'" class="sky-pill" data-testid="sky.shuffleRetry" @activate="play">{{t('retry')}}</TouchButton><TouchButton class="sky-primary" data-testid="sky.shuffleSkip" @activate="finish">{{t('secrets.shuffle.choose')}}</TouchButton></footer>
 </div>
</template>
