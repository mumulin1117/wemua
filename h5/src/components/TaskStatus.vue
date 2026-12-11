<script setup lang="ts">
import { onScopeDispose, watch } from "vue";
import { t } from "../services/state";
import { clearToast, loadingTasks, showToast } from "../services/feedback";
import TouchButton from "./TouchButton.vue";

const props = defineProps<{
  busy: boolean;
  error: string;
  uncertain?: boolean;
}>();
defineEmits<{ cancel: []; reload: [] }>();
const source = Symbol("task-status");
watch(
  () => props.busy,
  (busy) => {
    if (busy) loadingTasks.add(source);
    else loadingTasks.delete(source);
  },
  { immediate: true },
);
watch(
  () => props.error,
  (error) => {
    if (error) showToast(error, "error", source);
    else clearToast(source);
  },
  { immediate: true },
);
onScopeDispose(() => {
  loadingTasks.delete(source);
  clearToast(source);
});
</script>
<template>
  <!-- 未知写入结果需要显式重读，入口留在原页面，提示卡内没有按钮。 -->
  <TouchButton v-if="uncertain && !busy" @activate="$emit('reload')">{{
    t("feedback.checkSaved")
  }}</TouchButton>
</template>
