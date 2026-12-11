<script setup lang="ts">
import { ref } from "vue";
import { t } from "../services/state";
import PhotoImage from "./PhotoImage.vue";
import TouchButton from "./TouchButton.vue";

defineProps<{ reference: string }>();
const emit = defineEmits<{ open: [] }>();
const phase = ref<"loading" | "ready" | "failed">("loading");
const attempt = ref(0);

function activate() {
  if (phase.value === "failed") {
    phase.value = "loading";
    attempt.value++;
  } else if (phase.value === "ready") {
    emit("open");
  }
}
</script>

<template>
  <TouchButton class="post-photo detail-photo" :class="'photo-' + phase"
    :aria-label="phase === 'failed' ? t('media.missing') + ' · ' + t('retry') : t('moment.photo')"
    :busy="phase === 'loading'" @activate="activate">
    <PhotoImage :reference="reference" :attempt="attempt" await-decode
      @loaded="phase = 'ready'" @failed="phase = 'failed'" />
    <span v-if="phase === 'loading'" class="sr-only" role="status">{{ t('feedback.loading') }}</span>
    <span v-else-if="phase === 'failed'" class="photo-retry">{{ t('retry') }}</span>
  </TouchButton>
</template>
