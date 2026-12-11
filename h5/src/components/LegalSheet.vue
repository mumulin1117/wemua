<script setup lang="ts">
import { nextTick, onMounted, onBeforeUnmount, ref } from "vue";
import { image, language, request, t } from "../services/state";
import { useTask } from "../composables/task";
import ScreenTransition from './ScreenTransition.vue';
import TouchButton from "./TouchButton.vue";
import TaskStatus from "./TaskStatus.vue";
import { useModalIsolation } from "../composables/modalIsolation";
const emit = defineEmits<{ close: []; agree: [] }>();
const { busy, error, uncertain, run, cancel } = useTask();
const panel = ref<HTMLElement>();
const legalDocument = ref<"terms" | "privacy" | null>(null);
const body = ref<HTMLElement>();
let agreementScroll = 0;
const modal = ref<HTMLElement>();
useModalIsolation(modal);
async function agree() {
  const result = await run((s) => request("consent", { accepted: true }, s));
  if (result) {
    emit("agree");
    emit("close");
  }
}
// 阅读协议时先回到 EULA，保留尚未执行的登录或注册操作。
function close() {
  if (busy.value) return;
  if (legalDocument.value) {
    const link = legalDocument.value;
    legalDocument.value = null;
    nextTick(() => {
      if (body.value) body.value.scrollTop = agreementScroll;
      panel.value
        ?.querySelector<HTMLElement>(`[data-testid="eula.${link}"]`)
        ?.focus({ preventScroll: true });
    });
    return;
  }
  emit("close");
}
async function openDocument(document: "terms" | "privacy") {
  agreementScroll = body.value?.scrollTop ?? 0;
  legalDocument.value = document;
  await nextTick();
  panel.value?.focus({ preventScroll: true });
}
function key(e: KeyboardEvent) {
  if (e.key === "Escape") close();
}

onMounted(async () => {
  document.addEventListener("keydown", key);
  await nextTick();
  panel.value?.focus({ preventScroll: true });
});
onBeforeUnmount(() => {
  document.removeEventListener("keydown", key);
});
</script>
<template>
    <div
      ref="modal"
      class="modal-mask eula-mask"
      :class="{ thai: language === 'th' }"
      :lang="language"
    >
      <section
        ref="panel"
        class="legal-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="eula-heading"
        tabindex="-1"
      >
        <TouchButton
          v-if="!legalDocument"
          class="sheet-close"
          :disabled="busy"
          :aria-label="t('close')"
          @activate="close"
          >×</TouchButton
        >
        <TouchButton
          v-if="legalDocument"
          class="legal-back"
          :aria-label="t('back')"
          data-testid="eula.documentBack"
          @activate="close"
          ><img :src="image('AuthBack')" alt=""
        /></TouchButton>
        <h2
          id="eula-heading"
          :class="{ 'legal-document-title': legalDocument }"
        >
          {{ legalDocument ? t(legalDocument) : t("eula.title") }}
        </h2>
        <div class="legal-text-frame">
          <ScreenTransition :kind="legalDocument ? 'push' : 'pop'">
            <div ref="body" :key="legalDocument ?? 'agreement'" class="legal-body" tabindex="0"
              :data-testid="legalDocument ? 'eula.document' : undefined">
              {{ t(legalDocument ? legalDocument + ".body" : "eula.body") }}
            </div>
          </ScreenTransition>
        </div>
        <TaskStatus
          :busy="busy"
          :error="error"
          :uncertain="uncertain"
          @cancel="cancel"
          @reload="() => run((s) => request('bootstrap', {}, s))"
        />
        <div v-if="!legalDocument" class="eula-legal-links">
          <TouchButton
            :disabled="busy"
            data-testid="eula.privacy"
            @activate="openDocument('privacy')"
            >{{ t("privacy") }}</TouchButton
          >
          <TouchButton
            :disabled="busy"
            data-testid="eula.terms"
            @activate="openDocument('terms')"
            >{{ t("terms") }}</TouchButton
          >
        </div>
        <div v-if="!legalDocument" class="sheet-actions">
          <TouchButton
            kind="primary"
            :disabled="busy"
            data-testid="eula.cancel"
            @activate="close"
            >{{ t("cancel") }}</TouchButton
          ><TouchButton
            kind="primary agree"
            :busy="busy"
            data-testid="eula.agree"
            @activate="agree"
            >{{ t("agree") }}</TouchButton
          >
        </div>
      </section>
    </div>
</template>
