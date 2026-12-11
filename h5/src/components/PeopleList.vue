<script setup lang="ts">
import { computed, ref } from 'vue';
import { snapshot, originalText, t, image, characterPortrait, request } from '../services/state';
import { useTask } from '../composables/task';
import PageHeader from './PageHeader.vue';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';

const props = defineProps<{ kind: 'myFollowing' | 'myFollowers' | 'myFriends'; navigationBusy: boolean }>();
defineEmits<{ back: []; profile: [string]; scrolling: [] }>();
const list = ref<HTMLUListElement>();
defineExpose({
  scrollTop: () => list.value?.scrollTop ?? 0,
  restore: (offset: number) => { if (list.value) list.value.scrollTop = offset; },
});
const titles = { myFollowing: 'profile.following', myFollowers: 'profile.followers', myFriends: 'profile.stat.friends' };
const empty = { myFollowing: 'me.following.empty', myFollowers: 'me.followers.empty', myFriends: 'me.friends.empty' };
const { busy, error, uncertain, run, cancel } = useTask();
const locked = computed(() => props.navigationBusy || busy.value || uncertain.value);
const people = computed(() => (snapshot.value?.profiles ?? []).filter(person => {
  if (person.own) return false;
  if (props.kind === 'myFollowing') return person.following;
  if (props.kind === 'myFollowers') return person.followedBy;
  return person.mutual;
}));

function changeFollow(userID: string, following: boolean) {
  if (!locked.value) void run(signal => request('connections.follow', { userID, following }, signal));
}
function reload() {
  void run(signal => request('bootstrap', {}, signal));
}
</script>

<template>
  <div class="people-page" data-testid="me.people">
    <PageHeader back :title="t(titles[kind])" :busy="busy || navigationBusy" @back="$emit('back')" />
    <div v-if="snapshot?.profileError" class="people-empty" role="status">
      <p>{{ t('connections.loadFailed') }}</p>
      <TouchButton :disabled="busy || navigationBusy" @activate="reload">{{ t('retry') }}</TouchButton>
    </div>
    <ul v-else-if="people.length" ref="list" class="people-list" @scroll.passive="$emit('scrolling')">
      <li v-for="person in people" :key="person.id">
        <TouchButton class="person-identity" :data-testid="'me.person.' + person.id"
          :disabled="locked" @activate="$emit('profile', person.id)">
          <img :src="image(characterPortrait(person.characterID, person.avatar))" alt="" />
          <span class="person-copy">
            <strong>{{ person.name }}</strong>
            <span v-if="person.bio">{{ originalText(person.bio) }}</span>
          </span>
        </TouchButton>
        <TouchButton class="person-action" :class="{ followed: person.following }" :disabled="locked"
          :data-testid="'me.follow.' + person.id"
          :aria-label="t(person.following ? 'profile.public.unfollow' : 'profile.public.follow', person.name)"
          @activate="changeFollow(person.id, !person.following)">
          <span>{{ t(person.following ? 'me.unfollow' : 'me.followBack') }}</span>
        </TouchButton>
      </li>
    </ul>
    <div v-else class="people-empty" role="status">
      <img :src="image('EmptyWeather')" alt="" />
      <p>{{ t(empty[kind]) }}</p>
    </div>
    <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="reload" />
  </div>
</template>
