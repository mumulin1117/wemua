<script setup lang="ts">
import ScreenTransition from "./ScreenTransition.vue";
import { computed, onMounted, ref, watch } from "vue";
import {
  snapshot,
  request,
  t,
  image,
  local,
  type Route,
  type Result,
} from "../services/state";
import { useTask } from "../composables/task";
import { useModalIsolation } from "../composables/modalIsolation";
import PageHeader from "./PageHeader.vue";
import TouchButton from "./TouchButton.vue";
import TaskStatus from "./TaskStatus.vue";
const props = defineProps<{ route: Route; busy: boolean }>();
const emit = defineEmits<{
  back: [];
  open: [string];
  tests: [];
  recommend: [string, (saved: boolean) => void];
}>();
const { busy: working, error, uncertain, run, cancel } = useTask();
const test = computed(() =>
  snapshot.value!.tests.find((t) => t.id === props.route.id),
);
const record = computed(
  () => snapshot.value!.mindRecords[props.route.id ?? ""] ?? {},
);
const index = ref(record.value.active?.questionIndex ?? 0),
  answers = ref<Record<string, string>>({ ...record.value.active?.answers });
watch(
  () => record.value.active?.id,
  () => {
    index.value = record.value.active?.questionIndex ?? 0;
    answers.value = { ...record.value.active?.answers };
  },
);
const question = computed(() => test.value?.questions[index.value]);
const resultID = ref<string | null>(null),
  restartID = ref<string | null>(null);
const restartDialog = ref<HTMLElement>();
useModalIsolation(restartDialog);
const result = computed<Result | undefined>(() =>
  resultID.value
    ? snapshot.value!.mindRecords[resultID.value]?.latest
    : undefined,
);
const dimension = computed(() =>
  result.value ? snapshot.value!.dimensions[result.value.dimension] : undefined,
);
onMounted(() => {
  if (
    props.route.page === "mindQuestions" &&
    !record.value.active &&
    record.value.latest
  )
    resultID.value = props.route.id!;
});
async function begin(id: string, restart = false) {
  const next = await run((s) =>
    request("mind.begin", { testID: id, restart }, s),
  );
  if (next) {
    restartID.value = null;
    resultID.value = null;
    emit("open", id);
  }
}
function selectTest(id: string) {
  const r = snapshot.value!.mindRecords[id];
  if (r?.active) emit("open", id);
  else if (r?.latest) resultID.value = id;
  else void begin(id);
}
async function save(at: number, signal?: AbortSignal) {
  const active = record.value.active;
  if (!active || !test.value) return;
  return request(
    "mind.progress",
    {
      testID: test.value.id,
      attemptID: active.id,
      answers: answers.value,
      questionIndex: at,
    },
    signal,
  );
}
async function choose(optionID: string) {
  if (!question.value) return;
  answers.value = { ...answers.value, [question.value.id]: optionID };
  await run((s) => save(index.value, s));
}
async function advance() {
  if (
    !question.value ||
    !answers.value[question.value.id] ||
    !record.value.active ||
    !test.value
  )
    return;
  await run(async (s) => {
    await save(index.value, s);
    if (s.aborted) return;
    if (index.value < 3) {
      await save(index.value + 1, s);
      if (!s.aborted) index.value++;
    } else {
      await request(
        "mind.complete",
        { testID: test.value!.id, attemptID: record.value.active!.id },
        s,
      );
      if (!s.aborted) resultID.value = test.value!.id;
    }
  });
}
async function previous() {
  if (index.value === 0) {
    emit("tests");
    return;
  }
  await run(async (s) => {
    await save(index.value - 1, s);
    if (!s.aborted) index.value--;
  });
}
function closeResult() {
  resultID.value = null;
  emit("tests");
}
function meet() {
  if (!resultID.value) return;
  emit("recommend", resultID.value, (saved) => {
    if (saved) resultID.value = null;
    else error.value = "save.failed";
  });
}
</script>
<template>
  <div class="mind-content">
    <img class="mind-clouds" :src="image('MindClouds')" alt="" /><PageHeader
      :title="
        route.page === 'mindTests'
          ? t('mindTest').replace('\n', ' ')
          : local(test?.title)
      "
      back
      :busy="busy || working"
      @back="route.page === 'mindQuestions' ? previous() : $emit('back')"
    />
    <template v-if="route.page === 'mindTests'"
      ><div class="mind-list">
        <template v-for="test in snapshot!.tests" :key="test.id"
          ><TouchButton
            class="notebook"
            :data-testid="'mind.test.' + test.id"
            :disabled="working || busy"
            @activate="selectTest(test.id)"
            ><div
              class="notebook-art"
              :style="{ borderImageSource: `url('${image('MindNotebook')}')` }"
              aria-hidden="true"
            ></div>
            <span class="notebook-tag">{{ t("mind.type") }}</span
            ><strong>{{ local(test.title) }}</strong
            ><span class="notebook-cta">{{
              t(
                snapshot!.mindRecords[test.id]?.active
                  ? "mind.resume"
                  : snapshot!.mindRecords[test.id]?.latest
                    ? "mind.viewResult"
                    : "mind.discover",
              )
            }}</span
            ><img
              class="notebook-arrow"
              :src="image('MindArrow')"
              alt="" /></TouchButton
          ><TouchButton
            v-if="
              snapshot!.mindRecords[test.id]?.active &&
              snapshot!.mindRecords[test.id]?.latest
            "
            class="view-previous"
            @activate="resultID = test.id"
            >{{ t("mind.viewPrevious") }}</TouchButton
          ></template
        >
      </div>
      <div class="mind-disclaimer">
        <img :src="image('MindInfo')" alt="" />
        <p>{{ t("mind.disclaimer") }}</p>
      </div></template
    >
    <template v-else-if="question && record.active"
      ><div class="notebook question-notebook">
        <div
          class="notebook-art"
          :style="{ borderImageSource: `url('${image('MindNotebook')}')` }"
          aria-hidden="true"
        ></div>
        <span class="notebook-tag">{{ index + 1 }}/4</span
        ><strong>{{ local(question.text) }}</strong
        ><span class="notebook-cta">{{ t("mind.discover") }}</span>
      </div>
      <div class="mind-options">
        <TouchButton
          v-for="option in question.options"
          :key="option.id"
          class="mind-option"
          :disabled="working || busy"
          :aria-pressed="answers[question.id] === option.id"
          :data-testid="'mind.option.' + option.letter"
          @activate="choose(option.id)"
          ><span class="option-badge"
            ><img :src="image('MindOptionBadge')" alt="" /><span>{{
              option.letter
            }}</span></span
          ><span class="option-body">{{ local(option.text) }}</span
          ><img
            class="option-state"
            :src="
              image(
                answers[question.id] === option.id
                  ? 'MindSelected'
                  : 'MindUnselected',
              )
            "
            alt=""
        /></TouchButton>
      </div>
      <TouchButton
        kind="primary gradient"
        class="mind-next"
        :busy="working"
        :disabled="busy || !answers[question.id]"
        data-testid="mind.next"
        @activate="advance"
        >{{ t(index === 3 ? "mind.seeResult" : "next") }}</TouchButton
      >
      <div class="mind-secondary">
        <TouchButton :disabled="working || busy" @activate="previous">{{
          t("mind.previous")
        }}</TouchButton
        ><TouchButton :disabled="working || busy" @activate="$emit('tests')">{{
          t("mind.leave")
        }}</TouchButton>
      </div></template
    >
    <p v-else-if="route.page === 'mindQuestions'" class="empty-panel">
      {{ t("mind.unavailable") }}
    </p>
    <TaskStatus
      :busy="working"
      :error="error"
      :uncertain="uncertain"
      @cancel="cancel"
      @reload="() => run((s) => request('bootstrap', {}, s))"
    />
    <ScreenTransition kind="sheet">
      <div v-if="result && dimension" class="modal-mask mind-mask">
      <section
        class="mind-result"
        role="dialog"
        aria-modal="true"
        :aria-label="local(dimension.title)"
      >
        <TouchButton
          class="sheet-close"
          :aria-label="t('close')"
          data-testid="mind.result.close"
          @activate="closeResult"
          >×</TouchButton
        ><img class="mind-result-art" :src="image('MindInfo')" alt="" />
        <h2>{{ local(dimension.title) }}</h2>
        <p>{{ local(dimension.detail) }}</p>
        <aside>{{ t("mind.reassurance") }}</aside>
        <TouchButton
          kind="primary gradient"
          data-testid="mind.meet"
          :busy="busy || working"
          @activate="meet"
          >{{ t("mind.meet") }}</TouchButton
        ><TouchButton @activate="restartID = resultID">{{
          t("mind.restart")
        }}</TouchButton>
      </section>
    </div>
    </ScreenTransition>
    <ScreenTransition kind="alert">
      <div v-if="restartID" ref="restartDialog" class="modal-mask notice-mask">
        <section class="notice-dialog" role="alertdialog" aria-modal="true">
          <p>{{ t("mind.restart.message") }}</p>
          <div class="sheet-actions">
            <TouchButton
              :disabled="working"
              data-testid="mind.restart.cancel"
              @activate="restartID = null"
              >{{ t("cancel") }}</TouchButton
            ><TouchButton
              kind="primary gradient"
              :busy="working"
              data-testid="mind.restart.confirm"
              @activate="begin(restartID, true)"
              >{{ t("mind.restart.confirm") }}</TouchButton
            >
          </div>
          <TaskStatus :busy="working" :error="error" @cancel="cancel" />
        </section>
      </div>
    </ScreenTransition>
  </div>
</template>
