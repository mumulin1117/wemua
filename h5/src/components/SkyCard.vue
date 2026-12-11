<script setup lang="ts">
import card from '../assets/SkyCardBase.svg';
import deckImage from '../assets/SkyDeckBase.svg';
import {t} from '../services/state';
defineProps<{deck?:boolean}>();
</script>
<template><span class="sky-card" :class="{'is-deck':deck}" aria-hidden="true"><img :src="deck?deckImage:card" alt=""/><span>{{t('secrets.card.caption')}}</span></span></template>
