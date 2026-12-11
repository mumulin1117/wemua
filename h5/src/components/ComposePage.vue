<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { snapshot, request, t, image, local } from "../services/state";
import {pickPhotos,inspectPhotos,releasePhotos,photoPolicy,type PhotoFile} from "../services/photos";
import PhotoImage from "./PhotoImage.vue";
import PhotoViewer from "./PhotoViewer.vue";
import ScreenTransition from './ScreenTransition.vue';
import {voiceMediaIDs} from '../business/voicePolicy';
import type { Mood } from "../services/state";
import type { PublishingDraft, PollFields } from "../business/models";
import { count } from "../business/rules";
import { canPublish, validPoll, momentTopics } from "../business/publishing";
import { BridgeError,bridgeCall } from "../services/bridge";
import { useTask } from "../composables/task";
import { useBlankTapDismiss } from "../composables/blankTapDismiss";
import { useModalIsolation } from '../composables/modalIsolation';
import TouchButton from "./TouchButton.vue";
import PageHeader from "./PageHeader.vue";
import TaskStatus from "./TaskStatus.vue";
import WeatherGrid from "./WeatherGrid.vue";
const data = computed(() => snapshot.value!);
const draft = ref<PublishingDraft>(),
  ready = ref(false),
  modal = ref(""),
  notice = ref("");
const { busy, error, uncertain, run, cancel } = useTask();
const candidatePhotos=ref<PhotoFile[]>([]),viewPhoto=ref(''),photoChecking=ref(false),missingPhotos=ref(new Set<string>());
const photoAttempt=ref(0);
const saving = ref(false),
  saveError = ref("");
const blankTap = useBlankTapDismiss();
const modalRoot=ref<HTMLElement>();useModalIsolation(modalRoot);
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const success = computed(() => !!data.value.publishing?.receipt);
const stage = computed(() => draft.value?.editorPage === "voice" ? "main" : (draft.value?.editorPage ?? "main"));
const bodyCount = computed(() => count(draft.value?.body ?? ""));
// 有效内容可先点击分享，再引导补选情绪；实际提交仍执行完整校验。
const shareReady = computed(() => !!draft.value && !photoChecking.value && missingPhotos.value.size===0 && canPublish(draft.value, { requireMood: false }));
const topic = computed(() =>
  momentTopics.find((v) => v.id === draft.value?.topicID),
);
const topicList = computed(() => {
  const q = (draft.value?.topicQuery ?? "")
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase();
  return momentTopics.filter((v) =>
    [v.title.en, v.title.th, local(v.title)].some((text) =>
      text.normalize("NFKC").toLocaleLowerCase().includes(q),
    ),
  );
});
const title = computed(() =>
  t(
    success.value
      ? "publish.successNav"
      : stage.value === "poll"
        ? "publish.pollNav"
        : stage.value === "topic"
          ? "publish.topicNav"
          : "publish.title",
  ),
);
function meaningful(d: PublishingDraft) {
  return !!(
    d.body ||
    d.topicID ||
    d.poll ||
    d.photoMediaIDs?.length ||
    d.voiceDraft || d.voiceEditor ||
    d.pollEditor?.question ||
    d.pollEditor?.options.some(Boolean)
  );
}
let revision = 0,
  version = 0,
  savedVersion = 0,
  timer: ReturnType<typeof setTimeout> | undefined,
  active = true;
let savingPromise: Promise<void> | undefined,
  saveController: AbortController | undefined;
function loadDraft() {
  const d = data.value.publishing?.draft;
  draft.value = d ? clone(d) : undefined;
  revision = d?.revision ?? 0;
  version = 0;
  savedVersion = 0;
}
function fields(d: PublishingDraft) {
  const {
    body,
    mood,
    topicID,
    topicEditorID,
    poll,
    pollEditor,
    editorPage,
    topicQuery,
  } = d;
  return {
    body,
    mood,
    topicID,
    topicEditorID,
    poll,
    pollEditor,
    editorPage: editorPage === "voice" ? "main" : editorPage,
    topicQuery,
    photoMediaIDs:d.photoMediaIDs??[],
  };
}
function dirty() {
  version++;
  clearTimeout(timer);
  timer = setTimeout(() => void flush().catch(() => {}), 500);
}
async function flush(): Promise<void> {
  clearTimeout(timer);
  if (savingPromise) {
    await savingPromise;
    if (version > savedVersion) return flush();
    return;
  }
  if (!draft.value || version === savedVersion || !active) return;
  const d = clone(draft.value),
    target = version;
  saving.value = true;
  saveError.value = "";
  saveController = new AbortController();
  savingPromise = (async () => {
    try {
      const state = await request(
        "publishing.save",
        { draftID: d.id, revision, fields: fields(d) },
        saveController!.signal,
      );
      if (!active) return;
      revision = state.publishing!.draft!.revision;
      savedVersion = target;
    } catch (e) {
      if (active)
        saveError.value = e instanceof BridgeError ? e.key : "save.failed";
      throw e;
    } finally {
      saving.value = false;
      savingPromise = undefined;
      saveController = undefined;
    }
  })();
  await savingPromise;
  if (version > savedVersion) return flush();
}
async function start() {
  const existing = data.value.publishing?.draft;
  const result = await run((s) => request("publishing.open", {}, s));
  if (!result) return;
  loadDraft();
  ready.value = true;
  if (existing && meaningful(existing) && !success.value)
    modal.value = "resume";
}
let attachmentIntent:ReturnType<typeof fields>|undefined;
async function reconcile() {
  await run(async (s) => {
    const old = draft.value ? clone(draft.value) : undefined;
    const state = await request("bootstrap", {}, s);
    if (s.aborted) return;
    const persisted = state.publishing?.draft;
    if (persisted && old?.id === persisted.id) {
      revision = persisted.revision;
      const applied=attachmentIntent&&JSON.stringify(persisted.photoMediaIDs??[])===JSON.stringify(attachmentIntent.photoMediaIDs)&&JSON.stringify(persisted.poll)===JSON.stringify(attachmentIntent.poll);
      draft.value={...old,photoMediaIDs:[...(persisted.photoMediaIDs??[])],poll:clone(persisted.poll),voiceDraft:clone(persisted.voiceDraft??null),voiceEditor:clone(persisted.voiceEditor??null)};
      if(applied){draft.value.editorPage=persisted.editorPage;draft.value.pollEditor=clone(persisted.pollEditor);candidatePhotos.value=[];modal.value='';attachmentIntent=undefined;}
      version++;
      savedVersion = version - 1;
    } else loadDraft();
    ready.value = true;
    saveError.value = "";
  });
}
async function changeStage(next: "main" | "topic" | "poll") {
  if (!draft.value || busy.value) return;
  if (next === "topic") draft.value.topicEditorID = draft.value.topicID;
  if (next === "poll")
    draft.value.pollEditor = clone(
      draft.value.poll ?? { question: "", options: ["", ""] },
    );
  draft.value.editorPage = next;
  dirty();
  await nextTick();
}
function cancelStage() {
  if (!draft.value) return;
  if (stage.value === "poll") draft.value.pollEditor = null;
  if (stage.value === "topic") draft.value.topicEditorID = null;
  draft.value.editorPage = "main";
  dirty();
}
function acceptStage() {
  if (!draft.value) return;
  if (stage.value === "poll") {
    if (!validPoll(draft.value.pollEditor)) return;
    if(draft.value.photoMediaIDs?.length){modal.value='replacePhotosWithPoll';return;}
    draft.value.poll = clone(draft.value.pollEditor);
    draft.value.pollEditor = null;
  } else {
    draft.value.topicID = draft.value.topicEditorID;
    draft.value.topicEditorID = null;
  }
  draft.value.editorPage = "main";
  dirty();
}
function back() {
  if (busy.value) return;
  if (success.value) {
    void finish("source");
    return;
  }
  if (stage.value !== "main") {
    cancelStage();
    return;
  }
  if (draft.value && meaningful(draft.value)) modal.value = "leave";
  else void leave(true);
}
async function leave(discard: boolean) {
  await run(async (s) => {
    if (!discard) await flush();
    else {
      clearTimeout(timer);
      await savingPromise;
    }
    const old=draft.value!.photoMediaIDs??[],oldVoice=clone(draft.value!);
    await request("publishing.leave", { draftID: draft.value!.id, discard }, s);
    if(discard){void releasePhotos(old).catch(()=>{});void cleanupVoice(oldVoice);}
  });
}
async function restart() {
  await run(async (s) => {
    clearTimeout(timer);
    await savingPromise;
    const old=draft.value!.photoMediaIDs??[],oldVoice=clone(draft.value!);
    await request("publishing.restart", { draftID: draft.value!.id }, s);
    void releasePhotos(old).catch(()=>{});
    void cleanupVoice(oldVoice);
    if (!s.aborted) {
      loadDraft();
      modal.value = "";
    }
  });
}
async function publish() {
  if (!shareReady.value) return;
  if (!draft.value?.mood) {
    (document.activeElement as HTMLElement)?.blur();
    modal.value = "mood";
    return;
  }
  await run(async (s) => {
    await flush();
    if (s.aborted) return;
    const oldVoice=clone(draft.value!);
    await request(
      "publishing.submit",
      {
        draftID: draft.value!.id,
        submissionID: draft.value!.submissionID,
        revision,
      },
      s,
    );
    if (!s.aborted) {
      (document.activeElement as HTMLElement)?.blur();
      loadDraft();
      void cleanupVoice(oldVoice);
    }
  });
}
async function finish(destination: "mine" | "source") {
  await run((s) => request("publishing.finish", { destination }, s));
}
function setMood(value: Mood) {
  if (draft.value) {
    draft.value.mood = value;
    dirty();
    modal.value = "";
  }
}
function background() {
  if (document.visibilityState === "hidden") void flush().catch(() => {});
}
function pagehide() {
  void flush().catch(() => {});
}
let inspectController:AbortController|undefined;
async function checkPhotos(){
 inspectController?.abort();const ids=[...(draft.value?.photoMediaIDs??[])];missingPhotos.value=new Set();
 if(!ids.length){photoChecking.value=false;return;}
 const controller=new AbortController();inspectController=controller;photoChecking.value=true;
 try{const result=await inspectPhotos(ids,controller.signal);if(!controller.signal.aborted){missingPhotos.value=new Set(ids.filter(id=>!result.items.some(item=>item.id===id)));photoAttempt.value++;}}
 catch{if(!controller.signal.aborted)missingPhotos.value=new Set(ids);}
 finally{if(inspectController===controller)photoChecking.value=false;}
}
watch(()=>JSON.stringify(draft.value?.photoMediaIDs??[]),()=>void checkPhotos());
async function choosePhotos(source:'library'|'camera'){
 if((draft.value?.photoMediaIDs?.length??0)>=photoPolicy.maxCount){notice.value='media.photoLimit';return;}
 modal.value='';(document.activeElement as HTMLElement)?.blur();
 const files=await run(signal=>pickPhotos(source,photoPolicy.maxCount-(draft.value?.photoMediaIDs?.length??0),signal));
 if(files?.length&&active){candidatePhotos.value=files;if(draft.value?.poll){modal.value='photoCandidate';}else{const saved=await persistPhotos([...(draft.value?.photoMediaIDs??[]),...files.map(f=>f.id)],true);if(saved)candidatePhotos.value=[];else if(active)modal.value='photoCandidate';}}
}
function cancelCandidate(){const ids=candidatePhotos.value.map(f=>f.id);candidatePhotos.value=[];modal.value='';void releasePhotos(ids).catch(()=>{});}
async function persistPhotos(photoMediaIDs:string[],replacingPoll=false){
 return run(async signal=>{
  await flush();if(signal.aborted)return false;
  const old=[...(draft.value!.photoMediaIDs??[])],next=fields(draft.value!);
  next.photoMediaIDs=photoMediaIDs;
  if(replacingPoll){next.poll=null;next.pollEditor=null;}
  attachmentIntent=clone(next);
  await request('publishing.save',{draftID:draft.value!.id,revision,fields:next},signal);
  if(signal.aborted)return false;
  loadDraft();attachmentIntent=undefined;void releasePhotos(old.filter(id=>!photoMediaIDs.includes(id))).catch(()=>{});return true;
 });
}
async function acceptPhotos(){
 photoAttempt.value++;
 const saved=await persistPhotos([...(draft.value!.photoMediaIDs??[]),...candidatePhotos.value.map(f=>f.id)],true);
 if(saved){candidatePhotos.value=[];modal.value='';}
}
async function removePhoto(id:string){await persistPhotos((draft.value!.photoMediaIDs??[]).filter(key=>key!==id));}
async function movePhoto(index:number,delta:number){
 const ids=[...(draft.value!.photoMediaIDs??[])],other=index+delta;if(other<0||other>=ids.length)return;
 [ids[index],ids[other]]=[ids[other]!,ids[index]!];await persistPhotos(ids);
}
async function replacePhotosWithPoll(){
 await run(async signal=>{
  await flush();const old=draft.value!.photoMediaIDs??[],next=fields(draft.value!);
  next.photoMediaIDs=[];next.poll=clone(draft.value!.pollEditor);next.pollEditor=null;next.editorPage='main';
  attachmentIntent=clone(next);
  await request('publishing.save',{draftID:draft.value!.id,revision,fields:next},signal);
  if(!signal.aborted){loadDraft();attachmentIntent=undefined;modal.value='';void releasePhotos(old).catch(()=>{});}
 });
}
async function cleanupVoice(old:PublishingDraft){
 const owner=data.value.account?.id??null;
 for(const id of [...new Set([old.voiceEditor?.processID,old.voiceEditor?.captureID].filter((v):v is string=>!!v))]){
  try{await bridgeCall('audio.cancel',{captureID:id},owner);await bridgeCall('audio.receipt',{captureID:id,action:'ack'},owner);}
  catch{try{await bridgeCall('audio.receipt',{captureID:id,action:'discard'},owner);}catch{}}
 }
 const ids=[...new Set([...voiceMediaIDs(old.voiceDraft),...voiceMediaIDs(old.voiceEditor)])];
 if(ids.length)try{await bridgeCall('media.release',{ids},owner);}catch{}
}
let focusFrame = 0;
function revealFocused() {
  cancelAnimationFrame(focusFrame);
  focusFrame = requestAnimationFrame(() => {
    const field = document.activeElement;
    if (
      !(field instanceof HTMLElement) ||
      !field.matches("input,textarea") ||
      !field.closest(".compose-page")
    )
      return;
    const scroller = field.closest<HTMLElement>(".compose-scroll");
    if (!scroller) return;
    const box = field.getBoundingClientRect(),
      area = scroller.getBoundingClientRect();
    if (box.height > area.height - 24) {
      if (box.top < area.top + 12 || box.top > area.bottom - 60)
        scroller.scrollTop += box.top - area.top - 12;
    } else if (box.bottom > area.bottom - 12)
      scroller.scrollTop += box.bottom - area.bottom + 12;
    else if (box.top < area.top + 12)
      scroller.scrollTop += box.top - area.top - 12;
  });
}
onMounted(() => {
  void start();
  document.addEventListener("visibilitychange", background);
  document.addEventListener("focusin", revealFocused);
  window.visualViewport?.addEventListener("resize", revealFocused);
  window.addEventListener("resize", revealFocused);
  window.addEventListener("pagehide", pagehide);
});
onBeforeUnmount(() => {
  active = false;
  inspectController?.abort();
  void releasePhotos(candidatePhotos.value.map(f=>f.id)).catch(()=>{});
  cancelAnimationFrame(focusFrame);
  document.removeEventListener("focusin", revealFocused);
  window.visualViewport?.removeEventListener("resize", revealFocused);
  window.removeEventListener("resize", revealFocused);
  clearTimeout(timer);
  saveController?.abort();
  document.removeEventListener("visibilitychange", background);
  window.removeEventListener("pagehide", pagehide);
});
watch(
  () => data.value.account?.id,
  () => {
    clearTimeout(timer);
    saveController?.abort();
  },
);
</script>
<template>
  <ScreenTransition :kind="stage === 'main' && !success ? 'pop' : 'push'">
  <section
    :key="success ? 'success' : stage"
    class="page compose-page"
    data-keyboard-contained
    data-testid="compose.screen"
    @pointerdown.stop="blankTap"
  >
    <PageHeader :title="title" back :busy="busy" @back="back" />
    <div
      v-if="success"
      class="compose-scroll publish-success"
      
      data-testid="publish.success"
    >
      <img :src="image('PublishSuccess')" alt="" />
      <h2>{{ t("publish.successTitle") }}</h2>
      <p>{{ t("publish.successDetail") }}</p>
    </div>
    <template v-else-if="ready && draft">
      <div
        class="compose-scroll"
        
        :class="'compose-stage-' + stage"
        :key="stage"
      >
        <template v-if="stage === 'main'">
          <div class="compose-identity">
            <img :src="image(data.account!.avatar)" alt="" />
            <div>
              <strong>{{ data.account!.nickname }}</strong>
              <p>{{ t("publish.sharing") }}</p>
            </div>
          </div>
          <div class="compose-writing">
            <label for="publish-body" class="sr-only">{{
              t("publish.placeholder")
            }}</label>
            <textarea
              id="publish-body"
              v-model="draft.body"
              :disabled="busy"
              :placeholder="t('publish.placeholder')"
              data-testid="publish.body"
              @input="dirty"
            />
            <div v-if="draft.photoMediaIDs?.length" class="compose-photo-strip" :aria-label="t('media.photos')">
              <div v-for="(id,index) in draft.photoMediaIDs" :key="id" class="compose-photo-tile">
                <TouchButton class="photo-preview" :disabled="busy" :aria-label="t('media.viewPhoto',index+1)" :data-testid="'photo.view.'+index" @activate="viewPhoto='media:'+id"><PhotoImage :reference="'media:'+id" :attempt="photoAttempt" @failed="missingPhotos=new Set([...missingPhotos,id])"/></TouchButton>
                <TouchButton class="photo-remove" :disabled="busy" :aria-label="t('media.removePhoto',index+1)" :data-testid="'photo.remove.'+index" @activate="removePhoto(id)"><img :src="image('PublishPhotoRemove')" alt=""/></TouchButton>
              </div>
            </div>
            <div v-if="draft.poll" class="compose-poll-preview">
              <strong>{{ draft.poll.question }}</strong>
              <div v-for="(option, index) in draft.poll.options" :key="index">
                <span>{{ index === 0 ? "A" : "B" }}</span
                >{{ option }}
              </div>
              <p>{{ t("publish.pollNote") }}</p>
            </div>
          </div>
          <p
            v-if="bodyCount > 0"
            class="compose-counter"
            :class="{ error: bodyCount > 500 }"
            role="status"
          >
            {{ bodyCount }} / 500
          </p>
          <h2 class="compose-context-title">{{ t("publish.context") }}</h2>
          <div class="compose-chips">
            <TouchButton
              class="compose-mood"
              :aria-label="t('publish.chooseMood')"
              :disabled="busy"
              data-testid="publish.mood"
              @activate="modal = 'mood'"
              >{{
                draft.mood ? t("mood." + draft.mood) : t("publish.chooseMood")
              }}</TouchButton
            ><TouchButton
              class="compose-topic"
              :aria-label="t('publish.topicNav')"
              :disabled="busy"
              data-testid="publish.topic"
              @activate="changeStage('topic')"
              >{{
                topic ? "# " + local(topic.title) : t("publish.addTopic")
              }}</TouchButton
            >
          </div>
          <h2 class="compose-expression-title">{{ t("publish.express") }}</h2>
          <div class="compose-media">
            <TouchButton
              v-for="kind in ['Photo', 'Poll']"
              :key="kind"
              :disabled="busy"
              :data-testid="'publish.' + kind.toLowerCase()"
              @activate="
                kind === 'Poll' ? changeStage('poll') : modal = 'photoSource'
              "
              ><img :src="image('Publish' + kind)" alt="" /><span>{{
                t("publish." + kind.toLowerCase())
              }}</span></TouchButton
            >
          </div>
        </template>
        <template v-else-if="stage === 'poll' && draft.pollEditor">
          <h2 class="compose-subtitle">{{ t("publish.pollTitle") }}</h2>
          <p class="compose-subdetail">{{ t("publish.pollDetail") }}</p>
          <div class="compose-poll-form">
            <label for="publish-question">{{ t("publish.question") }}</label
            ><textarea
              id="publish-question"
              v-model="draft.pollEditor.question"
              :disabled="busy"
              :placeholder="t('publish.questionPlaceholder')"
              data-testid="publish.question"
              @input="dirty"
            /><small>{{ count(draft.pollEditor.question) }} / 100</small>
            <template v-for="index in [0, 1]" :key="index"
              ><label :for="'publish-option-' + index">{{
                t(index === 0 ? "publish.optionA" : "publish.optionB")
              }}</label
              ><input
                :id="'publish-option-' + index"
                v-model="draft.pollEditor.options[index]"
                :disabled="busy"
                :placeholder="
                  t(
                    index === 0
                      ? 'publish.optionAPlaceholder'
                      : 'publish.optionBPlaceholder',
                  )
                "
                :data-testid="'publish.option.' + index"
                @input="dirty"
              /><small
                >{{ count(draft.pollEditor.options[index]!) }} / 50</small
              ></template
            >
            <TouchButton
              v-if="draft.poll"
              :disabled="busy"
              data-testid="publish.removePoll"
              @activate="
                draft.poll = null;
                draft.pollEditor = null;
                draft.editorPage = 'main';
                dirty();
              "
              >{{ t("publish.removePoll") }}</TouchButton
            >
            <div class="compose-poll-note">
              <strong>{{ t("publish.pollReassurance") }}</strong>
              <p>{{ t("publish.pollNote") }}</p>
            </div>
          </div>
        </template>
        <template v-else-if="stage === 'topic'">
          <h2 class="compose-subtitle">{{ t("publish.topicTitle") }}</h2>
          <p class="compose-subdetail">{{ t("publish.topicDetail") }}</p>
          <div class="compose-topic-search">
            <img :src="image('PublishSearch')" alt="" /><label
              for="publish-topic-search"
              class="sr-only"
              >{{ t("publish.topicSearch") }}</label
            ><input
              id="publish-topic-search"
              v-model="draft.topicQuery"
              :disabled="busy"
              :placeholder="t('publish.topicSearch')"
              data-testid="publish.topicSearch"
              @input="dirty"
            />
          </div>
          <div class="compose-topic-heading">
            <h3>{{ t("publish.forMoment") }}</h3>
            <span>{{
              t("publish.selected", draft.topicEditorID ? 1 : 0)
            }}</span>
          </div>
          <div class="compose-topics">
            <TouchButton
              v-for="item in topicList"
              :key="item.id"
              :aria-pressed="draft.topicEditorID === item.id"
              :class="{ selected: draft.topicEditorID === item.id }"
              :disabled="busy"
              :data-testid="'publish.topic.' + item.id"
              @activate="
                draft.topicEditorID =
                  draft.topicEditorID === item.id ? null : item.id;
                dirty();
              "
              ><img :src="image('PublishTopicHash')" alt="" /><span>{{
                local(item.title)
              }}</span
              ><img
                v-if="draft.topicEditorID === item.id"
                class="topic-tick"
                :src="image('PublishTopicCheck')"
                alt="" /><img
                v-else
                class="topic-plus"
                :src="image('SearchTopicPlus')"
                alt=""
            /></TouchButton>
          </div>
          <p v-if="!topicList.length" class="empty-panel">
            {{ t("publish.noTopics") }}
          </p>
          <p class="compose-topic-footnote">
            {{ t("publish.topicReassurance") }}
          </p>
        </template>
      </div>
    </template>
    <div class="compose-footer">
      <p v-if="photoChecking" class="compose-save-status" role="status">{{t('media.checking')}}</p>
      <p v-if="missingPhotos.size" class="error" role="alert">{{t('media.missing')}}</p>
      <TouchButton v-if="missingPhotos.size" data-testid="photo.retry" :disabled="photoChecking||busy" @activate="checkPhotos">{{t('retry')}}</TouchButton>
      <p v-if="saving" class="compose-save-status" role="status">
        {{ t("publish.saving") }}
      </p>
      <p v-if="saveError" class="error" role="alert">{{ t(saveError) }}</p>
      <TouchButton
        v-if="saveError"
        :disabled="busy || saving"
        @activate="reconcile"
        >{{ t("retry") }}</TouchButton
      >
      <TaskStatus
        :busy="busy"
        :error="error"
        :uncertain="uncertain"
        @cancel="cancel"
        @reload="reconcile"
      />
      <TouchButton v-if="!ready && !busy" kind="primary" @activate="start">{{
        t("retry")
      }}</TouchButton>
      <TouchButton
        v-if="success"
        kind="primary gradient"
        :busy="busy"
        data-testid="publish.mine"
        @activate="finish('mine')"
        >{{ t("publish.viewMine") }}</TouchButton
      >
      <TouchButton
        v-else-if="ready"
        kind="primary gradient"
        :busy="busy"
        :disabled="
          stage === 'main'
            ? !shareReady
            : stage === 'poll'
              ? !validPoll(draft?.pollEditor ?? null)
              : false
        "
        :data-testid="stage === 'main' ? 'publish.submit' : 'publish.done'"
        @activate="stage === 'main' ? publish() : acceptStage()"
        >{{
          t(
            stage === "main"
              ? "publish.submit"
              : stage === "poll"
                ? "publish.addPoll"
                : "done",
          )
        }}</TouchButton
      >
    </div>
    <ScreenTransition kind="alert">
      <div v-if="modal || notice" ref="modalRoot" class="modal-mask notice-mask">
      <section
        class="notice-dialog compose-dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <template v-if="notice"
          ><p>{{ t(notice) }}</p>
          <TouchButton kind="primary" @activate="notice = ''">{{
            t("ok")
          }}</TouchButton></template
        >
        <template v-else-if="modal==='photoSource'">
          <h2>{{t('media.addPhotos')}}</h2><p>{{t('media.sourceDetail')}}</p>
          <TouchButton :disabled="busy" data-testid="photo.library" @activate="choosePhotos('library')">{{t('media.library')}}</TouchButton>
          <TouchButton :disabled="busy" data-testid="photo.camera" @activate="choosePhotos('camera')">{{t('media.camera')}}</TouchButton>
          <TouchButton v-if="(draft?.photoMediaIDs?.length??0)>1" :disabled="busy" data-testid="photo.manage" @activate="modal='photoManage'">{{t('media.manage')}}</TouchButton>
          <TouchButton @activate="modal=''">{{t('cancel')}}</TouchButton>
        </template>
        <template v-else-if="modal==='photoCandidate'">
          <h2>{{t(draft?.poll?'media.replacePoll':'media.confirmPhotos')}}</h2>
          <div class="candidate-photos"><PhotoImage v-for="file in candidatePhotos" :key="file.id" :reference="'media:'+file.id" :attempt="photoAttempt"/></div>
          <TouchButton kind="primary" :disabled="busy" data-testid="photo.confirm" @activate="acceptPhotos">{{t('media.usePhotos')}}</TouchButton>
          <TouchButton :disabled="busy" data-testid="photo.cancelCandidate" @activate="cancelCandidate">{{t('cancel')}}</TouchButton>
        </template>
        <template v-else-if="modal==='photoManage'">
          <h2>{{t('media.manage')}}</h2><p>{{t('media.firstIsCover')}}</p>
          <div class="photo-management"><div v-for="(id,index) in draft?.photoMediaIDs??[]" :key="id"><PhotoImage :reference="'media:'+id" :attempt="photoAttempt"/><span>{{index+1}}</span><TouchButton :disabled="busy||index===0" :aria-label="t('media.moveEarlier',index+1)" :data-testid="'photo.earlier.'+index" @activate="movePhoto(index,-1)">{{t('media.earlier')}}</TouchButton><TouchButton :disabled="busy||index===(draft?.photoMediaIDs?.length??0)-1" :aria-label="t('media.moveLater',index+1)" :data-testid="'photo.later.'+index" @activate="movePhoto(index,1)">{{t('media.later')}}</TouchButton></div></div>
          <TouchButton :disabled="busy" @activate="modal=''">{{t('done')}}</TouchButton>
        </template>
        <template v-else-if="modal==='replacePhotosWithPoll'">
          <p>{{t('media.replacePhotos')}}</p><TouchButton kind="primary" :disabled="busy" data-testid="photo.replaceWithPoll" @activate="replacePhotosWithPoll">{{t('publish.addPoll')}}</TouchButton><TouchButton :disabled="busy" @activate="modal=''">{{t('cancel')}}</TouchButton>
        </template>
        <template v-else-if="modal === 'mood'"
          ><h2>{{ t("publish.chooseMood") }}</h2>
          <WeatherGrid
            :model-value="draft?.mood ?? null"
            :busy="busy"
            @update:model-value="setMood"
          /><TouchButton data-testid="publish.mood.cancel" @activate="modal = ''">{{
            t("cancel")
          }}</TouchButton></template
        >
        <template v-else-if="modal === 'resume'"
          ><p>{{ t("publish.resumePrompt") }}</p>
          <TouchButton
            kind="primary"
            :disabled="busy"
            data-testid="publish.continue"
            @activate="modal = ''"
            >{{ t("publish.continue") }}</TouchButton
          ><TouchButton
            :disabled="busy"
            data-testid="publish.restart"
            @activate="modal = 'restart'"
            >{{ t("publish.startNew") }}</TouchButton
          ><TouchButton :disabled="busy" @activate="leave(false)">{{
            t("cancel")
          }}</TouchButton></template
        >
        <template v-else-if="modal === 'restart'"
          ><p>{{ t("publish.restartPrompt") }}</p>
          <TouchButton kind="primary" :disabled="busy" @activate="restart">{{
            t("publish.discard")
          }}</TouchButton
          ><TouchButton :disabled="busy" @activate="modal = 'resume'">{{
            t("cancel")
          }}</TouchButton></template
        >
        <template v-else
          ><p>{{ t("publish.leavePrompt") }}</p>
          <TouchButton
            kind="primary"
            :disabled="busy"
            data-testid="publish.saveDraft"
            @activate="leave(false)"
            >{{ t("publish.saveDraft") }}</TouchButton
          ><TouchButton
            :disabled="busy"
            data-testid="publish.discard"
            @activate="leave(true)"
            >{{ t("publish.discard") }}</TouchButton
          ><TouchButton
            :disabled="busy"
            data-testid="publish.keepEditing"
            @activate="modal = ''"
            >{{ t("publish.keepEditing") }}</TouchButton
          ></template
        >
        <TaskStatus
          :busy="busy"
          :error="error"
          :uncertain="uncertain"
          @cancel="cancel"
          @reload="reconcile"
        />
      </section>
    </div>
    </ScreenTransition>
    <ScreenTransition kind="fade">
      <PhotoViewer v-if="viewPhoto" :reference="viewPhoto" @close="viewPhoto=''"/>
    </ScreenTransition>
  </section>
  </ScreenTransition>
</template>
