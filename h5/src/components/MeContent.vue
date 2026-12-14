<script setup lang="ts">
import {computed,ref} from 'vue';
import {snapshot,request,t,image,local,type Route,type SafetySubject} from '../services/state';
import {characterArtwork} from '../business/characters';
import catalog from '../data/character-catalog.json' with {type:'json'};
import profiles from '../data/demo-profiles.json' with {type:'json'};
import TouchButton from './TouchButton.vue';
import MomentCard from './MomentCard.vue';
import TaskStatus from './TaskStatus.vue';
import {useTask} from '../composables/task';
const props=defineProps<{navigationBusy:boolean}>();
const emit=defineEmits<{open:[Route];home:[];photo:[string];notice:[string];safety:[SafetySubject];delete:[string]}>();
const data=computed(()=>snapshot.value!),account=computed(()=>data.value.account!);
const posts=computed(()=>data.value.posts.filter(p=>p.authorID===account.value.id));
const own=computed(()=>data.value.profiles?.find(p=>p.own));
const interests=computed(()=>own.value?.interestIDs.flatMap(id=>{const title=(profiles.interests as Record<string,{en:string;th:string}>)[id];return title?[local(title)]:[];})??[]);
const owned=computed(()=>catalog.characters.filter(c=>(account.value.collectedCharacters[c.id]??0)>0));
const {busy,error,uncertain,run,cancel}=useTask();
const locked=computed(()=>busy.value||props.navigationBusy||uncertain.value);
const wanted=ref(''),used=ref('');
const collectionArt:Record<string,string>={cloud_friend:'MeCloudArt',moon_dreamer:'MeMoonArt',aurora_muse:'MeAuroraArt'};
function open(page:string,id?:string){if(locked.value)return;emit('open',{page,id});}
async function use(id:string){if(locked.value)return;wanted.value=id;used.value='';const saved=await run(s=>request('characters.use',{characterID:id},s));if(saved)used.value=id;}
async function reload(){const saved=await run(s=>request('bootstrap',{},s));if(saved&&wanted.value&&snapshot.value?.account?.avatarID===wanted.value)used.value=wanted.value;}
</script>

<template>
 <div class="me-content" data-testid="me.content">
  <header class="me-toolbar">
   <TouchButton class="me-back" :disabled="locked" :aria-label="t('back')" data-testid="me.home" @activate="$emit('home')"><img :src="image('AuthBack')" alt=""/></TouchButton>
   <h1>{{t('tab.me')}}</h1>
   <TouchButton class="me-wallet" :disabled="locked" :aria-label="data.skySecretsError?t('secrets.loadFailed'):t('secrets.balance',data.skySecrets?.coins??0)" data-testid="me.balance" @activate="open('wallet')"><img :src="image('SkyCoin')" alt=""/><span>{{data.skySecretsError?'—':data.skySecrets?.coins??0}}</span></TouchButton>
   <TouchButton class="me-settings" :disabled="locked" :aria-label="t('settings')" data-testid="account.settings" @activate="open('settings')"><img :src="image('SettingsGear')" alt=""/></TouchButton>
  </header>
  <section class="me-identity">
   <TouchButton class="me-avatar" :disabled="locked" :aria-label="t('secrets.avatars.title')" data-testid="account.avatar" @activate="open('skyAvatars')"><img :src="image(account.avatarID==='aurora_muse'?'MeAuroraPortrait':account.avatar)" alt=""/></TouchButton>
   <div class="me-identity-text"><div class="me-name-row"><h2><TouchButton class="own-profile-link" :disabled="locked" data-testid="account.profile" @activate="open('profile',account.id)"><span data-testid="me.name">{{account.nickname}}</span></TouchButton></h2><TouchButton class="me-edit" :disabled="locked" :aria-label="t('profile.edit.title')" data-testid="me.editProfile" @activate="open('profileEdit')"><img :src="image('EditProfileIcon')" alt=""/></TouchButton></div><p data-testid="me.interests">{{interests.length?interests.join(' · '):t('profile.public.noInterests')}}</p></div>
  </section>
  <p class="me-bio" data-testid="me.bio">{{account.publicProfile?.bio||t('profile.public.noBio')}}</p>
  <div class="profile-stats me-stats">
   <TouchButton :disabled="locked" data-testid="me.moments" @activate="open('myMoments')"><strong>{{posts.length}}</strong><span>{{t('profile.stat.moments')}}</span></TouchButton>
   <TouchButton :disabled="locked||data.profileError" data-testid="me.following" @activate="open('myFollowing')"><strong>{{data.profileError?'—':own?.followingCount??0}}</strong><span>{{t('profile.following')}}</span></TouchButton>
   <TouchButton :disabled="locked||data.profileError" data-testid="me.followers" @activate="open('myFollowers')"><strong>{{data.profileError?'—':own?.followerCount??0}}</strong><span>{{t('profile.followers')}}</span></TouchButton>
   <TouchButton :disabled="locked||data.profileError" data-testid="me.friends" @activate="open('myFriends')"><strong>{{data.profileError?'—':data.profiles?.filter(p=>p.mutual).length??0}}</strong><span>{{t('profile.stat.friends')}}</span></TouchButton>
  </div>
  <div v-if="data.profileError||data.skySecretsError" class="me-read-error" role="status"><p>{{t(data.profileError?'connections.loadFailed':'secrets.loadFailed')}}</p><TouchButton :disabled="locked" @activate="reload">{{t('retry')}}</TouchButton></div>
  <section class="me-collection" :aria-label="t('profile.collection')">
   <div class="me-section-heading"><h3>{{t('profile.collection')}}</h3><TouchButton :disabled="locked" data-testid="account.skyCollection" :aria-label="t('secrets.viewCollection')" @activate="open('skyCollection')"><span data-testid="account.collection">{{t('account.collection',owned.length)}}</span></TouchButton></div>
   <div v-if="owned.length" class="me-character-grid">
    <article v-for="c in owned" :key="c.id" class="me-character" :data-testid="'me.character.'+c.id"><TouchButton class="me-character-detail" :disabled="locked" :aria-label="local(c.name)" @activate="open('skyCharacter',c.id)"><img :src="image(collectionArt[c.id]??characterArtwork[c.id]!)" alt=""/><span>{{local(c.name)}}</span></TouchButton><TouchButton class="me-use" :disabled="locked||account.avatarID===c.id" :data-testid="'me.use.'+c.id" :aria-label="t(account.avatarID===c.id?'profile.using':'me.use')+' '+local(c.name)" @activate="use(c.id)">{{t(account.avatarID===c.id?'profile.using':'me.use')}}</TouchButton></article>
   </div>
   <div v-else class="me-collection-empty" data-testid="me.collection.empty"><p>{{t('profile.collection.empty',0)}}</p><TouchButton :disabled="locked" @activate="open('skyCollection')">{{t('secrets.viewCollection')}}</TouchButton><TouchButton :disabled="locked" @activate="open('skyAvatars')">{{t('secrets.avatars.title')}}</TouchButton></div>
   <p v-if="used" class="me-saved" role="status">{{t('secrets.used')}}</p>
   <TaskStatus v-if="busy||error" :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="uncertain||!wanted?reload():use(wanted)"/>
   <TouchButton v-if="error&&!uncertain&&!busy" @activate="wanted?use(wanted):reload()">{{t('retry')}}</TouchButton>
  </section>
  <section class="me-moments"><div class="me-section-heading"><h3>{{t('h5.myMoments')}}</h3></div><div v-if="posts.length" class="post-list"><MomentCard v-for="p in posts" :key="p.id" :post="p" @open="open('moment',$event)" @profile="open('profile',$event)" @photo="$emit('photo',$event)" @notice="$emit('notice',$event)" @safety="$emit('safety',$event)" @delete="$emit('delete',$event)"/></div><p v-else class="me-no-moments" data-testid="me.moments.empty">{{t('home.feed.empty')}}</p></section>

 </div>
</template>
