/** Elapsed-time playback, once. At most three decoded source bitmaps exist.
 * Slow devices may drop late frames, never extend the user-defined duration.
 * Compressed files are browser-cacheable; decoded frames are explicitly closed.
 */
export class PngSequencePlayer {
 private readonly context:CanvasRenderingContext2D;
 private readonly abort=new AbortController();
 private readonly frames=new Map<number,ImageBitmap>();
 private readonly pending=new Set<number>();
 private stopped=false;
 private raf=0;
 private started=0;
 private current=0;
 private last=-1;
 constructor(private canvas:HTMLCanvasElement,private urls:readonly string[],private durationMs:number,private ended:()=>void,private failed:()=>void){
  const context=canvas.getContext('2d');if(!context||!urls.length||durationMs<=0)throw Error('Invalid sequence');this.context=context;
 }
 async play(){
  await this.load(0);
  if(this.stopped)return;
  this.paint(0);this.started=performance.now();this.fill();
  this.raf=requestAnimationFrame(this.tick);
 }
 private async load(index:number){
  if(this.stopped||this.frames.has(index)||this.pending.has(index))return;
  this.pending.add(index);
  try{
   const response=await fetch(this.urls[index]!,{signal:this.abort.signal});if(!response.ok)throw Error('Sequence resource unavailable');
   const bitmap=await createImageBitmap(await response.blob());
   if(this.stopped||index<this.current){bitmap.close();return;}
   this.frames.set(index,bitmap);
  }finally{this.pending.delete(index);}
 }
 private paint(index:number){
  const bitmap=this.frames.get(index);if(!bitmap)return;
  this.context.clearRect(0,0,this.canvas.width,this.canvas.height);
  this.context.drawImage(bitmap,0,0,this.canvas.width,this.canvas.height);this.last=index;
  this.canvas.dataset.frame=String(index);
 }
 private fill(){
  for(let i=this.current;i<Math.min(this.urls.length,this.current+3);i++){
   if(this.frames.size+this.pending.size>=3)break;
   if(this.frames.has(i)||this.pending.has(i))continue;
   void this.load(i).catch(()=>{if(!this.stopped){this.dispose();this.failed();}});
  }
 }
 private tick=(now:number)=>{
  if(this.stopped)return;
  if(now-this.started>=this.durationMs){this.dispose();this.ended();return;}
  this.current=Math.min(this.urls.length-1,Math.floor((now-this.started)/this.durationMs*this.urls.length));
  for(const [index,bitmap] of this.frames)if(index<this.current){bitmap.close();this.frames.delete(index);}
  if(this.current!==this.last)this.paint(this.current);
  this.fill();this.raf=requestAnimationFrame(this.tick);
 };
 dispose(){if(this.stopped)return;this.stopped=true;cancelAnimationFrame(this.raf);this.abort.abort();for(const bitmap of this.frames.values())bitmap.close();this.frames.clear();this.canvas.width=0;this.canvas.height=0;}
}
