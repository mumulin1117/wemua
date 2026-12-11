<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { snapshot, request, t, image, type SafetySubject } from '../services/state';
import { useTask } from '../composables/task';
import { useBlankTapDismiss } from '../composables/blankTapDismiss';
import { useModalIsolation } from '../composables/modalIsolation';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';
const props=defineProps<{subject:SafetySubject;navigationBusy:boolean;navigationError:string;navigationUncertain:boolean}>();
const emit=defineEmits<{close:[];report:[];navigationCancel:[];navigationReload:[]}>();
const root=ref<HTMLElement>();useModalIsolation(root);
const {busy,error,uncertain,run,cancel}=useTask();
const confirming=ref(false);
const blocked=computed(()=>snapshot.value?.safety?.blockedUsers.some(u=>u.id===props.subject.userID));
const locked=computed(()=>busy.value||props.navigationBusy);
const canDismiss = computed(() => !locked.value && !uncertain.value && !props.navigationUncertain);
const tapBackdrop = useBlankTapDismiss((event) => {
  // 触屏可能捕获指针，抬手时按实际位置判断是否仍在遮罩上。
  if (canDismiss.value && document.elementFromPoint(event.clientX, event.clientY) === root.value)
    emit('close');
});
// 保存或重新读取后，名单确认包含目标用户时直接收起菜单。
watch(blocked, (isBlocked) => {
  if (isBlocked) emit('close');
}, { immediate: true });
async function block(){await run(s=>request('safety.block',{userID:props.subject.userID},s));}
</script>
<template>
 <div ref="root" class="modal-mask safety-mask" @pointerdown.self="canDismiss && tapBackdrop($event)" @keydown.esc="canDismiss && $emit('close')">
  <section class="safety-sheet" role="dialog" aria-modal="true" :aria-label="t('safety.actions')" data-testid="safety.menu">
   <template v-if="confirming"><h2>{{t('safety.block.confirm',subject.name)}}</h2><p>{{t('safety.block.explanation')}}</p>
    <TouchButton :busy="busy" :disabled="navigationBusy||uncertain" data-testid="safety.block.confirm" @activate="block">{{t('safety.block')}}</TouchButton>
    <TouchButton class="safety-sheet-cancel" :disabled="locked||uncertain" @activate="confirming=false">{{t('cancel')}}</TouchButton>
   </template>
   <template v-else>
    <TouchButton class="safety-menu-row" :disabled="locked" data-testid="safety.report.open" @activate="$emit('report')"><img :src="image('SafetyFlag')" alt=""/>{{t('safety.report')}}</TouchButton>
    <TouchButton class="safety-menu-row" :disabled="locked" data-testid="safety.block.open" @activate="confirming=true"><img :src="image('SafetyBan')" alt=""/>{{t('safety.block')}}</TouchButton>
    <TouchButton class="safety-sheet-cancel" :disabled="locked" data-testid="safety.menu.cancel" @activate="$emit('close')">{{t('cancel')}}</TouchButton>
   </template>
   <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="()=>run(s=>request('bootstrap',{},s))"/>
   <TaskStatus :busy="navigationBusy" :error="navigationError" :uncertain="navigationUncertain" @cancel="$emit('navigationCancel')" @reload="$emit('navigationReload')"/>
  </section>
 </div>
</template>
