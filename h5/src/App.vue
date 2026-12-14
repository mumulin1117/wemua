<script setup lang="ts">
import { ref, watch, onMounted,onBeforeUnmount } from "vue";
import { request, snapshot, language, t,purchaseSyncError, restoringLanguage, contentTabs, type Tab } from "./services/state";
import { useTask } from "./composables/task";
import { useViewport, reducedMotion } from "./composables/viewport";
import { useSwipeBack } from "./composables/swipeBack";
import FeedbackHost from "./components/FeedbackHost.vue";
import TaskStatus from "./components/TaskStatus.vue";
import ScreenTransition, { type MotionKind } from "./components/ScreenTransition.vue";
import AuthFlow from "./components/AuthFlow.vue";
import MainApp from "./components/MainApp.vue";
import TabSkeleton from "./components/TabSkeleton.vue";
import AccountRemovalPage from './components/AccountRemovalPage.vue';
import TouchButton from "./components/TouchButton.vue";
useViewport();
const { busy, error, uncertain, run } = useTask();
const restoringPage = ref<Tab | "moment">();
let initialSkeleton: {tab: Tab; startedAt: number} | undefined;
function bootstrap() {
  return run(async signal => {
    const deadline = performance.now() + 150;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // 每个新 WKWebView 都有独立的临时会话。这里只记本窗口是否已启动，不存账号或路由。
    let appLaunch = true;
    try {
      appLaunch = sessionStorage.getItem("wemua.window.ready") !== "1";
    } catch {
      // Web 存储不可用时，新窗口仍走正常启动流程。
    }
    try {
      await request("bootstrap", { appLaunch }, signal, (page, preferredLanguage) => {
        if (signal.aborted) return;
        restoringLanguage.value = preferredLanguage;
        const tab = contentTabs.find(key => key === page);
        if (!tab && page !== "moment") return;
        timer = setTimeout(() => {
          if (signal.aborted || snapshot.value) return;
          if (tab) initialSkeleton = {tab, startedAt: performance.now()};
          restoringPage.value = tab ?? "moment";
        }, Math.max(0, deadline - performance.now()));
      });
      if (!signal.aborted) {
        try { sessionStorage.setItem("wemua.window.ready", "1"); }
        catch { /* 临时标记写入失败不影响已完成的启动。 */ }
      }
    } finally {
      clearTimeout(timer);
      if (!snapshot.value?.account) initialSkeleton = undefined;
      restoringPage.value = undefined;
      restoringLanguage.value = undefined;
    }
  }, "inline");
}
const viewport = ref<HTMLElement>();
useSwipeBack(viewport);
let sessionFade: Animation | undefined;
// 会话边界立即卸载旧账号页面，只给新内容淡入。
watch(
  () => {
    const state = snapshot.value;
    if (!state) return 'boot';
    return state.ownershipRemoval?.operationID ?? state.account?.id ?? 'auth';
  },
  (_, previous) => {
    sessionFade?.cancel();
    if (previous !== 'boot' && !reducedMotion.value) {
      sessionFade = viewport.value?.animate([{ opacity: 0.65 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
    }
  },
  { flush: 'post' },
);
watch(reducedMotion, reduced => { if (reduced) sessionFade?.cancel(); });
onBeforeUnmount(() => sessionFade?.cancel());
const page = ref("welcome");
const authOrder = ["welcome", "login", "form", "code", "verified", "profile", "weather"];
const authMotion = ref<MotionKind>('none');
function showAuth(target: string) {
  if (page.value === target) return;
  authMotion.value = authOrder.indexOf(target) < authOrder.indexOf(page.value) ? 'pop' : 'push';
  page.value = target;
}
const authNavigationPending = ref(false);
watch(
  () => snapshot.value?.route,
  (value) => {
    // 注册暂停的临时欢迎路由不能抢先销毁正在完成登录跳转的页面。
    if (value === "welcome" && authNavigationPending.value) return;
    if (value && value !== "account") showAuth(value);
  },
);
const purchaseRefresh=new AbortController();let refreshing=false,again=false;
async function refreshPurchases(){
 if(refreshing){again=true;return;}refreshing=true;
 try{do{again=false;const owner=snapshot.value?.account?.id;if(!owner||purchaseRefresh.signal.aborted)break;
  try{await request('purchase.observe',{},purchaseRefresh.signal);if(snapshot.value?.account?.id===owner)purchaseSyncError.value=snapshot.value.purchasesError?'purchase.loadFailed':'';}
  catch{if(!purchaseRefresh.signal.aborted&&snapshot.value?.account?.id===owner)purchaseSyncError.value='purchase.loadFailed';}
 }while(again&&!purchaseRefresh.signal.aborted);}finally{refreshing=false;}
}
watch(()=>snapshot.value?.account?.id,(_, previous)=>{
  purchaseSyncError.value='';
  if (previous) initialSkeleton = undefined;
}, {flush:"sync"});
onMounted(() => {window.addEventListener('wemua-purchases',refreshPurchases);void bootstrap();});
onBeforeUnmount(()=>{purchaseRefresh.abort();window.removeEventListener('wemua-purchases',refreshPurchases);});
</script>
<template>
  <main
    ref="viewport"
    class="app-viewport"
    :lang="language"
    :class="{ thai: language === 'th' }"
    :data-startup-ready="Boolean(snapshot || restoringPage || error)"
  >
    <div v-if="!snapshot" class="boot-state">
      <TabSkeleton v-if="restoringPage && restoringPage !== 'moment'" :tab="restoringPage" :started-at="initialSkeleton?.startedAt" />
      <section v-else-if="restoringPage === 'moment'" class="restore-placeholder restore-moment"
        role="status" aria-busy="true" :aria-label="t('feedback.loading')">
        <div class="restore-row" aria-hidden="true">
          <i></i><div><b></b><span></span></div>
        </div>
      </section>
      <h1 v-else>Wemua</h1>
      <TaskStatus :busy="busy && !restoringPage" :error="error" :uncertain="uncertain" @reload="bootstrap" />
      <TouchButton
        v-if="!busy"
        kind="primary"
        @activate="bootstrap"
        >{{ t("retry") }}</TouchButton
      >
    </div>
    <AccountRemovalPage v-else-if="snapshot.ownershipRemoval" :key="snapshot.ownershipRemoval.operationID"/>
    <MainApp v-else-if="snapshot.account" :key="snapshot.account.id" :initial-skeleton="initialSkeleton" />
    <ScreenTransition v-else :kind="authMotion">
      <div :key="page" class="auth-stage">
        <AuthFlow
          :page="page"
          @navigate="showAuth"
          @navigation-pending="authNavigationPending = $event"
        />
      </div>
    </ScreenTransition>
    <FeedbackHost />
  </main>
</template>
