window.runExpressionProbe=async function(items){
 const results=[];
 for(const item of items){
  const canvas=document.createElement('canvas');canvas.style.width='300px';canvas.style.height='534px';document.body.append(canvas);
  let done=false,error=false,player,report={id:item.id};
  try{
   player=new VapPlayer(canvas,item.info,'./expressions/'+item.id+'.mp4',()=>done=true,()=>error=true);
   await player.play();
   const start=performance.now(),limit=item.info.f/item.info.fps*1000+6000;
   let captured=false;
   while(!done&&!error&&performance.now()-start<limit){
    await new Promise(r=>setTimeout(r,40));
    if(!captured&&player.video.currentTime>(item.info.f/item.info.fps)*.4){
     const gl=canvas.getContext('webgl'),pixels=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     let empty=0,opaque=0,color=0;
     for(let i=0;i<pixels.length;i+=4){if(pixels[i+3]<10)empty++;if(pixels[i+3]>240){opaque++;if(pixels[i]>100||pixels[i+1]>100||pixels[i+2]>100)color++;}}
     report={...report,transparentPixels:empty,opaquePixels:opaque,coloredPixels:color,width:player.video.videoWidth,height:player.video.videoHeight};captured=true;
    }
   }
   report={...report,done,error,time:player.video.currentTime,frames:player.frames,elapsed:performance.now()-start};
  }catch(e){report.error=String(e);}
  finally{if(player){player.dispose();report.cleaned=player.video.getAttribute('src')===null&&player.video.paused;}canvas.remove();}
  results.push(report);
 }
 return results;
};
