<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { snapshot, image, t } from "../services/state";
import { BridgeError } from "../services/bridge";
import {
  LocationSession,
  cameraFor,
  coordinateAt,
  mapWorld,
  projected,
  type Coordinate,
  type MapImage,
  type MapRect,
} from "../services/locations";
import { transformMap } from "../composables/mapGesture";
import TouchButton from "./TouchButton.vue";
const props = withDefaults(
  defineProps<{
    coordinate: Coordinate;
    span?: number;
    interactive?: boolean;
    selected?: boolean;
    current?: Coordinate;
    suspended?: boolean;
    preview?: boolean;
  }>(),
  { span: 32768, selected: true },
);
const emit = defineEmits<{ choose: [Coordinate, number]; ready: [boolean] }>();
const root = ref<HTMLElement>(),
  frame = ref<MapImage>(),
  busy = ref(false),
  error = ref(""),
  preview = ref<MapRect>();
let session: LocationSession | undefined,
  controller: AbortController | undefined,
  observer: ResizeObserver | undefined,
  visibility: IntersectionObserver | undefined;
let visible = true,
  active = true,
  serial = 0,
  timer: ReturnType<typeof setTimeout> | undefined;
const points = new Map<number, { x: number; y: number }>();
let base:
    | {
        rect: MapRect;
        center: { x: number; y: number };
        distance: number;
        count: number;
      }
    | undefined,
  moved = false,
  pinched = false;
const rect = computed(() => preview.value ?? frame.value?.mapRect);
const pin = computed(() =>
  rect.value ? projected(props.coordinate, rect.value) : { x: 0.5, y: 0.5 },
);
const currentPoint = computed(() =>
  props.current && rect.value
    ? projected(props.current, rect.value)
    : undefined,
);
const transform = computed(() => {
  const a = frame.value?.mapRect,
    b = preview.value,
    size = root.value?.getBoundingClientRect();
  return a && b && size
    ? `translate(${((a.x - b.x) / b.width) * size.width}px,${((a.y - b.y) / b.height) * size.height}px) scale(${a.width / b.width})`
    : "";
});
function owned() {
  return snapshot.value?.account?.id ?? null;
}
function client() {
  const owner = owned();
  if (!owner) throw new BridgeError("h5.staleAccount");
  return (session ??= new LocationSession(owner, owned));
}
function abort() {
  controller?.abort();
  controller = undefined;
  busy.value = false;
  emit("ready", false);
}
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => void load(), 70);
}
async function load() {
  if (!active || props.suspended || !visible || points.size) return;
  const box = root.value?.getBoundingClientRect();
  if (!box || box.width < 64 || box.height < 64) return;
  const id = ++serial;
  abort();
  const job = new AbortController();
  controller = job;
  busy.value = true;
  error.value = "";
  frame.value = undefined;
  preview.value = undefined;
  try {
    const width = Math.min(440, Math.round(box.width)),
      height = Math.min(812, Math.round(box.height));
    const camera = cameraFor(
      props.coordinate,
      props.span,
      width,
      height,
      props.preview ? { x: 139 / 266, y: 99 / 150 } : { x: 0.5, y: 280 / 594 },
    );
    const result = await client().request<MapImage>(
      "map",
      { ...camera, width, height },
      job.signal,
    );
    const decoded = new Image();
    decoded.src = result.image;
    await decoded.decode();
    if (!active || job.signal.aborted || id !== serial || props.suspended)
      return;
    if (
      decoded.naturalWidth !== result.pixelWidth ||
      decoded.naturalHeight !== result.pixelHeight
    )
      throw new BridgeError("location.mapFailed");
    frame.value = result;
    emit("ready", true);
  } catch (e) {
    if (active && id === serial && !job.signal.aborted)
      error.value = e instanceof BridgeError ? e.key : "location.mapFailed";
  } finally {
    if (id === serial) {
      busy.value = false;
      if (controller === job) controller = undefined;
    }
  }
}
function local(e: PointerEvent) {
  const r = root.value!.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function centroid() {
  const a = [...points.values()];
  return {
    x: a.reduce((n, p) => n + p.x, 0) / a.length,
    y: a.reduce((n, p) => n + p.y, 0) / a.length,
  };
}
function distance() {
  const a = [...points.values()];
  return a.length > 1 ? Math.hypot(a[0]!.x - a[1]!.x, a[0]!.y - a[1]!.y) : 1;
}
function rebase() {
  if (!rect.value || !points.size) {
    base = undefined;
    return;
  }
  base = {
    rect: { ...rect.value },
    center: centroid(),
    distance: distance(),
    count: points.size,
  };
}
function down(e: PointerEvent) {
  if (
    !props.interactive ||
    props.suspended ||
    busy.value ||
    !frame.value ||
    e.button !== 0 ||
    points.size >= 2 ||
    (e.target as Element).closest("button")
  )
    return;
  e.preventDefault();
  if (!points.size) {
    moved = false;
    pinched = false;
  }
  points.set(e.pointerId, local(e));
  if (points.size > 1) pinched = true;
  try {
    root.value!.setPointerCapture(e.pointerId);
  } catch {
    clear();
    return;
  }
  rebase();
}
function move(e: PointerEvent) {
  if (!points.has(e.pointerId) || !base) return;
  e.preventDefault();
  points.set(e.pointerId, local(e));
  const center = centroid(),
    box = root.value!.getBoundingClientRect();
  const scale =
    base.count > 1
      ? Math.max(0.25, Math.min(4, distance() / Math.max(1, base.distance)))
      : 1;
  if (
    Math.hypot(center.x - base.center.x, center.y - base.center.y) > 8 ||
    Math.abs(scale - 1) > 0.03
  )
    moved = true;
  const next = transformMap(base.rect, box, base.center, center, scale);
  if (
    next.width >= 256 &&
    next.width <= Math.min(mapWorld, (mapWorld * box.width) / box.height)
  )
    preview.value = next;
}
function clear() {
  const ids = [...points.keys()];
  points.clear();
  base = undefined;
  for (const id of ids)
    try {
      if (root.value?.hasPointerCapture(id))
        root.value.releasePointerCapture(id);
    } catch {}
  preview.value = undefined;
}
function blur() {
  clear();
}
function cancel(e?: PointerEvent) {
  if (!e || points.has(e.pointerId)) clear();
}
function up(e: PointerEvent) {
  if (!points.has(e.pointerId) || !frame.value) return;
  move(e);
  const point = local(e),
    chosen = { ...rect.value! };
  points.delete(e.pointerId);
  try {
    if (root.value?.hasPointerCapture(e.pointerId))
      root.value.releasePointerCapture(e.pointerId);
  } catch {}
  if (points.size) {
    rebase();
    return;
  }
  const box = root.value!.getBoundingClientRect(),
    tap = !moved && !pinched;
  const c = tap
    ? coordinateAt(
        chosen.x + (point.x / box.width) * chosen.width,
        chosen.y + (point.y / box.height) * chosen.height,
      )
    : coordinateAt(chosen.x + chosen.width / 2, chosen.y + chosen.height / 2);
  clear();
  emit("choose", c, chosen.width);
}
function keyboard(e: KeyboardEvent) {
  if (!props.interactive || !rect.value || busy.value) return;
  const b = rect.value;
  let x = b.x + b.width / 2,
    y = b.y + b.height / 2,
    span = b.width;
  if (e.key === "ArrowLeft") x -= b.width / 4;
  else if (e.key === "ArrowRight") x += b.width / 4;
  else if (e.key === "ArrowUp") y -= b.height / 4;
  else if (e.key === "ArrowDown") y += b.height / 4;
  else if (e.key === "+" || e.key === "=") span /= 2;
  else if (e.key === "-") span *= 2;
  else return;
  e.preventDefault();
  emit(
    "choose",
    coordinateAt(x, y),
    Math.max(256, Math.min(span, mapWorld, (mapWorld * b.width) / b.height)),
  );
}
watch(
  () => [
    props.coordinate.latitude,
    props.coordinate.longitude,
    props.span,
    props.suspended,
  ],
  () => {
    clear();
    abort();
    frame.value = undefined;
    if (!props.suspended) schedule();
  },
);
onMounted(() => {
  observer = new ResizeObserver(schedule);
  observer.observe(root.value!);
  visibility = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? false;
    if (visible) schedule();
    else {
      abort();
      frame.value = undefined;
    }
  });
  visibility.observe(root.value!);
  window.addEventListener("blur", blur);
});
onBeforeUnmount(() => {
  active = false;
  serial++;
  clearTimeout(timer);
  clear();
  abort();
  observer?.disconnect();
  visibility?.disconnect();
  window.removeEventListener("blur", blur);
  void session?.close().catch(() => {});
  frame.value = undefined;
});
</script>
<template>
  <div
    ref="root"
    class="location-map"
    :class="{ interactive }"
    data-testid="location.map"
    @pointerdown="down"
    @pointermove="move"
    @pointerup="up"
    @pointercancel="cancel"
    @lostpointercapture="cancel"
    @keydown="keyboard"
    @contextmenu.prevent
    @dragstart.prevent
  >
    <div class="location-map-surface" :tabindex="interactive?0:undefined" :role="props.preview?'img':'group'" :aria-label="t(interactive?'location.mapHint':'location.map')" :aria-busy="busy">
    <img
      v-if="frame"
      class="location-map-image"
      :src="frame.image"
      alt=""
      draggable="false"
      :style="{ transform }"
    />
    <template v-if="frame && selected && !busy">
      <img
        v-if="!preview"
        class="location-map-pin"
        :class="{ preview: props.preview }"
        :src="image(props.preview ? 'LocationMessagePin' : 'LocationPin')"
        alt=""
        :style="{ left: pin.x * 100 + '%', top: pin.y * 100 + '%' }"
      />
      <img
        v-if="!props.preview && !preview"
        class="location-map-halo"
        :src="image('LocationHalo')"
        alt=""
        :style="{ left: pin.x * 100 + '%', top: pin.y * 100 + '%' }"
      />
    </template>
    <img
      v-if="
        frame &&
        currentPoint &&
        !preview &&
        (Math.abs(currentPoint.x - pin.x) > 0.02 ||
          Math.abs(currentPoint.y - pin.y) > 0.02)
      "
      class="location-map-halo current"
      :src="image('LocationHalo')"
      alt=""
      :style="{
        left: currentPoint.x * 100 + '%',
        top: currentPoint.y * 100 + '%',
      }"
    />
    </div>
    <div
      v-if="busy || error"
      class="location-map-status"
      :role="error ? 'alert' : 'status'"
    >
      <span>{{ t(error==="location.cancelled"?"location.mapPaused":error || "location.loadingMap") }}</span
      ><TouchButton v-if="error && !props.preview" :aria-label="t('location.retryMap')" @activate="load">{{
        t("retry")
      }}</TouchButton>
    </div>
  </div>
</template>
