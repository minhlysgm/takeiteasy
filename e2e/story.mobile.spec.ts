import { test, expect, type Page } from "@playwright/test";
import { choose, openStory, settled, through } from "./story-helpers";

// Bài tình huống trên điện thoại hẹp nhất (320px): không tràn ngang, nút bấm đủ lớn.
test.use({ reducedMotion: "reduce" });

const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const heights = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));

test("320px: màn kể, màn chọn, trò cuối không tràn ngang; phương án và bốn nút lương cao ≥ 44px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openStory(page, "/chu-de/thue/4");
  expect(await sideways(page), "màn kể n0").toBeLessThanOrEqual(0);
  await through(page, ["q0", "s4", "c2"]);
  await settled(page);
  expect(await sideways(page), "màn chọn c2").toBeLessThanOrEqual(0);
  const opts = await heights(page, "story-option");
  expect(opts).toHaveLength(3);
  for (const h of opts) expect(h).toBeGreaterThanOrEqual(44);

  await choose(page, "“Dạ để em tự làm.”", "r2b");
  for (const id of ["whyB", "hB", "endB"]) {
    await through(page, [id]);
    expect(await sideways(page), `màn kể ${id}`).toBeLessThanOrEqual(0);
  }
  await through(page, ["game"]);
  await settled(page);
  expect(await sideways(page), "trò cuối").toBeLessThanOrEqual(0);
  const salary = await heights(page, "salary-option");
  expect(salary).toHaveLength(4);
  for (const h of salary) expect(h).toBeGreaterThanOrEqual(44);
  for (const label of ["10 triệu", "60 triệu"]) {
    await page.getByRole("button", { name: label }).click();
    expect(await sideways(page), `trò cuối chọn ${label}`).toBeLessThanOrEqual(0);
  }
  const again = await page.getByRole("button", { name: "quay lại chọn nhánh kia" }).boundingBox();
  expect(again!.height).toBeGreaterThanOrEqual(44);
});

test("320px bài 3: màn có lời dài nhất không tràn ngang, mọi nút chân trang cao ≥ 44px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openStory(page, "/chu-de/thue/3");
  expect(await sideways(page), "s0").toBeLessThanOrEqual(0);
  for (const name of ["← trước", "nguồn", "tiếp →"]) {
    const b = await page.getByRole("button", { name }).boundingBox();
    expect(b!.height, name).toBeGreaterThanOrEqual(44);
  }
});
