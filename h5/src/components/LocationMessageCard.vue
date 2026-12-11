<script setup lang="ts">
import type { SharedLocation } from "../business/models";
import { t } from "../services/state";
import TouchButton from "./TouchButton.vue";
import LocationMap from "./LocationMap.vue";
defineProps<{
  location: SharedLocation;
  disabled?: boolean;
  suspended?: boolean;
}>();
defineEmits<{ open: [] }>();
</script>
<template>
  <TouchButton
    class="chat-location-card"
    :disabled="disabled"
    :aria-label="t('location.view')"
    @activate="$emit('open')"
  >
    <LocationMap :coordinate="location" preview :suspended="suspended" />
    <span class="chat-location-copy"
      ><strong>{{ location.title || t("chat.location.selected") }}</strong
      ><span>{{
        location.address ||
        `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
      }}</span></span
    >
  </TouchButton>
</template>
