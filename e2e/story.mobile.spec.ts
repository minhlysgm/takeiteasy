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
  await openStory(page, "/chu-de/thue/5");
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

test("A + B + D: điện thoại thấp (375×667) — trò cuối còn nội dung bên dưới thì có vệt mờ; chạm không dính hover; nút lương không nhảy viền", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await openStory(page, "/chu-de/thue/5");
  await through(page, ["q0", "s4", "c2"]);
  await choose(page, "“Dạ để em tự làm.”", "r2b");
  await through(page, ["whyB", "hB", "endB", "game"]);
  await settled(page);
  const body = page.getByTestId("story-body");
  const overflow = await body.evaluate((e) => e.scrollHeight - e.clientHeight);
  expect(overflow, "trò cuối phải cao hơn màn 667").toBeGreaterThan(1);
  const fade = page.getByTestId("story-fade");
  await expect(fade).toBeVisible();
  expect(await fade.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe("none");
  await body.evaluate((e) => e.scrollTo(0, e.scrollHeight));
  await expect(fade).toHaveCount(0);
  await expect(page.getByRole("button", { name: "quay lại chọn nhánh kia" })).toBeInViewport();

  // D: chọn mức khác thì độ dày viền giữ nguyên
  const width = (i: number) =>
    page.getByTestId("salary-option").nth(i).evaluate((e) => getComputedStyle(e).borderTopWidth);
  const w0 = await width(1);
  await page.getByRole("button", { name: "60 triệu" }).tap();
  expect(await width(3)).toBe(w0);
  expect(await width(1)).toBe(w0);

  // B: máy cảm ứng không có hover → rê chuột (giả) vào nút chưa chọn không đổi nền
  const idle = page.getByTestId("salary-option").first();
  const bg = await idle.evaluate((e) => getComputedStyle(e).backgroundColor);
  await idle.hover();
  expect(await idle.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(bg);

  // C: nút "quay lại" nằm ngay dưới ghi chú, không dạt xuống đáy
  const note = await page.getByText("Tính cho người chưa có người phụ thuộc.").boundingBox();
  const again = await page.getByTestId("salary-again").boundingBox();
  expect(again!.y - (note!.y + note!.height)).toBeLessThan(24);
});
