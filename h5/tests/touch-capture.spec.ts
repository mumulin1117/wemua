import { test, expect } from "@playwright/test";
import { chatFixture } from "./chat-fixture";
test("short native tap remains usable when capture cannot be acquired", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await chatFixture(page);
  await page
    .getByTestId("chat.attachments")
    .evaluate((e: HTMLButtonElement) => {
      e.setPointerCapture = () => {
        throw new DOMException("No active native pointer", "NotFoundError");
      };
    });
  await page.getByTestId("chat.attachments").click();
  await expect(page.getByTestId("chat.tray")).toBeVisible();
  await page.getByTestId("chat.attachments").click();
  await expect(page.getByTestId("chat.tray")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("capture flag at pointerup is not an activation prerequisite; real loss and cancel still cancel the gesture", async ({
  page,
}) => {
  await chatFixture(page);
  const button = page.getByTestId("chat.attachments");
  await button.evaluate((e: HTMLButtonElement) => {
    e.hasPointerCapture = () => false;
  });
  await button.click();
  await expect(page.getByTestId("chat.tray")).toBeVisible();
  await button.click();
  for (const name of ["lostpointercapture", "pointercancel"]) {
    const r = (await button.boundingBox())!;
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.mouse.down();
    await button.dispatchEvent(name, { pointerId: 1, isPrimary: true });
    await page.mouse.up();
    await expect(page.getByTestId("chat.tray")).toHaveCount(0);
  }
});
test("late cancellation from another pointer cannot erase a new tracked touch", async ({
  page,
}) => {
  await chatFixture(page);
  const button = page.getByTestId("chat.attachments"),
    r = (await button.boundingBox())!,
    point = {
      clientX: r.x + r.width / 2,
      clientY: r.y + r.height / 2,
      isPrimary: true,
      button: 0,
    };
  await button.dispatchEvent("pointerdown", { ...point, pointerId: 71 });
  await button.dispatchEvent("lostpointercapture", { ...point, pointerId: 70 });
  await button.dispatchEvent("pointercancel", { ...point, pointerId: 70 });
  await button.dispatchEvent("pointerup", { ...point, pointerId: 71 });
  await expect(page.getByTestId("chat.tray")).toBeVisible();
});
