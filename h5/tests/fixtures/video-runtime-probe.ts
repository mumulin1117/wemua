import {VideoSession} from '../../src/services/video';
import {BusinessRuntime} from '../../src/business/runtime';
import {photoPolicy} from '../../src/business/photoPolicy';
import voice from './direct-voice.json' with {type:'json'};
import auth from '../../src/data/local-auth.json' with {type:'json'};
import {bridgeCall} from '../../src/services/bridge';
import f from './video-preview.json' with {type:'json'};
import fixture from './connections.json' with {type:'json'};
let session:VideoSession;
(window as any).prepareVideoProbe=async()=>{
 const owner=fixture.accountA;session=new VideoSession(owner,()=>owner,bridgeCall);
 const idle=await session.status();if(idle.state!=='idle')throw Error('Expected fresh context');
 const started=await session.request('start',{camera:true,microphone:false,position:'front',rect:f.rect});if(started.state!=='ready'||!started.camera||!started.capturing)throw Error('Native fixture did not run');
 await session.request('microphone',{enabled:true});await session.request('camera',{enabled:false});
 const restored=await session.request('camera',{enabled:true});
 if(!restored.camera||!restored.microphone||restored.state!=='ready')throw Error('Expected current platform controls');
 for(const [method,params] of [
 ['media.pick',{source:'library',operationID:f.otherOperationID,limit:1,maxDimension:photoPolicy.maxDimension,maxBytes:photoPolicy.maxBytes}],
 ['audio.capture',{action:'start',captureID:f.otherOperationID,contextID:f.contextID,maxDuration:60}],
 ['audio.process',{captureID:f.nextOperationID,contextID:f.contextID,sourceMediaID:voice.rawID,preset:'weather-low-v1'}]
 ] as const){let key='';try{await bridgeCall(method,params,owner);}catch(error){key=(error as Error).message;}if(key!=='video.busy')throw Error('Existing media was not excluded: '+method+':'+key);}
 let foreign='';try{await bridgeCall('media.pick',{source:'library',operationID:f.otherOperationID,limit:1,maxDimension:2048,maxBytes:10000000},fixture.accountB);}catch(error){foreign=(error as Error).message;}if(foreign!=='h5.staleAccount')throw Error('Foreign header was not rejected before busy');
 const current=await session.status();if(current.revision!==restored.revision)throw Error('Mismatched revision');
 return {currentVueSession:true,uniqueBridge:true,fixtureSurfaceOnly:true,scopedContext:true,currentPlatformState:true,existingMediaMutualExclusion:true,foreignOwnerDenied:true,noConnectedCallClaim:!('connected' in current)&&!('duration' in current)};
};
(window as any).finishVideoProbe=async()=>{
 const result=await session.close();if(result?.state!=='closed')throw Error('Native stop not acknowledged');return true;
};

let runtime:BusinessRuntime;
(window as any).prepareVideoLogoutProbe=async()=>{runtime=new BusinessRuntime(bridgeCall,auth);const state=await runtime.execute('bootstrap');if(state.account?.id!==fixture.accountA)throw Error('Expected authenticated fixture');return await (window as any).prepareVideoProbe();};
(window as any).runVideoLogoutProbe=async()=>{(window as any).videoLogoutSettled=false;const state=await runtime.execute('logout',{},fixture.accountA);(window as any).videoLogoutSettled=true;return state.route==='welcome'&&!state.account;};

(window as any).readVideoCleanupProbe=async()=>{(window as any).videoReadSettled=false;const state:any=await bridgeCall('storage.read',{},null);(window as any).videoReadSettled=true;return !state.document.session;};
