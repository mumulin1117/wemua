<script setup lang="ts">
import { computed, ref, onBeforeUnmount } from "vue";
import { snapshot, request, t } from "../services/state";
import { showToast } from "../services/feedback";
import { BridgeError, requestID } from "../services/bridge";
import { expressions } from "../business/roomExpressions";
import { useTask } from "../composables/task";
import { useModalIsolation } from "../composables/modalIsolation";
import TouchButton from "./TouchButton.vue";
import TaskStatus from "./TaskStatus.vue";

const props = defineProps<{ target: { kind: "room" | "direct"; id: string } }>();
const emit = defineEmits<{ sent: [string]; close: [] }>();
const owner = snapshot.value?.account?.id;
const { kind, id } = props.target;
const direct = kind === "direct";
const prefix = direct ? "direct.expression." : "chat.expression.";
const target = direct ? { conversationID: id } : { roomID: id };
const conversation = computed(() => snapshot.value?.direct?.conversations.find(c => c.id === id));
const room = computed(() => snapshot.value?.rooms.find(r => r.id === id));
const available = computed(() => direct ? conversation.value?.available : !!room.value);
const pending = computed(() => direct ? conversation.value?.expressionSelection : snapshot.value?.roomChat?.expressionSelections?.[id]);
const root = ref<HTMLElement>();
useModalIsolation(root);
const { busy, error, uncertain, run, cancel } = useTask();
let active = true;
let attempt: { emojiID: string; submissionID: string } | undefined;
let dismissed = false;
let sending: AbortController | undefined;
function close() {
  dismissed = true;
  emit("close");
}
onBeforeUnmount(() => {
  active = false;
  // 点空白只收起面板，已经点选的消息继续提交；离开聊天页则取消等待。
  if (!dismissed) sending?.abort();
});

async function send(emojiID: string) {
  if (busy.value || uncertain.value || !available.value || snapshot.value?.account?.id !== owner) return;
  if (pending.value?.emojiID === emojiID) attempt = pending.value;
  if (attempt?.emojiID !== emojiID) attempt = { emojiID, submissionID: requestID().toUpperCase() };
  const params = { ...target, ...attempt, ...(direct ? {} : { confirmJoin: !room.value?.joined }) };
  sending = new AbortController();
  const signal = sending.signal;
  const result = await run(async () => {
    try {
      return await request(prefix + "post", params, signal);
    } catch (failure) {
      if (dismissed && snapshot.value?.account?.id === owner) {
        showToast(failure instanceof BridgeError ? failure.key : "save.failed", "error");
      }
      throw failure;
    }
  });
  sending = undefined;
  if (active && result && result.account?.id === owner) emit("sent", emojiID);
}

async function discard() {
  if (!pending.value || busy.value || uncertain.value) return;
  await run(signal => request(prefix + "discard", { ...target, ...pending.value }, signal));
}

async function reload() {
  const result = await run(signal => request("bootstrap", {}, signal));
  if (!result || !active || result.account?.id !== owner || !attempt) return;
  const messages = direct ? conversation.value?.messages : result.roomChat?.messages.filter(m => m.roomID === id);
  const sent = messages?.find(m => m.id === attempt?.submissionID && m.own && m.kind === "expression");
  if (sent?.emojiID === attempt.emojiID) emit("sent", attempt.emojiID);
}
</script>

<template>
  <div ref="root" role="dialog" aria-modal="true" :aria-label="t('expression.label')" @keydown.esc.stop.prevent="close">
    <section class="expression-drawer" data-testid="expression.drawer">
      <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="reload" />
      <p v-if="!direct && room && !room.joined" class="expression-hint">{{ t('expression.joinOnTap') }}</p>
      <div v-if="pending" class="expression-hint">
        <span>{{ t(pending.emojiID) }}</span>
        <TouchButton :disabled="busy || uncertain" data-testid="expression.discard" @activate="discard">{{ t('expression.discard') }}</TouchButton>
      </div>
      <div class="expression-grid">
        <TouchButton v-for="e in expressions" :key="e.id" :disabled="busy || uncertain || !available"
          :aria-label="t(e.id)" :data-testid="e.id" @activate="send(e.id)">
          <img :src="e.grid" alt="" draggable="false" />
        </TouchButton>
      </div>
    </section>
    <TouchButton class="expression-backdrop" :aria-label="t('close')" data-testid="expression.dismiss" @activate="close" />
  </div>
</template>
