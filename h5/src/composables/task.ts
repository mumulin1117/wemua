import { onScopeDispose, ref, watch } from "vue";
import { clearToast, loadingTasks, showToast } from "../services/feedback";
import { BridgeError } from "../services/bridge";
export function useTask(options: { mutation?: boolean; errorToastKey?: string } = {}) {
  const busy = ref(false),
    error = ref(""),
    uncertain = ref(false);
  const feedbackSource = Symbol("task");
  watch(
    error,
    (value) => {
      if (value) showToast(options.errorToastKey ?? value, "error", feedbackSource);
      else clearToast(feedbackSource);
    },
    { flush: "sync" },
  );
  let controller: AbortController | undefined,
    disposed = false;
  async function run<T>(
    action: (signal: AbortSignal, hideLoading: () => void) => Promise<T>,
    feedback: "center" | "inline" = "center",
  ): Promise<T | undefined> {
    if (busy.value || disposed) return;
    const active = new AbortController();
    controller = active;
    busy.value = true;
    if (feedback === "center") loadingTasks.add(feedbackSource);
    error.value = "";
    uncertain.value = false;
    const hideLoading = () => {
      if (controller === active) loadingTasks.delete(feedbackSource);
    };
    try {
      return await action(active.signal, hideLoading);
    } catch (e) {
      if (
        !disposed &&
        controller === active &&
        !(e instanceof DOMException && e.name === "AbortError")
      ) {
        error.value = e instanceof BridgeError ? e.key : "save.failed";
        uncertain.value = e instanceof BridgeError && e.uncertain;
      }
    } finally {
      if (controller === active) {
        hideLoading();
        if (!disposed) busy.value = false;
        controller = undefined;
      }
    }
  }
  function cancel(stage: "unknown" | "beforeDispatch" = "unknown") {
    const pending = !!controller;
    controller?.abort();
    controller = undefined;
    busy.value = false;
    loadingTasks.delete(feedbackSource);
    if (!disposed && pending && stage !== "beforeDispatch") {
      error.value =
        options.mutation === false ? "h5.readCancelled" : "h5.uncertain";
      uncertain.value = options.mutation !== false;
    }
  }
  onScopeDispose(() => {
    disposed = true;
    cancel();
    loadingTasks.delete(feedbackSource);
    clearToast(feedbackSource);
  });
  return { busy, error, uncertain, run, cancel };
}
