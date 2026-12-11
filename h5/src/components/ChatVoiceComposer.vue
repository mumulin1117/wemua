<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { snapshot, request, t } from '../services/state';
import { bridgeCall, BridgeError, requestID } from '../services/bridge';
import { voiceMediaIDs, type VoiceAttachment, type VoiceEditor } from '../business/voicePolicy';
import { useTask } from '../composables/task';
import { useModalIsolation } from '../composables/modalIsolation';
import VoiceRecorder from './VoiceRecorder.vue';
import VoiceNote from './VoiceNote.vue';
import TouchButton from './TouchButton.vue';
import TaskStatus from './TaskStatus.vue';
const props = defineProps<{target:{kind:'room'|'direct';id:string}}>();
const direct=props.target.kind==='direct';
const conversation=computed(()=>snapshot.value?.direct?.conversations.find(c=>c.id===props.target.id));
const eligible=computed(()=>!direct||!!conversation.value?.available);
const method=(action:string)=>(direct?'direct':'chat')+'.voice.'+action;
const target=()=>({[direct?'conversationID':'roomID']:props.target.id});
const emit = defineEmits<{close:[];sent:[]}>();
const owner = snapshot.value?.account?.id ?? null, root = ref<HTMLElement>();
useModalIsolation(root);
const selection = computed(() => direct?conversation.value?.voiceSelection:snapshot.value?.roomChat?.voiceSelections?.[props.target.id]);
const editing = computed(() => direct?conversation.value?.voiceEditor:snapshot.value?.roomChat?.voiceEditors?.[props.target.id]);
const room = computed(() => snapshot.value?.rooms.find(r => r.id === props.target.id));
const requiresJoin=computed(()=>!direct&&!room.value?.joined);
const mode = ref<'record'|'summary'>(editing.value&&eligible.value ? 'record' : 'summary');
watch(eligible,value=>{if(!value)mode.value='summary';});
const {busy,error,uncertain,run,cancel} = useTask();
const locked = computed(() => busy.value || uncertain.value);
let editorWrites:Promise<unknown> = Promise.resolve();
let active = true, pendingEditorID = editing.value?.id ?? requestID().toUpperCase(), pendingSelectionID = requestID().toUpperCase(), lastSendID = '';
let releaseAfterSend: string[] = [];
function finishSend() {
  release(releaseAfterSend);
  emit('sent');
  emit('close');
}
function guard() { if (!active) throw new DOMException('Aborted','AbortError'); if (snapshot.value?.account?.id !== owner) throw new BridgeError('h5.staleAccount'); }
function editorParams() { const e = editing.value; if (!e) throw new BridgeError('chat.voice.stale'); return {...target(),editorID:e.id,revision:e.revision}; }
function release(ids:string[]) { if (ids.length && active && snapshot.value?.account?.id === owner) void bridgeCall('media.release',{ids:[...new Set(ids)]},owner).catch(() => {}); }
async function reconcile() {
  guard(); await editorWrites.catch(() => {}); await request('bootstrap'); guard(); editorWrites=Promise.resolve();
  if (lastSendID && (direct?conversation.value?.messages:snapshot.value?.roomChat?.messages)?.some(m => m.id === lastSendID && (direct ? 'conversationID' in m&&m.conversationID===props.target.id : 'roomID' in m&&m.roomID===props.target.id) && m.kind === 'voice' && m.own)) { finishSend(); return; }
  if (editing.value) pendingEditorID = editing.value.id;
  else { pendingEditorID = requestID().toUpperCase(); mode.value = 'summary'; }
  if (selection.value?.submissionID === pendingSelectionID) pendingSelectionID = requestID().toUpperCase();
}
async function reload() { await run(async () => { await reconcile(); return true; }); }
async function openRecord() {
  if (locked.value||!eligible.value) return;
  const ok = await run(async signal => {
    guard(); if (!editing.value) await request(method('openEditor'),{...target(),editorID:pendingEditorID},signal); guard(); return true;
  });
  if (ok && active) mode.value = 'record';
}
async function saveEditor(editor:VoiceEditor) {
  const write = editorWrites.catch(e => { if (e instanceof BridgeError && e.uncertain) throw e; }).then(async () => {
    guard(); await request(method('saveEditor'),{...editorParams(),editor}); guard();
  });
  editorWrites=write; return write;
}
async function useVoice(voice: VoiceAttachment) {
  if (locked.value || !eligible.value || !editing.value) return;
  const ok = await run(async signal => {
    await editorWrites;
    guard();
    lastSendID = pendingSelectionID;
    releaseAfterSend = [...voiceMediaIDs(selection.value?.voice), ...voiceMediaIDs(voice)].filter(id => id !== voice.mediaID);
    await request(method('sendEditor'), {
      ...editorParams(), submissionID: lastSendID, voice,
      ...(selection.value ? {replacesSubmissionID: selection.value.submissionID} : {})
    }, signal);
    guard();
    return true;
  });
  if (ok && active) finishSend();
}
async function closeRecord() {
  const e=editing.value?.editor;
  if (e && !e.captureID && !e.processID && !e.rawMediaID) {
    const ok=await run(async signal => { guard(); await request(method('discardEditor'),editorParams(),signal); guard(); return true; });
    if (!ok || !active) return;
    pendingEditorID=requestID().toUpperCase();
  }
  mode.value='summary';
  if (!editing.value && !selection.value) emit('close');
}
async function discardEditor() {
  if (locked.value) return; const old = voiceMediaIDs(editing.value?.editor);
  const ok = await run(async signal => { guard(); await request(method('discardEditor'),editorParams(),signal); guard(); return true; });
  if (ok && active) { pendingEditorID = requestID().toUpperCase(); release(old.filter(id => !voiceMediaIDs(selection.value?.voice).includes(id))); }
}
async function discard() {
  if (locked.value || !selection.value) return; const old = selection.value;
  const ok = await run(async signal => { guard(); await request(method('discard'),{...target(),submissionID:old.submissionID},signal); guard(); return true; });
  if (ok && active) release(voiceMediaIDs(old.voice).filter(id => !voiceMediaIDs(editing.value?.editor).includes(id)));
}
async function send() {
  if (locked.value || !eligible.value || editing.value || !selection.value) return;
  const selected = selection.value; lastSendID = selected.submissionID;
  releaseAfterSend = voiceMediaIDs(selected.voice).filter(id => id !== selected.voice.mediaID);
  const ok = await run(async signal => { guard(); await request(method('send'),{...target(),submissionID:selected.submissionID,voice:selected.voice,...(direct?{}:{confirmJoin:requiresJoin.value})},signal); guard(); return true; });
  if (ok && active) finishSend();
}
function leave() { if (!locked.value) emit('close'); }
onMounted(() => { (document.activeElement as HTMLElement)?.blur(); if (!editing.value && !selection.value && eligible.value) void openRecord(); });
onBeforeUnmount(() => { active = false; });
</script>
<template>
  <div ref="root" class="modal-mask chat-voice-mask" role="dialog" aria-modal="true" :aria-label="t('chat.voice')" data-testid="chat.voice.editor" @keydown.esc="mode === 'summary' && leave()">
    <section v-if="mode === 'record' && editing" class="page compose-page chat-voice-panel">
      <VoiceRecorder :key="editing.id" :draft-i-d="editing.id" :use-hint="t(requiresJoin ? 'chat.voice.useToJoin' : 'chat.voice.useToSend')" :editor="editing.editor" :busy="locked" :task-busy="busy" :error="error" :uncertain="uncertain" :save-editor="saveEditor" :reconcile="reconcile"
        @back="closeRecord" @use="useVoice" @cancel-task="cancel" @reload-task="reload" />
    </section>
    <section v-else-if="mode === 'summary'" class="notice-dialog chat-photo-dialog chat-voice-summary" :aria-label="t('chat.voice.title')" data-testid="chat.voice.summary">
      <h2>{{ t('chat.voice.title') }}</h2>
      <p>{{ t(selection && requiresJoin ? 'chat.join.detail' : 'chat.voice.detail') }}</p>
      <p v-if="direct&&!eligible" role="status">{{t('direct.readOnly')}}</p>
      <VoiceNote v-if="selection" :voice="selection.voice" :disabled="locked" />
      <div v-if="editing" class="voice-pending"><p>{{ t('voice.finishFirst') }}</p>
        <TouchButton :disabled="locked||!eligible" data-testid="chat.voice.continueRecording" @activate="mode='record'">{{ t('publish.continue') }}</TouchButton>
        <TouchButton :disabled="locked" data-testid="chat.voice.discardRecording" @activate="discardEditor">{{ t('voice.discardCandidate') }}</TouchButton>
      </div>
      <TaskStatus :busy="busy" :error="error" :uncertain="uncertain" @cancel="cancel" @reload="reload" />
      <TouchButton v-if="error && !busy && !uncertain" data-testid="chat.voice.retry" @activate="reload">{{ t('retry') }}</TouchButton>
      <TouchButton v-if="selection" kind="primary gradient" :busy="busy" :disabled="locked || !eligible || !!editing" data-testid="chat.voice.send" @activate="send">{{ t(requiresJoin ? 'chat.join.send' : 'chat.send') }}</TouchButton>
      <TouchButton v-if="!editing&&eligible" :disabled="locked" data-testid="chat.voice.record" @activate="openRecord">{{ t(selection ? 'voice.again' : 'voice.start') }}</TouchButton>
      <TouchButton v-if="selection" :disabled="locked" data-testid="chat.voice.discard" @activate="discard">{{ t('voice.remove') }}</TouchButton>
      <TouchButton :disabled="locked" data-testid="chat.voice.keep" @activate="leave">{{ t(selection || editing ? 'chat.photo.keep' : 'close') }}</TouchButton>
    </section>
  </div>
</template>
