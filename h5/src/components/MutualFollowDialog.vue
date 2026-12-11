<script setup lang="ts">
import {ref} from 'vue';
import {t,image} from '../services/state';
import {useModalIsolation} from '../composables/modalIsolation';
import panel from '../assets/ProfileMutualPanel.svg';
import TouchButton from './TouchButton.vue';
withDefaults(defineProps<{kind?:'chat'|'video'}>(),{kind:'video'});
defineEmits<{close:[]}>();
const dialog=ref<HTMLElement>();useModalIsolation(dialog);
</script>
<template>
 <div ref="dialog" class="modal-mask profile-mutual-mask" @keydown.esc="$emit('close')">
  <section class="profile-mutual-dialog" role="dialog" aria-modal="true" :aria-label="t('profile.public.mutualTitle')" data-testid="profile.mutual">
   <img class="profile-mutual-bell" :src="image('ProfileMutualBell')" alt=""/>
   <div class="profile-mutual-panel" :style="{backgroundImage:`url('${panel}')`}">
    <h2>{{ t('profile.public.mutualTitle') }}</h2>
    <p>{{ t(kind === 'chat' ? 'profile.public.mutualChatDetail' : 'profile.public.mutualDetail') }}</p>
    <TouchButton class="profile-mutual-close" data-testid="profile.mutual.close" @activate="$emit('close')">
     <span>{{ t('profile.public.gotIt') }}</span>
    </TouchButton>
   </div>
  </section>
 </div>
</template>
