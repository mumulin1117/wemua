<script setup lang="ts">
import {computed,ref,nextTick,onBeforeUnmount} from 'vue';
import {snapshot,request,t,image} from '../services/state';
import {notificationKeys,type NotificationKey} from '../business/notificationPreferences';
import {useTask} from '../composables/task';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';
defineProps<{navigationBusy:boolean}>();
const emit=defineEmits<{back:[];scrolling:[]}>();
const owner=snapshot.value!.account!.id,page=ref<HTMLElement>();
const {busy,error,uncertain,run,cancel}=useTask();
const pending=ref<{key:NotificationKey;value:boolean}|null>(null);
const flags=computed(()=>snapshot.value?.account?.notificationPreferences),failed=computed(()=>!!snapshot.value?.account?.notificationPreferencesError||!flags.value);
let active=true;onBeforeUnmount(()=>{active=false;});
async function save(){
 if(!pending.value||busy.value||uncertain.value)return;
 const desired={...pending.value};const result=await run(s=>request('notifications.set',desired,s));
 if(result&&active&&result.account?.id===owner)pending.value=null;
}
function set(key:NotificationKey){if(!flags.value||busy.value||uncertain.value||pending.value)return;pending.value={key,value:!flags.value[key]};void save();}
async function reload(){const result=await run(s=>request('bootstrap',{},s));if(!active||result?.account?.id!==owner)return;const desired=pending.value;if(desired&&result.account.notificationPreferences?.[desired.key]===desired.value)pending.value=null;}
function discard(){if(busy.value||uncertain.value)return;pending.value=null;error.value='';}
function scrollTop(){return page.value?.scrollTop??0;}function restore(n:number){void nextTick(()=>{if(page.value)page.value.scrollTop=n;});}defineExpose({scrollTop,restore});
</script>
<template>
 <section class="notification-settings" data-testid="notifications.page">
  <header class="notification-toolbar"><TouchButton :disabled="busy||uncertain||navigationBusy" :aria-label="t('back')" data-swipe-back data-testid="navigation.back" @activate="$emit('back')"><img :src="image('ChatBack')" alt=""/></TouchButton><h1>{{t('settings.notifications')}}</h1></header>
  <div ref="page" class="notification-scroll" @scroll.passive="$emit('scrolling')">
   <p class="notification-intro">{{t('notifications.intro')}}</p>
   <template v-if="!failed&&flags">
    <div v-for="key in notificationKeys" :key="key" class="notification-card" :class="{'notification-muted':key!=='push'&&!flags.push}" :style="{'--switch-top':({push:12,messages:12,repliesMentions:11,roomUpdates:12,productUpdates:14})[key]+'px'}">
     <h2 :id="'notifications-title-'+key">{{t('notifications.'+key+'.title')}}</h2>
     <p :id="'notifications-detail-'+key">{{t('notifications.'+key+'.detail')}}</p>
     <TouchButton class="notification-switch" role="switch" :aria-checked="flags[key]" :aria-label="t('notifications.'+key+'.title')" :aria-describedby="'notifications-detail-'+key" :disabled="busy||uncertain||navigationBusy||!!pending||(key!=='push'&&!flags.push)" :data-testid="'notifications.switch.'+key" @activate="set(key)"><span aria-hidden="true" class="notification-switch-track"><span/></span></TouchButton>
    </div>
    <p class="notification-device-note">{{t('notifications.deviceNote')}}</p>
    <p class="notification-local-note" data-testid="notifications.localOnly">{{t('notifications.localOnly')}}</p>
   </template>
   <section v-else class="notification-load-failed"><p role="alert">{{t('notifications.loadFailed')}}</p><TouchButton kind="primary" :disabled="busy||navigationBusy" data-testid="notifications.reload" @activate="reload">{{t('retry')}}</TouchButton></section>
   <div v-if="pending||busy||error||uncertain" class="notification-task" data-testid="notifications.task">
    <p v-if="pending&&!busy" class="notification-pending" data-testid="notifications.pending">{{t('notifications.pending',t('notifications.'+pending.key+'.title'),t(pending.value?'notifications.on':'notifications.off'))}}</p>
    <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="reload"/>
    <template v-if="pending&&!busy&&!uncertain"><TouchButton kind="primary" :disabled="navigationBusy" data-testid="notifications.retry" @activate="save">{{t('retry')}}</TouchButton><TouchButton :disabled="navigationBusy" data-testid="notifications.discard" @activate="discard">{{t('cancel')}}</TouchButton></template>
   </div>
  </div>
 </section>
</template>
