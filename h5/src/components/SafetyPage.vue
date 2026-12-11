<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import { computed, onMounted, ref, watch } from 'vue';
import { snapshot, request, t, image, type Route } from '../services/state';
import { matchesReport, reportReasons, roomReportReasons, type ReportReason } from '../business/socialSafety';
import { useTask } from '../composables/task';
import { waitForPresentation } from '../composables/loadingTime';
import { loadingDelayMs, showToast } from '../services/feedback';
import { useBlankTapDismiss } from '../composables/blankTapDismiss';
import { useModalIsolation } from '../composables/modalIsolation';
import { useContainedInputScroll } from '../composables/containedInputScroll';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';
const props=defineProps<{route:Route;navigationBusy:boolean}>();
defineEmits<{back:[];scrolling:[]}>();
const {busy,error,uncertain,run,cancel}=useTask();
const page=ref<HTMLElement>(),scroll=ref<HTMLElement>(),confirm=ref<HTMLElement>();
useContainedInputScroll(scroll);
useModalIsolation(confirm);
const dismiss=useBlankTapDismiss();
const reason=ref<ReportReason>(),details=ref(''),alsoBlock=ref(false),unblockID=ref<string>();
const data=computed(()=>snapshot.value!);
const isRoomReport = computed(() => props.route.targetKind === 'room');
const reasons = computed<readonly ReportReason[]>(() => isRoomReport.value ? roomReportReasons : reportReasons);
const question = computed(() => t(isRoomReport.value ? 'safety.room.question' : 'safety.question'));
const submitted = computed(() => data.value.safety?.reports.some(report => matchesReport(props.route, report)));
const target=computed(()=>{
 const {targetID:id,targetKind:kind}=props.route;
 if(kind==='room' && id && data.value.rooms.some(room=>room.id===id))return {kind,id};
 if(kind==='post'){const p=data.value.posts.find(p=>p.id===id);return p?{kind,id:p.id,userID:p.authorID}:undefined;}
 if(kind==='reply'){for(const p of data.value.posts){const r=p.replies.find(r=>r.id===id);if(r)return {kind,id:r.id,userID:r.authorID};}}
 if(kind==='user'&&id&&data.value.profiles?.some(person=>person.id===id&&!person.own))return {kind,id,userID:id};
 return undefined;
});
const valid=computed(()=>target.value && (target.value.kind === 'room' || target.value.userID !== data.value.account?.id));
const selected=computed(()=>data.value.safety?.blockedUsers.find(u=>u.id===unblockID.value));
watch(selected,person=>{if(unblockID.value&&!person)unblockID.value=undefined;});
function reasonKey(event:KeyboardEvent){
 if(busy.value||uncertain.value||props.navigationBusy)return;
 const keys=['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End'];if(!keys.includes(event.key))return;
 const current=reason.value?reasons.value.indexOf(reason.value):0;
 const index=event.key==='Home'?0:event.key==='End'?reasons.value.length-1:(current+(['ArrowUp','ArrowLeft'].includes(event.key)?-1:1)+reasons.value.length)%reasons.value.length;
 event.preventDefault();reason.value=reasons.value[index];
 const group=event.currentTarget as HTMLElement;group.querySelectorAll<HTMLElement>('[role="radio"]')[index]?.focus();
}
async function submit(){
 if (!reason.value || !valid.value || submitted.value || busy.value || uncertain.value || props.navigationBusy) return;
 const params = {submissionID:props.route.id,target:target.value,reasonID:reason.value,details:details.value,alsoBlock:!isRoomReport.value && alsoBlock.value};
 const deadline = performance.now() + loadingDelayMs + 2000;
 (document.activeElement as HTMLElement)?.blur();
 await run(async signal => {
  await waitForPresentation(deadline, signal);
  return request('safety.report', params, signal);
 });
}
async function reconcileReport() {
 const route = props.route;
 const owner = snapshot.value?.account?.id;
 const checked = await run(signal => request('bootstrap', {}, signal));
 if (owner && checked?.account?.id === owner && checked.safety?.reports.some(report => matchesReport(route, report))) {
  showToast('safety.submitted', 'success');
 }
}
async function unblock(){
 const id=unblockID.value;if(!id)return;
 const saved=await run(s=>request('safety.unblock',{userID:id},s));
 if(saved)unblockID.value=undefined;
}
function scrollTop(){return scroll.value?.scrollTop??0;}
function restore(offset=0){if(scroll.value)scroll.value.scrollTop=offset;}
defineExpose({scrollTop,restore});
onMounted(()=>(document.activeElement as HTMLElement)?.blur());
</script>
<template>
 <section ref="page" class="page safety-page" data-keyboard-contained :data-testid="route.page+'.screen'" @pointerdown="event=>{event.stopPropagation();dismiss(event);}">
  <header class="safety-header"><TouchButton class="safety-back" :disabled="busy||navigationBusy" :aria-label="t('back')" data-swipe-back data-testid="navigation.back" @activate="$emit('back')"><img :src="image('SafetyBack')" alt=""/></TouchButton><h1>{{t(route.page==='blockedUsers'?'safety.blacklist':isRoomReport?'safety.room.title':'safety.title')}}</h1></header>
  <div ref="scroll" class="safety-scroll" @scroll.passive="$emit('scrolling')">
   <template v-if="route.page==='blockedUsers'">
    <div v-if="data.safety?.blockedUsers.length" class="blocked-grid">
     <article v-for="person in data.safety.blockedUsers" :key="person.id" class="blocked-card" :data-character="person.characterAsset" :data-testid="'blocked.'+person.id">
      <img class="blocked-character" :src="image(person.characterAsset)" alt=""/>
      <div class="blocked-card-footer"><strong>{{person.name}}</strong><TouchButton class="unblock-button" :aria-label="t('safety.unblock.person',person.name)" :data-testid="'unblock.'+person.id" @activate="unblockID=person.id"><img :src="image('SafetyUnblock')" alt=""/></TouchButton></div>
     </article>
    </div>
    <div v-else class="safety-empty" data-testid="safety.empty"><img :src="image('EmptyWeather')" alt=""/><h2>{{t('safety.empty.title')}}</h2><p>{{t('safety.empty.detail')}}</p></div>
   </template>
   <form v-else-if="valid" id="report-form" class="report-form" @submit.prevent="submit">
    <p class="safety-eyebrow">{{t('safety.eyebrow')}}</p><h2>{{question}}</h2><p class="report-private">{{t(isRoomReport?'safety.room.private':'safety.private')}}</p>
    <div class="report-reasons" role="radiogroup" :aria-label="question" @keydown="reasonKey">
     <TouchButton v-for="id in reasons" :key="id" role="radio" :aria-checked="reason===id" :tabindex="reason===id||(!reason&&id===reasons[0])?0:-1" :disabled="busy||uncertain||navigationBusy" class="report-reason" :class="{selected:reason===id}" :data-testid="'safety.reason.'+id" @activate="reason=id"><span>{{t('safety.reason.'+id)}}</span><img v-if="reason===id" :src="image('SafetyChecked')" alt=""/><span v-else class="report-unselected" aria-hidden="true"/></TouchButton>
    </div>
    <label class="report-details"><span>{{t('safety.details')}}</span><textarea v-model="details" :disabled="busy||uncertain||navigationBusy" :placeholder="t('safety.details.placeholder')" data-testid="safety.details" rows="1" @input="event=>{const e=event.target as HTMLTextAreaElement;e.style.height='0px';e.style.height=Math.min(160,e.scrollHeight)+'px';}"/></label>
    <TouchButton v-if="!isRoomReport" class="report-also-block" role="checkbox" :aria-checked="alsoBlock" :disabled="busy||uncertain||navigationBusy" data-testid="safety.alsoBlock" @activate="alsoBlock=!alsoBlock"><span class="report-checkbox" :class="{checked:alsoBlock}"><img v-if="alsoBlock" :src="image('SafetyChecked')" alt=""/></span><span>{{t('safety.alsoBlock')}}</span></TouchButton>
   </form>
   <div v-else class="safety-empty"><p>{{t('safety.unavailable')}}</p></div>
  </div>
  <footer v-if="route.page==='report'" class="safety-footer">
   <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="reconcileReport"/>
   <TouchButton v-if="valid" kind="primary gradient" :busy="busy" :disabled="!reason||submitted||uncertain||navigationBusy" data-testid="safety.submit" @activate="submit">{{t('safety.submit')}}</TouchButton>
  </footer>
  <ScreenTransition kind="sheet">
    <div v-if="unblockID" ref="confirm" class="modal-mask safety-mask" @keydown.esc="!busy&&!uncertain&&(unblockID=undefined)">
   <section class="safety-sheet" role="alertdialog" aria-modal="true" :aria-label="t('safety.unblock')">
    <h2>{{t('safety.unblock.person',selected?.name??'Wemua')}}</h2><p>{{t('safety.unblock.detail')}}</p>
    <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="()=>run(s=>request('bootstrap',{},s))"/>
    <TouchButton :busy="busy" :disabled="uncertain" data-testid="safety.unblock.confirm" @activate="unblock">{{t('safety.unblock')}}</TouchButton><TouchButton class="safety-sheet-cancel" :disabled="busy||uncertain" @activate="unblockID=undefined">{{t('cancel')}}</TouchButton>
   </section>
  </div>
  </ScreenTransition>
 </section>
</template>
