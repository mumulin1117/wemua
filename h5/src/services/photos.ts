import {BridgeError,bridgeCall,requestID} from './bridge';
import {request,snapshot} from './state';
import {photoPolicy} from '../business/photoPolicy';
export type PhotoFile={id:string;width:number;height:number;bytes:number;mime:'image/jpeg'};
export {photoPolicy};
export async function pickPhotos(source:'library'|'camera',limit:number,signal:AbortSignal,operationID=requestID()) {
 const accountID=snapshot.value?.account?.id??null;
 let cleanupSent=false;
 const abort=()=>{
  if(cleanupSent)return;
  cleanupSent=true;
  // 等待超时或离页后关闭本次选择器，避免迟到的系统任务留在页面上。
  void bridgeCall('media.cancel',{operationID},accountID).catch(()=>{});
 };
 signal.addEventListener('abort',abort,{once:true});
 try {
  const result=await bridgeCall<{status:'cancelled'|'selected';items:PhotoFile[]}>('media.pick',{operationID,source,limit,maxDimension:photoPolicy.maxDimension,maxBytes:photoPolicy.maxBytes},accountID,signal);
  return result.status==='selected'?result.items:[];
 }catch(error){
  abort();
  throw error;
 }finally{signal.removeEventListener('abort',abort);}
}
export async function inspectPhotoOperation(operationID:string,signal?:AbortSignal){
 return bridgeCall<{items:PhotoFile[];missingIDs:string[];status:'picking'|'idle'}>('media.inspect',{operationID},snapshot.value?.account?.id??null,signal);
}
export async function inspectPhotos(ids:string[],signal?:AbortSignal) {
 return bridgeCall<{items:PhotoFile[]}>('media.inspect',{ids},snapshot.value?.account?.id??null,signal);
}
export async function releasePhotos(ids:string[]) {
 if(!ids.length)return;
 await bridgeCall('media.release',{ids},snapshot.value?.account?.id??null);
}

export async function sendChatPhoto(
 target: {kind:'direct';id:string} | {kind:'room';id:string;confirmJoin:boolean},
 source: 'library' | 'camera',
 signal: AbortSignal,
) {
 const owner = snapshot.value?.account?.id;
 const mediaOperationID = requestID().toUpperCase();
 const photos = await pickPhotos(source, 1, signal, mediaOperationID);
 if (!photos.length) return false;

 try {
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
  if (!owner || snapshot.value?.account?.id !== owner) throw new BridgeError('h5.staleAccount');
  if (photos.length !== 1) throw new BridgeError('chat.photo.single');
  const params = {mediaOperationID, mediaID:photos[0]!.id};
  const saved = target.kind === 'direct'
   ? await request('direct.photo.sendSelected', {...params, conversationID:target.id}, signal)
   : await request('chat.photo.sendSelected', {...params, roomID:target.id, confirmJoin:target.confirmJoin}, signal);
  return !signal.aborted && saved.account?.id === owner;
 } catch (error) {
  // 写入结果未知时先保留文件，交给存储对账与孤立文件清理。
  if (!signal.aborted && snapshot.value?.account?.id === owner && !(error instanceof BridgeError && error.uncertain)) {
   await releasePhotos(photos.map(photo => photo.id)).catch(() => {});
  }
  throw error;
 }
}
