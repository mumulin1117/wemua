<script setup lang="ts">
import { image, local, originalText, t, type Room } from "../services/state";
import TouchButton from "./TouchButton.vue";
defineProps<{
  room: Room;
  compact?: boolean;
  directory?: boolean;
  busy?: boolean;
}>();
defineEmits<{ open: [string] }>();
</script>
<template>
  <TouchButton
    class="room-card"
    :class="{
      'room-compact': compact && room.kind === 'room',
      'room-directory-card': directory,
    }"
    :disabled="busy"
    :data-testid="'room.' + room.id"
    :style="{ backgroundImage: `url('${image(room.backgroundAsset)}')` }"
    @activate="$emit('open', room.id)"
    ><img class="room-weather" :src="image(room.weatherAsset)" alt="" />
    <div class="room-info">
      <span v-if="compact && room.kind === 'room'" class="audio-chip"
        ><img :src="image('RoomAudioWave')" alt="" />{{
          t("rooms.audio")
        }}</span
      ><strong>{{ local(room.title) || originalText(room.title) }}</strong
      ><span class="members"
        >{{ room.members
        }}<img
          :src="image('RoomMembers')"
          :alt="t('rooms.members', room.members)"
      /></span>
    </div>
    <span v-if="!compact || room.kind === 'group'" class="room-kind">{{
      t("directory." + room.kind)
    }}</span>
    <p v-if="!compact || room.kind === 'group'" class="room-summary">
      {{ local(room.summary) || originalText(room.summary) }}
    </p>
    <span v-if="directory" class="directory-chevron" aria-hidden="true"></span>
    <img
      v-if="!directory && (!compact || room.kind === 'group')"
      class="room-chevron"
      :src="image('RoomBack')"
      alt=""
  /></TouchButton>
</template>
