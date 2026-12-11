<script setup lang="ts">
import { ref } from 'vue';
import { image, t } from '../services/state';
import { useModalIsolation } from '../composables/modalIsolation';
import TouchButton from './TouchButton.vue';
const props=defineProps<{returnFocusId:string}>();
const emit=defineEmits<{close:[];recharge:[]}>();
const root=ref<HTMLElement>();
// WebKit may blur a pointer-activated button before mounting the dialog.
// The caller supplies the existing trigger's stable DOM ID as the return target.
const returnFocus=document.getElementById(props.returnFocusId);
useModalIsolation(root);
function close(){
 emit('close');
 // On WebKit, pointerup closes the dialog before the browser dispatches click.
 // Restore after that gesture ends, otherwise its default focus can win again.
 requestAnimationFrame(()=>{if(returnFocus?.isConnected&&!returnFocus.closest('[inert]'))returnFocus.focus({preventScroll:true});});
}
</script>
<template>
 <div ref="root" class="modal-mask sky-recharge-mask" @keydown.esc.stop.prevent="close">
  <section class="sky-recharge-dialog" role="dialog" aria-modal="true" :aria-label="t('secrets.insufficient.title')" aria-describedby="sky-recharge-description" data-testid="coins.insufficient">
   <img class="sky-recharge-coin" :src="image('WalletPackCoin')" alt=""/>
   <h2>{{t('secrets.insufficient.title')}}</h2>
   <p id="sky-recharge-description">{{t('secrets.insufficient')}}</p>
   <TouchButton class="sky-primary" data-testid="coins.recharge" @activate="emit('recharge')">{{t('wallet.title')}}</TouchButton>
   <TouchButton class="sky-text" data-testid="coins.cancel" @activate="close">{{t('cancel')}}</TouchButton>
  </section>
 </div>
</template>
