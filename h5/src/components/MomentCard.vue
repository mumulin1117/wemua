<script setup lang="ts">
import { computed, ref, onBeforeUnmount } from "vue";
import {
  snapshot,
  local,
  originalText,
  t,
  image,
  request,
  type Post,
  type SafetySubject,
} from "../services/state";
import { useTask } from "../composables/task";
import { showToast } from "../services/feedback";
import TouchButton from "./TouchButton.vue";
import TaskStatus from "./TaskStatus.vue";
import PhotoImage from "./PhotoImage.vue";
import MomentDetailPhoto from "./MomentDetailPhoto.vue";
const props = defineProps<{
  post: Post;
  detail?: boolean;
  horizontal?: boolean;
  openFromBackground?: boolean;
}>();
const emit = defineEmits<{
  open: [string];
  photo: [string];
  profile: [string];
  notice: [string];
  safety: [SafetySubject];
  delete: [string];
}>();
const { busy, error, uncertain, run, cancel } = useTask();
const photos=computed(()=>[...props.post.photoAssets,...(props.post.photoMediaIDs??[]).map(id=>'media:'+id)]);
const shownPhotos=computed(()=>props.detail?photos.value:photos.value.slice(0,1));
const body=computed(()=>originalText(props.post.body));
const hasBody=computed(()=>body.value.trim().length>0);
const missingBody=computed(()=>!hasBody.value && !photos.value.length && !props.post.poll);
// 参考首页两种角色卡配色，背景分层交给容器裁切，不复用横向天气卡切图。
const previewTone = computed(() =>
  ['StarterCloud', 'SkyCloudArt', 'AvatarCloud'].includes(props.post.characterAsset ?? props.post.avatar) ? 'cyan' : 'violet',
);
const previewKind = computed(() => props.post.poll ? 'poll' : photos.value.length ? 'photo' : null);
const now = ref(Date.now());
const timer = setInterval(() => (now.value = Date.now()), 1000);
onBeforeUnmount(() => clearInterval(timer));
const expired = computed(
  () => !!props.post.poll && props.post.poll.closesAt <= now.value,
);
const results = computed(() => props.post.vote !== null || expired.value);
const votingLocked = computed(
  () => busy.value || uncertain.value || (props.post.vote !== null && !expired.value),
);
const age = computed(() => {
  const m = Math.max(0, Math.floor((now.value - props.post.createdAt) / 60000));
  return m < 1
    ? t("moment.now")
    : m < 60
      ? t("moment.minutes", m)
      : m < 1440
        ? t("moment.hours", Math.floor(m / 60))
        : t("moment.days", Math.floor(m / 1440));
});
function vote(option: number) {
  now.value = Date.now();
  if (votingLocked.value) return;
  if (expired.value) {
    showToast("moment.pollClosed", "info");
    return;
  }
  return run((s) =>
    request("moment.vote", { postID: props.post.id, option }, s),
  );
}
</script>
<template>
  <article
    v-if="horizontal"
    class="moment-preview"
    :class="'preview-' + previewTone"
  >
    <TouchButton
      class="preview-open"
      :data-testid="'moment.open.' + post.id"
      @activate="$emit('open', post.id)"
      ><span class="preview-cover" :class="{ 'has-preview-kind': previewKind }">
        <PhotoImage v-if="photos.length" class="preview-photo" :reference="photos[0]" />
        <img v-else :src="image(post.characterAsset ?? post.avatar)" alt="" />
        <span v-if="previewKind" class="preview-kind" :aria-label="t(previewKind === 'poll' ? 'publish.poll' : 'moment.photo')">
          <img :src="image(previewKind === 'poll' ? 'PublishPoll' : 'PublishPhoto')" alt="" />
        </span>
        <strong>{{ t("mood." + post.mood) }}</strong>
      </span>
      <span class="preview-title"><span class="preview-title-text">{{
        hasBody ? body : (post.poll ? t("publish.poll") : photos.length ? t("moment.photo") : t("moment.noText"))
      }}</span></span></TouchButton
    >
  </article>
  <article
    v-else
    class="moment-card"
    :class="{ detail, 'moment-card-openable': openFromBackground && !detail }"
    :style="
      detail
        ? { backgroundImage: `url('${image('MomentBackdrop')}')` }
        : undefined
    "
  >
    <TouchButton
      v-if="openFromBackground && !detail"
      class="moment-card-background"
      tabindex="-1"
      aria-hidden="true"
      @pointerdown.prevent
      @activate="$emit('open', post.id)"
    />
    <header class="post-author">
      <TouchButton
        class="author-link"
        :data-testid="'moment.author.'+post.id"
        :disabled="busy||uncertain"
        :aria-label="post.authorName"
        @activate="$emit('profile', post.authorID)"
        ><img :src="image(post.avatar)" alt="" /><span
          ><strong>{{ post.authorName }}</strong
          ><small>{{ age }} · {{ t("mood." + post.mood) }}</small></span
        ></TouchButton
      ><TouchButton
        v-if="!detail&&post.authorID!==snapshot?.account?.id"
        class="follow-chip"
        :busy="busy" :disabled="uncertain"
        :data-testid="'moment.follow.'+post.id"
        @activate="()=>run(s=>request('connections.follow',{userID:post.authorID,following:!post.following},s))"
        >{{ t(post.following?'profile.public.followed':'moment.follow') }}</TouchButton
      >
    </header>
    <template v-for="asset in shownPhotos" :key="asset">
    <MomentDetailPhoto v-if="detail" :reference="asset" @open="$emit('photo', asset)" />
    <TouchButton v-else class="post-photo"
      :aria-label="t('moment.photo')"
      @activate="$emit('photo', asset)"
      ><PhotoImage :reference="asset"
    /></TouchButton>
    </template>
    <span v-if="post.topic" class="topic-chip">{{ post.topicID ? local(post.topic) : originalText(post.topic) }}</span>
    <p v-if="detail && (hasBody || missingBody)" class="post-body">{{ hasBody ? body : t("moment.noText") }}</p>
    <TouchButton
      v-if="!detail"
      class="post-body"
      :data-testid="'moment.open.' + post.id"
      @activate="$emit('open', post.id)"
      >{{ hasBody ? body : t(missingBody ? "moment.noText" : "moment.viewDetails") }}</TouchButton
    >
    <section v-if="post.poll" class="poll">
      <h3>{{ originalText(post.poll.question) }}</h3>
      <button
        v-for="(option, index) in post.poll.options"
        :key="index"
        type="button"
        class="touch-button poll-option"
        :class="{ chosen: post.vote === index }"
        :disabled="votingLocked"
        :aria-pressed="post.vote === index"
        :id="'poll.' + post.id + '.' + index"
        :data-testid="'poll.' + post.id + '.' + index"
        @click="vote(index)"
        ><span
          v-if="results"
          class="poll-fill"
          :style="{ width: post.percentages[index] + '%' }"
        ></span
        ><span class="poll-text"
          >{{ index === 0 ? "A" : "B" }}&nbsp; {{ originalText(option)
          }}<small v-if="results"
            >{{ t("moment.votes", post.counts[index])
            }}{{
              post.vote === index ? " · " + t("moment.yourVote") : ""
            }}</small
          ></span
        ><strong v-if="results">{{ post.percentages[index] }}%</strong
        ><img
          :src="image(post.vote === index ? 'PollSelected' : 'PollUnselected')"
          alt=""
      /></button>
      <p class="poll-meta">
        <span
          >{{
            t(
              "moment.votes",
              post.counts.reduce((a, b) => a + b, 0),
            )
          }}
          · {{ t("moment.singleChoice") }}</span
        ><span>{{
          expired
            ? t("moment.pollClosed")
            : t(
                "moment.hoursLeft",
                Math.max(1, Math.ceil((post.poll.closesAt - now) / 3600000)),
              )
        }}</span>
      </p>
    </section>
    <footer class="moment-actions">
      <TouchButton
        :busy="busy"
        :aria-label="t('moment.like')"
        :aria-pressed="post.liked"
        :data-testid="'moment.like.' + post.id"
        @activate="
          () => run((s) => request('moment.like', { postID: post.id }, s))
        "
        ><img
          :src="image(post.liked ? 'MomentHeartFilled' : 'MomentHeartOutline')"
          alt=""
        />{{ post.likeCount }}</TouchButton
      ><TouchButton
        v-if="!detail"
        :aria-label="t('moment.open')"
        @activate="$emit('open', post.id)"
        ><img :src="image('MomentComment')" alt="" />{{
          t("moment.replies", post.replies.length)
        }}</TouchButton
      ><TouchButton
        v-if="post.authorID !== snapshot?.account?.id"
        class="post-more"
        :aria-label="t('moment.more')"
        :data-testid="'moment.more.'+post.id"
        @activate="$emit('safety', {kind:'post',id:post.id,userID:post.authorID,name:post.authorName})"
        ><img :src="image('MomentMore')" alt=""
      /></TouchButton>
      <TouchButton
        v-else
        class="post-delete"
        :disabled="busy || uncertain"
        :aria-label="t('moment.deletePost')"
        :data-testid="'moment.delete.' + post.id"
        @activate="$emit('delete', post.id)"
      >{{ t('moment.delete') }}</TouchButton>
    </footer>
    <TaskStatus
      :busy="busy"
      :error="error"
      :uncertain="uncertain"
      @cancel="cancel"
      @reload="() => run((s) => request('bootstrap', {}, s))"
    />
  </article>
</template>
