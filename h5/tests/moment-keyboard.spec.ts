import { expirePendingOperation } from "./task-feedback";
import { test, expect } from "./task-feedback";
import { momentFixture as fixture } from "./moment-fixture";
import demo from "../src/data/demo.json" with { type: "json" };
import qa from "./fixtures/platform.json" with { type: "json" };
for (const width of [320, 375, 390, 430])
  for (const language of ["en", "th"])
    for (const kind of ["text", "photo", "poll"] as const) {
      test(`${width} ${language} ${kind}: safe detail chrome, keyboard, scroll and editing`, async ({
        page,
      }, info) => {
        const height =
          width === 320 ? 568 : width === 375 ? 667 : width === 390 ? 844 : 932;
        const safe = width === 320 ? 20 : width === 375 ? 20 : 62;
        await page.setViewportSize({ width, height });
        await fixture(page, language, kind);
        await page.addStyleTag({
          content: `:root{--safe-top:${safe}px;--safe-bottom:${width >= 390 ? 34 : 0}px}`,
        });
        const header = page.locator(".page-header"),
          input = page.getByTestId("moment.reply"),
          send = page.getByTestId("moment.send");
        const scroller = page
          .locator(".moment-scroll")
          .or(page.locator(".page:not(:has(.moment-scroll))"))
          .first();
        await page.screenshot({ path: info.outputPath("initial.png") });
        await input.fill(qa.ui.replyDraft);
        await page.setViewportSize({
          width,
          height: Math.max(290, height - 330),
        });
        await expect
          .poll(async () => (await header.boundingBox())!.y)
          .toBeGreaterThanOrEqual(safe);
        await expect(input).toBeFocused();
        const style = await input.evaluate((e) => ({
          outline: getComputedStyle(e).outlineColor,
          width: getComputedStyle(e).outlineWidth,
          selection: getComputedStyle(e).userSelect,
          height: getComputedStyle(e).height,
          placeholder: getComputedStyle(e, "::placeholder").color,
          shadow: getComputedStyle(e).boxShadow,
        }));
        expect(style.outline).toBe("rgb(175, 156, 255)");
        expect(parseFloat(style.width)).toBeGreaterThan(0);
        expect(style.selection).toBe("text");
        expect(style.height).toBe("47px");
        expect(style.placeholder).toBe("rgb(165, 166, 185)");
        expect(style.shadow).toBe("rgba(0, 0, 0, 0.3) 0px 8px 20px 0px");
        const field = (await input.boundingBox())!;
        expect(field.x).toBe(15);
        expect(field.width).toBe(width - 89);
        await expect(page.locator(".reply-editor button")).toHaveCount(1);
        expect(
          (await send.boundingBox())!.y + (await send.boundingBox())!.height,
        ).toBeLessThanOrEqual(page.viewportSize()!.height);
        await scroller.evaluate((e) => (e.scrollTop = e.scrollHeight));
        await expect
          .poll(async () => (await header.boundingBox())!.y)
          .toBeGreaterThanOrEqual(safe);
        await page.screenshot({
          path: info.outputPath("keyboard-scrolled.png"),
        });
        // Start a real pointer gesture on non-interactive reply copy; movement must keep focus.
        const reply = scroller.locator(".reply p").last();
        await reply.scrollIntoViewIfNeeded();
        const box = (await reply.boundingBox())!;
        const x = box.x + Math.min(20, box.width / 2),
          y = Math.min(box.y + 15, page.viewportSize()!.height - 110);
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x, y - 18);
        await page.mouse.up();
        await expect(input).toBeFocused();
        for (const event of ["pointercancel", "lostpointercapture"]) {
          await page.mouse.move(x, y);
          await page.mouse.down();
          await reply.dispatchEvent(event, { pointerId: 1 });
          await page.mouse.up();
          await expect(input).toBeFocused();
        }
        await input.evaluate((e) => {
          const f = e as HTMLInputElement;
          f.setSelectionRange(0, 1);
        });
        await page.keyboard.insertText("A");
        expect(await input.inputValue()).toBe("A" + qa.ui.replyDraft.slice(1));
        // A completed blank tap dismisses; opening again keeps navigation and editor contained.
        await header.locator("h1").click();
        await expect(input).not.toBeFocused();
        await input.focus();
        await page.setViewportSize({ width, height });
        await expect(header).toBeVisible();
        await expect(send).toBeVisible();
        const metrics = await page.evaluate(() => ({
          width: innerWidth,
          scroll: document.documentElement.scrollWidth,
          outer: document.querySelector(".page")!.scrollTop,
        }));
        expect(metrics.scroll).toBeLessThanOrEqual(metrics.width);
        expect(metrics.outer).toBe(0);
        await page.screenshot({ path: info.outputPath("restored.png") });
      });
    }

for (const language of ["en", "th"]) {
  test(`${language}: send after a pending draft failure saves once and clears stale failure feedback`, async ({page})=>{
    await fixture(page,language,"text");
    await page.evaluate(()=>{
      const q=window as any,handler=q.webkit.messageHandlers.wemua,original=handler.postMessage;
      q.firstDraftWriteHeld=false;
      handler.postMessage=async(r:any)=>{
        if(r.method==="storage.commit"&&!q.firstDraftWriteHeld){q.firstDraftWriteHeld=true;return new Promise(resolve=>q.rejectPendingDraft=()=>resolve({id:r.id,ok:false,error:{code:"write",messageKey:"save.failed"}}))}
        return original(r);
      };
    });
    const input=page.getByTestId("moment.reply"),send=page.getByTestId("moment.send");
    await input.fill(qa.ui.replyDraft);
    await expect.poll(()=>page.evaluate(()=>!!(window as any).rejectPendingDraft)).toBe(true);
    await send.focus();await page.keyboard.press("Enter");
    await expect(input).toBeDisabled();await expect(send).toBeDisabled();
    await page.evaluate(()=>(window as any).rejectPendingDraft());
    await expect(input).toHaveValue("");await expect(page.locator(".replies .reply")).toHaveCount(11);
    await expect(page.getByTestId("task.error")).toHaveCount(0);
    const saved=await page.evaluate(async()=>{
      const q=window as any,r=await q.webkit.messageHandlers.wemua.postMessage({version:1,id:"reply-confirmed",method:"storage.read",params:{}});
      return r.data.document.community.replies.length;
    });
    expect(saved).toBe(11);
  });

  test(`${language}: uncertain draft exposes reconciliation without replaying a possibly saved write`, async ({ page },info) => {
    await page.setViewportSize({width:320,height:320});
    await fixture(page,language,"text");
    await page.addStyleTag({content:":root{--safe-top:20px;--safe-bottom:0px}"});
    await page.evaluate(()=>{
      const q=window as any,handler=q.webkit.messageHandlers.wemua,original=handler.postMessage;
      q.uncertainDraftCommits=0;
      handler.postMessage=async(r:any)=>{
        const result=await original(r);
        if(r.method==="storage.commit" && ++q.uncertainDraftCommits===1)throw new Error("QA lost write acknowledgment");
        return result;
      };
    });
    const input=page.getByTestId("moment.reply");await input.fill(qa.ui.replyDraft);
    const retry=page.locator(".moment-page > button");
    await expect(retry).toBeVisible();await expect(input).toHaveValue(qa.ui.replyDraft);
    await page.getByTestId("navigation.back").focus();await page.keyboard.press("Enter");
    await expect(page.locator(".navigation-status")).toHaveCount(0);
    await expect(page.getByTestId("moment.screen")).toBeVisible();
    expect(await page.evaluate(()=>(window as any).uncertainDraftCommits)).toBe(1);
    await page.screenshot({path:info.outputPath("uncertain-draft.png")});
    for(const control of [input,page.getByTestId("moment.send"),retry])
      expect(await control.evaluate(e=>{const b=e.getBoundingClientRect();return b.bottom<=innerHeight && e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))})).toBe(true);
    await retry.focus();await page.keyboard.press("Enter");
    await expect(retry).toHaveCount(0);await expect(input).toHaveValue(qa.ui.replyDraft);
    expect(await page.evaluate(()=>(window as any).uncertainDraftCommits)).toBe(1);
    await page.getByTestId("navigation.back").focus();await page.keyboard.press("Enter");
    await expect(page.getByTestId("plaza.screen")).toBeVisible();
  });

  test(`${language}: navigation timeout feedback keeps editor and saved-status recovery reachable`, async ({ page },info) => {
 await page.clock.install();

    await page.setViewportSize({width:320,height:320});
    await fixture(page,language,"text");
    await page.addStyleTag({content:":root{--safe-top:20px;--safe-bottom:0px}"});
    await page.evaluate(()=>{
      const q=window as any,handler=q.webkit.messageHandlers.wemua,original=handler.postMessage;
      q.navigationWriteHeld=false;
      handler.postMessage=async(r:any)=>{
        if(r.method==="storage.commit"&&!q.navigationWriteHeld){q.navigationWriteHeld=true;await new Promise<void>(resolve=>q.releaseNavigationWrite=resolve)}
        return original(r);
      };
    });
    const input=page.getByTestId("moment.reply");await input.fill(qa.ui.replyDraft);
    await expect.poll(()=>page.evaluate(()=>!!(window as any).releaseNavigationWrite)).toBe(true);
    await page.getByTestId("navigation.back").focus();await page.keyboard.press("Enter");
    const status=page.getByRole("button",{name:language==="en"?"Check saved status":"ตรวจสอบสถานะที่บันทึก"});await expect(page.getByTestId("feedback.loading")).toBeVisible();
    await expect(input).toBeDisabled();await expect(page.getByTestId("moment.send")).toBeDisabled();
    for(const control of [input,page.getByTestId("moment.send")])
      expect(await control.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))})).toBe(true);
    await expirePendingOperation(page);
    await expect(page.getByTestId("task.error")).toBeVisible();await expect(input).toBeEnabled();
    await page.screenshot({path:info.outputPath("cancel-feedback.png")});
    for(const control of [input,page.getByTestId("moment.send"),status])
      expect(await control.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))})).toBe(true);
    expect((await page.locator(".page-header").boundingBox())!.y).toBeGreaterThanOrEqual(20);
    await page.evaluate(()=>(window as any).releaseNavigationWrite());
    await status.focus();await page.keyboard.press("Enter");
    await expect(status).toHaveCount(0);await expect(input).toHaveValue(qa.ui.replyDraft);
    await expect(page.getByTestId("moment.screen")).toBeVisible();
    await page.getByTestId("navigation.back").focus();await page.keyboard.press("Enter");
    await expect(page.getByTestId("plaza.screen")).toBeVisible();
  });

  test(`${language}: failed draft blocks leaving, retains input and retries before returning`, async ({ page },info) => {
    await page.setViewportSize({width:320,height:320});
    await fixture(page, language, "text");
    await page.addStyleTag({content:":root{--safe-top:20px;--safe-bottom:0px}"});
    await page.evaluate(() => {
      const q=window as any,handler=q.webkit.messageHandlers.wemua,original=handler.postMessage;
      q.replyStorageFails=true;
      handler.postMessage=async(r:any)=>r.method==="storage.commit" && q.replyStorageFails
        ? {id:r.id,ok:false,error:{code:"write",messageKey:"save.failed"}} : original(r);
    });
    const input=page.getByTestId("moment.reply");
    await input.fill(qa.ui.replyDraft);
    await expect(page.getByTestId("task.error").first()).toBeVisible();
    await page.getByTestId("navigation.back").focus();await page.keyboard.press("Enter");
    await expect(page.getByTestId("task.error")).toBeVisible();
    await expect(page.locator(".navigation-status")).toHaveCount(0);
    await expect(page.getByTestId("moment.screen")).toBeVisible();
    await expect(input).toHaveValue(qa.ui.replyDraft);await expect(input).toBeEnabled();
    expect((await page.locator(".page-header").boundingBox())!.y).toBeGreaterThanOrEqual(20);
    const send=await page.getByTestId("moment.send").boundingBox();expect(send!.y+send!.height).toBeLessThanOrEqual(320);
    await page.screenshot({path:info.outputPath("failed-leave.png")});
    for (const control of [input,page.getByTestId("moment.send")])
      expect(await control.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))})).toBe(true);
    await page.evaluate(()=>(window as any).replyStorageFails=false);
    await page.getByTestId("navigation.back").focus();await page.keyboard.press("Enter");
    await expect(page.getByTestId("plaza.screen")).toBeVisible();
    await page.getByTestId("moment.open."+demo.community.posts[0].id).first().focus();await page.keyboard.press("Enter");
    await expect(input).toHaveValue(qa.ui.replyDraft);
    await expect(page.locator(".replies .reply")).toHaveCount(10);
  });

  test(`${language}: latest reply draft survives leaving while an earlier write is pending`, async ({ page }) => {
    await fixture(page, language, "text");
    await page.evaluate(() => {
      const q = window as any, handler = q.webkit.messageHandlers.wemua, original = handler.postMessage;
      q.replyWriteHeld = false;
      handler.postMessage = async (r: any) => {
        if (r.method === "storage.commit" && !q.replyWriteHeld) {
          q.replyWriteHeld = true;
          await new Promise<void>((resolve) => (q.releaseReplyWrite = resolve));
        }
        return original(r);
      };
    });
    const input = page.getByTestId("moment.reply");
    await input.fill(qa.ui.clipboardText + "1");
    await expect.poll(() => page.evaluate(() => !!(window as any).releaseReplyWrite)).toBe(true);
    await input.fill(qa.ui.clipboardText + "2");
    const latest = qa.ui.clipboardText + "3";
    await input.fill(latest);
    await page.getByTestId("navigation.back").focus();
    await page.keyboard.press("Enter");
    await page.evaluate(() => (window as any).releaseReplyWrite());
    await expect(page.getByTestId("plaza.screen")).toBeVisible();
    await page.getByTestId("moment.open." + demo.community.posts[0].id).first().focus();
    await page.keyboard.press("Enter");
    await expect(input).toHaveValue(latest);
    const stored = await page.evaluate(async ({account,post}) => {
      const q = window as any;
      const r = await q.webkit.messageHandlers.wemua.postMessage({version:1,id:"draft-read",method:"storage.read",params:{},accountID:account});
      return r.data.document.community.replyDrafts[account + ":" + post]?.text;
    }, {account:qa.accountA,post:demo.community.posts[0].id});
    expect(stored).toBe(latest);
  });

  test(`${language}: leaving a detail cleans up a pending blank gesture before another input opens`, async ({ page }) => {
    await fixture(page, language, "text");
    await page.getByTestId("moment.reply").fill(qa.ui.replyDraft);
    await page.locator(".page-header h1").dispatchEvent("pointerdown", {
      pointerId: 71, pointerType: "touch", isPrimary: true, button: 0, clientX: 150, clientY: 50,
    });
    // 通过键盘离开详情，保留未结束的手势以检查下一页的输入焦点。
    await page.getByTestId("navigation.back").focus();
    await page.keyboard.press("Enter");
    // 首次回到广场时骨架仍可能存在，等搜索入口真正可聚焦后再按回车。
    const searchEntry = page.getByTestId("plaza.search");
    await expect.poll(() => searchEntry.evaluate(element => element.closest("[inert]") === null)).toBe(true);
    await searchEntry.focus();
    await expect(searchEntry).toBeFocused();
    await searchEntry.press("Enter");
    const search = page.locator("#room-query");
    await search.focus();
    await search.dispatchEvent("pointerup", { pointerId: 71, pointerType: "touch", isPrimary: true, button: 0 });
    await expect(search).toBeFocused();
    await search.fill(qa.ui.thaiQuery);
    await expect(search).toHaveValue(qa.ui.thaiQuery);
    await expect(page.getByTestId("moment.reply")).toHaveCount(0);
  });
}

for (const [language, successMessage] of [
  ['en', 'Comment posted successfully.'],
  ['th', 'เผยแพร่ความคิดเห็นสำเร็จแล้ว'],
]) test(`${language}: failed reply keeps input and error controls within the safe viewport; retry saves once`, async({page})=>{
  await page.setViewportSize({width:320,height:320});
  await fixture(page,language,'text');
  await page.addStyleTag({content:':root{--safe-top:20px;--safe-bottom:0px}'});
  await page.getByTestId('moment.reply').fill(qa.ui.replyDraft);
  await expect.poll(()=>page.getByTestId('moment.send').isEnabled()).toBe(true);
  await page.evaluate(()=>{
    const q=window as any,handler=q.webkit.messageHandlers.wemua;
    q.originalMomentPlatform=handler.postMessage;
    handler.postMessage=async(r:any)=>r.method==='storage.commit'?{id:r.id,ok:false,error:{messageKey:'save.failed'}}:q.originalMomentPlatform(r);
  });
  await page.getByTestId('moment.send').click();
  await expect(page.getByTestId('task.error').first()).toBeVisible();
  await expect(page.getByTestId('feedback.toast').filter({hasText:successMessage})).toHaveCount(0);
  await expect(page.getByTestId('moment.reply')).toHaveValue(qa.ui.replyDraft);
  const box=(await page.getByTestId('moment.send').boundingBox())!;expect(box.y+box.height).toBeLessThanOrEqual(320);
  expect((await page.locator('.page-header').boundingBox())!.y).toBeGreaterThanOrEqual(20);
  await page.evaluate(()=>{const q=window as any;q.webkit.messageHandlers.wemua.postMessage=q.originalMomentPlatform});
  await page.getByTestId('moment.send').click();
  await expect(page.getByTestId('feedback.toast').locator('p')).toHaveText(successMessage);
  await expect(page.getByTestId('moment.reply')).toHaveValue('');
  await expect(page.locator('.replies .reply')).toHaveCount(11);
});
