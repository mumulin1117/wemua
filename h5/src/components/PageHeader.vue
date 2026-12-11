<script setup lang="ts">
import { image, t } from "../services/state";
import TouchButton from "./TouchButton.vue";
defineProps<{
  title?: string;
  brand?: boolean;
  back?: boolean;
  eula?: boolean;
  step?: string;
  busy?: boolean;
}>();
defineEmits<{ back: []; eula: [] }>();
</script>
<template>
  <header class="page-header" :class="{ brand }">
    <TouchButton
      v-if="back"
      :disabled="busy"
      class="back"
      :aria-label="t('back')"
      data-swipe-back
      data-testid="navigation.back"
      @activate="$emit('back')"
      ><img :src="image('AuthBack')" alt="" /></TouchButton
    ><strong v-if="brand" class="brand-title">Wemua</strong>
    <h1 v-else>{{ title }}</h1>
    <TouchButton
      v-if="eula"
      class="eula-pill"
      :disabled="busy"
      @activate="$emit('eula')"
      >{{ t("eula.title") }}</TouchButton
    ><span v-else-if="step" class="eula-pill">{{ step }}</span>
  </header>
</template>
