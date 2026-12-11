import { reactive, shallowRef } from "vue";

export type ToastKind = "success" | "error" | "info";
export const loadingDelayMs = 150;
export const loadingTasks = reactive(new Set<symbol>());
export const toast = shallowRef<{
  key: string;
  kind: ToastKind;
  source?: symbol;
}>();
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function clearToast(source?: symbol) {
  if (source && toast.value?.source !== source) return;
  clearTimeout(toastTimer);
  toastTimer = undefined;
  toast.value = undefined;
}

// 新提示替换旧提示，旧定时器不能误关新提示。
export function showToast(key: string, kind: ToastKind, source?: symbol) {
  clearToast();
  toast.value = { key, kind, source };
  toastTimer = setTimeout(clearToast, 2000);
}
