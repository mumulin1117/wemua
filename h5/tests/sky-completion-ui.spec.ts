import {test,expect,type Page} from '@playwright/test';
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
import characters from '../src/data/character-catalog.json' with {type:'json'};
const dir='test-results/revalidation/p5c-sky-completions/web';
// 导航转场会短暂保留上一页，只读取仍能交互的抽卡页状态。
const currentSkyPage = (page: Page) => page.locator('[data-testid="sky.page"]:not([inert], [inert] *)');
const raw=(page:Page)=>page.evaluate(()=>(window as any).chatDocument);
async function setup(page:Page,width=375,lang='en',ticket=0,saved?:any){
 const doc:any=structuredClone(saved??seed),owner=doc.accounts[0].id;
 if(!saved)doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'}]},offsets:{},search:{}}};
 await chatFixture(page,width,lang,doc,async()=>{await page.addInitScript((ticket)=>{
  const w=window as any,random=crypto.getRandomValues.bind(crypto),play=HTMLMediaElement.prototype.play;
  crypto.getRandomValues=(array:any)=>{if(array instanceof Uint32Array&&array.length===1){array[0]=ticket;return array;}return random(array);};
  w.skyVideos=[];HTMLMediaElement.prototype.play=function(){w.skyVideos.push(this);return play.call(this);};
 },ticket);});
 await expect(currentSkyPage(page)).toHaveAttribute('data-screen',saved?'result':'home');
}
async function draw(page:Page){await page.getByTestId('sky.start').click();await page.getByTestId('sky.slot.2').click();await page.getByTestId('sky.confirm').click();}
const count=(doc:any)=>doc.skySecretsByAccount[doc.accounts[0].id].draws.length;
// A mounted result re-observes the clock; all financial/history fields remain exact.
const ledger=(doc:any)=>Object.fromEntries(Object.entries(doc.skySecretsByAccount).map(([id,book]:[string,any])=>{const {observedAt,...rest}=book;return[id,rest];}));
async function playback(page:Page){await expect(page.getByTestId('sky.completion')).toHaveAttribute('data-state','playing');await expect.poll(()=>page.evaluate(()=>{const v=(window as any).skyVideos.at(-1);return v?.currentTime??0;})).toBeGreaterThan(.2);}
async function disposed(page:Page){await expect(page.getByTestId('sky.completion')).toHaveCount(0,{timeout:12000});expect(await page.evaluate(()=>(window as any).skyVideos.every((v:HTMLVideoElement)=>v.paused&&!v.getAttribute('src')))).toBe(true);}
for(const width of [320,375,390,430])for(const lang of ['en','th'])test(`completion ${width} ${lang}: actual saved Cloud, safe controls, alpha video, skip and cold static`,async({page,context})=>{
 await setup(page,width,lang);await draw(page);await playback(page);expect(count(await raw(page))).toBe(1);
 const geometry=await page.getByTestId('sky.completion').evaluate(el=>{
  const canvas=el.querySelector('canvas')!,gl=canvas.getContext('webgl')!,pixels=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);let opaque=0,transparent=0;for(let i=3;i<pixels.length;i+=4){if(pixels[i]>200)opaque++;if(pixels[i]<20)transparent++;}
  const style=getComputedStyle(document.documentElement),controls=[...el.querySelectorAll('button')].filter(x=>!x.disabled).map(x=>{const r=x.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===x};});
  return{opaque,transparent,scroll:document.documentElement.scrollWidth,top:parseFloat(style.getPropertyValue('--safe-top')),bottom:parseFloat(style.getPropertyValue('--safe-bottom')),controls,underlay:document.querySelector('.sky-toolbar')?.getAttribute('aria-hidden'),muted:(window as any).skyVideos.at(-1).muted};
 });
 expect(geometry.opaque).toBeGreaterThan(1000);expect(geometry.transparent).toBeGreaterThan(1000);expect(geometry.muted).toBe(true);expect(geometry.scroll).toBeLessThanOrEqual(width);expect(geometry.underlay).toBe('true');
 for(const c of geometry.controls){expect(c.h).toBeGreaterThanOrEqual(44);expect(c.w).toBeGreaterThanOrEqual(44);expect(c.x).toBeGreaterThanOrEqual(0);expect(c.x+c.w).toBeLessThanOrEqual(width);expect(c.y).toBeGreaterThanOrEqual(geometry.top);expect(c.y+c.h).toBeLessThanOrEqual(page.viewportSize()!.height-geometry.bottom);expect(c.hit).toBe(true);}
 await expect.poll(()=>page.evaluate(()=>(window as any).skyVideos.at(-1)?.currentTime??0)).toBeGreaterThan(1.8);await page.screenshot({path:`${dir}/${width}-${lang}-playing.png`});const before=await raw(page);await page.getByTestId('sky.completionSkip').click();await disposed(page);expect(ledger(await raw(page))).toEqual(ledger(before));expect((await raw(page)).accounts).toEqual(before.accounts);
 const second=await context.newPage();try{await setup(second,width,lang,0,await raw(page));await expect(second.getByTestId('sky.completion')).toHaveCount(0);expect(count(await raw(second))).toBe(1);}finally{await second.close();}
});
for(const [id,ticket] of [['cloud_friend',0],['moon_dreamer',27],['aurora_muse',56],['eclipse_prince',58]] as const)for(const lang of ['en','th'] as const)test(`original ${id} ${lang}: actual duration, localized identity, single muted decoder, natural end without business replay`,async({page})=>{
 await setup(page,375,lang,ticket);await draw(page);await playback(page);await expect(page.getByTestId('sky.completion')).toHaveAttribute('data-character',id);await expect(page.getByTestId('sky.completionName')).toHaveText(characters.characters.find(c=>c.id===id)!.name[lang]);await expect(page.getByTestId('sky.completion')).not.toContainText('character.');
 const video=await page.evaluate(()=>{const list=(window as any).skyVideos,v=list[0];return{count:list.length,duration:v.duration,width:v.videoWidth,height:v.videoHeight,muted:v.muted,loop:v.loop,src:v.currentSrc};});expect(video).toMatchObject({count:1,duration:6.25,width:1136,height:1344,muted:true,loop:false});expect(video.src).toContain('/sky-completions/'+id+'.mp4');
 const before=await raw(page);await expect.poll(()=>page.evaluate(()=>(window as any).skyVideos.at(-1)?.currentTime??0)).toBeGreaterThan(1.8);await page.screenshot({path:`${dir}/${id}-${lang}-actual-video.png`});await disposed(page);expect(count(await raw(page))).toBe(1);expect(ledger(await raw(page))).toEqual(ledger(before));
});
test('GPU failure preserves saved result; retry uses a new canvas; pointer cancel cannot skip',async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;let first=true;HTMLCanvasElement.prototype.getContext=function(kind:string,...args:any[]):any{const gl=(get as any).call(this,kind,...args);if(kind==='webgl'&&gl&&first){first=false;gl.compileShader=()=>{throw Error('QA completion GPU failure');};}return gl;} as any;});
 await setup(page,375,'th',27);await draw(page);await expect(page.getByTestId('sky.completion')).toHaveAttribute('data-state','failed');const before=await raw(page),old=await page.getByTestId('sky.completionCanvas').elementHandle();await page.screenshot({path:`${dir}/375-th-failure.png`});await page.getByTestId('sky.completionRetry').click();await playback(page);expect(await old!.evaluate(x=>x.isConnected)).toBe(false);const skip=page.getByTestId('sky.completionSkip'),r=(await skip.boundingBox())!;
 await skip.dispatchEvent('pointerdown',{pointerId:7,isPrimary:true,button:0,clientX:r.x+10,clientY:r.y+10});await skip.dispatchEvent('pointercancel',{pointerId:7});await skip.dispatchEvent('pointerup',{pointerId:7,clientX:r.x+10,clientY:r.y+10});await expect(page.getByTestId('sky.completion')).toBeVisible();await skip.click();await disposed(page);expect(ledger(await raw(page))).toEqual(ledger(before));
});
test('missing file fails visibly and retries original local video without a second draw',async({page})=>{
 let fail=true;await page.route('**/sky-completions/*.mp4',r=>fail?r.abort():r.continue());await setup(page);await draw(page);await expect(page.getByTestId('sky.completion')).toHaveAttribute('data-state','failed');expect(count(await raw(page))).toBe(1);fail=false;await page.getByTestId('sky.completionRetry').click();await playback(page);await page.getByTestId('sky.completionContinue').click();await disposed(page);expect(count(await raw(page))).toBe(1);
});
test('reduced motion from start or changed while playing returns the same static saved result',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await setup(page);await draw(page);await expect(currentSkyPage(page)).toHaveAttribute('data-screen','result');expect(await page.evaluate(()=>(window as any).skyVideos.length)).toBe(0);expect(count(await raw(page))).toBe(1);
 const second=await page.context().newPage();try{await setup(second,320,'th',58);await draw(second);await playback(second);const before=await raw(second);await second.emulateMedia({reducedMotion:'reduce'});await disposed(second);expect(ledger(await raw(second))).toEqual(ledger(before));}finally{await second.close();}
});
test('Frost never borrows another character video, failed confirmation never starts any film',async({page})=>{
 await setup(page,320,'th',54);await draw(page);await expect(currentSkyPage(page)).toHaveAttribute('data-screen','result');await expect(page.getByTestId('sky.completion')).toHaveCount(0);expect(await page.evaluate(()=>(window as any).skyVideos.length)).toBe(0);const d=await raw(page);expect(d.skySecretsByAccount[d.accounts[0].id].draws[0].characterID).toBe('frost_empress');
 const second=await page.context().newPage();try{await setup(second);await second.getByTestId('sky.start').click();await second.getByTestId('sky.slot.2').click();await second.evaluate(()=>(window as any).chatFail=true);await second.getByTestId('sky.confirm').click();await expect(second.getByTestId('task.error')).toBeVisible();expect(count(await raw(second))).toBe(0);expect(await second.evaluate(()=>(window as any).skyVideos.length)).toBe(0);}finally{await second.close();}
});
test('pagehide disposes the decoder and restores static result without waiting for ended',async({page})=>{
 await setup(page);await draw(page);await playback(page);const before=await raw(page);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await disposed(page);expect(ledger(await raw(page))).toEqual(ledger(before));
});
