<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { snapshot, request, t, image, purchaseSyncError } from '../services/state';
import { coinPacks } from '../services/products';
import { PurchaseSession } from '../services/purchases';
import { BridgeError, requestID } from '../services/bridge';
import { clearToast, showToast, type ToastKind } from '../services/feedback';
import type { PurchaseSystemState } from '../business/purchases';
import { useTask } from '../composables/task';
import TouchButton from './TouchButton.vue';

const props = defineProps<{ navigationBusy: boolean }>();
defineEmits<{ back: []; scrolling: [] }>();

const owner = snapshot.value!.account!.id;
const current = () => snapshot.value?.account?.id ?? null;
const purchases = new PurchaseSession(owner, current);
const read = useTask({ mutation: false, errorToastKey: 'purchase.failed' });
const payment = useTask({ errorToastKey: 'purchase.failed' });
const page = ref<HTMLElement>();
const selectedProductID = ref(snapshot.value?.purchases?.active?.productID ?? coinPacks[0]?.productID);
const paymentIntentID = ref(snapshot.value?.purchases?.active?.id ?? '');
let mounted = true;

const alive = () => mounted && current() === owner;
const active = computed(() => snapshot.value?.purchases?.active);
const paymentState = computed(() => snapshot.value?.purchases?.intents.find(
  intent => intent.id === paymentIntentID.value,
)?.systemState);
const locked = computed(() => active.value?.confirmedAt !== undefined && active.value.systemState !== 'notStarted');
const allBusy = computed(() => read.busy.value || payment.busy.value);
const purchaseControlsLocked = computed(() => allBusy.value || props.navigationBusy ||
  !!snapshot.value?.purchasesError || !!snapshot.value?.skySecretsError);
const selectedPack = computed(() => coinPacks.find(pack => pack.productID === selectedProductID.value));
const loadError = computed(() => purchaseSyncError.value ||
  (snapshot.value?.purchasesError ? 'purchase.loadFailed' : snapshot.value?.skySecretsError ? 'secrets.loadFailed' : ''));
const balance = computed(() => snapshot.value?.skySecretsError ? undefined : snapshot.value?.skySecrets?.coins ?? 0);
const resultNotices: Partial<Record<PurchaseSystemState, { key: string; kind: ToastKind }>> = {
  credited: { key: 'purchase.credited', kind: 'success' },
  cancelled: { key: 'purchase.systemCancelled', kind: 'info' },
  notDispatched: { key: 'purchase.systemCancelled', kind: 'info' },
  revokedBeforeGrant: { key: 'purchase.failed', kind: 'error' },
};
let lastNotice = '';
watch([paymentIntentID, paymentState, allBusy], ([intentID, state, busy]) => {
  if (busy || !state || !alive()) return;
  const notice = resultNotices[state];
  const noticeID = `${intentID}:${state}`;
  if (!notice || noticeID === lastNotice) return;
  // 原生通知和购买后的重读可能返回同一状态，只提示一次。
  lastNotice = noticeID;
  showToast(notice.key, notice.kind);
}, { immediate: true });
watch([loadError, payment.busy], ([key, purchasing]) => {
  if (key && !purchasing && alive()) showToast('purchase.failed', 'error');
}, { immediate: true });

async function reload() {
  if (allBusy.value) return;
  await read.run(async signal => {
    await request('bootstrap', {}, signal);
    if (snapshot.value?.purchasesError) throw new BridgeError('purchase.loadFailed');
    if (snapshot.value?.skySecretsError) throw new BridgeError('secrets.loadFailed');
    purchaseSyncError.value = '';
  });
}

async function buy() {
  const productID = selectedPack.value?.productID;
  if (!productID || purchaseControlsLocked.value || locked.value) return;
  clearToast();
  await payment.run(async (signal, hideLoading) => {
    await request('purchase.observe', {}, signal);
    if (snapshot.value?.purchasesError) throw new BridgeError('purchase.loadFailed');
    if (locked.value) throw new BridgeError('purchase.inProgress');

    const previous = active.value;
    if (previous && (previous.productID !== productID || previous.displayPrice)) {
      await request(previous.confirmedAt === undefined ? 'purchase.cancel' : 'purchase.abandon', { intentID: previous.id }, signal);
      if (active.value) throw new BridgeError('purchase.busy');
    }

    const intent = active.value;
    const params = { intentID: intent?.id ?? requestID().toUpperCase(), productID };
    if (!intent) await request('purchase.begin', params, signal);
    if (intent?.confirmedAt === undefined) await request('purchase.confirm', params, signal);
    // 返回导航可能正在等购买请求落盘，这时不能再打开 Apple 付款。
    if (signal.aborted || !alive() || props.navigationBusy) return;
    paymentIntentID.value = params.intentID;

    // 交给 Apple 的确认界面后隐藏应用的加载提示，直到系统返回购买结果。
    hideLoading();
    try {
      await purchases.execute(params.intentID, signal);
    } catch (error) {
      if (alive() && !signal.aborted) {
        // 即使桥接返回错误，也要同步原生已保存的交易状态。
        await request('bootstrap', {}, signal).catch(() => {});
      }
      throw error;
    }
    if (alive() && !signal.aborted) await request('bootstrap', {}, signal);
  });
}

async function abandon() {
  const intent = active.value;
  if (allBusy.value || !intent || intent.systemState !== 'notStarted') return;
  paymentIntentID.value = intent.id;
  await read.run(signal => request('purchase.abandon', { intentID: intent.id }, signal));
}
async function checkStatus() {
  const intent = active.value;
  if (allBusy.value || !intent || !locked.value) return;
  paymentIntentID.value = intent.id;
  clearToast();
  await read.run(signal => request('purchase.recover', { intentID: intent.id }, signal));
}
function restore(y: number) {
  void nextTick(() => { if (page.value) page.value.scrollTop = y; });
}
defineExpose({ scrollTop: () => page.value?.scrollTop ?? 0, restore });
onBeforeUnmount(() => { mounted = false; purchases.close(); });
</script>

<template>
  <section class="wallet-page" data-testid="wallet.page">
    <header class="wallet-toolbar">
      <TouchButton :disabled="navigationBusy" :aria-label="t('back')" data-swipe-back data-testid="navigation.back" @activate="$emit('back')">
        <img :src="image('SkyBack')" alt="" />
      </TouchButton>
      <h1>{{ t('wallet.title') }}</h1>
    </header>
    <div ref="page" class="wallet-scroll" @scroll.passive="$emit('scrolling')">
      <div class="wallet-balance">
        <h2>{{ t('wallet.balance') }}</h2>
        <div class="wallet-amount"><img :src="image('WalletBalanceCoin')" alt="" /><strong data-testid="wallet.balance">{{ balance ?? '—' }}</strong></div>
        <p>{{ t('wallet.exchange') }}</p>
      </div>
      <h2 class="wallet-pack-title">{{ t('wallet.choose') }}</h2>
      <p class="wallet-subtitle">{{ t('wallet.tap') }}</p>
      <div v-if="loadError" class="wallet-read-state">
        <TouchButton :disabled="allBusy || navigationBusy" data-testid="wallet.retry" @activate="reload">{{ t('retry') }}</TouchButton>
      </div>
      <div class="wallet-grid" :aria-label="t('wallet.choose')">
        <TouchButton v-for="pack in coinPacks" :key="pack.productID" class="wallet-pack"
          :data-testid="'wallet.pack.' + pack.productID" :aria-label="t('purchase.reviewAmount', pack.coins, pack.displayPrice)"
          :aria-pressed="selectedProductID === pack.productID" :disabled="purchaseControlsLocked" @activate="selectedProductID = pack.productID">
          <img :src="image('WalletPackCoin')" alt="" />
          <strong>{{ pack.coins }}</strong><span>{{ pack.displayPrice }}</span>
        </TouchButton>
      </div>
      <div class="wallet-purchase-notes"><p>{{ t('wallet.oneTime') }}</p><p>{{ t('wallet.finalPrice') }}</p></div>
      <div v-if="active?.systemState === 'notStarted' && !payment.busy.value" class="wallet-read-state wallet-recovery">
        <TouchButton :disabled="allBusy || navigationBusy" data-testid="wallet.abandon" @activate="abandon">{{ t('purchase.abandon') }}</TouchButton>
      </div>
    </div>
    <footer class="wallet-footer">
      <TouchButton v-if="locked && !payment.busy.value" class="wallet-continue" data-testid="wallet.checkStatus"
        :disabled="allBusy || navigationBusy" @activate="checkStatus">
        {{ t('purchase.checkStatus') }}
      </TouchButton>
      <TouchButton v-else-if="selectedPack" class="wallet-continue" data-testid="wallet.continue"
        :disabled="purchaseControlsLocked" @activate="buy">
        {{ t('wallet.continuePrice', selectedPack.displayPrice) }}
      </TouchButton>
    </footer>
  </section>
</template>
