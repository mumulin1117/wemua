import {bridgeCall,BridgeError,requestID} from './bridge';
export type VideoRect={x:number;y:number;width:number;height:number;radius:number};
export type PreviewState={contextID:string;operationID?:string;state:'idle'|'starting'|'ready'|'stopping'|'closed';camera:boolean;microphone:boolean;capturing?:boolean;position?:'front'|'back';revision:number;reason?:string;cameraPermission?:string;microphonePermission?:string};
type Transport=(method:string,params:unknown,owner:string,signal?:AbortSignal)=>Promise<unknown>;
const uuid=()=>requestID().toUpperCase();
const finite=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value);
const permissions=['authorized','notDetermined','denied','restricted'];
const valid=(value:any,context:string):value is PreviewState=>value&&Object.keys(value).every(k=>['contextID','operationID','state','camera','microphone','capturing','position','revision','reason','cameraPermission','microphonePermission'].includes(k))&&(value.cameraPermission===undefined||permissions.includes(value.cameraPermission))&&(value.microphonePermission===undefined||permissions.includes(value.microphonePermission))&&(!(value.state==='ready'&&(value.camera||value.microphone))||value.capturing===true)&&value.contextID===context&&['idle','starting','ready','stopping','closed'].includes(value.state)&&typeof value.camera==='boolean'&&typeof value.microphone==='boolean'&&Number.isInteger(value.revision)&&value.revision>=0&&(['idle','closed'].includes(value.state)?!value.camera&&!value.microphone&&!value.capturing:value.state==='stopping'?!value.camera&&!value.microphone&&typeof value.capturing==='boolean':typeof value.capturing==='boolean'&&permissions.includes(value.cameraPermission)&&permissions.includes(value.microphonePermission)&&['front','back'].includes(value.position)&&typeof value.operationID==='string'&&/^[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}$/.test(value.operationID));

export async function requestVideoMicrophonePermission(owner: string, signal: AbortSignal) {
 const contextID = uuid(), operationID = uuid();
 const reply = await bridgeCall<{contextID:string;operationID:string;microphonePermission:string}>(
  'video.request', {contextID, operationID, action:'microphonePermission'}, owner, signal,
 );
 if (!reply || reply.contextID !== contextID || reply.operationID !== operationID ||
     Object.keys(reply).length !== 3 || !permissions.includes(reply.microphonePermission)) {
  throw new BridgeError('h5.invalidResponse');
 }
 return reply.microphonePermission;
}

/** Account-bound ephemeral platform session, never a call/connection or a database. */
export class VideoSession {
 readonly contextID=uuid();
 private closed=false;private busy=false;private closing?:Promise<PreviewState>;private generation=0;private state?:PreviewState;private controllers=new Set<AbortController>();
 constructor(private owner:string,private current:()=>string|null,private call:Transport=bridgeCall){window.addEventListener('pagehide',this.leave);document.addEventListener('visibilitychange',this.visibility);}
 private leave=(event:Event)=>{if((event as Event&{wemuaReason?:string}).wemuaReason!=='inactive')void this.close().catch(()=>{});};
 private visibility=()=>{if(document.visibilityState==='hidden')void this.close().catch(()=>{});};
 private guard(){if(this.closed)throw new BridgeError('video.closed');if(this.current()!==this.owner)throw new BridgeError('h5.staleAccount');}
 private accept(raw:unknown,operation?:string):PreviewState {
  if(!valid(raw,this.contextID)||operation&&raw.operationID!==operation)throw new BridgeError('h5.invalidResponse');
  if(this.state&&raw.revision<this.state.revision)return structuredClone(this.state);
  this.state=structuredClone(raw);return structuredClone(this.state);
 }
 async status(signal?:AbortSignal):Promise<PreviewState>{this.guard();if(signal?.aborted)throw new DOMException('Aborted','AbortError');const generation=this.generation,raw=await this.call('video.status',{contextID:this.contextID},this.owner,signal);this.guard();if(generation!==this.generation)throw new DOMException('Aborted','AbortError');return this.accept(raw);}
 async request(action:'start'|'camera'|'microphone'|'switch'|'layout',args:Record<string,unknown>,signal?:AbortSignal):Promise<PreviewState>{
  this.guard();if(signal?.aborted)throw new DOMException('Aborted','AbortError');if(this.busy)throw new BridgeError('video.busy');if(!['start','camera','microphone','switch','layout'].includes(action)||!args||typeof args!=='object'||Array.isArray(args))throw new BridgeError('h5.invalidRequest');const allowed=action==='start'?['camera','microphone','position','rect']:action==='switch'?['position']:action==='layout'?['rect']:['enabled'];
  if(Object.keys(args).length!==allowed.length||!allowed.every(k=>Object.hasOwn(args,k)))throw new BridgeError('h5.invalidRequest');
  if((action==='camera'||action==='microphone')&&typeof args.enabled!=='boolean')throw new BridgeError('h5.invalidRequest');
  if(action==='start'&&(typeof args.camera!=='boolean'||typeof args.microphone!=='boolean'||!args.camera&&!args.microphone))throw new BridgeError('h5.invalidRequest');
  if((action==='start'||action==='switch')&&!['front','back'].includes(args.position as string))throw new BridgeError('h5.invalidRequest');
  if(action==='start'||action==='layout'){const r=args.rect as VideoRect;if(!r||Object.keys(r).sort().join(',')!=='height,radius,width,x,y'||![r.x,r.y,r.width,r.height,r.radius].every(finite)||r.x<0||r.y<0||r.width<1||r.height<1||r.radius<0||r.radius>Math.min(r.width,r.height)/2)throw new BridgeError('h5.invalidRequest');}
  const payload=JSON.parse(JSON.stringify(args));const controller=new AbortController(),generation=this.generation,operationID=uuid(),abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();this.controllers.add(controller);this.busy=true;
  try{const result=await this.call('video.request',{contextID:this.contextID,operationID,action,...payload},this.owner,controller.signal);this.guard();if(controller.signal.aborted||generation!==this.generation)throw new DOMException('Aborted','AbortError');const accepted=this.accept(result,operationID);if(accepted.state!=='ready')throw new BridgeError('h5.invalidResponse');return accepted;}
  catch(error){if(action==='start'||controller.signal.aborted)await this.close().catch(()=>{});throw error;}
  finally{this.busy=false;signal?.removeEventListener('abort',abort);this.controllers.delete(controller);}
 }
 async close():Promise<PreviewState|undefined>{
  if(this.closed&&this.closing)return this.closing;
  this.closed=true;this.generation++;window.removeEventListener('pagehide',this.leave);document.removeEventListener('visibilitychange',this.visibility);for(const controller of this.controllers)controller.abort();this.controllers.clear();
  this.closing=this.call('video.cancel',{contextID:this.contextID},this.owner).then(raw=>{if(!valid(raw,this.contextID)||!['idle','closed'].includes(raw.state))throw new BridgeError('h5.invalidResponse');this.state=raw;return raw;}).catch(error=>{this.closing=undefined;throw error;});return this.closing;
 }
}
