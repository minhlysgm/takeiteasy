import { test, expect } from "@playwright/test";

// Trang chủ đề trên điện thoại.
for (const [width, height] of [
  [320, 640],
  [390, 844],
] as const) {
  test(`${width}×${height}: không tràn ngang, link ≥ 44px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/chu-de/thue");
    const start = page.getByRole("link", { name: "bắt đầu →" }).first();
    await expect(start).toBeVisible();
    await expect(page.getByRole("link", { name: "bắt đầu →" })).toHaveCount(7);
    const o = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    expect(o.sw).toBeLessThanOrEqual(o.cw);
    expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const back = (await page.getByRole("link", { name: "về thư viện" }).boundingBox())!;
    expect(back.width).toBeGreaterThanOrEqual(44);
    expect(back.height).toBeGreaterThanOrEqual(44);
  });
}
