<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { snapshot, request, t, image, language } from "../services/state";
import { BridgeError, requestID } from "../services/bridge";
import {
  LocationSession,
  type Coordinate,
  type CurrentFix,
  type SystemPlace,
} from "../services/locations";
import type { SharedLocation } from "../business/models";
import { sameLocation } from "../business/roomLocations";
import { count, trimInput } from "../business/rules";
import { useTask } from "../composables/task";
import { useModalIsolation } from "../composables/modalIsolation";
import { useBlankTapDismiss } from "../composables/blankTapDismiss";
import LocationMap from "./LocationMap.vue";
import TouchButton from "./TouchButton.vue";
import TaskStatus from "./TaskStatus.vue";
const props = defineProps<{target:{kind:'room'|'direct';id:string};viewing?:SharedLocation}>();
const direct=props.target.kind==='direct';
const conversation=computed(()=>snapshot.value?.direct?.conversations.find(c=>c.id===props.target.id));
const available=computed(()=>!direct||!!conversation.value?.available);
const canEdit=computed(()=>!props.viewing&&available.value);
const method=(action:string)=>(direct?'direct':'chat')+'.location.'+action;
const target=()=>({[direct?'conversationID':'roomID']:props.target.id});
const emit = defineEmits<{ close: []; sent: [] }>();
const owner = snapshot.value?.account?.id ?? null;
const saved = computed(
  () => direct?conversation.value?.locationSelection:snapshot.value?.roomChat?.locationSelections?.[props.target.id],
);
const room = computed(() =>
  snapshot.value?.rooms.find((r) => r.id === props.target.id),
);
const initial = props.viewing ?? saved.value?.location;
const selected = ref<SharedLocation | undefined>(
  initial ? { ...initial } : undefined,
);
const camera = ref<Coordinate>(
    initial ? { ...initial } : { latitude: 0, longitude: 0 },
  ),
  span = ref(initial ? 32768 : 268435456);
const root = ref<HTMLElement>(),
  dialog = ref<HTMLElement>(),
  searchInput = ref<HTMLInputElement>();
useModalIsolation(root);
useModalIsolation(dialog);
const dismiss = useBlankTapDismiss();
const write = useTask(),
  read = useTask({ mutation: false });
const locked = computed(() => write.busy.value || write.uncertain.value);
const session = new LocationSession(
  owner!,
  () => snapshot.value?.account?.id ?? null,
);
const current = ref<CurrentFix>(),
  clock = ref(Date.now()),
  search = ref(false),
  query = ref(""),
  places = ref<SystemPlace[]>([]),
  searched = ref(false),
  join = ref(false),
  mapReady = ref(false);
const validQuery = computed(
  () =>
    count(trimInput(query.value)) > 0 && count(trimInput(query.value)) <= 500,
);
const fresh = computed(() =>
  current.value &&
  clock.value / 1000 - current.value.capturedAt <= 30 &&
  clock.value / 1000 - current.value.capturedAt >= -5
    ? current.value
    : undefined,
);
const isCurrent = computed(
  () =>
    fresh.value &&
    selected.value?.latitude === fresh.value.latitude &&
    selected.value.longitude === fresh.value.longitude,
);
const displayTitle = computed(
  () =>
    selected.value?.title ||
    t(isCurrent.value ? "location.current" : "chat.location.selected"),
);
let active = true,
  visibilityRevision = 0,
  timer: ReturnType<typeof setInterval> | undefined,
  pendingID = "",
  lastID = "",
  lastAction: "save" | "send" | "discard" = "save",
  pending: SharedLocation | undefined;
function guard() {
  if (!active) throw new DOMException("Aborted", "AbortError");
  if (snapshot.value?.account?.id !== owner)
    throw new BridgeError("h5.staleAccount");
}
function point(v: Coordinate, title = "", address = ""): SharedLocation {
  return { latitude: v.latitude, longitude: v.longitude, title, address };
}
function choose(c: Coordinate, width: number) {
  if (locked.value || !canEdit.value) return;
  read.cancel();
  void session.cancel().catch(() => {});
  read.error.value = "";
  camera.value = c;
  span.value = width;
  selected.value = point(c);
  places.value = [];
  searched.value = false;
}
async function locate() {
  if (locked.value || !canEdit.value) return;
  read.cancel();
  read.error.value = "";
  const revision = visibilityRevision;
  const value = await read.run(async (signal) => {
    guard();
    await session.cancel();
    guard();
    return session.request<CurrentFix>("current", {}, signal);
  });
  if (!active || !value || revision !== visibilityRevision || document.visibilityState === "hidden") return;
  guard();
  current.value = value;
  clock.value = Date.now();
  camera.value = point(value);
  span.value = 32768;
  selected.value = point(value);
  places.value = [];
  searched.value = false;
}
function queryChanged() {
  read.cancel();
  void session.cancel("search").catch(() => {});
  searched.value = false;
  places.value = [];
  read.error.value = "";
}
async function find() {
  if (!canEdit.value || !validQuery.value || locked.value || read.busy.value) return;
  searchInput.value?.blur();
  places.value = [];
  searched.value = false;
  const result = await read.run(async (signal) => {
    guard();
    return session.request<{ places: SystemPlace[] }>(
      "search",
      {
        coordinate: {
          latitude: camera.value.latitude,
          longitude: camera.value.longitude,
        },
        query: trimInput(query.value),
      },
      signal,
    );
  });
  if (active && result) {
    guard();
    places.value = result.places;
    searched.value = true;
  }
}
function pick(place: SystemPlace) {
  if (locked.value || !canEdit.value) return;
  read.cancel();
  selected.value = point(place, place.title, place.address);
  camera.value = point(place);
  span.value = 32768;
  search.value = false;
  searchInput.value?.blur();
  places.value = [];
  searched.value = false;
  read.error.value = "";
}
function stopRead() {
  read.cancel();
  void session.cancel().catch(() => {});
}
function closeSearch() {
  stopRead();
  search.value = false;
  searchInput.value?.blur();
  read.error.value = "";
}
function close() {
  if (locked.value) return;
  stopRead();
  emit("close");
}
function selectionID() {
  if (
    saved.value &&
    selected.value &&
    sameLocation(saved.value.location, selected.value)
  )
    return saved.value.submissionID;
  if (!pending || !selected.value || !sameLocation(pending, selected.value)) {
    pendingID = requestID().toUpperCase();
    pending = selected.value ? { ...selected.value } : undefined;
  }
  return pendingID;
}
async function save() {
  refreshClock();
  if (!selected.value || locked.value || !canEdit.value) return;
  stopRead();
  const location = { ...selected.value },
    submissionID = selectionID();
  lastAction = "save";
  lastID = submissionID;
  const result = await write.run(async (signal) => {
    guard();
    await request(
      method("select"),
      {
        ...target(),
        submissionID,
        location,
        ...(saved.value?.submissionID !== submissionID && saved.value
          ? { replacesSubmissionID: saved.value.submissionID }
          : {}),
      },
      signal,
    );
    guard();
    return true;
  });
  if (!result || !active) return;
  if (direct || !room.value?.joined) join.value = true;
  else await send(false);
}
async function send(confirmJoin: boolean) {
  if (!saved.value || locked.value || !canEdit.value) return;
  const { submissionID, location } = saved.value;
  lastAction = "send";
  lastID = submissionID;
  const result = await write.run(async (signal) => {
    guard();
    await request(
      method("send"),
      {
        ...target(),
        submissionID,
        location: { ...location },
        ...(direct?{}:{confirmJoin}),
      },
      signal,
    );
    guard();
    return true;
  });
  if (active && result) {
    emit("sent");
    emit("close");
  }
}
async function discard() {
  if (locked.value || !saved.value) return;
  const submissionID = saved.value.submissionID;
  lastAction = "discard";
  lastID = submissionID;
  const result = await write.run(async (signal) => {
    guard();
    await request(
      method("discard"),
      { ...target(), submissionID },
      signal,
    );
    guard();
    return true;
  });
  if (active && result) emit("close");
}
async function recover() {
  const result = await write.run(async (signal) => {
    guard();
    await request("bootstrap", {}, signal);
    guard();
    return true;
  });
  if (!active || !result) return;
  if (
    lastAction !== "discard" &&
    lastID &&
    (direct?conversation.value?.messages:snapshot.value?.roomChat?.messages.filter(m=>m.roomID===props.target.id))?.some(
      (m) => m.id === lastID && m.own && m.kind === "location",
    )
  ) {
    emit("sent");
    emit("close");
  } else if (lastAction === "discard" && saved.value?.submissionID !== lastID) {
    emit("close");
  } else if (saved.value && (lastAction!=="save" || saved.value.submissionID===lastID)) {
    selected.value = { ...saved.value.location };
    camera.value = { ...saved.value.location };
    span.value = 32768;
    if(direct&&lastAction==="save")join.value=true;
  }
}
function retryWrite() {
  if (lastAction === "discard") void discard();
  else if (lastAction === "send") void send(!!join.value);
  else void save();
}
function escape() {
  if (locked.value) return;
  if (join.value) join.value = false;
  else if (search.value) closeSearch();
  else close();
}
function refreshClock() { clock.value = Date.now(); }
function visibilityChanged() {
  refreshClock();
  if(document.visibilityState === 'hidden') {
    visibilityRevision++;
    current.value = undefined;
    stopRead();read.error.value="";
  }
}
watch(available,value=>{if(!value){stopRead();current.value=undefined;search.value=false;join.value=false;}});
onMounted(() => {
  document.addEventListener('visibilitychange',visibilityChanged);
  window.addEventListener('focus',refreshClock);
  timer = setInterval(() => {
    clock.value = Date.now();
  }, 1000);
  if (!initial&&canEdit.value) void locate();
});
onBeforeUnmount(() => {
  active = false;
  clearInterval(timer);
  document.removeEventListener("visibilitychange",visibilityChanged);
  window.removeEventListener("focus",refreshClock);
  void session.close().catch(() => {});
  current.value = undefined;
  places.value = [];
});
</script>
<template>
  <section
    ref="root"
    class="location-selector"
    :class="{ searching: search }"
    role="dialog"
    aria-modal="true"
    :aria-label="t(viewing ? 'location.view' : 'chat.location')"
    data-testid="location.screen"
    data-keyboard-contained
    @keydown.esc.stop="escape"
    @pointerdown.stop="dismiss"
  >
    <div class="location-map-area">
      <LocationMap
        :coordinate="camera"
        :span="span"
        :interactive="canEdit && !search && !locked"
        :selected="!!selected"
        :current="fresh"
        :suspended="search || join"
        @choose="choose"
        @ready="mapReady = $event"
      />
      <div v-if="!search" class="location-controls">
        <TouchButton
          class="location-icon location-close"
          :disabled="locked"
          :aria-label="t('close')"
          data-testid="location.close"
          @activate="close"
          ><img :src="image('SearchClear')" alt=""
        /></TouchButton>
        <TouchButton
          v-if="!viewing"
          class="location-icon location-search"
          :disabled="locked || !available"
          :aria-label="t('location.search')"
          data-testid="location.search.open"
          @activate="
            stopRead();
            search = true;
            read.error.value = '';
          "
          ><img :src="image('SearchIcon')" alt=""
        /></TouchButton>
      </div>
      <TouchButton
        v-if="!viewing && !search"
        class="location-recenter"
        :disabled="locked || read.busy.value || !available"
        :aria-label="t('location.locate')"
        data-testid="location.current"
        @activate="locate"
        ><img :src="image('LocationRecenter')" alt=""
      /></TouchButton>
    </div>
    <span
      v-if="mapReady && !search && !join"
      class="location-sr-only"
      role="status"
      >{{ t("location.mapReady") }}</span
    >
    <div v-if="search" class="location-search-panel">
      <form class="location-search-form" @submit.prevent="find">
        <input
          ref="searchInput"
          v-model="query"
          type="search"
          :aria-label="t('location.search')"
          :placeholder="t('location.search')"
          :disabled="locked"
          :aria-invalid="count(trimInput(query)) > 500"
          data-testid="location.query"
          @input="queryChanged"
        /><TouchButton
          :disabled="locked"
          :aria-label="t('rooms.search.clear')"
          data-testid="location.clear"
          @activate="
            query = '';
            queryChanged();
          "
          ><img :src="image('SearchClear')" alt="" /></TouchButton
        ><TouchButton
          :disabled="locked"
          data-testid="location.search.cancel"
          @activate="closeSearch"
          >{{ t("cancel") }}</TouchButton
        >
      </form>
      <div class="location-search-results">
        <p v-if="count(trimInput(query)) > 500" role="alert">
          {{ t("location.queryLimit") }}
        </p>
        <p v-else-if="!searched && !read.busy.value && !read.error.value">
          {{ t("location.searchHint") }}
        </p>
        <p v-if="searched && !places.length" data-testid="location.empty">
          {{ t("location.noPlaces") }}
        </p>
        <TouchButton
          v-for="p in places"
          :key="p.placeID"
          class="location-result"
          :disabled="locked"
          :data-testid="'location.place.' + p.placeID"
          @activate="pick(p)"
          ><strong>{{ p.title || t("chat.location.selected") }}</strong
          ><span>{{ p.address }}</span></TouchButton
        >
      </div>
      <TouchButton
        kind="primary gradient"
        :disabled="!validQuery || locked || read.busy.value"
        data-testid="location.search.submit"
        @activate="find"
        >{{ t("location.search") }}</TouchButton
      >
    </div>
    <footer v-else class="location-footer">
      <p v-if="direct&&!viewing&&!available" role="status">{{t("direct.readOnly")}}</p>
      <div class="location-handle" aria-hidden="true" />
      <div class="location-info">
        <img class="location-badge" :src="image('LocationBadge')" alt="" />
        <div class="location-copy">
          <strong>{{ selected ? displayTitle : t("location.choose") }}</strong>
          <p v-if="selected">
            {{
              selected.address ||
              `${selected.latitude.toFixed(5)}, ${selected.longitude.toFixed(5)}`
            }}
          </p>
          <p v-else>{{ t("location.chooseHint") }}</p>
        </div>
        <img
          v-if="selected"
          class="location-check"
          :src="image('LocationCheck')"
          alt=""
        />
      </div>
      <TouchButton
        v-if="!viewing"
        kind="primary gradient"
        class="location-send"
        :disabled="!selected || locked || read.busy.value || !available"
        :busy="write.busy.value"
        data-testid="location.send"
        @activate="save"
        >{{
          t(isCurrent ? "location.sendCurrent" : "location.sendSelected")
        }}</TouchButton
      >
      <TouchButton
        v-else
        kind="primary gradient"
        data-testid="location.view.close"
        @activate="close"
        >{{ t("close") }}</TouchButton
      >
      <TouchButton
        v-if="saved && !viewing"
        class="location-discard"
        :disabled="locked"
        data-testid="location.discard"
        @activate="discard"
        >{{ t("location.discard") }}</TouchButton
      >
    </footer>
    <div
      v-if="
        read.busy.value ||
        read.error.value ||
        write.busy.value ||
        write.error.value ||
        write.uncertain.value
      "
      class="location-feedback"
    >
      <TaskStatus
        :busy="read.busy.value"
        :error="read.error.value"
        @cancel="stopRead"
      />
      <TouchButton
        v-if="read.error.value && !read.busy.value"
        :disabled="locked"
        data-testid="location.retry"
        @activate="search ? find() : locate()"
        >{{ t("retry") }}</TouchButton
      >
      <TaskStatus
        :busy="write.busy.value"
        :error="write.error.value"
        :uncertain="write.uncertain.value"
        @cancel="write.cancel"
        @reload="recover"
      />
      <TouchButton
        v-if="write.error.value && !write.uncertain.value && !write.busy.value"
        data-testid="location.save.retry"
        @activate="retryWrite"
        >{{ t("retry") }}</TouchButton
      >
    </div>
    <ScreenTransition kind="sheet">
      <div v-if="join" ref="dialog" class="modal-mask chat-join-mask">
      <section
        role="alertdialog"
        aria-modal="true"
        :aria-label="t(direct?'direct.location.title':'chat.join.title')"
        class="notice-dialog"
      >
        <h2>{{ t(direct?"direct.location.title":"chat.join.title") }}</h2>
        <p>{{ t(direct?"direct.location.detail":"chat.join.detail") }}</p>
        <TaskStatus
          :busy="write.busy.value"
          :error="write.error.value"
          :uncertain="write.uncertain.value"
          @cancel="write.cancel"
          @reload="recover"
        /><TouchButton
          kind="primary gradient"
          :disabled="locked || !available"
          data-testid="location.join.confirm"
          @activate="send(true)"
          >{{ t(direct?"direct.location.send":"chat.join.send") }}</TouchButton
        ><TouchButton
          :disabled="locked"
          data-testid="location.join.cancel"
          @activate="direct?close():(join=false)"
          >{{ t(direct?"chat.photo.keep":"cancel") }}</TouchButton
        >
      </section>
    </div>
    </ScreenTransition>
  </section>
</template>
