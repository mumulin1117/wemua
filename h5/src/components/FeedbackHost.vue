<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { language, snapshot, t } from "../services/state";
import { clearToast, loadingDelayMs, loadingTasks, toast } from "../services/feedback";

const showLoading = ref(false);
let loadingTimer: ReturnType<typeof setTimeout> | undefined;
watch(
  () => loadingTasks.size,
  (count) => {
    clearTimeout(loadingTimer);
    if (!count) {
      showLoading.value = false;
      return;
    }
    // 快速本地读写不闪屏，多个任务共用一个加载提示。
    loadingTimer = setTimeout(() => {
      showLoading.value = true;
    }, loadingDelayMs);
  },
  { immediate: true },
);
watch(
  () => snapshot.value?.account?.id,
  () => clearToast(),
  { flush: "sync" },
);
function clearPageToast() {
  clearToast();
}
function clearHiddenToast() {
  if (document.hidden) clearToast();
}
onMounted(() => {
  document.addEventListener("visibilitychange", clearHiddenToast);
  window.addEventListener("pagehide", clearPageToast);
});
onBeforeUnmount(() => {
  document.removeEventListener("visibilitychange", clearHiddenToast);
  window.removeEventListener("pagehide", clearPageToast);
  clearTimeout(loadingTimer);
  clearToast();
});
</script>
<template>
  <Teleport to="body">
    <div
      v-if="toast || showLoading"
      class="feedback-host"
      data-feedback-host
      :class="{ 'feedback-loading': !toast, thai: language === 'th' }"
      :lang="language"
    >
      <section
        class="feedback-card"
        :class="toast?.kind"
        :role="toast?.kind === 'error' ? 'alert' : 'status'"
        aria-atomic="true"
        :data-testid="toast ? 'feedback.toast' : 'feedback.loading'"
      >
        <span v-if="!toast" class="feedback-spinner" aria-hidden="true"></span>
        <span
          v-else-if="toast.kind === 'success'"
          class="feedback-icon"
          aria-hidden="true"
          >✓</span
        >
        <span
          v-else-if="toast.kind === 'error'"
          class="feedback-icon"
          aria-hidden="true"
          >×</span
        >
        <p :data-testid="toast?.kind === 'error' ? 'task.error' : undefined">
          {{ t(toast?.key ?? "feedback.loading") }}
        </p>
      </section>
    </div>
  </Teleport>
</template>
