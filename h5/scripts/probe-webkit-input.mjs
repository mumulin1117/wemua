import { webkit } from "playwright";
import { writeFile } from "node:fs/promises";

// Standalone driver preflight: no Wemua runtime, Bridge, account or app styles.
// Do not compensate for a broken driver by offsetting production hit targets.
const runs = [];
for (const headless of [true, false]) {
  const browser = await webkit.launch({ headless });
  try {
    for (const mode of ["initial-viewport", "resized-viewport"]) {
      for (const viewport of [
        { width: 320, height: 568 },
        { width: 375, height: 667 },
        { width: 375, height: 1000 },
        { width: 390, height: 844 },
        { width: 430, height: 932 },
      ]) {
        // The application tests also resize an existing default-size page.
        // Constructing only at the target size did not cover that lifecycle.
        const page = await browser.newPage(
          mode === "initial-viewport" ? { viewport } : undefined,
        );
        if (mode === "resized-viewport") await page.setViewportSize(viewport);
        await page.setContent('<input id="field" value="Sky"><p style="height:200px">Input probe</p>');
        await page.locator("#field").focus();
        await page.evaluate(() => {
          window.probeEvents = [];
          for (const type of ["pointerdown", "pointermove", "pointerup"])
            window.addEventListener(type, (e) => window.probeEvents.push({ type, x: e.clientX, y: e.clientY, target: e.target.tagName }), true);
        });
        for (const point of [{ x: 80, y: 90 }, { x: viewport.width / 2, y: viewport.height - 100 }]) {
          await page.evaluate(() => (window.probeEvents = []));
          await page.mouse.move(point.x, point.y);
          await page.mouse.down();
          await page.mouse.move(point.x, point.y - 20);
          await page.mouse.up();
          const observed = await page.evaluate(() => ({
            events: window.probeEvents,
            viewport: { width: innerWidth, height: innerHeight, scale: visualViewport.scale },
            screen: { x: screenX, y: screenY },
          }));
          const down = observed.events.find((e) => e.type === "pointerdown");
          const up = observed.events.find((e) => e.type === "pointerup");
          const near = (e, x, y) => !!e && Math.abs(e.x - x) <= 1 && Math.abs(e.y - y) <= 1;
          runs.push({ headless, mode, requested: { down: point, up: { x: point.x, y: point.y - 20 } }, observed, passed: near(down, point.x, point.y) && near(up, point.x, point.y - 20) });
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}
const result = { passed: runs.every((run) => run.passed), runs };
const report = JSON.stringify(result, null, 2) + "\n";
if (process.argv[2]) await writeFile(process.argv[2], report);
console.log(report);
if (!result.passed) process.exitCode = 1;
