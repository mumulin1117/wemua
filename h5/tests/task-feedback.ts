import { test, expect, type Page } from "@playwright/test";
export { test, expect };
export type { Page };

export async function expirePendingOperation(page: Page, timeout = 15001) {
  await expect(page.getByTestId("feedback.loading")).toBeVisible();
  await expect(page.getByTestId("feedback.loading").getByRole("button")).toHaveCount(0);
  // 只在超时专项提前安装虚拟浏览器时钟，不改设备时间或真实数据。
  await page.clock.fastForward(timeout);
}
