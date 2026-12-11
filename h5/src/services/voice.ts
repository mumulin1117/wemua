import { reactive } from 'vue';
import { BridgeError, requestID } from './bridge';
import { selectedVoice, voicePolicy, voiceMediaIDs, type VoiceEditor } from '../business/voicePolicy';
export type AudioFile = {id:string;duration:number;bytes:number;sampleRate:number;channels:number;mime:'audio/mp4'};
export type AudioReceipt = {captureID:string;contextID:string;state:string;duration:number;level:number;reason?:string;errorKey?:string;sourceMediaID?:string;preset?:string;file?:AudioFile};
export function audioURL(id: string) {
 return /^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/.test(id) ? `./media/${id}.m4a` : '';
}
const clone=<T>(v:T):T=>JSON.parse(JSON.stringify(v));
const empty=():VoiceEditor=>({disguiseRequested:false,useProcessed:false});
type Options={contextID:string;editor:VoiceEditor|null;call:(method:string,params:any)=>Promise<any>;save:(value:VoiceEditor)=>Promise<void>};
/** Vue orchestration only. Actual durations/files come from the one native bridge. */
export class VoiceSession {
 readonly state=reactive({editor:empty(),receipt:null as AudioReceipt|null,busy:false,error:''});
 private alive=true; private epoch=0; private reading=false;
 constructor(private options:Options){this.state.editor=clone(options.editor??empty());}
 sync(editor:VoiceEditor|null){if(!this.state.busy)this.state.editor=clone(editor??empty());}
 private async save(value:VoiceEditor,epoch=this.epoch){await this.options.save(clone(value));if(this.alive&&epoch===this.epoch)this.state.editor=clone(value);}
 private async action(work:(epoch:number)=>Promise<void>){
  if(!this.alive||this.state.busy)return;
  const epoch=this.epoch;this.state.busy=true;this.state.error='';
  try{await work(epoch);}catch(error){if(this.alive&&epoch===this.epoch)this.state.error=error instanceof BridgeError?error.key:'save.failed';}
  finally{if(this.alive&&epoch===this.epoch)this.state.busy=false;}
 }
 private current(epoch:number){return this.alive&&this.epoch===epoch;}
 private async forget(id:string){
  try{await this.options.call('audio.receipt',{captureID:id,action:'discard'});}
  catch(error){if(error instanceof BridgeError&&error.key==='audio.alreadySaved')await this.options.call('audio.receipt',{captureID:id,action:'ack'});else throw error;}
 }
 async start(){return this.action(async epoch=>{
  const process=this.state.editor.processID;if(process){await this.options.call('audio.cancel',{captureID:process});await this.forget(process);}
  const old=this.state.editor.captureID;if(old)await this.forget(old);
  this.state.receipt=null;
  const captureID=requestID().toUpperCase();
  await this.save({...this.state.editor,captureID,capturePending:true,processID:undefined},epoch);if(!this.current(epoch))return;
  const receipt=await this.options.call('audio.capture',{action:'start',captureID,contextID:this.options.contextID,maxDuration:voicePolicy.maxDuration});
  if(this.current(epoch))this.state.receipt=receipt;
 });}
 async pauseResume(){return this.action(async epoch=>{
  const receipt=this.state.receipt;if(!receipt)return;
  const value=await this.options.call('audio.capture',{captureID:receipt.captureID,action:receipt.state==='paused'?'resume':'pause'});
  if(this.current(epoch))this.state.receipt=value;
 });}
 async stop(){return this.action(async epoch=>{
  const id=this.state.receipt?.captureID??this.state.editor.captureID;if(!id)return;
  const receipt=await this.options.call('audio.capture',{captureID:id,action:'stop'});
  if(this.current(epoch)){this.state.receipt=receipt;if(receipt.state==='ready')await this.consume(receipt,epoch);}
 });}
 private async process(epoch:number){
  const editor=this.state.editor;if(!editor.rawMediaID||!editor.rawDuration||editor.rawDuration<1||editor.rawDuration>60)return;
  if(editor.processID)await this.forget(editor.processID);
  const processID=requestID().toUpperCase();await this.save({...editor,processID,disguiseRequested:true},epoch);
  if(!this.current(epoch))return;
  const receipt=await this.options.call('audio.process',{captureID:processID,contextID:this.options.contextID,sourceMediaID:editor.rawMediaID,preset:voicePolicy.preset});
  if(this.current(epoch))this.state.receipt=receipt;
 }
 async disguise(value:boolean){return this.action(async epoch=>{
  const active=this.state.receipt;
  if(active?.sourceMediaID&&['processing','interrupted','failed'].includes(active.state)){
   await this.options.call('audio.cancel',{captureID:active.captureID});await this.forget(active.captureID);
   if(!this.current(epoch))return;this.state.receipt=null;
  }
  const editor={...this.state.editor,disguiseRequested:value};
  if(!value){editor.useProcessed=false;editor.processID=undefined;await this.save(editor,epoch);return;}
  if(editor.processedMediaID){
   const result=await this.options.call('media.inspect',{ids:[editor.processedMediaID]});
   if(result.items?.some((f:AudioFile)=>f.id===editor.processedMediaID&&f.mime==='audio/mp4')){editor.useProcessed=true;await this.save(editor,epoch);return;}
  }
  await this.save({...editor,useProcessed:false},epoch);if(!this.current(epoch))return;
  if(!active||!['recording','paused','requesting'].includes(active.state))await this.process(epoch);
 });}
 private async consume(receipt:AudioReceipt,epoch:number){
  const file=receipt.file;if(!file||file.mime!=='audio/mp4'||!Number.isFinite(file.duration)||file.duration<=0||file.duration>120)throw new BridgeError('voice.missing');
  const before=clone(this.state.editor);let next=clone(before);
  if(receipt.captureID===next.processID){
   if(receipt.sourceMediaID!==next.rawMediaID)throw new BridgeError('voice.stale');
   next={...next,processedMediaID:file.id,processedDuration:file.duration,useProcessed:next.disguiseRequested};
  }else if(receipt.captureID===next.captureID){
   next.capturePending=false;
   if(next.rawMediaID!==file.id)next={...next,rawMediaID:file.id,rawDuration:file.duration,processedMediaID:undefined,processedDuration:undefined,processID:undefined,useProcessed:false};
  }else return;
  // Save private file references before acknowledging any native completion.
  await this.save(next,epoch);if(!this.current(epoch))return;
  await this.options.call('audio.receipt',{captureID:receipt.captureID,action:'ack'});if(!this.current(epoch))return;
  this.state.receipt=null;
  const unused=voiceMediaIDs(before).filter(id=>!voiceMediaIDs(next).includes(id));
  if(unused.length)void this.options.call('media.release',{ids:unused}).catch(()=>{});
  if(next.disguiseRequested&&!next.useProcessed&&!receipt.sourceMediaID)await this.process(epoch);
 }
 async refresh(){
  if(!this.alive||this.state.busy||this.reading)return;
  const epoch=this.epoch;this.reading=true;
  try{
  const result=await this.options.call('audio.status',{});if(!this.current(epoch)||this.state.busy)return;
  const editor=this.state.editor;
  const matches=(result.receipts as AudioReceipt[]).filter(r=>r.contextID===this.options.contextID&&[editor.captureID,editor.processID].includes(r.captureID));
  const receipt=matches.find(r=>r.captureID===editor.processID)??matches.find(r=>r.captureID===editor.captureID);
  if(!receipt){this.state.receipt=null;if((editor.processID&&editor.disguiseRequested&&!editor.useProcessed)||(editor.captureID&&(!editor.rawMediaID||editor.capturePending)))this.state.error='audio.interrupted';return;}
  this.state.receipt=receipt;
  if(receipt.state==='ready')await this.action(e=>this.consume(receipt,e));
  else if(['failed','interrupted'].includes(receipt.state))this.state.error=receipt.errorKey??'audio.interrupted';
  }catch(error){if(this.current(epoch))this.state.error=error instanceof BridgeError?error.key:'save.failed';}
  finally{this.reading=false;}
 }
 async retry(){
  if(['audio.permissionDenied','audio.inputUnavailable','audio.startFailed'].includes(this.state.error)||(!this.state.receipt&&(!this.state.editor.rawMediaID||this.state.editor.capturePending)))return this.start();
  return this.action(async epoch=>{
  const id=this.state.receipt?.captureID;
  if(id){const receipt=await this.options.call('audio.capture',{captureID:id,action:'recover'});if(this.current(epoch)){this.state.receipt=receipt;if(receipt.state==='ready')await this.consume(receipt,epoch);}}
  else if(this.state.editor.disguiseRequested&&!this.state.editor.useProcessed)await this.process(epoch);
 });}
 async cancelCurrent(){
  if(!this.alive)return;
  const epoch=++this.epoch,editor=clone(this.state.editor),id=this.state.receipt?.captureID??editor.processID??editor.captureID;
  this.state.busy=true;this.state.error='';
  try{
   if(id){await this.options.call('audio.cancel',{captureID:id});await this.forget(id);}
   if(!this.current(epoch))return;
   await this.save({...editor,captureID:undefined,capturePending:false,processID:undefined,disguiseRequested:editor.useProcessed},epoch);this.state.receipt=null;
  }catch(error){if(this.current(epoch))this.state.error=error instanceof BridgeError?error.key:'save.failed';}
  finally{if(this.current(epoch))this.state.busy=false;}
 }
 get candidate(){return selectedVoice(this.state.editor);}
 dispose(){
  const receipt=this.state.receipt,id=receipt?.captureID??this.state.editor.processID??this.state.editor.captureID;
  this.alive=false;this.epoch++;
  if(receipt?.state==='processing'&&!receipt.sourceMediaID)return; // A closed capture must finish its recoverable receipt.
  if(id&&(!receipt||['requesting','recording','paused','processing'].includes(receipt.state))){
   const method=receipt&&['recording','paused'].includes(receipt.state)?'audio.capture':'audio.cancel';
   void this.options.call(method,{captureID:id,action:'stop'}).catch(()=>{});
  }
 }
}
