<script setup lang="ts">
import { ref, nextTick, onMounted, onBeforeUnmount } from "vue";
import { expressions } from "../business/roomExpressions";
import { VapPlayer } from "../services/vapPlayer";
import { t, image } from "../services/state";
import { useModalIsolation } from "../composables/modalIsolation";
import TouchButton from "./TouchButton.vue";
const props = defineProps<{ emojiID: string }>(),
  emit = defineEmits<{ close: [] }>();
const item = expressions.find((e) => e.id === props.emojiID),
  root = ref<HTMLElement>(),
  canvas = ref<HTMLCanvasElement>();
const failed = ref(false),
  playing = ref(false),
  reduced = ref(false);
const canvasGeneration = ref(0);
const posterAttempt = ref(0),
  posterFailed = ref(false);
const poster = ref<HTMLImageElement>();
function settledPoster() {
  void nextTick().then(() => {
    const element = poster.value;
    if (active && element?.complete) {
      posterFailed.value = element.naturalWidth === 0;
    }
  });
}
function posterEvent(event: Event, broken: boolean) {
  const element = event.currentTarget as HTMLImageElement;
  if (
    !active ||
    !element.isConnected ||
    Number(element.dataset.attempt) !== posterAttempt.value
  )
    return;
  posterFailed.value = broken;
}
function retry() {
  posterFailed.value = false;
  posterAttempt.value++;
  settledPoster();
  if (!reduced.value) void play();
}
useModalIsolation(root);
let player: VapPlayer | undefined,
  active = true,
  sequence = 0;
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
function stop() {
  sequence++;
  player?.dispose();
  player = undefined;
  playing.value = false;
}
async function play() {
  stop();
  failed.value = false;
  if (!active || !item || reduced.value) return;
  const seq = sequence;
  // Disposed WebGL contexts stay lost. Retry owns a fresh canvas/decoder,
  // including when the initial shader or local video load failed.
  canvasGeneration.value++;
  await nextTick();
  if (!active || seq !== sequence || !canvas.value) return;
  try {
    player = new VapPlayer(
      canvas.value,
      item.info,
      item.video,
      () => {
        if (active) emit("close");
      },
      () => {
        if (active) {
          failed.value = true;
          stop();
        }
      },
    );
    await player.play();
    if (active && seq === sequence) {
      playing.value = true;
    }
  } catch {
    if (active && seq === sequence) {
      failed.value = true;
      stop();
    }
  }
}
function change() {
  reduced.value = motion.matches;
  if (reduced.value) {
    posterFailed.value = false;
    stop();
    settledPoster();
  } else void play();
}
function leave() {
  stop();
  emit("close");
}
function visibility() {
  if (document.hidden) leave();
}
onMounted(() => {
  (document.activeElement as HTMLElement)?.blur();
  motion.addEventListener("change", change);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pagehide", leave);
  change();
});
onBeforeUnmount(() => {
  active = false;
  stop();
  motion.removeEventListener("change", change);
  document.removeEventListener("visibilitychange", visibility);
  window.removeEventListener("pagehide", leave);
});
</script>
<template>
  <div
    ref="root"
    class="modal-mask expression-playback"
    role="dialog"
    aria-modal="true"
    :aria-label="t('expression.label')"
    data-testid="expression.playback"
    @keydown.esc="leave"
  >
    <TouchButton
      class="image-close"
      :aria-label="t('close')"
      data-testid="expression.close"
      @activate="leave"
      ><img :src="image('ChatTrayClose')" alt=""
    /></TouchButton>
    <div class="expression-stage">
      <img
        v-if="item && !playing"
        ref="poster"
        :key="posterAttempt"
        :data-attempt="posterAttempt"
        :src="item.poster + (posterAttempt ? '?retry=' + posterAttempt : '')"
        class="expression-poster"
        :alt="t(item.id)"
        @load="posterEvent($event, false)"
        @error="posterEvent($event, true)"
      />
      <canvas
        :key="canvasGeneration"
        ref="canvas"
        :class="{ visible: playing }"
        aria-hidden="true"
        data-testid="expression.canvas"
      />
    </div>
    <div
      v-if="!item || (reduced ? posterFailed : failed)"
      class="expression-playback-status"
      role="status"
    >
      <p>{{ t("expression.playFailed") }}</p>
      <TouchButton v-if="item" @activate="retry">{{ t("retry") }}</TouchButton>
      <TouchButton @activate="leave">{{ t("close") }}</TouchButton>
    </div>
  </div>
</template>
