<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import {
  request,
  snapshot,
  t,
  local,
  image,
  type Navigation,
  type Route,
} from "../services/state";
import { useTask } from "../composables/task";
import { searchRooms, recommendedRooms } from "../services/rooms";
import { BridgeError } from "../services/bridge";
import TouchButton from "./TouchButton.vue";
import TaskStatus from "./TaskStatus.vue";
import PageHeader from "./PageHeader.vue";
import RoomCard from "./RoomCard.vue";
const props = defineProps<{
  route: Route;
  navigation: Navigation;
  busy: boolean;
}>();
const emit = defineEmits<{
  back: [];
  open: [string];
  search: [string];
  all: [];
  scrolling: [];
}>();
const {
  busy: loading,
  error: loadError,
  uncertain,
  run,
  cancel,
} = useTask({ mutation: false });
const query = ref(props.navigation.search[props.navigation.selectedTab] ?? ""),
  ready = ref(false);
const selection = computed(() => {
  const data = snapshot.value;
  if (!ready.value || !data) return { rooms: [], error: "" };
  if (data.roomError) return { rooms: [], error: "rooms.loadFailed" };
  try {
    return {
      rooms:
        props.route.page === "search"
          ? searchRooms(query.value, data.rooms, data.topics)
          : recommendedRooms(data, props.route.id, props.route.all ?? false),
      error: "",
    };
  } catch (e) {
    return {
      rooms: [],
      error: e instanceof BridgeError ? e.key : "rooms.loadFailed",
    };
  }
});
const scroller = ref<HTMLElement>();
let savedOffset = 0;
function restore(offset: number) {
  savedOffset = offset;
  if (scroller.value) scroller.value.scrollTop = offset;
}
defineExpose({ scrollTop: () => scroller.value?.scrollTop ?? 0, restore });
// IDs come from the searchable catalogue, never recommendation metadata.
const feelings = computed(() =>
  ["quiet_moments", "small_wins"].flatMap(
    (id) => snapshot.value?.topics.find((topic) => topic.id === id) ?? [],
  ),
);
const rooms = computed(() => selection.value.rooms);
const error = computed(() => loadError.value || selection.value.error);
function search() {
  emit("search", query.value);
}
async function retry() {
  await run(async (signal) => {
    await request(
      "rooms.reload",
      { recommendations: props.route.page === "mindRooms" },
      signal,
    );
    if (!signal.aborted) {
      ready.value = true;
    }
  });
  // Restore only after the temporary 44pt loading action has left layout.
  if (ready.value && !loadError.value) {
    await nextTick();
    restore(savedOffset);
  }
}
onMounted(() => {
  void retry();
});
watch(query, () => {
  savedOffset = 0;
  if (scroller.value) scroller.value.scrollTop = 0;
  search();
});
// This container delays blank dismissal until a completed tap. The shared
// pointerdown dismiss handler must not turn a native scrolling gesture into blur.
let blankPointer:
  { id: number; x: number; y: number; moved: boolean } | undefined;
function clearBlankPointer() {
  blankPointer = undefined;
  window.removeEventListener("pointermove", moveBlankPointer, true);
  window.removeEventListener("pointerup", finishBlankPointer, true);
  window.removeEventListener("pointercancel", clearBlankPointer, true);
  window.removeEventListener("lostpointercapture", clearBlankPointer, true);
  window.removeEventListener("blur", clearBlankPointer);
}
function startBlankPointer(event: PointerEvent) {
  clearBlankPointer();
  if (
    !event.isPrimary ||
    event.button !== 0 ||
    !(event.target instanceof Element) ||
    event.target.closest(
      'input,textarea,select,button,a,[role="button"],label,[contenteditable="true"]',
    )
  )
    return;
  blankPointer = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    moved: false,
  };
  window.addEventListener("pointermove", moveBlankPointer, true);
  window.addEventListener("pointerup", finishBlankPointer, true);
  window.addEventListener("pointercancel", clearBlankPointer, true);
  window.addEventListener("lostpointercapture", clearBlankPointer, true);
  window.addEventListener("blur", clearBlankPointer);
}
function moveBlankPointer(event: PointerEvent) {
  if (
    blankPointer?.id === event.pointerId &&
    Math.hypot(event.clientX - blankPointer.x, event.clientY - blankPointer.y) >
      9
  )
    blankPointer.moved = true;
}
function finishBlankPointer(event: PointerEvent) {
  if (blankPointer?.id !== event.pointerId) return;
  const tap =
    !blankPointer.moved &&
    Math.hypot(
      event.clientX - blankPointer.x,
      event.clientY - blankPointer.y,
    ) <= 9;
  clearBlankPointer();
  if (tap && document.activeElement instanceof HTMLElement)
    document.activeElement.blur();
}
onBeforeUnmount(clearBlankPointer);
function pick(topicID: string) {
  const topic = snapshot.value?.topics.find((topic) => topic.id === topicID);
  if (!topic) return;
  query.value = local(topic.title);
  if (document.activeElement instanceof HTMLElement)
    document.activeElement.blur();
}
</script>
<template>
  <div class="rooms-layout" @pointerdown.stop="startBlankPointer">
    <PageHeader
      :title="
        t(route.page === 'search' ? 'rooms.search.title' : 'mind.recommended')
      "
      back
      :busy="busy || loading"
      @back="$emit('back')"
    />
    <template v-if="route.page === 'search'"
      ><form class="search-form" @submit.prevent="search">
        <div class="search-field">
          <img :src="image('SearchIcon')" alt="" /><label
            class="sr-only"
            for="room-query"
            >{{ t("search.placeholder") }}</label
          ><input
            id="room-query"
            v-model="query"
            type="search"
            enterkeyhint="search"
            :placeholder="t('search.placeholder')"
            data-testid="search.query"
          /><TouchButton
            v-if="query"
            :aria-label="t('rooms.search.clear')"
            data-testid="search.clear"
            @activate="query = ''"
            ><img :src="image('SearchClear')" alt=""
          /></TouchButton>
        </div>
        <TouchButton
          data-testid="search.cancel"
          :disabled="busy || loading"
          @activate="$emit('back')"
          >{{ t("cancel") }}</TouchButton
        >
      </form>
    </template>
    <div
      ref="scroller"
      class="rooms-scroll"
      @scroll.passive="$emit('scrolling')"
    >
      <template v-if="route.page === 'search'">
        <template v-if="!query.trim()"
          ><h2 class="search-title">{{ t("rooms.explore") }}</h2>
          <p class="muted">{{ t("rooms.explore.subtitle") }}</p>
          <div class="search-topics">
            <TouchButton
              v-for="topic in snapshot!.topics"
              :key="topic.id"
              :data-testid="'search.topic.' + topic.id"
              @activate="pick(topic.id)"
              ><img
                class="topic-hash"
                :src="image('SearchTopicHash')"
                alt="" /><strong>{{ local(topic.title) }}</strong
              ><img class="topic-plus" :src="image('SearchTopicPlus')" alt=""
            /></TouchButton></div
        ></template>
        <template v-else-if="rooms.length && !error"
          ><h2 class="search-title">{{ t("rooms.results") }}</h2>
          <p class="muted result-count">
            {{
              t(
                rooms.length === 1 ? "rooms.result.one" : "rooms.result.many",
                rooms.length,
                query.trim(),
              )
            }}
          </p></template
        >
      </template>
      <p v-else class="recommend-explanation">
        {{
          t(
            route.all
              ? "mind.allExplanation"
              : "mind.recommendationExplanation",
          )
        }}
      </p>
      <TaskStatus
        :busy="loading"
        :error="error"
        :uncertain="uncertain"
        @cancel="cancel"
        @reload="retry"
      /><TouchButton v-if="error" kind="primary gradient" @activate="retry">{{
        t("retry")
      }}</TouchButton>
      <div
        v-if="!error && (route.page !== 'search' || query.trim())"
        class="room-list"
      >
        <RoomCard
          v-for="room in rooms"
          :key="room.id"
          :room="room"
          directory
          :busy="busy || loading"
          @open="$emit('open', $event)"
        />
      </div>
      <section
        v-if="
          route.page === 'search' && rooms.length && !error && feelings.length
        "
        class="another-feeling"
      >
        <h2>{{ t("rooms.tryAnother") }}</h2>
        <div class="feeling-chips">
          <TouchButton
            v-for="topic in feelings"
            :key="topic.id"
            :data-testid="'search.feeling.' + topic.id"
            @activate="pick(topic.id)"
          >
            {{
              topic.id === "quiet_moments"
                ? t("mood.quiet")
                : local(topic.title)
            }}
          </TouchButton>
        </div>
      </section>
      <div
        v-if="
          ready &&
          !loading &&
          !error &&
          !rooms.length &&
          (route.page !== 'search' || query.trim())
        "
        class="room-empty"
      >
        <div class="room-empty-copy">
          <img :src="image('EmptyWeather')" alt="" />
          <h2>
            {{
              t(route.page === "search" ? "rooms.noResults" : "mind.noRooms")
            }}
          </h2>
          <p>
            {{
              route.page === "search"
                ? t("rooms.noResults.detail", query)
                : t("mind.recommendationExplanation")
            }}
          </p>
        </div>
        <TouchButton
          data-testid="search.emptyAction"
          kind="primary gradient"
          @activate="route.page === 'search' ? (query = '') : $emit('all')"
          >{{
            t(route.page === "search" ? "rooms.search.clear" : "mind.browseAll")
          }}</TouchButton
        >
      </div>
    </div>
  </div>
</template>
