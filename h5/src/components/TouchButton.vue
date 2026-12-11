<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
const props = withDefaults(
  defineProps<{ disabled?: boolean; busy?: boolean; kind?: string }>(),
  { kind: "plain" },
);
const emit = defineEmits<{ activate: [] }>();
const button = ref<HTMLButtonElement>(),
  pressed = ref(false);
let pointer: number | undefined,
  captureAcquired = false,
  start = { x: 0, y: 0 },
  moved = false;
function clear() {
  window.removeEventListener("pointerup", up, true);
  window.removeEventListener("pointermove", move, true);
  window.removeEventListener("pointercancel", cancelled, true);
  window.removeEventListener("blur", clear);
  pressed.value = false;
  const id = pointer;
  pointer = undefined;
  captureAcquired = false;
  if (id !== undefined) {
    try {
      if (button.value?.hasPointerCapture(id))
        button.value.releasePointerCapture(id);
    } catch {
      /* The native pointer may already have ended. Local cleanup still completes. */
    }
  }
}
function cancelled(e: PointerEvent) {
  if (e.pointerId === pointer) clear();
}
function down(e: PointerEvent) {
  if (props.disabled || props.busy || !e.isPrimary || e.button !== 0) return;
  // Keep the editable focused until pointerup. WebKit focusing this button on
  // pointerdown can dismiss the keyboard and move its own hit target mid-tap.
  if (
    document.activeElement?.matches('input,textarea,[contenteditable="true"]')
  )
    e.preventDefault();
  clear();
  pointer = e.pointerId;
  start = { x: e.clientX, y: e.clientY };
  moved = false;
  pressed.value = true;
  try {
    button.value?.setPointerCapture(e.pointerId);
    captureAcquired = button.value?.hasPointerCapture(e.pointerId) ?? false;
  } catch {
    /* Window tracking below also covers a short native tap whose capture is unavailable. */
  }
  // Observe the complete gesture even when WebKit retargets an event outside the button.
  window.addEventListener("pointerup", up, true);
  window.addEventListener("pointermove", move, true);
  window.addEventListener("pointercancel", cancelled, true);
  window.addEventListener("blur", clear);
}
function move(e: PointerEvent) {
  if (e.pointerId !== pointer) return;
  if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) {
    moved = true;
    pressed.value = false;
  }
}
function up(e: PointerEvent) {
  if (e.pointerId !== pointer) return;
  const b = button.value!.getBoundingClientRect();
  // If capture was actually acquired, an explicit release before pointerup is
  // cancellation even if WebKit queues lostpointercapture until after this event.
  // A pointer that could not acquire capture remains covered by window tracking.
  let stillCaptured = true;
  if (captureAcquired) {
    try {
      stillCaptured = button.value!.hasPointerCapture(e.pointerId);
    } catch {
      stillCaptured = false;
    }
  }
  const activate =
    stillCaptured &&
    !moved &&
    !props.disabled &&
    !props.busy &&
    e.clientX >= b.left &&
    e.clientX <= b.right &&
    e.clientY >= b.top &&
    e.clientY <= b.bottom;
  clear();
  if (activate) emit("activate");
}
function click(e: MouseEvent) {
  e.preventDefault();
  if (e.detail === 0 && !props.disabled && !props.busy) emit("activate");
}
onBeforeUnmount(clear);
</script>
<template>
  <button
    ref="button"
    :id="$attrs['data-testid'] as string | undefined"
    type="button"
    :disabled="disabled || busy"
    :aria-busy="busy"
    :class="['touch-button', kind, { pressed }]"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="up"
    @pointercancel="cancelled"
    @lostpointercapture="cancelled"
    @click="click"
  >
    <slot />
  </button>
</template>
