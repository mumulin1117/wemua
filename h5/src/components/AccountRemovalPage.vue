<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import {computed,onMounted,onBeforeUnmount,ref} from 'vue';
import {snapshot,request,t,image} from '../services/state';
import {requestID} from '../services/bridge';
import {useTask} from '../composables/task';
import {useModalIsolation} from '../composables/modalIsolation';
import {useBlankTapDismiss} from '../composables/blankTapDismiss';
import {useContainedInputScroll} from '../composables/containedInputScroll';
import TouchButton from './TouchButton.vue';
const props=defineProps<{navigationBusy?:boolean}>();
defineEmits<{back:[];scrolling:[]}>();
const {busy,error,uncertain,run,cancel}=useTask();
const progress=computed(()=>snapshot.value?.ownershipRemoval);
const complete=computed(()=>progress.value?.phase==='complete');
const password=ref(''),showPassword=ref(false),confirming=ref(false);
const operationID=requestID().toUpperCase();
const scroll=ref<HTMLElement>(),dialog=ref<HTMLElement>(),sheetScroll=ref<HTMLElement>();
useModalIsolation(dialog);useContainedInputScroll(sheetScroll);
const dismiss=useBlankTapDismiss();
function pointer(event:PointerEvent){event.stopPropagation();dismiss(event);}
function openConfirm(){if(busy.value||props.navigationBusy)return;error.value='';confirming.value=true;}
function closeConfirm(){if(busy.value||uncertain.value)return;confirming.value=false;password.value='';showPassword.value=false;error.value='';}
async function begin(){
 if(!password.value||busy.value||uncertain.value)return;
 await run(s=>request('deletion.begin',{operationID,password:password.value,confirmed:true},s));
 // A failed verification/write keeps editable input. An accepted operation
 // unmounts this view into the ownerless recovery screen and clears the field.
}
function continueRemoval(){
 const op=progress.value?.operationID;if(!op)return;
 return run(s=>request('deletion.continue',{operationID:op},s));
}
async function check(){
 await run(async s=>{
  const state=await request('bootstrap',{},s);
  if(!s.aborted&&state.ownershipRemoval?.phase==='cleanup')
   return request('deletion.continue',{operationID:state.ownershipRemoval.operationID},s);
  return state;
 });
}
function finish(){
 const op=progress.value?.operationID;if(!op||!complete.value||uncertain.value)return;
 return run(s=>request('deletion.ack',{operationID:op},s));
}
function scrollTop(){return scroll.value?.scrollTop??0;}
function restore(offset=0){if(scroll.value)scroll.value.scrollTop=offset;}
defineExpose({scrollTop,restore});
onMounted(()=>{if(progress.value?.phase==='cleanup')void continueRemoval();});
onBeforeUnmount(()=>{password.value='';showPassword.value=false;});
</script>
<template>
 <section class="page safety-page removal-page" data-keyboard-contained data-testid="deletion.screen" @pointerdown="pointer">
  <header class="safety-header removal-header">
   <TouchButton v-if="!progress" class="safety-back" :disabled="busy||uncertain||navigationBusy" :aria-label="t('back')" data-swipe-back data-testid="navigation.back" @activate="$emit('back')"><img :src="image('SafetyBack')" alt=""/></TouchButton>
   <h1>{{t('deletion.title')}}</h1>
  </header>
  <div ref="scroll" class="safety-scroll removal-scroll" @scroll.passive="$emit('scrolling')">
   <img class="removal-warning" :src="image('DeletionWarning')" alt=""/>
   <template v-if="!progress">
    <article class="removal-card"><h2>{{t('deletion.before.title')}}</h2><p>{{t('deletion.before.detail')}}</p></article>
    <article class="removal-card"><h2>{{t('deletion.keep.title')}}</h2><p>{{t('deletion.keep.detail')}}</p></article>
    <TouchButton class="removal-card removal-card-action" data-testid="deletion.request" :disabled="busy||uncertain||navigationBusy" @activate="openConfirm"><h2>{{t('deletion.request.title')}}</h2><p>{{t('deletion.request.detail')}}</p></TouchButton>
    <TouchButton class="removal-card removal-card-action" data-testid="deletion.keep" :disabled="busy||uncertain||navigationBusy" @activate="$emit('back')"><h2>{{t('deletion.keepAccount.title')}}</h2><p>{{t('deletion.keepAccount.detail')}}</p></TouchButton>
   </template>
   <div v-else class="removal-progress" role="status" :data-testid="complete?'deletion.complete':'deletion.cleanup'">
    <h2>{{t(complete?'deletion.complete.title':'deletion.cleanup.title')}}</h2>
    <p>{{t(complete?'deletion.complete.detail':'deletion.cleanup.detail')}}</p>
   </div>
  </div>
  <footer class="removal-footer">
   <template v-if="progress">
    <p v-if="busy" class="removal-waiting">{{t('deletion.waiting')}}</p>
    <TouchButton v-if="busy" data-testid="deletion.stop" @activate="cancel">{{t('deletion.stop')}}</TouchButton>
    <TouchButton v-else-if="uncertain||!complete" kind="primary gradient" data-testid="deletion.retry" @activate="check">{{t('deletion.check')}}</TouchButton>
    <TouchButton v-else kind="primary gradient" data-testid="deletion.finish" @activate="finish">{{t('deletion.welcome')}}</TouchButton>
   </template>
   <TouchButton v-else kind="primary gradient" :disabled="busy||uncertain||navigationBusy" data-testid="deletion.confirm.open" @activate="openConfirm">{{t('deletion.confirm')}}</TouchButton>
  </footer>
  <ScreenTransition kind="sheet">
    <div v-if="confirming&&!progress" ref="dialog" class="modal-mask removal-mask" @keydown.esc="closeConfirm">
   <form class="removal-dialog" role="alertdialog" aria-modal="true" :aria-label="t('deletion.title')" @submit.prevent="begin">
    <div ref="sheetScroll" class="removal-dialog-scroll">
     <h2>{{t('deletion.verify.title')}}</h2>
     <p>{{t('deletion.verify.detail')}}</p>
     <label class="removal-password-label" for="deletion-password">{{t('deletion.password')}}</label>
     <input id="deletion-password" v-model="password" :type="showPassword?'text':'password'" autocomplete="current-password" autocapitalize="none" :spellcheck="false" :disabled="busy||uncertain" data-testid="deletion.password"/>
     <TouchButton class="removal-show-password" :aria-pressed="showPassword" :disabled="busy||uncertain" data-testid="deletion.password.toggle" @activate="showPassword=!showPassword">{{t(showPassword?'password.hide':'password.show')}}</TouchButton>
      <p v-if="busy" class="removal-waiting">{{t('deletion.waiting')}}</p>
    </div>
    <div class="removal-dialog-actions">
     <TouchButton v-if="uncertain" kind="primary gradient" data-testid="deletion.reconcile" @activate="check">{{t('deletion.check')}}</TouchButton>
     <TouchButton v-else kind="primary gradient" :disabled="!password" :busy="busy" data-testid="deletion.submit" @activate="begin">{{t('deletion.title')}}</TouchButton>
     <TouchButton v-if="busy" data-testid="deletion.stop" @activate="cancel">{{t('deletion.stop')}}</TouchButton>
     <TouchButton v-else :disabled="uncertain" data-testid="deletion.cancel" @activate="closeConfirm">{{t('cancel')}}</TouchButton>
    </div>
   </form>
  </div>
  </ScreenTransition>
 </section>
</template>
