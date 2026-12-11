<script setup lang="ts">
import { ref, onMounted } from "vue";
import { t, image } from "../services/state";
import { useModalIsolation } from "../composables/modalIsolation";
import TouchButton from "./TouchButton.vue";
import PhotoImage from "./PhotoImage.vue";
defineProps<{ reference: string }>();
defineEmits<{ close: [] }>();
const root = ref<HTMLElement>();
useModalIsolation(root);
const failed = ref(false),
  attempt = ref(0);
onMounted(() => (document.activeElement as HTMLElement)?.blur());
</script>
<template>
  <div
    ref="root"
    class="modal-mask image-viewer"
    role="dialog"
    aria-modal="true"
    :aria-label="t('moment.photo')"
    @keydown.esc="$emit('close')"
  >
    <TouchButton
      class="image-close"
      :aria-label="t('close')"
      @activate="$emit('close')"
      ><img :src="image('ChatTrayClose')" alt=""
    /></TouchButton>
    <PhotoImage
      :reference="reference"
      :attempt="attempt"
      @failed="failed = true"
      @loaded="failed = false"
    />
    <div v-if="failed" class="photo-viewer-retry">
      <p role="alert">{{ t("media.missing") }}</p>
      <TouchButton
        @activate="
          failed = false;
          attempt++;
        "
        >{{ t("retry") }}</TouchButton
      >
    </div>
  </div>
</template>
