<script setup lang="ts">
import {ref} from 'vue';
import {image,t} from '../services/state';
import {useModalIsolation} from '../composables/modalIsolation';
import TouchButton from './TouchButton.vue';
defineProps<{coins:number;price:string;busy:boolean;error:string;allowed:boolean}>();
const emit=defineEmits<{confirm:[];cancel:[];refresh:[]}>(),root=ref<HTMLElement>();
const trigger=document.getElementById('wallet-continue');useModalIsolation(root);
function close(){emit('cancel');requestAnimationFrame(()=>{if(trigger?.isConnected&&!trigger.closest('[inert]'))trigger.focus({preventScroll:true});});}
</script>
<template>
 <div ref="root" class="modal-mask wallet-review-mask" @keydown.esc.stop.prevent="close">
  <section class="wallet-review-dialog" role="dialog" aria-modal="true" :aria-label="t('purchase.reviewTitle')" data-testid="wallet.review">
   <img :src="image('WalletPackCoin')" alt=""/><h2>{{t('purchase.reviewTitle')}}</h2>
   <p class="wallet-review-amount">{{t('purchase.reviewAmount',coins,price)}}</p><p>{{t('purchase.reviewNote')}}</p>
   <p v-if="error" role="alert" data-testid="wallet.reviewError">{{t(error)}}</p>
   <TouchButton v-if="error" :disabled="busy" class="sky-text" data-testid="wallet.reviewRefresh" @activate="emit('refresh')">{{t('retry')}}</TouchButton>
   <TouchButton class="wallet-continue" :disabled="busy||!allowed||!!error" data-testid="wallet.confirmPurchase" @activate="emit('confirm')">{{t(busy?'saving':'purchase.confirm')}}</TouchButton>
   <TouchButton class="sky-text" data-testid="wallet.cancelReview" @activate="close">{{t(busy?'purchase.stopWaiting':'cancel')}}</TouchButton>
  </section>
 </div>
</template>
