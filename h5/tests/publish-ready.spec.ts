import { test, expect } from "@playwright/test";
import { voiceFixture } from "./voice-fixture";
import qa from "./fixtures/platform.json" with { type: "json" };

for (const width of [320, 375, 390, 430]) {
  for (const language of ["en", "th"]) {
    for (const kind of ["photo", "text", "poll"]) {
      test(`${width} ${language} ${kind}: 内容完成后可点击分享，补选情绪再发布`, async ({ page }, info) => {
        await voiceFixture(page, width, language);
        await page.getByTestId("main.compose").click();
        await expect(page.getByTestId("publish.submit")).toBeDisabled();
        if (kind === "photo") {
          await page.getByTestId("publish.photo").click();
          await page.getByTestId("photo.library").click();
          await expect(page.getByTestId("photo.view.0")).toBeVisible();
        } else if (kind === "text") {
          await page.getByTestId("publish.body").fill("A moment in the sun.");
        } else {
          await page.getByTestId("publish.poll").click();
          await page.getByTestId("publish.question").fill("Which little moment?");
          await page.getByTestId("publish.option.0").fill("A sunny walk");
          await page.getByTestId("publish.option.1").fill("A quiet break");
          await page.getByTestId("publish.done").click();
        }
        await expect(page.getByTestId("publish.body")).toHaveValue(kind === "text" ? "A moment in the sun." : "");
        await expect(page.getByTestId("publish.submit")).toBeEnabled();
        await page.screenshot({ path: info.outputPath("attachment-share-enabled.png") });
        await page.getByTestId("publish.submit").click();
        await expect(page.getByTestId("weather.quiet")).toBeVisible();
        expect(await page.evaluate(() => (window as any).photoDocument.community.posts.length)).toBe(0);
        await page.getByTestId("publish.mood.cancel").click();
        await expect(page.getByTestId("publish.submit")).toBeEnabled();
        await page.getByTestId("publish.submit").click();
        await page.getByTestId("weather.quiet").click();
        await expect(page.getByTestId("publish.success")).toHaveCount(0);
        await page.getByTestId("publish.submit").click();
        await expect(page.getByTestId("publish.success")).toBeVisible();
        const saved = await page.evaluate(() => (window as any).photoDocument);
        expect(saved.community.posts).toHaveLength(1);
        expect(saved.community.posts[0].authorID).toBe(qa.accountA);
        expect(saved.community.posts[0].mood).toBe("quiet");
        expect(saved.community.posts[0].body.en).toBe(kind === "text" ? "A moment in the sun." : "");
        expect(saved.moodRecords).toEqual([]);
        if (kind === "photo") expect(saved.community.posts[0].photoMediaIDs.length).toBeGreaterThan(0);
        expect(saved.community.posts[0]).not.toHaveProperty("voice");
        if (kind === "poll") expect(saved.community.posts[0].poll.options).toHaveLength(2);
      });
    }
  }
}
