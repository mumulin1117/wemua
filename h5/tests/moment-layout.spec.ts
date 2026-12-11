import { test, expect, type Locator } from "@playwright/test";
import { chatFixture } from "./chat-fixture";
import { momentFixture } from "./moment-fixture";
import qa from "./fixtures/platform.json" with { type: "json" };

test("评论和聊天发送按钮的图标、尺寸及禁用样式一致", async ({page, context}) => {
  const chat = await context.newPage();
  await Promise.all([momentFixture(page, "en", "text"), chatFixture(chat)]);
  const commentSend = page.getByTestId("moment.send");
  const chatSend = chat.getByTestId("chat.send");
  function appearance(button: Locator) {
    return button.evaluate(element => {
      const style = getComputedStyle(element);
      const icon = element.querySelector("img")!;
      return {
        width: style.width,
        height: style.height,
        background: style.backgroundColor,
        opacity: style.opacity,
        icon: icon.getAttribute("src"),
        iconWidth: getComputedStyle(icon).width,
        iconHeight: getComputedStyle(icon).height,
      };
    });
  }
  await expect(commentSend).toBeDisabled();
  await expect(chatSend).toBeDisabled();
  expect(await appearance(commentSend)).toEqual(await appearance(chatSend));

  await page.getByTestId("moment.reply").fill("Hello");
  await chat.getByTestId("chat.input").fill("Hello");
  await expect(commentSend).toBeEnabled();
  await expect(chatSend).toBeEnabled();
  await expect(commentSend).toHaveCSS("opacity", "1");
  await expect(chatSend).toHaveCSS("opacity", "1");
  expect(await appearance(commentSend)).toEqual(await appearance(chatSend));
});

for (const language of ["en","th"])
  for (const kind of ["text","photo","poll"] as const)
    test(`${language} ${kind}: reply design baseline at 375 by 812`,async({page},info)=>{
      await page.setViewportSize({width:375,height:812});
      await momentFixture(page,language,kind);
      await page.addStyleTag({content:":root{--safe-top:44px;--safe-bottom:34px}"});
      const input=await page.getByTestId("moment.reply").boundingBox(),send=await page.getByTestId("moment.send").boundingBox();
      await page.screenshot({path:info.outputPath("design-baseline.png")});
      expect(input!.x).toBe(15);expect(input!.width).toBe(286);expect(input!.height).toBe(47);
      expect(input!.y).toBe(722);expect(send!.x).toBe(316);expect(send!.y).toBe(723);expect(send!.height).toBe(45);
    });

// Layout-only evidence, independent of the host mouse driver. The original
// gesture suite and actual WKWebView device flows remain separate required gates.
for (const width of [320, 375, 390, 430])
  for (const language of ["en", "th"])
    for (const kind of ["text", "photo", "poll"] as const) {
      test(`${width} ${language} ${kind}: reply design metrics and contained viewport`, async ({ page }, info) => {
        const height = width === 320 ? 568 : width === 375 ? 667 : width === 390 ? 844 : 932;
        const safe = width < 390 ? 20 : 62;
        await page.setViewportSize({ width, height });
        await momentFixture(page, language, kind);
        await page.addStyleTag({content:`:root{--safe-top:${safe}px;--safe-bottom:${width>=390?34:0}px}`});
        const input=page.getByTestId("moment.reply"),send=page.getByTestId("moment.send"),header=page.locator(".page-header");
        // 边界框存在不代表可真实触摸，直接检查返回按钮中心的最上层命中目标。
        expect(await page.getByTestId('navigation.back').evaluate(button => {
          const frame = button.getBoundingClientRect();
          const target = document.elementFromPoint(frame.x + frame.width / 2, frame.y + frame.height / 2);
          return target?.closest('button') === button;
        })).toBe(true);
        const metrics=await input.evaluate(e=>({
          field:e.getBoundingClientRect().toJSON(),
          color:getComputedStyle(e,"::placeholder").color,
          background:getComputedStyle(e).backgroundColor,
          fontSize:getComputedStyle(e).fontSize,
          shadow:getComputedStyle(e).boxShadow,
          selection:getComputedStyle(e).userSelect,
        }));
        expect(metrics.field.height).toBe(47);
        expect(metrics.field.x).toBe(15);
        expect(metrics.field.width).toBe(width-89);
        expect(metrics.color).toBe("rgb(165, 166, 185)");
        expect(metrics.background).toBe("rgb(34, 34, 45)");
        expect(metrics.fontSize).toBe("11px");
        expect(metrics.shadow).toBe("rgba(0, 0, 0, 0.3) 0px 8px 20px 0px");
        expect(metrics.selection).toBe("text");
        await expect(page.locator(".reply-editor button")).toHaveCount(1);
        expect((await send.boundingBox())!.width).toBe(44);
        await page.screenshot({path:info.outputPath("initial.png")});
        await input.fill(qa.ui.replyDraft);
        const available=Math.max(290,height-330);
        await page.setViewportSize({width,height:available});
        await expect.poll(async()=>{const b=(await send.boundingBox())!;return b.y+b.height}).toBeLessThanOrEqual(available);
        await page.locator(".moment-scroll").evaluate(e=>(e.scrollTop=e.scrollHeight));
        expect((await header.boundingBox())!.y).toBeGreaterThanOrEqual(safe);
        await expect(input).toBeFocused();
        const focus=await input.evaluate(e=>({outline:getComputedStyle(e).outlineColor,width:getComputedStyle(e).outlineWidth}));
        expect(focus.outline).toBe("rgb(175, 156, 255)");expect(parseFloat(focus.width)).toBeGreaterThan(0);
        expect(await page.locator(".moment-page").evaluate(e=>e.scrollTop)).toBe(0);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await page.screenshot({path:info.outputPath("contained.png")});
      });
    }
