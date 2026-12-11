<script setup lang="ts">
import type { Mood } from "../services/state";
import { image, t } from "../services/state";
import TouchButton from "./TouchButton.vue";
defineProps<{ modelValue: Mood | null; busy?: boolean }>();
defineEmits<{ "update:modelValue": [Mood] }>();
const moods: Mood[] = ["sunny", "cloudy", "rainy", "quiet"];
</script>
<template>
  <div class="weather-grid">
    <TouchButton
      v-for="mood in moods"
      :key="mood"
      :disabled="busy"
      :class="['weather-option', { selected: modelValue === mood }]"
      :aria-pressed="modelValue === mood"
      :data-testid="'weather.' + mood"
      @activate="$emit('update:modelValue', mood)"
      ><img
        :src="image('Mood' + mood[0].toUpperCase() + mood.slice(1))"
        alt=""
      /><strong>{{ t("mood." + mood) }}</strong
      ><span>{{ t("mood." + mood + ".detail") }}</span></TouchButton
    >
  </div>
</template>
