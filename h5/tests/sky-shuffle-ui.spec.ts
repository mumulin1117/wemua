import {test,expect,type Page} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {chatFixture} from './chat-fixture';
import seed from './fixtures/legacy-seed.json' with {type:'json'};
const directory='test-results/revalidation/p5c-sky-shuffle/web';
// 导航转场会短暂保留上一页，只读取仍能交互的抽卡页状态。
const currentSkyPage = (page: Page) => page.locator('[data-testid="sky.page"]:not([inert], [inert] *)');
const raw=(page:Page)=>page.evaluate(()=>(window as any).chatDocument);
async function setup(page:Page,width=375,language='en',saved?:any){
 const doc:any=structuredClone(saved??seed),owner=doc.accounts[0].id;
 if(!saved)doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'}]},offsets:{},search:{}}};
 await chatFixture(page,width,language,doc,async()=>{await page.addInitScript(()=>{
  const w=window as any,decode=createImageBitmap.bind(window),draw=CanvasRenderingContext2D.prototype.drawImage;w.shuffleMetrics={open:0,peak:0,decoded:0,closed:0};
  CanvasRenderingContext2D.prototype.drawImage=function(...args:any[]){if(this.canvas.dataset.testid==='sky.shuffleCanvas')w.shuffleMetrics.started??=performance.now();return (draw as any).apply(this,args);};
  new MutationObserver(rows=>{for(const row of rows)if(row.type==='attributes'&&(row.target as HTMLCanvasElement).dataset.testid==='sky.shuffleCanvas'&&(row.target as HTMLCanvasElement).width===0&&w.shuffleMetrics.started)w.shuffleMetrics.ended??=performance.now();}).observe(document,{subtree:true,attributes:true,attributeFilter:['width']});
  w.createImageBitmap=async(...args:any[])=>{const bitmap=await (decode as any)(...args),close=bitmap.close.bind(bitmap),m=w.shuffleMetrics;let closed=false;m.open++;m.decoded++;m.peak=Math.max(m.peak,m.open);bitmap.close=()=>{if(!closed){closed=true;m.open--;m.closed++;}close();};return bitmap;};
 });});
 if(!saved)await expect(page.getByTestId('sky.start')).toBeEnabled();else await expect(currentSkyPage(page)).toBeVisible();
}
async function playing(page:Page){await expect(page.getByTestId('sky.shuffle')).toHaveAttribute('data-state','playing');}
async function released(page:Page){await expect(page.getByTestId('sky.shuffle')).toHaveCount(0);expect(await page.evaluate(()=>(window as any).shuffleMetrics.open)).toBe(0);}
function unspent(d:any){const b=d.skySecretsByAccount[d.accounts[0].id];expect(b.draws).toEqual([]);expect(b.selection.slot).toBeNull();expect(d.accounts[0].collectedCharacters).toEqual({});expect(d.coinCreditsByAccount).toBeUndefined();return b.selection.id;}
for(const width of [320,375,390,430])for(const lang of ['en','th'])test(`shuffle ${width} ${lang}: original local PNGs, four seconds once, bounded decoding and no consumption`,async({page})=>{
 await setup(page,width,lang);await page.getByTestId('sky.start').click();await playing(page);const before=await raw(page),id=unspent(before);
 const geometry=await page.getByTestId('sky.shuffle').evaluate(el=>{const c=el.querySelector('canvas')!,ctx=c.getContext('2d')!,p=ctx.getImageData(0,0,c.width,c.height).data;let opaque=0,transparent=0;for(let i=3;i<p.length;i+=4){if(p[i]>200)opaque++;if(p[i]===0)transparent++;}const r=c.getBoundingClientRect();return{opaque,transparent,w:r.width,h:r.height,scroll:document.documentElement.scrollWidth};});
 expect(geometry.opaque).toBeGreaterThan(1000);expect(geometry.transparent).toBeGreaterThan(1000);expect(geometry.scroll).toBeLessThanOrEqual(width);expect(await page.getByTestId('sky.shuffleCanvas').evaluate(e=>getComputedStyle(e).objectFit)).toBe('contain');
 const control=await page.getByTestId('sky.shuffleSkip').evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(document.documentElement);return{width:r.width,height:r.height,safe:r.y>=parseFloat(s.getPropertyValue('--safe-top'))&&r.bottom<=innerHeight-parseFloat(s.getPropertyValue('--safe-bottom')),hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el};});expect(control.width).toBeGreaterThanOrEqual(44);expect(control.height).toBeGreaterThanOrEqual(44);expect(control.safe).toBe(true);expect(control.hit).toBe(true);
 await expect.poll(()=>page.getByTestId('sky.shuffleCanvas').getAttribute('data-frame')).not.toBe('0');await page.waitForTimeout(450);await page.screenshot({path:`${directory}/${width}-${lang}-playing.png`});
 await expect(currentSkyPage(page)).toHaveAttribute('data-screen','choose',{timeout:6000});
 await released(page);expect(unspent(await raw(page))).toBe(id);const metrics=await page.evaluate(()=>(window as any).shuffleMetrics);expect(metrics.ended-metrics.started).toBeGreaterThanOrEqual(3990);expect(metrics.ended-metrics.started).toBeLessThan(4300);expect(metrics.peak).toBeLessThanOrEqual(3);expect(metrics.decoded).toBeGreaterThan(35);expect(metrics.decoded).toBe(metrics.closed);
 await writeFile(`${directory}/${width}-${lang}-metrics.json`,JSON.stringify({width,lang,metrics,geometry,control},null,2)+'\n');
 await page.waitForTimeout(200);await expect(page.getByTestId('sky.shuffle')).toHaveCount(0);await expect(page.getByTestId('sky.slot.2')).toBeEnabled();
});
test('skip honors pointer cancel and lost capture; cold selection resumes without automatic replay',async({page,context})=>{
 await setup(page);await page.getByTestId('sky.start').click();await playing(page);const skip=page.getByTestId('sky.shuffleSkip'),r=(await skip.boundingBox())!;
 for(const event of ['pointercancel','lostpointercapture']){await skip.dispatchEvent('pointerdown',{pointerId:7,isPrimary:true,button:0,clientX:r.x+10,clientY:r.y+10});await skip.dispatchEvent(event,{pointerId:7});await skip.dispatchEvent('pointerup',{pointerId:7,clientX:r.x+10,clientY:r.y+10});await expect(page.getByTestId('sky.shuffle')).toBeVisible();}
 await skip.click();await released(page);const saved=await raw(page),id=unspent(saved);const second=await context.newPage();try{await setup(second,320,'th',saved);await expect(currentSkyPage(second)).toHaveAttribute('data-screen','choose');await expect(second.getByTestId('sky.shuffle')).toHaveCount(0);expect(unspent(await raw(second))).toBe(id);expect(await second.evaluate(()=>(window as any).shuffleMetrics.decoded)).toBe(0);}finally{await second.close();}
});
test('missing PNG provides retry and skip; explicit retry does not begin or consume a second selection',async({page})=>{
 let fail=true;await page.route('**/sky-shuffle/card_0000.png',r=>fail?r.abort():r.continue());await setup(page,320,'th');await page.getByTestId('sky.start').click();await expect(page.getByTestId('sky.shuffle')).toHaveAttribute('data-state','failed');const id=unspent(await raw(page));await page.screenshot({path:`${directory}/320-th-failure.png`});fail=false;await page.getByTestId('sky.shuffleRetry').click();await playing(page);await page.getByTestId('sky.shuffleSkip').click();await released(page);expect(unspent(await raw(page))).toBe(id);
});
test('pagehide stops all decoding; pageshow and restored home selection never restart the animation',async({page,context})=>{
 await setup(page);await page.getByTestId('sky.start').click();await playing(page);const saved=await raw(page),id=unspent(saved);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await released(page);await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));await expect(currentSkyPage(page)).toHaveAttribute('data-screen','choose');expect(unspent(await raw(page))).toBe(id);
 const second=await context.newPage();try{await setup(second,375,'en',saved);await second.getByTestId('sky.start').click();await expect(second.getByTestId('sky.slot.0')).toBeEnabled();await expect(second.getByTestId('sky.shuffle')).toHaveCount(0);expect(await second.evaluate(()=>(window as any).shuffleMetrics.decoded)).toBe(0);}finally{await second.close();}
});
test('Reduce Motion skips from start and releases an in-progress sequence without any draw',async({page,context})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await setup(page);await page.getByTestId('sky.start').click();await expect(page.getByTestId('sky.slot.0')).toBeEnabled();expect(await page.evaluate(()=>(window as any).shuffleMetrics.decoded)).toBe(0);unspent(await raw(page));
 const second=await context.newPage();try{await setup(second,320,'th');await second.getByTestId('sky.start').click();await playing(second);await second.emulateMedia({reducedMotion:'reduce'});await released(second);await expect(second.getByTestId('sky.slot.0')).toBeEnabled();unspent(await raw(second));}finally{await second.close();}
});
test('back cancels only the saved selection; a failed begin never starts animation',async({page,context})=>{
 await setup(page);await page.getByTestId('sky.start').click();await playing(page);await page.getByTestId('navigation.back').click();await released(page);await expect(page.getByTestId('sky.page')).toHaveCount(0);const saved=await raw(page);expect(saved.skySecretsByAccount[saved.accounts[0].id].selection).toBeUndefined();expect(saved.skySecretsByAccount[saved.accounts[0].id].draws).toEqual([]);
 const second=await context.newPage();try{await setup(second);await second.evaluate(()=>(window as any).chatFail=true);await second.getByTestId('sky.start').click();await expect(second.getByTestId('task.error')).toBeVisible();await expect(second.getByTestId('sky.shuffle')).toHaveCount(0);expect(await second.evaluate(()=>(window as any).shuffleMetrics.decoded)).toBe(0);}finally{await second.close();}
});
