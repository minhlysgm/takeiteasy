import { test, expect } from "@playwright/test";

// Smoke màn hẹp (390px) vào bản đã deploy: bài 1 của Thuế không tràn ngang, chạm "tiếp →" sang màn 2 vẫn vừa màn hình.
// Không dùng helper cần dev server; nhận màn bằng data-screen như card.smoke.ts.
test("bài 1 ở 390px dùng được", async ({ page }) => {
  const card = page.getByTestId("tap-card");
  const scrollWidth = () => page.evaluate(() => document.documentElement.scrollWidth);

  await page.goto("/chu-de/thue/1");
  await expect(page.locator('[data-testid="tap-card"][data-ready="true"]')).toBeVisible();
  await expect(card).toHaveAttribute("data-screen", "1");
  expect(await scrollWidth()).toBeLessThanOrEqual(390);

  await page.getByRole("button", { name: "tiếp →" }).tap();
  await expect(card).toHaveAttribute("data-screen", "2");
  expect(await scrollWidth()).toBeLessThanOrEqual(390);
});
