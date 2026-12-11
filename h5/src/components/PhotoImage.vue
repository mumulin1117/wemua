<script setup lang="ts">
import {computed,onBeforeUnmount,ref,watch} from 'vue';
import {image,t,snapshot} from '../services/state';
import {requestID} from '../services/bridge';
const props=defineProps<{reference:string;attempt?:number;alt?:string;awaitDecode?:boolean}>();
const emit=defineEmits<{failed:[];loaded:[]}>();
// 私有图片每次挂载、换账号或重试都走原生授权，不复用上一次查看的地址。
const viewID=requestID();
const source=computed(()=>{
  const value=image(props.reference);
  if (props.reference.startsWith('media:'))
    return value+'?view='+viewID+'&account='+(snapshot.value?.account?.id??'none')+'&attempt='+(props.attempt??0);
  return value && props.attempt ? value+'?attempt='+props.attempt : value;
});
const failed=ref(false);
let generation=0;
watch(source,()=>{ generation++; failed.value=false; },{flush:'sync'});
onBeforeUnmount(()=>{ generation++; });
async function loaded(event: Event) {
  const current=generation;
  const element=event.currentTarget as HTMLImageElement;
  if (props.awaitDecode) {
    try { await element.decode(); }
    catch {
      if (current === generation) { failed.value=true; emit('failed'); }
      return;
    }
  }
  if (current === generation) emit('loaded');
}
</script>
<template>
 <span v-if="failed" class="photo-unavailable" role="img" :aria-label="t('media.missing')">{{t('media.missingShort')}}</span>
 <img v-else :key="source" :src="source" :alt="alt??''" draggable="false" @load="loaded" @error="failed=true;emit('failed')"/>
</template>
