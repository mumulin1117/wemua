import {test,expect} from '@playwright/test';
import {VoiceSession,type AudioReceipt} from '../src/services/voice';
import {BridgeError} from '../src/services/bridge';
import type {VoiceEditor} from '../src/business/voicePolicy';
import qa from './fixtures/voice.json' with {type:'json'};
function setup(initial:VoiceEditor|null=null){
 const receipts=new Map<string,AudioReceipt>(),events:string[]=[];let saved=initial,failSave=false,failProcess=false,holdStart=false,resolveStart:(()=>void)|undefined,starts=0;
 const ready=(id:string)=>{const r=receipts.get(id)!;r.state='ready';r.file={id:r.sourceMediaID?qa.processedID:qa.rawID,duration:qa.duration,bytes:qa.bytes,sampleRate:qa.sampleRate,channels:qa.channels,mime:'audio/mp4'};r.duration=qa.duration;};
 const call=async(method:string,p:any):Promise<any>=>{
  events.push(method);
  if(method==='audio.status')return {receipts:structuredClone([...receipts.values()])};
  if(method==='audio.receipt'){events.push('ack:'+!!saved?.rawMediaID);receipts.delete(p.captureID);return {completed:true};}
  if(method==='audio.cancel'){receipts.delete(p.captureID);return {cancelled:true};}
  if(method==='media.release')return {released:true};
  if(method==='media.inspect')return {items:[{id:qa.processedID,mime:'audio/mp4'}]};
  if(method==='audio.process'){
   if(failProcess)throw new BridgeError('audio.captureFailed');
   receipts.set(p.captureID,{captureID:p.captureID,contextID:p.contextID,sourceMediaID:p.sourceMediaID,preset:p.preset,state:'processing',duration:0,level:0});ready(p.captureID);return structuredClone(receipts.get(p.captureID));
  }
  if(method==='audio.capture'){
   if(p.action==='start'){
    starts++;const receipt:AudioReceipt={captureID:p.captureID,contextID:p.contextID,state:'recording',duration:0,level:0.2};receipts.set(p.captureID,receipt);
    if(holdStart)await new Promise<void>(resolve=>{resolveStart=resolve});return structuredClone(receipt);
   }
   if(p.action==='stop'||p.action==='recover')ready(p.captureID);
   else receipts.get(p.captureID)!.state=p.action==='pause'?'paused':'recording';
   return structuredClone(receipts.get(p.captureID));
  }
  throw new Error('Unexpected '+method);
 };
 const options={contextID:qa.contextID,editor:initial,call,save:async(v:VoiceEditor)=>{if(failSave)throw new BridgeError('save.failed');events.push('save');saved=structuredClone(v);}};
 const session=new VoiceSession(options);
 return {session,receipts,events,ready,options,saved:()=>saved,failSave:(v:boolean)=>failSave=v,failProcess:(v:boolean)=>failProcess=v,holdStart:()=>holdStart=true,resolveStart:()=>resolveStart!(),starts:()=>starts};
}
test('native completion is saved before ack, with no invented clock or selected attachment',async()=>{
 const s=setup();await s.session.start();const id=s.session.state.editor.captureID!;expect(s.session.state.receipt!.duration).toBe(0);s.ready(id);await s.session.refresh();
 expect(s.saved()!.rawMediaID).toBe(qa.rawID);expect(s.session.candidate!.duration).toBe(qa.duration);expect(s.events.indexOf('save')).toBeLessThan(s.events.indexOf('audio.capture'));expect(s.events.at(-1)).toBe('ack:true');expect(s.receipts.size).toBe(0);
});
test('failed ready-file save keeps receipt and retries without recording or acknowledging twice',async()=>{
 const s=setup();await s.session.start();s.failSave(true);s.ready(s.session.state.editor.captureID!);await s.session.refresh();expect(s.session.state.error).toBe('save.failed');expect(s.session.state.editor.rawMediaID).toBeUndefined();expect(s.receipts.size).toBe(1);expect(s.events.filter(e=>e==='audio.receipt')).toHaveLength(0);
 s.failSave(false);await s.session.retry();expect(s.starts()).toBe(1);expect(s.session.candidate!.mediaID).toBe(qa.rawID);expect(s.events.filter(e=>e==='audio.receipt')).toHaveLength(1);
});
test('requested disguise selects a real processed descriptor only after saving and acknowledgement',async()=>{
 const s=setup();await s.session.disguise(true);await s.session.start();await s.session.stop();expect(s.session.state.editor.rawMediaID).toBe(qa.rawID);expect(s.session.candidate).toBeNull();await s.session.refresh();expect(s.session.candidate!.mediaID).toBe(qa.processedID);expect(s.session.candidate!.disguise).toBe(true);await s.session.disguise(false);expect(s.session.candidate!.mediaID).toBe(qa.rawID);
});
test('late permission response after cancellation never revives capture or changes the prior candidate',async()=>{
 const initial:VoiceEditor={captureID:qa.contextID,rawMediaID:qa.rawID,rawDuration:qa.duration,disguiseRequested:false,useProcessed:false},s=setup(initial);
 const old:AudioReceipt={captureID:qa.contextID,contextID:qa.contextID,state:'failed',duration:0,level:0,errorKey:'audio.inputUnavailable'};s.receipts.set(old.captureID,old);s.session.state.receipt=old;
 s.holdStart();const task=s.session.start();await expect.poll(()=>s.session.state.editor.captureID).not.toBe(qa.contextID);const newID=s.session.state.editor.captureID!;await s.session.cancelCurrent();s.resolveStart();await task;expect(s.session.state.receipt).toBeNull();expect(s.receipts.has(newID)).toBe(false);expect(s.session.state.editor.captureID).toBeUndefined();expect(s.session.candidate!.mediaID).toBe(qa.rawID);
});
test('processing failure retains the source and can return to the previous raw choice',async()=>{
 const s=setup({rawMediaID:qa.rawID,rawDuration:qa.duration,disguiseRequested:false,useProcessed:false});s.failProcess(true);await s.session.disguise(true);expect(s.session.state.error).toBe('audio.captureFailed');expect(s.session.state.editor.rawMediaID).toBe(qa.rawID);expect(s.session.state.editor.useProcessed).toBe(false);await s.session.disguise(false);expect(s.session.candidate!.mediaID).toBe(qa.rawID);
});
test('receipts from a different draft are ignored and do not auto-import private files',async()=>{
 const s=setup();s.receipts.set(qa.processedID,{captureID:qa.processedID,contextID:qa.rawID,state:'ready',duration:qa.duration,level:0,file:{id:qa.rawID,mime:'audio/mp4',duration:qa.duration,bytes:qa.bytes,sampleRate:qa.sampleRate,channels:qa.channels}});await s.session.refresh();expect(s.saved()).toBeNull();expect(s.session.state.receipt).toBeNull();expect(s.events.filter(e=>e==='audio.receipt')).toHaveLength(0);
});
for(const key of ['audio.inputUnavailable','audio.startFailed'])test(`${key} retries acquisition rather than recovering a nonexistent audio file`,async()=>{
 const s=setup();await s.session.start();const old=s.session.state.editor.captureID!;s.session.state.error=key;s.session.state.receipt={captureID:old,contextID:qa.contextID,state:'failed',duration:0,level:0,errorKey:key};await s.session.retry();expect(s.starts()).toBe(2);expect(s.session.state.editor.captureID).not.toBe(old);expect(s.session.state.receipt!.state).toBe('recording');
});

test('re-record persists pending before native start, cannot select old audio, and explicit cancellation restores it',async()=>{
 const s=setup({rawMediaID:qa.rawID,rawDuration:qa.duration,disguiseRequested:false,useProcessed:false});
 s.holdStart();const pending=s.session.start();await expect.poll(()=>s.saved()?.capturePending).toBe(true);
 expect(s.session.candidate).toBeNull();expect(s.saved()!.rawMediaID).toBe(qa.rawID);
 const cold=new VoiceSession({...s.options,editor:s.saved()});expect(cold.candidate).toBeNull();
 await s.session.cancelCurrent();s.resolveStart();await pending;expect(s.session.candidate!.mediaID).toBe(qa.rawID);expect(s.saved()!.capturePending).toBe(false);
});
test('a saved pending re-record with no native receipt is interrupted and starts fresh on retry',async()=>{
 const s=setup({captureID:qa.contextID,capturePending:true,rawMediaID:qa.rawID,rawDuration:qa.duration,disguiseRequested:false,useProcessed:false});
 await s.session.refresh();expect(s.session.state.error).toBe('audio.interrupted');expect(s.session.candidate).toBeNull();await s.session.retry();expect(s.starts()).toBe(1);expect(s.session.state.editor.captureID).not.toBe(qa.contextID);expect(s.session.candidate).toBeNull();
 await s.session.stop();expect(s.saved()!.capturePending).toBe(false);expect(s.session.candidate!.mediaID).toBe(qa.rawID);
});
