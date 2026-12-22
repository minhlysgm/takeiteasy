import { test, expect, type Page } from "@playwright/test";

// Thư viện (/) trên điện thoại — TC15.
const noOverflow = async (page: Page) => {
  const o = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  expect(o.sw).toBeLessThanOrEqual(o.cw);
};

for (const [width, height] of [
  [320, 640],
  [390, 844],
] as const) {
  test(`TC15 ${width}×${height}: không tràn ngang, ô bấm đủ lớn, cả lúc chưa tìm lẫn lúc đang tìm`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const input = page.getByRole("searchbox", { name: "tìm chủ đề hoặc câu hỏi" });
    const thue = page.locator('[data-testid="topic-row"][data-topic="thue"]');
    await expect(thue).toBeVisible();
    await noOverflow(page);
    expect((await thue.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await input.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const chips = page.locator('button:has-text("thuế là gì"), button:has-text("trà sữa"), button:has-text("quỹ chung")');
    expect(await chips.count()).toBe(3);
    for (let i = 0; i < 3; i++) {
      expect((await chips.nth(i).boundingBox())!.height).toBeGreaterThanOrEqual(36);
    }

    await input.fill("thuế");
    await expect(page.getByTestId("search-count")).toBeVisible();
    await noOverflow(page);
    expect((await thue.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const clear = page.getByRole("button", { name: "xoá ô tìm" });
    const cb = (await clear.boundingBox())!;
    expect(cb.width).toBeGreaterThanOrEqual(44);
    expect(cb.height).toBeGreaterThanOrEqual(44);
    expect((await input.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
}
