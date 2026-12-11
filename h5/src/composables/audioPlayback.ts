import {ref,watch,onBeforeUnmount} from 'vue';
import {snapshot} from '../services/state';
import {requestID} from '../services/bridge';
import {audioURL} from '../services/voice';
const players=new Set<HTMLAudioElement>();
export function useAudioPlayback(source:()=>string|undefined){
 const audio=new Audio(),playing=ref(false),busy=ref(false),current=ref(0),duration=ref(0),error=ref('');
 let alive=true,generation=0,retry=0;const view=requestID();audio.preload='metadata';
 const resource=(id:string)=>{const base=audioURL(id);return base?base+'?view='+view+'&account='+(snapshot.value?.account?.id??'none')+'&attempt='+retry:'';};
 const update=()=>{playing.value=!audio.paused&&!audio.ended;current.value=Number.isFinite(audio.currentTime)?audio.currentTime:0;duration.value=Number.isFinite(audio.duration)?audio.duration:0;};
 const started=()=>{for(const other of players)if(other!==audio)other.pause();update();};
 const failed=()=>{playing.value=false;busy.value=false;error.value='voice.playFailed';};
 const hidden=()=>{if(document.visibilityState==='hidden')pause();};
 for(const name of ['timeupdate','pause','ended','loadedmetadata'])audio.addEventListener(name,update);
 audio.addEventListener('playing',started);audio.addEventListener('error',failed);document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',pause);players.add(audio);
 watch([source,()=>snapshot.value?.account?.id],([id])=>{generation++;retry=0;audio.pause();audio.removeAttribute('src');audio.load();playing.value=false;current.value=0;duration.value=0;error.value='';busy.value=false;const url=id?resource(id):'';if(url)audio.src=url;},{immediate:true});
 async function toggle(){
  if(busy.value)return;
  if(!audio.getAttribute('src')){error.value='voice.missing';return;}
  if(!audio.paused){audio.pause();return;}
  const attempt=generation;if(error.value){retry++;audio.src=resource(source()??'');audio.load();}error.value='';busy.value=true;
  try{if(audio.ended)audio.currentTime=0;await audio.play();}catch{if(alive&&attempt===generation)error.value='voice.playFailed';}
  finally{if(alive&&attempt===generation)busy.value=false;}
 }
 function pause(){generation++;busy.value=false;audio.pause();}
 onBeforeUnmount(()=>{alive=false;generation++;audio.pause();audio.removeAttribute('src');audio.load();players.delete(audio);document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',pause);for(const name of ['timeupdate','pause','ended','loadedmetadata'])audio.removeEventListener(name,update);audio.removeEventListener('playing',started);audio.removeEventListener('error',failed);});
 return {playing,busy,current,duration,error,toggle,pause};
}
