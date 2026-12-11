<script setup lang="ts">
import {computed,ref,nextTick,onMounted,onBeforeUnmount,watch} from 'vue';
import {snapshot,request,t} from '../services/state';
import {requestID,BridgeError} from '../services/bridge';
import {count,emailKey,trimInput,validEmail} from '../business/rules';
import type {FeedbackReceipt} from '../business/feedback';
import {useTask} from '../composables/task';
import {useModalIsolation} from '../composables/modalIsolation';
import {useBlankTapDismiss} from '../composables/blankTapDismiss';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';
const props=defineProps<{navigationBusy:boolean;navigationError?:string}>(),emit=defineEmits<{close:[];scrolling:[]}>();
const owner=snapshot.value!.account!.id,initial=snapshot.value!.account!.feedback?.draft;
const draftID=initial?.id??requestID().toUpperCase(),submissionID=initial?.submissionID??requestID().toUpperCase();
const email=ref(initial?.email??''),body=ref(initial?.body??''),revision=ref(initial?.revision??0),savedRevision=ref(initial?.revision??0);
const receipt=ref<FeedbackReceipt|undefined>(snapshot.value!.account!.feedback?.receipt),completed=ref(!!receipt.value),discarding=ref(false),skipFlush=ref(false);
const modal=ref<HTMLElement>(),fields=ref<HTMLElement>(),feedback=ref<HTMLElement>();useModalIsolation(modal);const blank=useBlankTapDismiss();
const {busy:draftBusy,error:draftError,uncertain:draftUncertain,run:runDraft,cancel:cancelDraft}=useTask();
const {busy:submitBusy,error:submitError,uncertain:submitUncertain,run:runSubmit,cancel:cancelSubmit}=useTask();
let active=true,writePromise:Promise<unknown>|undefined,resize:ResizeObserver|undefined;
const failed=computed(()=>!!snapshot.value?.account?.feedbackError),dirty=computed(()=>revision.value>savedRevision.value);
const uncertain=computed(()=>draftUncertain.value||submitUncertain.value),locked=computed(()=>submitBusy.value||uncertain.value||props.navigationBusy);
const length=computed(()=>count(trimInput(body.value))),emailValid=computed(()=>!emailKey(email.value)||emailKey(email.value).length<=254&&validEmail(emailKey(email.value)));
const valid=computed(()=>emailValid.value&&length.value>0&&length.value<=500&&!/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/u.test(body.value));
const validation=computed(()=>!emailValid.value?'feedback.emailError':length.value>500||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/u.test(body.value)?'feedback.bodyError':'');
async function persist(){
 if(draftBusy.value)return writePromise;
 if(completed.value||skipFlush.value||!dirty.value||draftUncertain.value)return;
 writePromise=runDraft(async signal=>{while(active&&revision.value>savedRevision.value){const p={id:draftID,submissionID,revision:revision.value,source:'general',email:email.value,body:body.value};await request('feedback.draft',p,signal);savedRevision.value=p.revision;}});
 return writePromise;
}
function edit(){revision.value++;void persist();}
async function flushDraft(){if(skipFlush.value||completed.value||receipt.value)return true;await persist();return !dirty.value&&!draftError.value&&!draftUncertain.value;}
function acceptReceipt(){const f=snapshot.value?.account?.feedback,r=[f?.receipt,f?.latestReceipt].find(v=>v?.id===submissionID);if(r){receipt.value=r;completed.value=true;}}
async function submit(){if(locked.value||!valid.value||failed.value)return;const saved=await runSubmit(async signal=>{if(!await flushDraft())throw new BridgeError(draftError.value||'feedback.draftPending');return request('feedback.submit',{draftID,submissionID,revision:revision.value},signal);});if(saved&&active&&saved.account?.id===owner)acceptReceipt();}
async function reload(){const result=await runSubmit(s=>request('bootstrap',{},s));if(!result||!active||result.account?.id!==owner)return;draftError.value='';draftUncertain.value=false;acceptReceipt();const d=result.account.feedback?.draft;if(d&&d.id===draftID&&d.submissionID===submissionID&&d.email===email.value&&d.body===body.value){savedRevision.value=d.revision;revision.value=d.revision;}}
async function close(){
 if(locked.value||draftBusy.value)return;
 if(receipt.value){const saved=await runSubmit(s=>request('feedback.ack',{receiptID:receipt.value!.id},s));if(saved&&active)emit('close');return;}
 if(dirty.value||draftError.value){discarding.value=true;return;}emit('close');
}
function discardLocal(){skipFlush.value=true;discarding.value=false;emit('close');}
function focusVisible(){void nextTick(()=>{const e=document.activeElement;if(!(e instanceof HTMLElement)||!fields.value?.contains(e))return;const r=e.getBoundingClientRect(),p=fields.value.getBoundingClientRect();if(r.bottom>p.bottom-4)fields.value.scrollTop+=r.bottom-p.bottom+4;else if(r.top<p.top+4)fields.value.scrollTop-=p.top+4-r.top;});}
watch([draftError,submitError,()=>props.navigationError],()=>{void nextTick(()=>{if(feedback.value&&fields.value)fields.value.scrollTop=fields.value.scrollHeight;});});
onMounted(()=>{resize=new ResizeObserver(focusVisible);if(fields.value)resize.observe(fields.value);visualViewport?.addEventListener('resize',focusVisible);});
onBeforeUnmount(()=>{active=false;resize?.disconnect();visualViewport?.removeEventListener('resize',focusVisible);});
function scrollTop(){return fields.value?.scrollTop??0;}function restore(n:number){void nextTick(()=>{if(fields.value)fields.value.scrollTop=n;});}defineExpose({flushDraft,scrollTop,restore});
</script>
<template>
 <div ref="modal" class="feedback-mask" data-keyboard-contained data-testid="feedback.sheet" role="dialog" aria-modal="true" :aria-label="t('feedback.title')" @pointerdown.stop="blank">
  <section class="feedback-panel">
   <span class="feedback-handle" aria-hidden="true"/>
   <h2 tabindex="0">{{t(receipt?'feedback.savedTitle':'feedback.title')}}</h2>
   <p class="feedback-subtitle" :class="{'feedback-invalid':!!validation&&!receipt}" :role="validation&&!receipt?'alert':'status'" :data-testid="validation&&!receipt?'feedback.validation':undefined">{{t(receipt?'feedback.savedLocal':validation|| (draftBusy?'feedback.savingDraft':revision&&!dirty&&!draftError?'feedback.draftSaved':'feedback.subtitle'),length)}}</p>
   <div ref="fields" class="feedback-fields" @scroll.passive="$emit('scrolling')">
    <template v-if="receipt"><p class="feedback-receipt-note">{{t('feedback.notSent')}}</p><blockquote data-testid="feedback.receiptBody">{{receipt.body}}</blockquote></template>
    <p v-else-if="failed" role="alert">{{t('feedback.loadFailed')}}</p>
    <template v-else>
     <label class="feedback-label"><span class="sr-only">{{t('feedback.email')}}</span><input v-model="email" type="email" inputmode="email" autocomplete="off" autocapitalize="none" spellcheck="false" :aria-label="t('feedback.email')" :aria-invalid="!emailValid" :placeholder="t('feedback.email')" :disabled="locked||discarding" data-testid="feedback.email" @input="edit" @focus="focusVisible"/></label>
     <label class="feedback-label"><span class="sr-only">{{t('feedback.body')}}</span><textarea v-model="body" :aria-label="t('feedback.body')" :placeholder="t('feedback.placeholder')" :disabled="locked||discarding" data-testid="feedback.body" @input="edit" @focus="focusVisible"/></label>
    </template>
    <div v-if="draftBusy||submitBusy||draftError||submitError||uncertain||navigationError" ref="feedback" class="feedback-task">
     <TaskStatus :busy="draftBusy" :error="draftError" :uncertain="draftUncertain" @cancel="cancelDraft" @reload="reload"/>
     <TaskStatus :busy="submitBusy" :error="submitError===draftError?'':submitError" :uncertain="submitUncertain" @cancel="cancelSubmit" @reload="reload"/>
     <TouchButton v-if="draftError&&!draftUncertain&&!draftBusy" :disabled="locked" data-testid="feedback.retryDraft" @activate="persist">{{t('retry')}}</TouchButton>
    </div>
   </div>
   <footer class="feedback-actions">
    <template v-if="discarding"><p>{{t('feedback.leaveUnsaved')}}</p><TouchButton kind="primary gradient" :disabled="locked" data-testid="feedback.discardLocal" @activate="discardLocal">{{t('feedback.leave')}}</TouchButton><TouchButton class="feedback-later" data-testid="feedback.keepEditing" @activate="discarding=false">{{t('cancel')}}</TouchButton></template>
    <template v-else><TouchButton v-if="receipt" kind="primary gradient" :busy="submitBusy" :disabled="locked" data-testid="feedback.done" @activate="close">{{t('done')}}</TouchButton><TouchButton v-else-if="failed" kind="primary gradient" :disabled="locked" @activate="reload">{{t('retry')}}</TouchButton><TouchButton v-else kind="primary gradient" :disabled="locked||draftBusy||!valid" :busy="submitBusy" data-testid="feedback.submit" @activate="submit">{{t('feedback.save')}}</TouchButton><TouchButton v-if="!receipt" class="feedback-later" :disabled="locked||draftBusy" data-testid="feedback.later" @activate="close">{{t('feedback.later')}}</TouchButton></template>
   </footer>
  </section>
 </div>
</template>
