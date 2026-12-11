<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import {computed,ref,nextTick,onMounted,onBeforeUnmount} from 'vue';
import {snapshot,request,t,local,image} from '../services/state';
import {requestID} from '../services/bridge';
import {profileBase} from '../business/profileEditor';
import {avatarAsset,canUseCharacter,characterAvatars} from '../business/characters';
import {count,trimInput} from '../business/rules';
import interests from '../data/demo-profiles.json';
import {useTask} from '../composables/task';
import {useModalIsolation} from '../composables/modalIsolation';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';
import camera from '../assets/ProfileEditCamera.svg';
import shield from '../assets/ProfileEditShield.svg';
import remove from '../assets/ProfileEditRemove.svg';
defineProps<{navigationBusy:boolean}>();
const emit=defineEmits<{back:[];scrolling:[]}>();
const account=snapshot.value!.account!,owner=account.id,page=ref<HTMLElement>();
const nickname=ref(account.nickname),bio=ref(account.publicProfile?.bio??''),avatarID=ref(account.avatarID),interestIDs=ref([...(account.publicProfile?.interestIDs??[])]);
let base=profileBase(account),operationID=requestID().toUpperCase(),active=true;
const values=()=>({nickname:nickname.value,bio:bio.value,avatarID:avatarID.value,interestIDs:[...interestIDs.value]});
const initial=ref(JSON.stringify(values())),changed=computed(()=>JSON.stringify(values())!==initial.value);
const {busy,error,uncertain,run,cancel}=useTask();
const dialog=ref<'avatar'|'interests'|'discard'|null>(null),modal=ref<HTMLElement>();useModalIsolation(modal);
const options=Object.entries(interests.interests).map(([id,title])=>({id,title}));
const avatars=computed(()=>Object.keys(characterAvatars).filter(id=>canUseCharacter(snapshot.value!.account!,id)));
const valid=computed(()=>{const n=trimInput(nickname.value);return count(n)>=2&&count(n)<=20&&!/[\p{Cc}\p{Cf}]/u.test(n)&&count(trimInput(bio.value))<=200;});
function back(){if(busy.value||uncertain.value)return;if(changed.value)dialog.value='discard';else emit('back');}
function toggle(id:string){if(interestIDs.value.includes(id))interestIDs.value=interestIDs.value.filter(i=>i!==id);else if(interestIDs.value.length<5)interestIDs.value.push(id);}
function saved(){const a=snapshot.value?.account;if(!active||a?.id!==owner||a.publicProfile?.operationID!==operationID)return;base=profileBase(a);initial.value=JSON.stringify(values());operationID=requestID().toUpperCase();emit('back');}
async function save(){if(busy.value||uncertain.value||!changed.value)return;const result=await run(s=>request('profile.save',{...values(),base,operationID},s));if(result)saved();}
async function reload(){const result=await run(s=>request('bootstrap',{},s));if(result)saved();}
function focusVisible(){void nextTick(()=>{const field=document.activeElement;if(!(field instanceof HTMLElement)||!page.value?.contains(field))return;const r=field.getBoundingClientRect(),b=page.value.getBoundingClientRect();if(r.bottom>b.bottom-8)page.value.scrollTop+=r.bottom-b.bottom+8;else if(r.top<b.top+8)page.value.scrollTop-=b.top+8-r.top;});}
function scrollTop(){return page.value?.scrollTop??0;}function restore(n:number){void nextTick(()=>{if(page.value)page.value.scrollTop=n;});}defineExpose({scrollTop,restore});
let resize:ResizeObserver|undefined;
onMounted(()=>{visualViewport?.addEventListener('resize',focusVisible);resize=new ResizeObserver(focusVisible);if(page.value)resize.observe(page.value);});onBeforeUnmount(()=>{active=false;resize?.disconnect();visualViewport?.removeEventListener('resize',focusVisible);});
</script>
<template>
 <section class="profile-edit" data-testid="profileEdit.page" data-keyboard-contained>
  <header class="profile-edit-toolbar"><TouchButton :disabled="busy||uncertain||navigationBusy" :aria-label="t('back')" data-swipe-back data-testid="navigation.back" @activate="back"><img :src="image('ChatBack')" alt=""/></TouchButton><h1>{{t('profile.edit.title')}}</h1></header>
  <div ref="page" class="profile-edit-scroll" @scroll.passive="$emit('scrolling')">
   <div class="profile-edit-identity"><TouchButton class="profile-edit-avatar" :disabled="busy||uncertain||navigationBusy" :aria-label="t('profile.edit.avatar')" data-testid="profileEdit.avatar" @activate="dialog='avatar'"><img :src="image(avatarAsset(avatarID))" alt=""/><span><img :src="camera" alt=""/></span></TouchButton><h2>{{nickname||t('profile.edit.namePlaceholder')}}</h2></div>
   <label class="profile-edit-nickname">{{t('profile.edit.nickname')}}<input v-model="nickname" data-testid="profileEdit.nickname" :disabled="busy||uncertain||navigationBusy" autocomplete="nickname" :placeholder="t('profile.edit.namePlaceholder')" @focus="focusVisible"/></label>
   <label class="profile-edit-bio">{{t('profile.edit.bio')}}<textarea v-model="bio" data-testid="profileEdit.bio" :disabled="busy||uncertain||navigationBusy" :placeholder="t('profile.edit.bioPlaceholder')" @focus="focusVisible"/></label>
   <section class="profile-edit-interests"><h3>{{t('profile.edit.interests')}}</h3><div><TouchButton v-for="id in interestIDs" :key="id" :disabled="busy||uncertain||navigationBusy" :aria-label="t('profile.edit.remove',local((interests.interests as Record<string,any>)[id]))" :data-testid="'profileEdit.remove.'+id" @activate="toggle(id)"><span>{{local((interests.interests as Record<string,any>)[id])}}<img :src="remove" alt=""/></span></TouchButton><TouchButton class="profile-edit-add" :disabled="busy||uncertain||navigationBusy||interestIDs.length>=5" data-testid="profileEdit.add" @activate="dialog='interests'"><span>{{t('profile.edit.add')}}</span></TouchButton></div></section>
   <aside class="profile-edit-privacy"><img :src="shield" alt=""/><p>{{t('profile.edit.privacy')}}</p></aside>
  </div>
  <footer class="profile-edit-footer"><TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="reload"/><p v-if="changed&&!valid" class="error" role="status" data-testid="profileEdit.validation">{{t(count(trimInput(bio))>200?'profile.edit.bioError':'profile.nicknameError')}}</p><TouchButton kind="primary gradient" :busy="busy" :disabled="busy||uncertain||navigationBusy||!changed||!valid" data-testid="profileEdit.save" @activate="save">{{t('profile.edit.save')}}</TouchButton></footer>
  <ScreenTransition kind="alert">
    <div v-if="dialog" ref="modal" class="profile-edit-mask" role="dialog" aria-modal="true" :aria-label="t(dialog==='avatar'?'profile.edit.avatar':dialog==='interests'?'profile.edit.interests':'profile.edit.discardTitle')" data-testid="profileEdit.dialog"><div class="profile-edit-dialog">
   <h2>{{t(dialog==='avatar'?'profile.edit.avatar':dialog==='interests'?'profile.edit.interests':'profile.edit.discardTitle')}}</h2>
   <div v-if="dialog==='avatar'" class="profile-edit-avatar-grid"><TouchButton v-for="id in avatars" :key="id" :aria-label="t('character.'+id)" :aria-pressed="id===avatarID" :data-testid="'profileEdit.character.'+id" @activate="avatarID=id;dialog=null"><img :src="image(avatarAsset(id))" alt=""/><span>{{t('character.'+id)}}</span></TouchButton></div>
   <template v-else-if="dialog==='interests'"><p>{{t('profile.edit.publicNotice')}}</p><div class="profile-edit-interest-options"><TouchButton v-for="option in options" :key="option.id" :aria-pressed="interestIDs.includes(option.id)" :data-testid="'profileEdit.interest.'+option.id" @activate="toggle(option.id)">{{local(option.title)}}</TouchButton></div></template>
   <template v-else><p>{{t('profile.edit.discardBody')}}</p><TouchButton kind="primary" data-testid="profileEdit.discard" @activate="dialog=null;$emit('back')">{{t('profile.edit.discard')}}</TouchButton></template>
   <TouchButton data-testid="profileEdit.closeDialog" @activate="dialog=null">{{t(dialog==='discard'?'cancel':'done')}}</TouchButton>
  </div></div>
  </ScreenTransition>
 </section>
</template>
