<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import {
  snapshot,
  request,
  t,
  image,
  local,
  originalText,
  language,
  type Route,
} from "../services/state";
import { requestID, BridgeError } from "../services/bridge";
import { sendChatPhoto } from "../services/photos";
import { clockLocale } from "../locales/language";
import { count, trimInput } from "../business/rules";
import { useTask } from "../composables/task";
import { useBlankTapDismiss } from "../composables/blankTapDismiss";
import { useModalIsolation } from "../composables/modalIsolation";
import TouchButton from "./TouchButton.vue";
import TaskStatus from "./TaskStatus.vue";
import ChatVoiceComposer from "./ChatVoiceComposer.vue";
import VoiceNote from "./VoiceNote.vue";
import PhotoImage from "./PhotoImage.vue";
import PhotoViewer from "./PhotoViewer.vue";
import ChatExpressionDrawer from "./ChatExpressionDrawer.vue";
import ExpressionPlayback from "./ExpressionPlayback.vue";
import LocationSelector from "./LocationSelector.vue";
import LocationMessageCard from "./LocationMessageCard.vue";
import type { SharedLocation } from "../business/models";
import { expressions } from "../business/roomExpressions";
const props = defineProps<{ route: Route; navigationBusy: boolean }>();
const emit = defineEmits<{
  back: [];
  scrolling: [];
  notice: [string];
  open: [Route];
  reportRoom: [string];
}>();
const { busy, error, uncertain, run, cancel } = useTask();
const data = computed(() => snapshot.value!),
  room = computed(() => data.value.rooms.find((r) => r.id === props.route.id));
const messages = computed(
  () =>
    data.value.roomChat?.messages.filter((m) => m.roomID === props.route.id) ??
    [],
);
const failed = computed(
  () =>
    data.value.roomError || data.value.roomChatError || !data.value.roomChat,
);
const savedDraft = data.value.roomChat?.drafts[props.route.id ?? ""];
const text = ref(savedDraft?.text ?? ""),
  submissionID = ref(savedDraft?.submissionID ?? requestID().toUpperCase());
const page = ref<HTMLElement>(),
  scroll = ref<HTMLElement>(),
  editor = ref<HTMLTextAreaElement>(),
  dialog = ref<HTMLElement>();
const join = ref(false),
  tray = ref(false);
const photoJoinSource = ref<"library" | "camera">(),
  openingPhoto = ref(false),
  viewPhoto = ref(""),
  photoAttempt = ref(0);
const voiceAllowed = computed(() => room.value?.kind === "room");
const voiceOpen = ref(false), openingVoice = ref(false);
let voiceOpeningGeneration = 0;
function cancelVoiceOpening() {
  voiceOpeningGeneration++;
  openingVoice.value = false;
}
const voicePending = computed(() => voiceAllowed.value && (
  data.value.roomChat?.voiceEditors?.[props.route.id ?? ""] ||
  data.value.roomChat?.voiceSelections?.[props.route.id ?? ""]
));
async function openVoice() {
  if (!voiceAllowed.value || locked.value || failed.value) return;
  const generation = ++voiceOpeningGeneration;
  openingVoice.value = true;
  try {
    if (!(await flushDraft()) || !active || !voiceAllowed.value || generation !== voiceOpeningGeneration) return;
    editor.value?.blur();
    tray.value = false;
    voiceOpen.value = true;
  } finally {
    if (generation === voiceOpeningGeneration) openingVoice.value = false;
  }
}
const locationOpen = ref(false),
  viewLocation = ref<SharedLocation>();
const locationSelection = computed(
  () => data.value.roomChat?.locationSelections?.[props.route.id ?? ""],
);
const expressionOpen = ref(false),
  playingExpression = ref("");
const expressionSelection = computed(
  () => data.value.roomChat?.expressionSelections?.[props.route.id ?? ""],
);
const expressionAsset = (id?: string) =>
  expressions.find((e) => e.id === id)?.grid;
useModalIsolation(dialog);
const dismiss = useBlankTapDismiss();
const locked = computed(
  () =>
    busy.value ||
    uncertain.value ||
    props.navigationBusy ||
    openingVoice.value ||
    voiceOpen.value ||
    openingPhoto.value ||
    expressionOpen.value ||
    locationOpen.value ||
    !!viewLocation.value ||
    !!playingExpression.value ||
    !!viewPhoto.value,
);
const length = computed(() => count(trimInput(text.value)));
const canSend = computed(
  () =>
    length.value > 0 && length.value <= 500 && !locked.value && !failed.value,
);
const showPrompt = computed(
  () =>
    !failed.value &&
    !data.value.roomChat?.dismissedPrompts.includes(props.route.id ?? ""),
);
let active = true,
  writes = Promise.resolve(),
  readWrites = Promise.resolve(),
  sequence = 0,
  draftFailed = false,
  readTimer: ReturnType<typeof setTimeout> | undefined;
let readController: AbortController | undefined;
const marked = new Set<string>();
function draft() {
  const value = text.value,
    id = submissionID.value,
    seq = ++sequence;
  writes = request("chat.draft", {
    roomID: props.route.id,
    text: value,
    submissionID: id,
  })
    .then(() => {
      if (seq === sequence) {
        draftFailed = false;
        if (active && error.value === "save.failed") error.value = "";
      }
    })
    .catch((e) => {
      if (seq === sequence) {
        draftFailed = true;
        if (active) {
          error.value = e instanceof BridgeError ? e.key : "save.failed";
          uncertain.value = e instanceof BridgeError && e.uncertain;
        }
      }
    });
}
async function flushDraft() {
  if (
    busy.value ||
    uncertain.value ||
    voiceOpen.value ||
    viewPhoto.value ||
    expressionOpen.value ||
    locationOpen.value ||
    !!viewLocation.value ||
    playingExpression.value
  )
    return false;
  clearTimeout(readTimer);
  await readWrites;
  await writes;
  if (draftFailed) {
    draft();
    await writes;
  }
  return !draftFailed;
}
function resize() {
  const el = editor.value;
  if (el) {
    el.style.height = "0px";
    el.style.height = Math.max(45, Math.min(105, el.scrollHeight)) + "px";
  }
}
function input() {
  draft();
  resize();
}
function send() {
  if (!canSend.value) return;
  if (!room.value?.joined) {
    join.value = true;
    editor.value?.blur();
  } else void submit(false);
}
async function submit(confirmJoin: boolean) {
  const value = text.value,
    id = submissionID.value;
  const saved = await run(async (signal) => {
    await writes;
    return request(
      "chat.send",
      { roomID: props.route.id, text: value, submissionID: id, confirmJoin },
      signal,
    );
  });
  if (saved) {
    text.value = "";
    submissionID.value = requestID().toUpperCase();
    draftFailed = false;
    join.value = false;
    tray.value = false;
    await nextTick();
    resize();
    if (scroll.value) scroll.value.scrollTop = scroll.value.scrollHeight;
    queueRead();
  }
}
async function reload() {
  const saved = await run((signal) => request("bootstrap", {}, signal));
  if (saved) {
    // An interrupted commit may already have succeeded. Reconcile the same ID
    // before allowing another send; never silently discard unsaved local input.
    if (messages.value.some((m) => m.id === submissionID.value && m.own)) {
      text.value = "";
      submissionID.value = requestID().toUpperCase();
      draftFailed = false;
      join.value = false;
    }
    await nextTick();
    resize();
    queueRead();
  }
}
function toggleTray() {
  tray.value = !tray.value;
  if (tray.value) editor.value?.blur();
}
function focus() {
  tray.value = false;
}
async function openPhoto(source: "library" | "camera", confirmJoin = false) {
  const currentRoom = room.value;
  const owner = data.value.account?.id;
  if (!currentRoom || !owner || locked.value || failed.value) return;
  if (!currentRoom.joined && !confirmJoin) {
    editor.value?.blur();
    photoJoinSource.value = source;
    join.value = true;
    return;
  }
  openingPhoto.value = true;
  try {
    if (!(await flushDraft()) || !active || failed.value || data.value.account?.id !== owner) return;
    editor.value?.blur();
    tray.value = false;
    const target = {kind: "room" as const, id: currentRoom.id, confirmJoin};
    const sent = await run(signal => sendChatPhoto(target, source, signal));
    if (sent && active) await photoSent();
  } finally {
    openingPhoto.value = false;
  }
}
function closeJoin() {
  join.value = false;
  photoJoinSource.value = undefined;
}
function confirmFirstSend() {
  const source = photoJoinSource.value;
  if (!source) {
    void submit(true);
    return;
  }
  closeJoin();
  void openPhoto(source, true);
}
function attachment(key: string) {
  if (key === "photos" || key === "camera")
    void openPhoto(key === "photos" ? "library" : "camera");
  else if (key === "expression") void openExpressions();
  else if (key === "location") void openLocation();
  else emit("notice", "chat.media.pending");
}
async function openLocation() {
  if (locked.value || failed.value || !(await flushDraft()) || !active) return;
  editor.value?.blur();
  tray.value = false;
  locationOpen.value = true;
}
async function openExpressions() {
  if (locked.value || failed.value || !(await flushDraft()) || !active) return;
  editor.value?.blur();
  tray.value = false;
  expressionOpen.value = true;
}
async function expressionSent(id: string) {
  expressionOpen.value = false;
  await photoSent();
  if (active) playingExpression.value = id;
}
async function photoSent() {
  tray.value = false;
  await nextTick();
  if (scroll.value) scroll.value.scrollTop = scroll.value.scrollHeight;
  queueRead();
}
function scrollTop() {
  return scroll.value?.scrollTop ?? 0;
}
function restore(offset = 0) {
  if (scroll.value) scroll.value.scrollTop = offset;
  queueRead();
}
defineExpose({ scrollTop, restore, flushDraft });
function time(value: number) {
  return new Intl.DateTimeFormat(clockLocale[language.value], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(value);
}
function separator(index: number) {
  return (
    index === 0 ||
    messages.value[index]!.createdAt - messages.value[index - 1]!.createdAt >
      600000
  );
}
async function markVisible() {
  if (
    !active ||
    !room.value?.joined ||
    failed.value ||
    voiceOpen.value ||
    openingPhoto.value ||
    !!viewPhoto.value ||
    expressionOpen.value ||
    locationOpen.value ||
    !!viewLocation.value ||
    !!playingExpression.value ||
    document.visibilityState === "hidden" ||
    readController
  )
    return;
  const box = scroll.value?.getBoundingClientRect();
  if (!box) return;
  const ids = Array.from(
    scroll.value!.querySelectorAll<HTMLElement>("[data-message-id]"),
  )
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return r.top < box.bottom && r.bottom > box.top;
    })
    .map((el) => el.dataset.messageId!)
    .filter(
      (id) =>
        !marked.has(id) && !messages.value.find((m) => m.id === id)?.hidden,
    );
  if (!ids.length) return;
  const controller = new AbortController();
  readController = controller;
  try {
    await request(
      "chat.read",
      { roomID: props.route.id, messageIDs: ids },
      controller.signal,
    );
    if (active) ids.forEach((id) => marked.add(id));
  } catch (e) {
    if (active && !controller.signal.aborted)
      error.value = e instanceof BridgeError ? e.key : "save.failed";
  } finally {
    if (readController === controller) readController = undefined;
  }
}
function queueRead() {
  clearTimeout(readTimer);
  readTimer = setTimeout(() => {
    readWrites = markVisible();
  }, 150);
}
function scrolling() {
  emit("scrolling");
  queueRead();
}
watch(
  [
    voiceOpen,
    openingPhoto,
    viewPhoto,
    expressionOpen,
    playingExpression,
    locationOpen,
    viewLocation,
  ],
  () => queueRead(),
);
async function dismissPrompt() {
  await run((s) =>
    request("chat.dismissPrompt", { roomID: props.route.id }, s),
  );
}
function pagehide() {
  /* Input was already queued on every edit. Do not defer its only save here. */ readController?.abort();
}
watch(
  () => messages.value.length,
  () => {
    void nextTick().then(queueRead);
  },
);
onMounted(async () => {
  await nextTick();
  resize();
  queueRead();
  window.addEventListener("pagehide", pagehide);
});
onBeforeUnmount(() => {
  active = false;
  clearTimeout(readTimer);
  readController?.abort();
  window.removeEventListener("pagehide", pagehide);
});
</script>
<template>
  <section
    ref="page"
    class="page chat-page"
    :class="{ 'expression-open': expressionOpen }"
    data-keyboard-contained
    data-testid="room.screen"
    @pointerdown="
      (event) => {
        event.stopPropagation();
        dismiss(event);
      }
    "
  >
    <header class="chat-header">
      <TouchButton
        class="chat-nav"
        :disabled="locked"
        :aria-label="t('back')"
        data-swipe-back
        data-testid="navigation.back"
        @activate="$emit('back')"
        ><img :src="image('ChatBack')" alt=""
      /></TouchButton>
      <div class="chat-heading">
        <h1>{{ room ? local(room.title) || originalText(room.title) : t("rooms.room") }}</h1>
        <p v-if="room">
          {{ t("rooms.members", room.members) }} ·
          {{ t("directory." + room.kind) }}
        </p>
      </div>
      <TouchButton
        class="chat-nav"
        :disabled="locked || !room"
        :aria-label="t('chat.more')"
        data-testid="chat.more"
        @activate="room && $emit('reportRoom', room.id)"
        ><img :src="image('ChatMore')" alt=""
      /></TouchButton>
    </header>
    <div
      ref="scroll"
      class="chat-scroll"
      data-testid="chat.scroll"
      @scroll.passive="scrolling"
    >
      <p v-if="room" class="chat-guideline">{{ t("rooms.guideline") }}</p>
      <div v-if="!room || failed" class="chat-empty">
        <img :src="image('EmptyWeather')" alt="" />
        <p>{{ t(failed ? "chat.loadFailed" : "rooms.missing") }}</p>
        <TaskStatus
          v-if="failed"
          :busy="busy"
          :error="error"
          :uncertain="uncertain"
          @cancel="cancel"
          @reload="reload"
        />
        <TouchButton v-if="failed" :busy="busy" @activate="reload">{{
          t("retry")
        }}</TouchButton>
      </div>
      <template v-else>
        <p v-if="!messages.length" class="chat-empty">{{ t("chat.empty") }}</p>
        <template v-for="(m, index) in messages" :key="m.id">
          <p v-if="separator(index)" class="chat-time">
            {{ time(m.createdAt) }}
          </p>
          <article
            class="chat-message"
            :class="{
              own: m.own,
              photo: m.kind === 'photo',
              location: m.kind === 'location',
            }"
            :data-message-id="m.id"
            :data-testid="'chat.message.' + m.id"
          >
            <TouchButton
              class="chat-avatar"
              :disabled="m.own || locked"
              :aria-label="m.own ? m.name : t('chat.viewProfile', m.name ?? 'Wemua')"
              :data-testid="'chat.author.' + m.authorID"
              @activate="$emit('open', { page: 'profile', id: m.authorID })"
              ><img :src="image(m.avatar ?? 'AvatarCloud')" alt=""
            /></TouchButton>
            <div class="chat-content">
              <strong>{{ m.name }}</strong>
              <TouchButton
                v-if="m.kind === 'photo'"
                class="chat-photo"
                :disabled="locked"
                :aria-label="t('chat.photo.open')"
                :data-testid="'chat.photo.view.' + m.id"
                @activate="viewPhoto = 'media:' + m.photoMediaIDs![0]"
              >
                <PhotoImage
                  :reference="'media:' + m.photoMediaIDs![0]"
                  :attempt="photoAttempt"
                  :alt="t('chat.photo.label')"
                />
              </TouchButton>
              <TouchButton
                v-else-if="m.kind === 'expression'"
                class="chat-expression-message"
                :disabled="locked"
                :aria-label="t('expression.replay', t(m.emojiID!))"
                :data-testid="'expression.replay.' + m.id"
                @activate="playingExpression = m.emojiID!"
              >
                <img :src="expressionAsset(m.emojiID)" :alt="t(m.emojiID!)" />
              </TouchButton>
              <VoiceNote published v-else-if="m.kind === 'voice' && m.voice" :voice="m.voice" :disabled="locked" />
              <LocationMessageCard
                v-else-if="m.kind === 'location' && m.location"
                :location="m.location"
                :disabled="locked"
                :suspended="
                  voiceOpen ||
                  locationOpen ||
                  !!viewLocation ||
                  openingPhoto ||
                  expressionOpen ||
                  !!playingExpression ||
                  !!viewPhoto
                "
                @open="viewLocation = { ...m.location }"
              />
              <p v-else class="chat-bubble">{{ originalText(m.body) }}</p>
            </div>
          </article>
        </template>
        <aside v-if="showPrompt" class="chat-prompt" data-testid="chat.prompt">
          <img class="chat-robot" :src="image('ChatRobot')" alt="" /><strong>{{
            t("chat.prompt")
          }}</strong
          ><TouchButton
            class="chat-close"
            :disabled="locked"
            :aria-label="t('chat.prompt.close')"
            data-testid="chat.prompt.close"
            @activate="dismissPrompt"
            ><img :src="image('ChatPromptClose')" alt=""
          /></TouchButton>
        </aside>
      </template>
    </div>
    <footer v-if="room && !failed" class="chat-footer">
      <div
        v-if="
          !expressionOpen &&
          (voicePending ||
            locationSelection ||
            expressionSelection ||
            busy ||
            openingVoice ||
            error ||
            uncertain ||
            length > 500)
        "
        class="chat-feedback"
      >
        <TouchButton v-if="voicePending" :disabled="locked" :busy="openingVoice" class="chat-photo-continue" data-testid="chat.voice.continue" @activate="openVoice">{{ t('chat.voice.pending') }}</TouchButton>
        <TouchButton
          v-if="locationSelection"
          :disabled="locked"
          class="chat-photo-continue"
          data-testid="location.continue"
          @activate="openLocation"
          >{{ t("location.pending") }}</TouchButton
        >
        <TouchButton
          v-if="expressionSelection"
          :disabled="locked"
          class="chat-photo-continue"
          data-testid="expression.continue"
          @activate="openExpressions"
          >{{ t("expression.pending") }}</TouchButton
        >
        <TaskStatus
          :busy="busy || openingVoice"
          :error="error"
          :uncertain="uncertain"
          @cancel="openingVoice ? cancelVoiceOpening() : cancel()"
          @reload="reload"
        />
        <TouchButton
          v-if="error && !busy && !uncertain"
          class="chat-retry"
          data-testid="chat.retry"
          @activate="draftFailed ? draft() : reload()"
          >{{ t("retry") }}</TouchButton
        >
        <p v-if="length > 500" class="chat-limit" role="alert">
          {{ t("chat.textInvalid") }} {{ length }}/500
        </p>
      </div>
      <ChatExpressionDrawer
        v-if="expressionOpen && route.id"
        :target="{kind:'room',id:route.id}"
        @sent="expressionSent"
        @close="expressionOpen = false"
      />
      <div v-else class="chat-composer">
        <TouchButton
          v-if="voiceAllowed"
          class="chat-mic"
          :busy="openingVoice"
          :disabled="locked"
          :aria-label="t('chat.voice')"
          data-testid="chat.voice"
          @activate="openVoice"
          ><img :src="image('ChatMic')" alt=""
        /></TouchButton>
        <textarea
          ref="editor"
          v-model="text"
          :disabled="locked"
          :aria-label="t('chat.placeholder')"
          :placeholder="t('chat.placeholder')"
          :aria-invalid="length > 500"
          rows="1"
          data-testid="chat.input"
          @focus="focus"
          @input="input"
        />
        <TouchButton
          class="chat-add"
          :disabled="locked"
          :aria-label="t(tray ? 'chat.attachments.close' : 'chat.attachments')"
          :aria-expanded="tray"
          data-testid="chat.attachments"
          @activate="toggleTray"
          ><img :src="image(tray ? 'ChatTrayClose' : 'ChatAdd')" alt=""
        /></TouchButton>
        <TouchButton
          class="chat-send"
          :disabled="!canSend"
          :busy="busy"
          :aria-label="t('chat.send')"
          data-testid="chat.send"
          @activate="send"
          ><img :src="image('ChatSend')" alt=""
        /></TouchButton>
      </div>
      <div v-if="tray" class="chat-tray" data-testid="chat.tray">
        <TouchButton
          v-for="item in [
            { key: 'photos', icon: 'ChatPhotos' },
            { key: 'camera', icon: 'ChatCamera' },
            { key: 'expression', icon: 'ChatExpression' },
            { key: 'location', icon: 'ChatLocation' },
          ]"
          :key="item.key"
          :disabled="locked"
          :data-testid="'chat.' + item.key"
          @activate="attachment(item.key)"
          ><img :src="image(item.icon)" alt="" /><span>{{
            t("chat." + item.key)
          }}</span></TouchButton
        >
      </div>
    </footer>
    <ScreenTransition kind="sheet">
      <div
      v-if="join"
      ref="dialog"
      class="modal-mask chat-join-mask"
      @keydown.esc="!locked && closeJoin()"
    >
      <section
        role="alertdialog"
        aria-modal="true"
        :aria-label="t('chat.join.title')"
        class="notice-dialog"
      >
        <h2>{{ t("chat.join.title") }}</h2>
        <p>{{ t("chat.join.detail") }}</p>
        <TaskStatus
          :busy="busy"
          :error="error"
          :uncertain="uncertain"
          @cancel="cancel"
          @reload="reload"
        /><TouchButton
          kind="primary gradient"
          :busy="busy"
          :disabled="uncertain || navigationBusy"
          data-testid="chat.join.confirm"
          @activate="confirmFirstSend"
          >{{ t(photoJoinSource === "camera" ? "media.camera" : photoJoinSource === "library" ? "media.library" : "chat.join.send") }}</TouchButton
        ><TouchButton
          :disabled="locked"
          data-testid="chat.join.cancel"
          @activate="closeJoin"
          >{{ t("cancel") }}</TouchButton
        >
      </section>
    </div>
    </ScreenTransition>
    <ScreenTransition kind="cover">
      <ChatVoiceComposer v-if="voiceAllowed && voiceOpen && route.id" :target="{kind:'room',id:route.id}" @close="voiceOpen=false" @sent="photoSent" />
    </ScreenTransition>
    <ScreenTransition kind="fade">
      <PhotoViewer
      v-if="viewPhoto"
      :reference="viewPhoto"
      @close="
        viewPhoto = '';
        photoAttempt++;
      "
    />
    </ScreenTransition>
    <ScreenTransition kind="cover">
      <LocationSelector
      v-if="(locationOpen || viewLocation) && route.id"
      :target="{kind:'room',id:route.id}"
      :viewing="viewLocation"
      @sent="photoSent"
      @close="
        locationOpen = false;
        viewLocation = undefined;
      "
    />
    </ScreenTransition>
    <ScreenTransition kind="fade">
      <ExpressionPlayback
      v-if="playingExpression"
      :emoji-i-d="playingExpression"
      @close="playingExpression = ''"
    />
    </ScreenTransition>
  </section>
</template>
