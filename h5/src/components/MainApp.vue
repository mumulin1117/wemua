<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import {
  snapshot,
  navigationRefresh,
  request,
  t,
  image,
  type Tab,
  contentTabs,
  type Route,
  type Navigation,
  type SafetySubject,
} from "../services/state";
import { useTask } from "../composables/task";
import ScreenTransition, { type MotionKind } from './ScreenTransition.vue';
import TouchButton from "./TouchButton.vue";
import TaskStatus from "./TaskStatus.vue";
import MainPage from "./MainPage.vue";
import TabSkeleton from "./TabSkeleton.vue";
import RoomChatPage from './RoomChatPage.vue';
import ProfilePage from './ProfilePage.vue';
import ProfileEditPage from './ProfileEditPage.vue';
import NotificationSettingsPage from './NotificationSettingsPage.vue';
import VideoPreviewPage from './VideoPreviewPage.vue';
import SkySecretsPage from './SkySecretsPage.vue';
import WalletPage from './WalletPage.vue';
import DirectChatPage from './DirectChatPage.vue';
import ComposePage from "./ComposePage.vue";
import AccountRemovalPage from './AccountRemovalPage.vue';
import SafetyPage from './SafetyPage.vue';
import SafetyActions from './SafetyActions.vue';
import { requestID } from '../services/bridge';
import { showToast } from "../services/feedback";
import { boundedScrollOffsets, maxNavigationDepth } from "../business/rules";
const props = defineProps<{ initialSkeleton?: {tab: Tab; startedAt: number} }>();
const { busy, error, uncertain, run, cancel } = useTask();
const initial = snapshot.value!.navigation;
const nav = ref<Navigation>(
  initial ?? {
    selectedTab: "home",
    directory: "room",
    feed: "forYou",
    stacks: {},
    offsets: {},
    search: {},
  },
);
const route = computed(
  () =>
    nav.value.stacks[nav.value.selectedTab]?.at(-1) ?? {
      page: nav.value.selectedTab,
    },
);
// 当前账号的每个根页各展示一次。先标记已进入，快速切走再返回也不会重播。
const visitedTabs = new Set<Tab>();
const skeleton = ref<{tab: Tab; startedAt: number}>();
const rootTab = computed(() => nav.value.stacks[nav.value.selectedTab]?.length ? undefined : nav.value.selectedTab);
watch(rootTab, (tab, _, onCleanup) => {
  skeleton.value = undefined;
  if (!tab || visitedTabs.has(tab)) return;
  visitedTabs.add(tab);
  const now = performance.now();
  const startedAt = props.initialSkeleton?.tab === tab ? props.initialSkeleton.startedAt : now;
  const remaining = 1000 - (now - startedAt);
  if (remaining <= 0) return;
  skeleton.value = {tab, startedAt};
  const timer = setTimeout(() => { skeleton.value = undefined; }, remaining);
  onCleanup(() => clearTimeout(timer));
}, {immediate: true});
const pageKey = computed(
  () =>
    nav.value.selectedTab +
    ":" +
    route.value.page +
    ":" +
    (route.value.id ?? "") +
    ":" +
    String(route.value.all ?? false),
);
const routeKey = computed(() =>
  route.value.page === "home"
    ? `${pageKey.value}:${nav.value.directory}:${nav.value.feed}`
    : pageKey.value,
);
const mainPageKey = computed(() => {
  if (route.value.page === "home") return `${pageKey.value}:${nav.value.feed}`;
  return route.value.page === "feedback"
    ? pageKey.value.replace(":feedback:", ":settings:")
    : pageKey.value;
});
// Settings 与反馈共用底页；筛选和分页只更新内容，不触发整页转场。
const screenKey = computed(() => {
  const r = route.value;
  const page = r.page === 'feedback' ? 'settings' : r.page;
  return [nav.value.selectedTab, page, r.id ?? ''].join(':');
});
const motion = ref<MotionKind>('none');
const startVideoPreview = ref(false);
function applyNavigation(next: Navigation, startPreview = false) {
  const previous = nav.value;
  const before = previous.stacks[previous.selectedTab] ?? [];
  const after = next.stacks[next.selectedTab] ?? [];
  if (before.at(-1)?.page === 'compose' && after.at(-1)?.page !== 'compose') motion.value = 'dismiss';
  else if (after.at(-1)?.page === 'compose' && before.at(-1)?.page !== 'compose') motion.value = 'present';
  else if (previous.selectedTab !== next.selectedTab) motion.value = 'none';
  else if (after.length < before.length) motion.value = 'pop';
  else motion.value = 'push';
  startVideoPreview.value = startPreview;
  nav.value = next;
}
const view = ref<InstanceType<typeof MainPage>>(),
  notice = ref("");
const safetyView=ref<InstanceType<typeof SafetyPage>>(),subject=ref<SafetySubject>();
const removalView=ref<InstanceType<typeof AccountRemovalPage>>();
const chatView=ref<InstanceType<typeof RoomChatPage>>();
const profileView=ref<InstanceType<typeof ProfilePage>>();
const editView=ref<InstanceType<typeof ProfileEditPage>>();
const notificationView=ref<InstanceType<typeof NotificationSettingsPage>>();
const directView=ref<InstanceType<typeof DirectChatPage>>();
const skyView=ref<InstanceType<typeof SkySecretsPage>>();
const walletView=ref<InstanceType<typeof WalletPage>>();
watch(notice, (key) => {
  if (!key) return;
  showToast(key, "info");
  notice.value = "";
});
function activeView(){return notificationView.value??editView.value??walletView.value??skyView.value??directView.value??profileView.value??chatView.value??removalView.value??safetyView.value??view.value;}
function reportRoom(roomID: string) {
  return open({page: 'report', id: requestID().toUpperCase(), targetKind: 'room', targetID: roomID});
}
async function report(){
  const target=subject.value;if(!target)return;
  const navigate = route.value.page === 'video' ? replace : open;
  const saved=await navigate({page:'report',id:requestID().toUpperCase(),targetKind:target.kind,targetID:target.id});
  if(saved)subject.value=undefined;
}
function copy() {
  return structuredClone(JSON.parse(JSON.stringify(nav.value))) as Navigation;
}
function navigationAfterScroll(action?: (next: Navigation) => void) {
  const next = copy();
  const key = routeKey.value;
  // 将刚离开的页面放在缓存末尾，保留筛选或下拉刷新对位置的显式重置。
  delete next.offsets[key];
  next.offsets[key] = activeView()?.scrollTop() ?? 0;
  action?.(next);
  next.offsets = boundedScrollOffsets(next);
  return next;
}
async function change(
  action: (n: Navigation) => void,
  { feedback = "center", preserveScroll = false, startPreview = false }: {
    feedback?: "center" | "inline";
    preserveScroll?: boolean;
    startPreview?: boolean;
  } = {},
) {
  clearTimeout(scrollTimer);
  return run(async (signal) => {
    await searchWrites;
    if ((await view.value?.flushReplyDraft()) === false) return false;
    if ((await chatView.value?.flushDraft()) === false) return false;
    if ((await directView.value?.flushDraft()) === false) return false;
    const next = navigationAfterScroll(action);
    await request("navigation.save", next, signal);
    if (signal.aborted) return false;
    applyNavigation(next, startPreview);
    await nextTick();
    const offset = nav.value.offsets[routeKey.value] ?? 0;
    if (preserveScroll) {
      // 用户在等待保存时仍可滚动，保留列表更新后的实际位置。
      if (activeView()?.scrollTop() !== offset) scrolling();
    } else {
      activeView()?.restore(offset);
    }
    return true;
  }, feedback);
}
function open(r: Route) {
  return change((n) => {
    const stack = n.stacks[n.selectedTab] ?? [];
    if (stack.at(-1)?.page === r.page && stack.at(-1)?.id === r.id) return;
    n.stacks[n.selectedTab] = [...stack, r].slice(-maxNavigationDepth);
  }, { startPreview: r.page === 'video' });
}
function back() {
  return change((n) => {
    n.stacks[n.selectedTab]?.pop();
  });
}
async function leaveVideo(offline: boolean) {
  const owner = snapshot.value?.account?.id;
  if (!owner || route.value.page !== 'video') return;
  const saved = await back();
  if (offline && saved && snapshot.value?.account?.id === owner)
    showToast('video.ui.offline', 'info');
}
function replace(r:Route){return change(n=>{const stack=n.stacks[n.selectedTab]??[];let existing=-1;for(let i=stack.length-1;i>=0;i--)if(stack[i]!.page===r.page&&stack[i]!.id===r.id){existing=i;break;}n.stacks[n.selectedTab]=existing>=0?stack.slice(0,existing+1):[...stack.slice(0,-1),r];});}
function tab(tab: Tab) {
  return change((n) => (n.selectedTab = tab));
}
function replaceList() {
  return change((n) => {
    n.stacks[n.selectedTab] = [{ page: "mindTests" }];
  });
}
async function recommend(
  id: string,
  all = false,
  done?: (saved: boolean) => void,
) {
  const saved = await change((n) => {
    n.stacks[n.selectedTab] = [
      { page: "mindTests" },
      { page: "mindRooms", id, all },
    ];
  });
  done?.(saved === true);
}
async function update(values: Partial<Navigation>, complete?: (saved: boolean) => void, feedback: "center" | "inline" = "center") {
  // 刷新和翻页已经在列表中显示进度，包括最后的分页状态保存。
  const saved = await change(next => Object.assign(next, values), { feedback });
  complete?.(saved === true);
}
const changingDirectory = ref(false);
async function changeDirectory(directory: Navigation["directory"]) {
  if (busy.value || route.value.page !== "home" || nav.value.directory === directory) return;
  changingDirectory.value = true;
  try {
    await change(next => {
      const offset = next.offsets[routeKey.value] ?? 0;
      const destination = `${pageKey.value}:${directory}:${next.feed}`;
      delete next.offsets[destination];
      next.offsets[destination] = offset;
      next.directory = directory;
    }, { feedback: "inline", preserveScroll: true });
  } finally {
    changingDirectory.value = false;
  }
}
let searchWrites = Promise.resolve();
function search(q: string) {
  if (busy.value) return;
  nav.value.search[nav.value.selectedTab] = q;
  const next = copy();
  searchWrites = searchWrites
    .then(() => request("navigation.save", next))
    .then(() => {})
    .catch(() => {
      error.value = "save.failed";
    });
}
// 后台保存只更新同一页面的位置，迟到的回执不能覆盖新的页面或搜索条件。
function save() {
  if (!snapshot.value?.account || busy.value || subject.value || route.value.page === "report" || route.value.page === "compose")
    return;
  if (route.value.page === 'moment' && !snapshot.value.posts.some(post => post.id === route.value.id)) return;
  const source = nav.value;
  const next = navigationAfterScroll();
  void request("navigation.save", next).then(() => {
    if (nav.value === source) source.offsets = next.offsets;
  }).catch(() => {});
}
window.addEventListener("pagehide", save);
let scrollTimer: ReturnType<typeof setTimeout> | undefined;
function scrolling() {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(save, 200);
}
watch(navigationRefresh, update => {
  if (!snapshot.value?.navigation) return;
  const next = structuredClone(snapshot.value.navigation);
  if (update?.afterBlock) {
    // 保存已确认，立即替换旧内容，避免退场动画继续显示已屏蔽的页面。
    clearTimeout(scrollTimer);
    subject.value = undefined;
    motion.value = 'none';
    startVideoPreview.value = false;
    const previousScreen = screenKey.value;
    nav.value = next;
    const destination = routeKey.value;
    if (previousScreen !== screenKey.value) {
      void nextTick(() => {
        if (routeKey.value === destination) activeView()?.restore(next.offsets[destination] ?? 0);
      });
    }
    return;
  }
  const returning = route.value.page === 'report' || (
    route.value.page === 'moment' && !snapshot.value.posts.some(post => post.id === route.value.id)
  );
  const previousScreen = screenKey.value;
  applyNavigation(next);
  if (returning && previousScreen !== screenKey.value) {
    clearTimeout(scrollTimer);
    const destination = routeKey.value;
    void nextTick(() => {
      if (routeKey.value === destination) activeView()?.restore(next.offsets[destination] ?? 0);
    });
  }
});
onBeforeUnmount(() => {
  clearTimeout(scrollTimer);
  window.removeEventListener("pagehide", save);
});
</script>
<template>
  <ScreenTransition :kind="motion">
  <div :key="screenKey" class="main-app" :class="{'changing-home-directory':changingDirectory}">
    <ComposePage v-if="route.page === 'compose'" :key="routeKey" />
    <ProfileEditPage v-else-if="route.page==='profileEdit'" ref="editView" :key="routeKey" :navigation-busy="busy" @back="back" @scrolling="scrolling"/>
    <NotificationSettingsPage v-else-if="route.page==='notifications'" ref="notificationView" :key="routeKey" :navigation-busy="busy" @back="back" @scrolling="scrolling"/>
    <WalletPage v-else-if="route.page==='wallet'" ref="walletView" :key="routeKey" :navigation-busy="busy" @back="back" @scrolling="scrolling"/>
    <SkySecretsPage v-else-if="route.page.startsWith('sky')" ref="skyView" :key="routeKey" :route="route" :navigation-busy="busy" @back="back" @open="open" @replace="replace" @scrolling="scrolling"/>
    <AccountRemovalPage v-else-if="route.page==='deleteAccount'" ref="removalView" :navigation-busy="busy" @back="back" @scrolling="scrolling"/>
    <RoomChatPage v-else-if="route.page==='room'" ref="chatView" @report-room="reportRoom" :key="routeKey" :route="route" :navigation-busy="busy" @back="back" @scrolling="scrolling" @notice="notice=$event" @open="open"/>
    <DirectChatPage v-else-if="route.page==='direct'" ref="directView" :key="routeKey" :route="route" :navigation-busy="busy" :obscured="!!subject||!!notice" @back="back" @open="open" @scrolling="scrolling" @notice="notice=$event" @safety="subject=$event"/>
    <ProfilePage v-else-if="route.page==='profile'" ref="profileView" :key="routeKey" :route="route" :navigation-busy="busy" @back="back" @open="open" @scrolling="scrolling" @safety="subject=$event" @notice="notice=$event"/>
    <VideoPreviewPage v-else-if="route.page==='video'" :key="routeKey" :route="route" :navigation-busy="busy" :obscured="!!subject||!!notice" :start-preview-on-entry="startVideoPreview" @back="leaveVideo" @safety="subject=$event"/>
    <SafetyPage v-else-if="['report','blockedUsers'].includes(route.page)" ref="safetyView" :key="routeKey" :route="route" :navigation-busy="busy" @back="back" @scrolling="scrolling"/>
    <MainPage
      v-else
      ref="view"
      :inert="!!skeleton"
      :class="{ 'tab-preparing': !!skeleton }"
      :key="mainPageKey"
      :route="route"
      :route-key="routeKey"
      :navigation="nav"
      :navigation-busy="busy"
      :navigation-error="error"
      @open="open"
      @back="back"
      @tab="tab"
      @directory="changeDirectory"
      @update="update"
      @search="search"
      @notice="notice = $event"
      @safety="subject=$event"
      @tests="replaceList"
      @recommend="recommend"
      @scrolling="scrolling"
    />
    <TabSkeleton v-if="skeleton" :key="skeleton.tab" :tab="skeleton.tab" :started-at="skeleton.startedAt" :home-page="view?.$el" />
    <div v-if="uncertain && !busy" class="navigation-status">
      <TaskStatus
        :busy="busy"
        :error="error"
        :uncertain="uncertain"
        @cancel="cancel"
        @reload="() => run((s) => request('bootstrap', {}, s))"
      />
    </div>
    <nav
      v-if="!nav.stacks[nav.selectedTab]?.length"
      class="tabbar"
      :aria-label="t('h5.navigation')"
    >
      <template v-for="(tabID, index) in contentTabs" :key="tabID"
        ><TouchButton
          v-if="index === 2"
          class="compose-action"
          :disabled="busy"
          :aria-label="t('compose')"
          data-testid="main.compose"
          @activate="open({ page: 'compose' })"
          ><span aria-hidden="true">＋</span></TouchButton
        ><TouchButton
          class="tab"
          :disabled="busy"
          :aria-label="t('tab.' + tabID)"
          :aria-current="nav.selectedTab === tabID ? 'page' : undefined"
          :data-testid="'tab.' + tabID"
          @activate="tab(tabID)"
          ><img
            :src="
              image(
                'Tab' +
                  {
                    home: 'Home',
                    plaza: 'Plaza',
                    messages: 'Messages',
                    me: 'Me',
                  }[tabID] +
                  (nav.selectedTab === tabID ? 'On' : 'Off'),
              )
            "
            alt="" /></TouchButton
      ></template>
    </nav>
  </div>
  </ScreenTransition>
  <ScreenTransition kind="sheet">
    <SafetyActions v-if="subject" :subject="subject" :navigation-busy="busy" :navigation-error="error" :navigation-uncertain="uncertain" @close="subject=undefined" @report="report" @navigation-cancel="cancel" @navigation-reload="()=>run(s=>request('bootstrap',{},s))"/>
  </ScreenTransition>
</template>
