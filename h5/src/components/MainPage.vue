<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from "vue";
import {
  snapshot,
  request,
  t,
  image,
  characterPortrait,
  local,
  originalText,
  language,
  type Route,
  type Navigation,
  type Mood,
  type Tab,
  type SafetySubject,
} from "../services/state";
import { useTask } from "../composables/task";
import { useBlankTapDismiss } from "../composables/blankTapDismiss";
import { useModalIsolation } from '../composables/modalIsolation';
import { BridgeError, requestID } from "../services/bridge";
import TouchButton from "./TouchButton.vue";
import TaskStatus from "./TaskStatus.vue";
import PageHeader from "./PageHeader.vue";
import WeatherGrid from "./WeatherGrid.vue";
import RoomCard from "./RoomCard.vue";
import MomentCard from "./MomentCard.vue";
import PhotoViewer from "./PhotoViewer.vue";
import RoomsPage from "./RoomsPage.vue";
import MindPage from "./MindPage.vue";
import FeedbackSheet from './FeedbackSheet.vue';
import { feedPosts } from '../business/feedDemos';
import MeContent from './MeContent.vue';
import PeopleList from './PeopleList.vue';
import { usePullRefresh } from '../composables/pullRefresh';
import { waitForPresentation } from '../composables/loadingTime';
import { showToast } from '../services/feedback';
import { clockLocale, languageLabels } from "../locales/language";
const props = defineProps<{
  route: Route;
  routeKey: string;
  navigation: Navigation;
  navigationBusy: boolean;
  navigationError?: string;
}>();
const emit = defineEmits<{
  open: [Route];
  back: [];
  tab: [Tab];
  directory: [Navigation["directory"]];
  update: [Partial<Navigation>, ((saved: boolean) => void)?, "inline"?];
  search: [string];
  notice: [string];
  safety: [SafetySubject];
  tests: [];
  recommend: [string, boolean?, ((saved: boolean) => void)?];
  scrolling: [];
}>();
const { busy, error, uncertain, run, cancel } = useTask();
const page = ref<HTMLElement>();
const deleteDialog = ref<HTMLElement>();
const deleteTarget = ref<{ postID: string; replyID?: string }>();
useModalIsolation(deleteDialog);
const feedbackSheet=ref<InstanceType<typeof FeedbackSheet>>();
const momentScroll = ref<HTMLElement>();
const blankTap = useBlankTapDismiss();
function momentPointer(event: PointerEvent) {
  if (props.route.page !== "moment") return;
  // A native scroll gesture must not dismiss the editor on pointerdown.
  event.stopPropagation();
  blankTap(event);
}
const roomPage = ref<InstanceType<typeof RoomsPage>>();
const peopleList = ref<InstanceType<typeof PeopleList>>();
const data = computed(() => snapshot.value!);
const mood = ref<Mood | null>(data.value.todayMood ?? null),
  photo = ref(""),
  reply = ref(
    data.value.posts.find((p) => p.id === props.route.id)?.draft?.text ?? "",
  ),
  confirmLogout = ref(false);
const logoutDialog=ref<HTMLElement>();
useModalIsolation(logoutDialog);
const post = computed(() => data.value.posts.find((p) => p.id === props.route.id));
const feed = computed(() => feedPosts(data.value.posts, 'home', props.navigation.feed));
const circleFeed = computed(() => feedPosts(data.value.posts, 'plaza'));
const circleLimit = computed(() => props.navigation.circleLimit ?? 8);
const visibleCircleFeed = computed(() => circleFeed.value.slice(0, circleLimit.value));
const circleHasMore = computed(() => circleLimit.value < circleFeed.value.length);
const listPhase = ref<'' | 'refresh' | 'more'>('');
const listFailure = ref<'refresh' | 'more' | ''>('');
let listController: AbortController | undefined;
let listPersisting = false;
let automaticLoadArmed = false;
let previousListScrollTop = 0;
const isRefreshableList = computed(() => ['plaza', 'messages'].includes(props.route.page));
const listLocked = computed(() => !!listPhase.value || props.navigationBusy || busy.value);
const pull = usePullRefresh({
  element: () => page.value,
  enabled: () => isRefreshableList.value && !listLocked.value,
  refresh: () => { void refreshList(); },
});

function saveListNavigation(values: Partial<Navigation>, signal: AbortSignal) {
  return new Promise<boolean>(resolve => {
    if (signal.aborted) { resolve(false); return; }
    const aborted = () => resolve(false);
    signal.addEventListener('abort', aborted, { once: true });
    emit('update', values, saved => {
      signal.removeEventListener('abort', aborted);
      resolve(saved && active && !signal.aborted);
    }, 'inline');
  });
}
async function updateList(kind: 'refresh' | 'more') {
  if (listLocked.value || !isRefreshableList.value || !active) return;
  if (kind === 'more' && (props.route.page !== 'plaza' || !circleHasMore.value)) return;
  const controller = new AbortController(), owner = data.value.account?.id;
  listController = controller;
  listPhase.value = kind;
  listFailure.value = '';
  automaticLoadArmed = false;
  const deadline = performance.now() + (kind === 'refresh' ? 350 : 250);
  try {
    // 立即读取；快速成功只补足局部反馈时间，失败直接进入原有重试流程。
    const result = await request('bootstrap', {}, controller.signal);
    if (result.account?.id !== owner) return;
    await waitForPresentation(deadline, controller.signal);
    if (!active || controller.signal.aborted || data.value.account?.id !== owner) return;
    const values: Partial<Navigation> = {};
    if (props.route.page === 'plaza') values.circleLimit = kind === 'refresh' ? 8 : circleLimit.value + 8;
    if (kind === 'refresh') values.offsets = { ...props.navigation.offsets, [props.routeKey]: 0 };
    listPersisting = true;
    const saved = await saveListNavigation(values, controller.signal);
    if (!saved && active && !controller.signal.aborted) listFailure.value = kind;
  } catch (failure) {
    if (active && !controller.signal.aborted) {
      listFailure.value = kind;
      showToast(kind === 'refresh' ? 'list.refreshFailed' : 'list.loadMoreFailed', 'error');
    }
  } finally {
    if (listController === controller) {
      listController = undefined;
      listPersisting = false;
      if (active) listPhase.value = '';
    }
  }
}
// 用户离开时取消读取；列表自身保存分页状态时，不取消自己的保存。
watch(() => props.navigationBusy, navigating => {
  if (navigating && !listPersisting) { listController?.abort(); pull.cancel(); }
});
function refreshList() { return updateList('refresh'); }
function loadMore() { return updateList('more'); }
function armAutomaticLoad() {
  if (props.route.page === 'plaza') automaticLoadArmed = true;
}
function listPointerDown(event: PointerEvent) {
  momentPointer(event);
  if (!isRefreshableList.value) return;
  armAutomaticLoad();
  pull.pointerDown(event);
}
function listTouchStart(event: TouchEvent) {
  if (!isRefreshableList.value) return;
  armAutomaticLoad();
  pull.touchStart(event);
}
function pageScrolled() {
  emit('scrolling');
  const element = page.value;
  if (!element) return;
  const movingDown = element.scrollTop > previousListScrollTop;
  previousListScrollTop = element.scrollTop;
  if (!movingDown || !automaticLoadArmed || listLocked.value || props.route.page !== 'plaza' || !circleHasMore.value) return;
  if (element.scrollHeight - element.scrollTop - element.clientHeight > 140) return;
  automaticLoadArmed = false;
  void loadMore();
}
const conversations=computed(()=>{
 const rooms=(data.value.roomChat?.conversations??[]).flatMap(c=>{
  const room=data.value.rooms.find(r=>r.id===c.roomID);if(!room)return [];
  const message=data.value.roomChat?.messages.find(m=>m.id===c.latestID&&!m.hidden);
  return [{id:c.roomID,page:'room',title:local(room.title) || originalText(room.title),avatar:room.weatherAsset,updatedAt:c.updatedAt,unread:c.unread,preview:message?(message.kind==='voice'?t('voice.note'):message.kind==='location'?t('chat.location.label'):message.kind==='photo'?t('chat.photo.label'):message.kind==='expression'?t('expression.label'):originalText(message.body)):t('chat.noPreview')}];
 });
 const direct=(data.value.direct?.conversations??[]).filter(c=>c.messages.length).map(c=>{
  const person=c.available?data.value.profiles?.find(p=>p.id===c.userID):undefined,last=c.messages.at(-1)!;
  return {id:c.id,page:'direct',title:person?.name ?? t('direct.unavailableTitle'),avatar:person?characterPortrait(person.characterID,person.avatar):'AvatarCloud',updatedAt:last.createdAt,unread:c.unread,preview:last.kind==='photo'?t('chat.photo.label'):last.kind==='voice'?t('voice.note'):last.kind==='expression'?t('expression.label'):last.kind==='location'?t('chat.location.label'):last.body};
 });
 return [...rooms,...direct].sort((a,b)=>b.updatedAt-a.updatedAt||a.id.localeCompare(b.id));
});
function conversationTime(value:number){return value?new Intl.DateTimeFormat(clockLocale[language.value],{hour:'2-digit',minute:'2-digit',hour12:false}).format(value):'';}
const roots = ["home", "plaza", "messages", "me"];
const titles: Record<string, string> = {
  weather: "mood.nav",
  settings: "settings",
  moment: "moment.title",
  search: "rooms.search.title",
  mindRooms: "mind.recommended",
  mindTests: "mindTest",
  terms: "terms",
  privacy: "privacy",
};
function open(page: string, id?: string) {
  emit("open", { page, id });
}
function scrollTop() {
  return (
    feedbackSheet.value?.scrollTop() ??
    peopleList.value?.scrollTop() ??
    roomPage.value?.scrollTop() ??
    momentScroll.value?.scrollTop ??
    page.value?.scrollTop ??
    0
  );
}
function restore(offset = props.navigation.offsets[props.routeKey] ?? 0) {
  if (feedbackSheet.value) feedbackSheet.value.restore(offset);
  else if (peopleList.value) peopleList.value.restore(offset);
  else if (roomPage.value) roomPage.value.restore(offset);
  else if (momentScroll.value) momentScroll.value.scrollTop = offset;
  else if (page.value) page.value.scrollTop = offset;
}
defineExpose({ scrollTop, restore, flushReplyDraft });
let stopLayoutTracking=()=>{};
onMounted(async () => {
  await nextTick();
  // A cold own-photo list has no intrinsic image heights until decoding.
  // Restore after those local resources and fonts settle; a user gesture wins.
  if(['me','plaza'].includes(props.route.page)&&page.value){
    let touched=false;const root=page.value,stop=()=>{touched=true;};
    root.addEventListener('pointerdown',stop,{capture:true,once:true});
    stopLayoutTracking=()=>root.removeEventListener('pointerdown',stop,true);
    try{
      root.getBoundingClientRect();
      await Promise.allSettled([...root.querySelectorAll('img')].map(img=>img.decode()));
      await nextTick();await document.fonts.ready;
    }finally{stopLayoutTracking();}
    if(touched||!active)return;
  }
  if(!active)return;
  if(props.route.page==='feedback'&&page.value)page.value.scrollTop=props.navigation.offsets[props.routeKey.replace(':feedback:',':settings:')]??0;
  restore();
});
let active = true,
  draftWrites = Promise.resolve(),
  draftSequence = 0,
  draftFailed = false,
  submissionAttemptID: string | undefined;
onBeforeUnmount(() => {active=false;stopLayoutTracking();listController?.abort();pull.cancel();});
function draft() {
  const text = reply.value,
    postID = props.route.id,
    sequence = ++draftSequence;
  // Enqueue every captured input before a later navigation intent. The shared
  // BusinessRuntime already serializes writes and validates account scope.
  // A page-local promise chain could defer the final input until after unmount
  // and then silently drop it. Only local feedback stops when this view leaves.
  draftWrites = request("moment.draft", { postID, text })
    .then(() => {
      if (sequence !== draftSequence) return;
      draftFailed = false;
      if (active && error.value === "save.failed") error.value = "";
    })
    .catch((failure) => {
      if (sequence === draftSequence) {
        draftFailed = true;
        if (active) {
          error.value = failure instanceof BridgeError ? failure.key : "save.failed";
          uncertain.value = failure instanceof BridgeError && failure.uncertain;
        }
      }
    });
}
async function flushReplyDraft() {
  if(props.route.page==='feedback')return feedbackSheet.value?.flushDraft()??true;
  if (props.route.page !== "moment") return true;
  await draftWrites;
  // A failed save must keep the source view and its text available. A later
  // navigation attempt can retry the captured input through the same service.
  if (draftFailed) {
    draft();
    await draftWrites;
  }
  // The source view already owns the localized error. Do not add a second
  // navigation overlay over the editor when this save prevents leaving.
  return !draftFailed;
}
async function send() {
  await run(async (s) => {
    await draftWrites;
    submissionAttemptID ??= post.value?.draft?.submissionID ?? requestID();
    await request(
      "moment.reply",
      {
        postID: props.route.id,
        text: reply.value,
        submissionID: submissionAttemptID,
      },
      s,
    );
    if (!s.aborted) {
      reply.value = "";
      draftFailed = false;
      error.value = "";
      uncertain.value = false;
      submissionAttemptID = undefined;
    }
  });
}
function promptDelete(postID: string, replyID?: string) {
  if (busy.value || props.navigationBusy || uncertain.value || deleteTarget.value) return;
  const selectedPost = data.value.posts.find(item => item.id === postID);
  const authorID = replyID ? selectedPost?.replies.find(item => item.id === replyID)?.authorID : selectedPost?.authorID;
  if (!authorID || authorID !== data.value.account?.id) return;
  error.value = "";
  deleteTarget.value = { postID, replyID };
}
function closeDelete() {
  if (busy.value || uncertain.value) return;
  deleteTarget.value = undefined;
}
async function confirmDelete() {
  const target = deleteTarget.value;
  if (!target || busy.value || uncertain.value) return;
  const { postID, replyID } = target;
  const result = await run(signal => replyID
    ? request("moment.deleteReply", { postID, replyID }, signal)
    : request("moment.delete", { postID }, signal));
  if (result) deleteTarget.value = undefined;
}
async function checkDeletion() {
  const target = deleteTarget.value;
  const result = await reload();
  if (!result || !target) return;
  const selectedPost = result.posts.find(item => item.id === target.postID);
  if (!selectedPost || (target.replyID && !selectedPost.replies.some(reply => reply.id === target.replyID))) {
    deleteTarget.value = undefined;
    showToast(target.replyID ? 'moment.replyDeleted' : 'moment.postDeleted', 'success');
  }
}
async function saveWeather() {
  if (!mood.value) return;
  const result = await run((s) =>
    request("weather.save", { mood: mood.value }, s),
  );
  if (result) emit("back");
}
async function logout() {
  await run((s) => request("logout", {}, s));
}
function reload() {
  return run((s) => request("bootstrap", {}, s));
}
</script>
<template>
  <section
    @pointerdown="listPointerDown"
    @touchstart.passive="listTouchStart"
    @touchmove="pull.touchMove"
    @touchend="pull.touchEnd"
    @touchcancel="pull.cancel"
    @wheel.passive="armAutomaticLoad"
    @keydown="event => { if (['ArrowDown','PageDown','End'].includes(event.key)) armAutomaticLoad(); }"
    @scroll.passive="pageScrolled"
    ref="page"
    class="page main-page"
    :class="{
      'root-page': roots.includes(route.page),
      'plaza-list-page': route.page === 'plaza',
      'messages-list-page': route.page === 'messages',
      'black-page': ['search', 'mindTests', 'mindRooms'].includes(route.page),
      'question-page': route.page === 'mindQuestions',
      'rooms-page': ['search', 'mindRooms'].includes(route.page),
      'moment-page': route.page === 'moment',
      'settings-page': ['settings','feedback'].includes(route.page),
      'me-page': route.page==='me',
      'people-list-page': ['myFollowing', 'myFollowers', 'myFriends'].includes(route.page),
      'system-messages-page': route.page === 'systemMessages',
    }"
    :data-keyboard-contained="route.page === 'moment' ? '' : undefined"
    :data-testid="route.page + '.screen'"
  >
    <div v-if="isRefreshableList && (pull.distance.value > 0 || listPhase === 'refresh')"
      class="list-pull-status" role="status" aria-live="polite" data-testid="list.pull"
      :style="{height:(listPhase === 'refresh' ? 44 : pull.distance.value)+'px'}">
      <span v-if="listPhase === 'refresh'" class="list-spinner" aria-hidden="true"></span>
      <span>{{ t(listPhase === 'refresh' ? 'list.refreshing' : pull.distance.value >= pull.threshold ? 'list.release' : 'list.pull') }}</span>
    </div>
    <template v-if="route.page === 'home'">
      <header class="root-heading">
        <h1>Wemua</h1>
        <TouchButton
          :aria-label="t('notifications')"
          :disabled="navigationBusy"
          data-testid="home.notifications"
          @activate="open('systemMessages')"
          ><img class="bell" :src="image('HomeBell')" alt=""
        /></TouchButton>
      </header>
      <div class="home-tagline">
        <p>{{ t("home.subtitle") }}</p>
        <TouchButton data-testid="home.findPeople" :disabled="navigationBusy" @activate="$emit('tab', 'plaza')">{{
          t("home.find")
        }}</TouchButton>
      </div>
      <TouchButton
        class="home-weather"
        :class="data.todayMood ?? 'unchecked'"
        data-testid="home.weather"
        :disabled="navigationBusy"
        @activate="open('weather')"
        ><img
          :src="
            image(
              data.todayMood
                ? 'HomeWeather' +
                    {
                      sunny: 'Sun',
                      cloudy: 'Cloud',
                      rainy: 'Rain',
                      quiet: 'Quiet',
                    }[data.todayMood]
                : 'AuthCloud',
            )
          "
          alt="" /><span
          ><strong>{{ t("weather.greeting", data.account!.nickname) }}</strong
          ><small>{{
            data.todayMood
              ? t("weather.today", t("mood." + data.todayMood))
              : t("home.checkIn.detail")
          }}</small></span
        ><img class="weather-arrow" :src="image('NavChevron')" alt=""
      /></TouchButton>
      <div class="feed-filters">
        <TouchButton
          class="pill"
          :class="{ selected: navigation.feed === 'forYou' }"
          :aria-pressed="navigation.feed === 'forYou'"
          :disabled="navigationBusy"
          data-testid="home.feed.forYou"
          @activate="$emit('update', { feed: 'forYou' })"
          >{{ t("feed.forYou") }}</TouchButton
        ><TouchButton
          class="pill"
          :class="{ selected: navigation.feed === 'following' }"
          :aria-pressed="navigation.feed === 'following'"
          :disabled="navigationBusy"
          data-testid="home.feed.following"
          @activate="$emit('update', { feed: 'following' })"
          >{{ t("feed.following") }}</TouchButton
        ><TouchButton
          class="search-icon"
          :aria-label="t('search')"
          data-testid="home.search"
          @activate="open('search')"
          ><img :src="image('SearchIcon')" alt=""
        /></TouchButton>
      </div>
      <div v-if="feed.length" class="home-moments">
        <MomentCard
          v-for="p in feed"
          :key="p.id"
          :post="p"
          horizontal
          @open="open('moment', $event)"
          @profile="open('profile',$event)"
        />
      </div>
      <div v-else class="empty-panel" data-testid="home.feed.empty">
        <p>{{ t(navigation.feed === 'following' ? 'moment.followingEmpty' : 'home.feed.empty') }}</p>
        <TouchButton v-if="navigation.feed === 'following'" :disabled="navigationBusy" @activate="$emit('update', { feed: 'forYou' })">{{
          t("moment.browse")
        }}</TouchButton>
      </div>
      <div class="home-directory">
        <div class="directory-tabs">
          <TouchButton
            v-for="type in ['room', 'group'] as const"
            :key="type"
            :class="{ selected: navigation.directory === type }"
            :data-testid="'home.' + type"
            :aria-pressed="navigation.directory === type"
            :aria-disabled="navigationBusy || undefined"
            @activate="$emit('directory', type)"
            >{{ t("directory." + type) }}</TouchButton
          >
        </div>
        <div class="room-list">
          <RoomCard
            v-for="r in data.rooms.filter((r) => r.kind === navigation.directory)"
            :key="r.id"
            :room="r"
            compact
            :busy="navigationBusy"
            @open="open('room', $event)"
          />
        </div>
        <p v-if="data.roomError" class="error">{{ t("rooms.loadFailed") }}</p>
        <TouchButton v-if="data.roomError" @activate="reload">{{
          t("retry")
        }}</TouchButton>
      </div>
    </template>
    <template v-else-if="route.page === 'plaza'">
      <header class="root-heading">
        <h1>{{ t("plaza.heading") }}</h1>
      </header>
      <p class="root-subtitle">{{ t("plaza.subtitle") }}</p>
      <TouchButton
        class="search-entry"
        data-testid="plaza.search"
        @activate="open('search')"
        ><img :src="image('SearchIcon')" alt="" />{{
          t("search.placeholder")
        }}</TouchButton
      >
      <div class="plaza-banners">
        <TouchButton
          class="plaza-banner mind-banner"
          data-testid="plaza.mindTest"
          @activate="open('mindTests')"
          ><img :src="image('MindTestIllustration')" alt="" /><strong>{{
            t("mindTest")
          }}</strong></TouchButton
        ><TouchButton
          class="plaza-banner sky-banner"
          data-testid="main.skySecrets"
          @activate="open('skySecrets')"
          ><img :src="image('SkySecretsIllustration')" alt="" /><strong>{{
            t("skySecrets")
          }}</strong></TouchButton
        >
      </div>
      <div class="feed-filters">
        <span class="pill selected">{{ t("feed.plazaForYou") }}</span>
      </div>
      <div class="post-list">
        <MomentCard
          v-for="p in visibleCircleFeed"
          :key="p.id"
          :post="p"
          open-from-background
          @open="open('moment', $event)"
          @profile="open('profile',$event)"
          @photo="photo = $event"
          @notice="$emit('notice', $event)"
          @safety="$emit('safety', $event)"
          @delete="promptDelete"
        />
      </div>
      <div class="list-footer" data-testid="circle.pagination" :aria-busy="listPhase === 'more'">
        <p v-if="listFailure" role="status">{{t(listFailure === 'refresh' ? 'list.refreshFailed' : 'list.loadMoreFailed')}}</p>
        <TouchButton v-if="listFailure === 'refresh'" :disabled="listLocked" data-testid="list.retryRefresh" @activate="refreshList">{{t('retry')}}</TouchButton>
        <span v-if="listPhase === 'more'" role="status"><span class="list-spinner" aria-hidden="true"></span>{{t('list.loadingMore')}}</span>
        <TouchButton v-else-if="circleHasMore" :disabled="listLocked" data-testid="circle.loadMore" @activate="loadMore">{{t(listFailure === 'more' ? 'retry' : 'list.loadMore')}}</TouchButton>
        <p v-else role="status" data-testid="circle.exhausted">{{t(circleFeed.length ? 'list.noMore' : 'feed.circleEmpty')}}</p>
      </div>
    </template>
    <template v-else-if="route.page === 'messages'"
      ><header class="root-heading">
        <h1>{{ t("messages.heading") }}</h1>
      </header>
      <p class="root-subtitle">{{ t("messages.subtitle") }}</p>
      <TouchButton
        class="question-banner"
        data-testid="messages.mindTest"
        :disabled="navigationBusy"
        @activate="open('mindTests')"
        ><span class="question-banner-art" aria-hidden="true">
          <img :src="image('QuestionIllustration')" alt="" />
        </span><span class="question-banner-copy"><strong>{{
          t("question.title")
        }}</strong><span>{{t('question.detail')}}</span></span></TouchButton>
      <div class="feed-filters">
        <span class="pill selected">{{ t("messages.list") }}</span>
      </div>
      <p v-if="listFailure" role="status" class="list-footer">{{t('list.refreshFailed')}} <TouchButton :disabled="listLocked" data-testid="list.retryRefresh" @activate="refreshList">{{t('retry')}}</TouchButton></p>
      <section v-if="data.directError||data.roomChatError" class="messages-load-status" data-testid="messages.loadError"><p role="status">{{t(data.directError?'direct.loadFailed':'chat.loadFailed')}}</p><TouchButton :disabled="busy||navigationBusy" @activate="()=>run(s=>request('bootstrap',{},s))">{{t('retry')}}</TouchButton></section>
      <div v-if="conversations.length" class="conversation-list" data-testid="messages.conversations"><TouchButton v-for="c in conversations" :key="c.id" class="conversation-row" :disabled="navigationBusy||busy" :data-testid="'conversation.'+c.id" @activate="open(c.page,c.id)"><img :src="image(c.avatar)" alt=""/><span class="conversation-copy"><strong>{{c.title}}</strong><span>{{c.preview}}</span></span><span class="conversation-meta"><time>{{conversationTime(c.updatedAt)}}</time><small v-if="c.unread" :aria-label="t('chat.unread',c.unread)" :data-testid="'unread.'+c.id">{{c.unread}}</small></span></TouchButton></div>
      <div v-else-if="!data.directError&&!data.roomChatError" class="empty-panel">
        <img :src="image('EmptyWeather')" alt="" />
        <p>{{ t("messages.empty") }}</p>
      </div></template
    >
    <MeContent v-else-if="route.page === 'me'" :navigation-busy="navigationBusy" @open="$emit('open',$event)" @home="$emit('tab','home')" @photo="photo=$event" @notice="$emit('notice',$event)" @safety="$emit('safety',$event)" @delete="promptDelete"/>
    <PeopleList v-else-if="route.page === 'myFollowing' || route.page === 'myFollowers' || route.page === 'myFriends'"
      ref="peopleList" :kind="route.page" :navigation-busy="navigationBusy" @back="$emit('back')"
      @profile="open('profile',$event)" @scrolling="$emit('scrolling')" />
    <template v-else-if="route.page === 'systemMessages'">
      <PageHeader :title="t('systemMessages.title')" back :busy="navigationBusy" @back="$emit('back')" />
      <section class="system-messages-empty" role="status" data-testid="systemMessages.empty">
        <p>{{ t('systemMessages.empty') }}</p>
      </section>
    </template>
    <template v-else-if="route.page === 'myMoments'">
      <PageHeader
        :title="t('h5.myMoments')"
        back
        :busy="busy || navigationBusy"
        @back="$emit('back')"
      />
      <div class="post-list">
        <MomentCard
          v-for="p in data.posts.filter((p) => p.authorID === data.account!.id)"
          :key="p.id"
          :post="p"
          @open="open('moment', $event)"
          @profile="open('profile',$event)"
          @photo="photo = $event"
          @notice="$emit('notice', $event)"
          @safety="$emit('safety', $event)"
          @delete="promptDelete"
        />
      </div>
      <p
        v-if="!data.posts.some((p) => p.authorID === data.account!.id)"
        class="empty-panel"
      >
        {{ t("home.feed.empty") }}
      </p>
    </template>
    <template v-else-if="['settings','feedback'].includes(route.page)"
      ><PageHeader
        :title="t('settings')"
        back
        :busy="busy || navigationBusy"
        @back="$emit('back')"
      />
      <p class="settings-eyebrow">{{t('settings.comfort')}}</p>
      <div class="settings-design-list">
        <TouchButton v-for="item in [
          {id:'notifications',icon:'SettingsNotifications',label:'settings.notifications'},
          {id:'privacy',icon:'SettingsPrivacy',label:'privacy'},
          {id:'blockedUsers',icon:'SettingsBlocked',label:'settings.blocked'},
          {id:'feedback',icon:'SettingsFeedback',label:'settings.feedback'},
          {id:'terms',icon:'SettingsAgreement',label:'settings.agreement'}
        ]" :key="item.id" class="settings-design-row" :disabled="busy||navigationBusy" :data-testid="item.id==='blockedUsers'?'settings.blocked':'settings.'+item.id" @activate="open(item.id)"><img :src="image(item.icon)" alt=""/><strong>{{t(item.label)}}</strong><img class="settings-chevron" :src="image('SettingsChevron')" alt=""/></TouchButton>
      </div>
      <div class="settings-list settings-language">
        <h2>{{ t("language") }}</h2>
        <TouchButton
          v-for="(label, lang) in languageLabels"
          :key="lang"
          :busy="busy"
          :aria-pressed="data.language === lang"
          :data-testid="'language.' + lang"
          @activate="
            () => run((s) => request('language', { language: lang }, s))
          "
          >{{ label }}
          <span v-if="data.language === lang">✓</span></TouchButton
        >
      </div>
      <div class="settings-bottom"><TouchButton kind="primary gradient"
          data-testid="settings.logout"
          @activate="confirmLogout = true"
          >{{ t("logout") }}</TouchButton
        >
        <TouchButton class="settings-delete" :disabled="busy||navigationBusy" data-testid="settings.delete" @activate="open('deleteAccount')">{{t('settings.delete')}}</TouchButton>
      </div></template
    >
    <template v-else-if="route.page === 'weather'"
      ><PageHeader
        :title="t('mood.nav')"
        back
        :busy="busy || navigationBusy"
        @back="$emit('back')"
      />
      <div class="weather-form">
        <h2>{{ t("mood.title") }}</h2>
        <p>{{ t("mood.subtitle") }}</p>
        <p>{{ t("mood.instruction") }}</p>
        <WeatherGrid v-model="mood" :busy="busy" />
        <p class="weather-footnote">{{ t("mood.reassurance") }}</p>
        <TouchButton
          kind="primary gradient"
          :busy="busy"
          :disabled="!mood"
          data-testid="weather.save"
          @activate="saveWeather"
          >{{ t("weather.save") }}</TouchButton
        >
      </div></template
    >
    <template v-else-if="route.page === 'terms' || route.page === 'privacy'"
      ><PageHeader :title="t(route.page)" back @back="$emit('back')" />
      <article class="legal-document">
        {{ t(route.page + ".body") }}
      </article></template
    >
    <template v-else-if="route.page === 'moment'"
      ><PageHeader
        :title="t('moment.title')"
        back
        :busy="busy || navigationBusy"
        @back="$emit('back')"
      /><template v-if="post"
        ><div
          ref="momentScroll"
          class="moment-scroll"
          @scroll.passive="$emit('scrolling')"
        >
          <MomentCard
            :post="post"
            detail
            @profile="open('profile',$event)"
            @notice="$emit('notice', $event)"
            @safety="$emit('safety', $event)"
            @delete="promptDelete"
            @photo="photo = $event"
          />
          <div class="replies-title">
            <h2>{{ t("moment.support") }}</h2>
            <span>{{ t("moment.replies", post.replies.length) }}</span>
          </div>
          <div class="replies">
            <article v-for="r in post.replies" :key="r.id" class="reply">
              <TouchButton class="reply-profile" :aria-label="r.authorName" :data-testid="'reply.profile.'+r.id" :disabled="busy||navigationBusy" @activate="open('profile',r.authorID)"><img :src="image(r.avatar)" alt="" /></TouchButton>
              <div>
                <strong>{{ r.authorName }}</strong>
                <p>{{ originalText(r.body) }}</p>
              </div>
              <TouchButton v-if="r.authorID!==data.account?.id" class="reply-more" :aria-label="t('moment.more')" :data-testid="'reply.more.'+r.id" @activate="$emit('safety',{kind:'reply',id:r.id,userID:r.authorID,name:r.authorName})"><img :src="image('MomentMore')" alt=""/></TouchButton>
              <TouchButton
                v-else
                class="reply-delete"
                :disabled="busy || navigationBusy || uncertain"
                :aria-label="t('moment.deleteReply')"
                :data-testid="'reply.delete.' + r.id"
                @activate="promptDelete(post!.id, r.id)"
              >{{ t('moment.delete') }}</TouchButton>
            </article>
            <p v-if="!post.replies.length">{{ t("moment.noReplies") }}</p>
          </div>
        </div>
        <form class="reply-editor" @submit.prevent="send">
          <label class="sr-only" for="reply-input">{{
            t("moment.placeholder")
          }}</label
          ><input
            id="reply-input"
            v-model="reply"
            :disabled="busy || navigationBusy"
            :placeholder="t('moment.placeholder')"
            data-testid="moment.reply"
            @input="draft"
          /><TouchButton
            class="chat-send"
            :busy="busy"
            :disabled="!reply.trim() || navigationBusy"
            :aria-label="t('moment.send')"
            data-testid="moment.send"
            @activate="send"
            ><img :src="image('ChatSend')" alt=""
          /></TouchButton></form
      ></template>
      <p v-else class="empty-panel">{{ t("moment.missing") }}</p></template
    >
    <template v-else-if="route.page === 'search' || route.page === 'mindRooms'"
      ><RoomsPage
        ref="roomPage"
        @scrolling="$emit('scrolling')"
        :route="route"
        :navigation="navigation"
        :busy="navigationBusy"
        @back="$emit('back')"
        @open="open('room', $event)"
        @search="$emit('search', $event)"
        @all="$emit('recommend', route.id!, true)"
    /></template>
    <template
      v-else-if="route.page === 'mindTests' || route.page === 'mindQuestions'"
      ><MindPage
        :route="route"
        :busy="navigationBusy"
        @back="$emit('back')"
        @open="(id) => open('mindQuestions', id)"
        @tests="$emit('tests')"
        @recommend="(id, done) => $emit('recommend', id, false, done)"
    /></template>
    <template v-else
      ><PageHeader :title="t('Wemua')" back @back="$emit('back')" />
      <p>{{ t("h5.invalidRoute") }}</p></template
    >
    <TaskStatus
      v-if="!confirmLogout && !deleteTarget"
      :busy="busy"
      :error="error"
      :uncertain="uncertain"
      @cancel="cancel"
      @reload="reload"
    />
    <Teleport to="body"><ScreenTransition kind="sheet">
      <FeedbackSheet v-if="route.page==='feedback'" ref="feedbackSheet" :navigation-busy="navigationBusy" :navigation-error="navigationError" @close="$emit('back')" @scrolling="$emit('scrolling')"/>
    </ScreenTransition></Teleport>
    <ScreenTransition kind="fade">
      <PhotoViewer v-if="photo" :reference="photo" @close="photo=''"/>
    </ScreenTransition>
    <ScreenTransition kind="alert">
      <div v-if="deleteTarget" ref="deleteDialog" class="modal-mask notice-mask" @keydown.esc.stop.prevent="closeDelete">
        <section
          class="notice-dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="moment-delete-title"
          data-testid="moment.deleteDialog"
        >
          <h2 id="moment-delete-title">{{ t(deleteTarget.replyID ? 'moment.deleteReply' : 'moment.deletePost') }}</h2>
          <p v-if="!deleteTarget.replyID">{{ t('moment.deletePostDetails') }}</p>
          <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="checkDeletion" />
          <div class="sheet-actions logout-actions">
            <TouchButton :disabled="busy || uncertain" data-testid="moment.deleteCancel" @activate="closeDelete">{{ t('cancel') }}</TouchButton>
            <TouchButton kind="primary" class="delete-confirm" :busy="busy" :disabled="uncertain" data-testid="moment.deleteConfirm" @activate="confirmDelete">{{ t('moment.delete') }}</TouchButton>
          </div>
        </section>
      </div>
    </ScreenTransition>
    <ScreenTransition kind="alert">
      <div v-if="confirmLogout" ref="logoutDialog" class="modal-mask notice-mask">
      <section class="notice-dialog" role="alertdialog" aria-modal="true">
        <p>{{ t("logout.confirm") }}</p>
        <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="reload"/>
        <div class="sheet-actions logout-actions">
          <TouchButton :disabled="busy" @activate="confirmLogout = false">{{
            t("cancel")
          }}</TouchButton
          ><TouchButton
            kind="primary"
            :busy="busy"
            data-testid="logout.confirm"
            @activate="logout"
            >{{ t("logout") }}</TouchButton
          >
        </div>
      </section>
    </div>
    </ScreenTransition>
  </section>
</template>
