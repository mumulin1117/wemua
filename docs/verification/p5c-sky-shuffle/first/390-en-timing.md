# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sky-shuffle-ui.spec.ts >> shuffle 390 en: original local PNGs, four seconds once, bounded decoding and no consumption
- Location: tests/sky-shuffle-ui.spec.ts:18:68

# Error details

```
Error: expect(received).toBeLessThan(expected)

Expected: < 4700
Received:   4731
```

# Page snapshot

```yaml
- main [ref=e3]:
  - generic [ref=e5]:
    - generic [ref=e6]:
      - button "Back" [ref=e7] [cursor=pointer]
      - heading "Choose your card" [level=1]
    - generic [ref=e9]:
      - generic [ref=e10]:
        - heading "Which sky is calling?" [level=2] [ref=e11]
        - paragraph [ref=e12]: Tap one card. You can still change your choice.
      - generic [ref=e13]: DAILY DRAW · FREE
      - generic [ref=e14]:
        - button "Card 1" [ref=e15] [cursor=pointer]:
          - generic [ref=e17]: A little wonder awaits
        - button "Card 2" [ref=e18] [cursor=pointer]:
          - generic [ref=e20]: A little wonder awaits
        - button "Card 3" [ref=e21] [cursor=pointer]:
          - generic [ref=e23]: A little wonder awaits
        - button "Card 4" [ref=e24] [cursor=pointer]:
          - generic [ref=e26]: A little wonder awaits
        - button "Card 5" [ref=e27] [cursor=pointer]:
          - generic [ref=e29]: A little wonder awaits
        - button "Card 6" [ref=e30] [cursor=pointer]:
          - generic [ref=e32]: A little wonder awaits
      - paragraph [ref=e33]: Six cards. One new possibility.
      - button "Choose a card to continue" [disabled] [ref=e35]
```

# Test source

```ts
  1  | import {test,expect,type Page} from '@playwright/test';
  2  | import {chatFixture} from './chat-fixture';
  3  | import seed from './fixtures/legacy-seed.json' with {type:'json'};
  4  | const directory='../docs/verification/p5c-sky-shuffle/web';
  5  | const raw=(page:Page)=>page.evaluate(()=>(window as any).chatDocument);
  6  | async function setup(page:Page,width=375,language='en',saved?:any){
  7  |  const doc:any=structuredClone(saved??seed),owner=doc.accounts[0].id;
  8  |  if(!saved)doc.h5NavigationByAccount={[owner]:{selectedTab:'plaza',directory:'room',feed:'forYou',stacks:{plaza:[{page:'skySecrets'}]},offsets:{},search:{}}};
  9  |  await chatFixture(page,width,language,doc,async()=>{await page.addInitScript(()=>{
  10 |   const w=window as any,decode=createImageBitmap.bind(window);w.shuffleMetrics={open:0,peak:0,decoded:0,closed:0};
  11 |   w.createImageBitmap=async(...args:any[])=>{const bitmap=await (decode as any)(...args),close=bitmap.close.bind(bitmap),m=w.shuffleMetrics;let closed=false;m.open++;m.decoded++;m.peak=Math.max(m.peak,m.open);bitmap.close=()=>{if(!closed){closed=true;m.open--;m.closed++;}close();};return bitmap;};
  12 |  });});
  13 |  if(!saved)await expect(page.getByTestId('sky.start')).toBeEnabled();else await expect(page.getByTestId('sky.page')).toBeVisible();
  14 | }
  15 | async function playing(page:Page){await expect(page.getByTestId('sky.shuffle')).toHaveAttribute('data-state','playing');}
  16 | async function released(page:Page){await expect(page.getByTestId('sky.shuffle')).toHaveCount(0);expect(await page.evaluate(()=>(window as any).shuffleMetrics.open)).toBe(0);}
  17 | function unspent(d:any){const b=d.skySecretsByAccount[d.accounts[0].id];expect(b.draws).toEqual([]);expect(b.selection.slot).toBeNull();expect(d.accounts[0].collectedCharacters).toEqual({});expect(d.coinCreditsByAccount).toBeUndefined();return b.selection.id;}
  18 | for(const width of [320,375,390,430])for(const lang of ['en','th'])test(`shuffle ${width} ${lang}: original local PNGs, four seconds once, bounded decoding and no consumption`,async({page})=>{
  19 |  await setup(page,width,lang);await page.getByTestId('sky.start').click();await playing(page);const start=Date.now(),before=await raw(page),id=unspent(before);
  20 |  const geometry=await page.getByTestId('sky.shuffle').evaluate(el=>{const c=el.querySelector('canvas')!,ctx=c.getContext('2d')!,p=ctx.getImageData(0,0,c.width,c.height).data;let opaque=0,transparent=0;for(let i=3;i<p.length;i+=4){if(p[i]>200)opaque++;if(p[i]===0)transparent++;}const r=c.getBoundingClientRect();return{opaque,transparent,w:r.width,h:r.height,scroll:document.documentElement.scrollWidth};});
  21 |  expect(geometry.opaque).toBeGreaterThan(1000);expect(geometry.transparent).toBeGreaterThan(1000);expect(geometry.w).toBe(geometry.h);expect(geometry.scroll).toBeLessThanOrEqual(width);
  22 |  await expect.poll(()=>page.getByTestId('sky.shuffleCanvas').getAttribute('data-frame')).not.toBe('0');await page.waitForTimeout(450);await page.screenshot({path:`${directory}/${width}-${lang}-playing.png`});
> 23 |  await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','choose',{timeout:6000});const elapsed=Date.now()-start;expect(elapsed).toBeGreaterThan(3600);expect(elapsed).toBeLessThan(4700);
     |                                                                                                                                                                                         ^ Error: expect(received).toBeLessThan(expected)
  24 |  await released(page);expect(unspent(await raw(page))).toBe(id);const metrics=await page.evaluate(()=>(window as any).shuffleMetrics);expect(metrics.peak).toBeLessThanOrEqual(3);expect(metrics.decoded).toBeGreaterThan(35);expect(metrics.decoded).toBe(metrics.closed);
  25 |  await page.waitForTimeout(200);await expect(page.getByTestId('sky.shuffle')).toHaveCount(0);await expect(page.getByTestId('sky.slot.2')).toBeEnabled();
  26 | });
  27 | test('skip honors pointer cancel and lost capture; cold selection resumes without automatic replay',async({page,context})=>{
  28 |  await setup(page);await page.getByTestId('sky.start').click();await playing(page);const skip=page.getByTestId('sky.shuffleSkip'),r=(await skip.boundingBox())!;
  29 |  for(const event of ['pointercancel','lostpointercapture']){await skip.dispatchEvent('pointerdown',{pointerId:7,isPrimary:true,button:0,clientX:r.x+10,clientY:r.y+10});await skip.dispatchEvent(event,{pointerId:7});await skip.dispatchEvent('pointerup',{pointerId:7,clientX:r.x+10,clientY:r.y+10});await expect(page.getByTestId('sky.shuffle')).toBeVisible();}
  30 |  await skip.click();await released(page);const saved=await raw(page),id=unspent(saved);const second=await context.newPage();try{await setup(second,320,'th',saved);await expect(second.getByTestId('sky.page')).toHaveAttribute('data-screen','choose');await expect(second.getByTestId('sky.shuffle')).toHaveCount(0);expect(unspent(await raw(second))).toBe(id);expect(await second.evaluate(()=>(window as any).shuffleMetrics.decoded)).toBe(0);}finally{await second.close();}
  31 | });
  32 | test('missing PNG provides retry and skip; explicit retry does not begin or consume a second selection',async({page})=>{
  33 |  let fail=true;await page.route('**/sky-shuffle/card_0000.png',r=>fail?r.abort():r.continue());await setup(page,320,'th');await page.getByTestId('sky.start').click();await expect(page.getByTestId('sky.shuffle')).toHaveAttribute('data-state','failed');const id=unspent(await raw(page));await page.screenshot({path:`${directory}/320-th-failure.png`});fail=false;await page.getByTestId('sky.shuffleRetry').click();await playing(page);await page.getByTestId('sky.shuffleSkip').click();await released(page);expect(unspent(await raw(page))).toBe(id);
  34 | });
  35 | test('pagehide stops all decoding; pageshow and restored home selection never restart the animation',async({page,context})=>{
  36 |  await setup(page);await page.getByTestId('sky.start').click();await playing(page);const saved=await raw(page),id=unspent(saved);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await released(page);await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));await expect(page.getByTestId('sky.page')).toHaveAttribute('data-screen','choose');expect(unspent(await raw(page))).toBe(id);
  37 |  const second=await context.newPage();try{await setup(second,375,'en',saved);await second.getByTestId('sky.start').click();await expect(second.getByTestId('sky.slot.0')).toBeEnabled();await expect(second.getByTestId('sky.shuffle')).toHaveCount(0);expect(await second.evaluate(()=>(window as any).shuffleMetrics.decoded)).toBe(0);}finally{await second.close();}
  38 | });
  39 | test('Reduce Motion skips from start and releases an in-progress sequence without any draw',async({page,context})=>{
  40 |  await page.emulateMedia({reducedMotion:'reduce'});await setup(page);await page.getByTestId('sky.start').click();await expect(page.getByTestId('sky.slot.0')).toBeEnabled();expect(await page.evaluate(()=>(window as any).shuffleMetrics.decoded)).toBe(0);unspent(await raw(page));
  41 |  const second=await context.newPage();try{await setup(second,320,'th');await second.getByTestId('sky.start').click();await playing(second);await second.emulateMedia({reducedMotion:'reduce'});await released(second);await expect(second.getByTestId('sky.slot.0')).toBeEnabled();unspent(await raw(second));}finally{await second.close();}
  42 | });
  43 | test('back cancels only the saved selection; a failed begin never starts animation',async({page,context})=>{
  44 |  await setup(page);await page.getByTestId('sky.start').click();await playing(page);await page.getByTestId('navigation.back').click();await released(page);await expect(page.getByTestId('sky.page')).toHaveCount(0);const saved=await raw(page);expect(saved.skySecretsByAccount[saved.accounts[0].id].selection).toBeUndefined();expect(saved.skySecretsByAccount[saved.accounts[0].id].draws).toEqual([]);
  45 |  const second=await context.newPage();try{await setup(second);await second.evaluate(()=>(window as any).chatFail=true);await second.getByTestId('sky.start').click();await expect(second.getByTestId('task.error')).toBeVisible();await expect(second.getByTestId('sky.shuffle')).toHaveCount(0);expect(await second.evaluate(()=>(window as any).shuffleMetrics.decoded)).toBe(0);}finally{await second.close();}
  46 | });
  47 | 
```