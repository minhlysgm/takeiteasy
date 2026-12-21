import { test, expect } from "@playwright/test";

// Trang chủ trên điện thoại — TC4.
for (const [width, height] of [
  [320, 640],
  [390, 844],
] as const) {
  test(`TC4 ${width}×${height}: không tràn ngang, thẻ cao ≥ 44px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const link = page.getByTestId("card-link");
    await expect(link).toBeVisible();
    const o = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    expect(o.sw).toBeLessThanOrEqual(o.cw);
    const box = (await link.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
  });
}
