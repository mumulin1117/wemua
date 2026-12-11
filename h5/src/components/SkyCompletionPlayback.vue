<script setup lang="ts">
import {nextTick,onBeforeUnmount,onMounted,ref} from 'vue';
import {skyCompletion} from '../services/skyCompletion';
import {VapPlayer} from '../services/vapPlayer';
import {image,local,t} from '../services/state';
import characterCatalog from '../data/character-catalog.json';
import {useModalIsolation} from '../composables/modalIsolation';
import TouchButton from './TouchButton.vue';
const props=defineProps<{characterID:string;drawID:string}>();
const emit=defineEmits<{close:[]}>();
const root=ref<HTMLElement>(),canvas=ref<HTMLCanvasElement>(),generation=ref(0);
const state=ref<'loading'|'playing'|'failed'>('loading');
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const item=skyCompletion(props.characterID);
const character=characterCatalog.characters.find(c=>c.id===props.characterID);
useModalIsolation(root);
let active=true,sequence=0,closed=false,player:VapPlayer|undefined;
let timeout:ReturnType<typeof setTimeout>|undefined;
function stop(){sequence++;clearTimeout(timeout);player?.dispose();player=undefined;}
function close(){if(!active||closed)return;closed=true;stop();emit('close');}
function failure(seq:number){if(!active||seq!==sequence)return;stop();state.value='failed';}
async function play(){
 stop();if(!active||closed)return;
 if(motion.matches||document.hidden||!item){close();return;}
 const seq=sequence;state.value='loading';generation.value++;
 await nextTick();if(!active||seq!==sequence||!canvas.value)return;
 try{
  // Retry owns a fresh decoder/GPU context. This component performs no writes.
  player=new VapPlayer(canvas.value,item.info,item.video,close,()=>failure(seq));
  timeout=setTimeout(()=>failure(seq),15000);
  await player.play();
  if(active&&seq===sequence){state.value='playing';clearTimeout(timeout);timeout=setTimeout(()=>failure(seq),(item.info.f/item.info.fps+5)*1000);}
 }catch{failure(seq);}
}
function preference(){if(motion.matches)close();}
function visibility(){if(document.hidden)close();}
onMounted(()=>{
 (document.activeElement as HTMLElement)?.blur();
 motion.addEventListener('change',preference);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',close);
 void play();
});
onBeforeUnmount(()=>{active=false;stop();motion.removeEventListener('change',preference);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',close);});
</script>
<template>
 <div ref="root" class="modal-mask sky-completion" role="dialog" aria-modal="true" :aria-label="t('secrets.animation.title')" :data-state="state" :data-character="characterID" :data-draw="drawID" data-testid="sky.completion" @keydown.esc="close">
  <header class="sky-completion-toolbar"><h2>{{t('secrets.animation.title')}}</h2><TouchButton :aria-label="t('secrets.animation.skip')" data-testid="sky.completionSkip" @activate="close"><img :src="image('ChatTrayClose')" alt=""/></TouchButton></header>
  <div class="sky-completion-stage"><canvas :key="generation" ref="canvas" :class="{visible:state==='playing'}" aria-hidden="true" data-testid="sky.completionCanvas"/></div>
  <div class="sky-completion-feedback" role="status"><p>{{t(state==='failed'?'secrets.animation.failed':state==='loading'?'loading':'secrets.animation.saved')}}</p><p v-if="character" data-testid="sky.completionName">{{local(character.name)}}</p><TouchButton v-if="state==='failed'" class="sky-pill" data-testid="sky.completionRetry" @activate="play">{{t('retry')}}</TouchButton><TouchButton class="sky-text" data-testid="sky.completionContinue" @activate="close">{{t('secrets.animation.skip')}}</TouchButton></div>
 </div>
</template>
