import { test, expect, type Page } from "@playwright/test";
import { openStory, settled, through } from "./story-helpers";

// Màu rê chuột riêng (--hover), chữ phụ không chìm khi rê — tiêu chí 3 (spec 2026-12-23-vun-vat-ui).
test.use({ reducedMotion: "reduce" });

const LIGHT_HOVER = "rgb(227, 214, 185)";
const DARK_HOVER = "rgb(24, 42, 38)";
const LIGHT_TEXT = "rgb(68, 64, 60)";
const LIGHT_INK_STRONG = "rgb(146, 64, 14)";

const bg = (el: ReturnType<Page["locator"]>) => el.evaluate((e) => getComputedStyle(e).backgroundColor);

test.describe("nền sáng", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("tie:theme", "light"));
  });

  test("ô chủ đề Thuế ở thư viện: rê chuột đổi nền sang --hover, chữ phụ thành màu --text", async ({ page }) => {
    await page.goto("/");
    const row = page.locator('[data-testid="topic-row"][data-topic="thue"]');
    const sub = row.locator("span.text-muted").first();
    await row.hover();
    await expect.poll(() => bg(row)).toBe(LIGHT_HOVER);
    await expect.poll(() => sub.evaluate((e) => getComputedStyle(e).color)).toBe(LIGHT_TEXT);
    // câu viết tay (--ink) sang --ink-strong để vẫn ≥ 4.5:1 trên nền rê chuột
    const hook = row.locator("span.font-hand").first();
    await expect.poll(() => hook.evaluate((e) => getComputedStyle(e).color)).toBe(LIGHT_INK_STRONG);
  });

  test("nút phương án ở màn c1 bài 3: rê chuột cùng nền --hover", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await through(page, ["s1", "s2", "s3", "c1"]);
    await settled(page);
    const opt = page.getByTestId("story-option").first();
    await opt.hover();
    await expect.poll(() => bg(opt)).toBe(LIGHT_HOVER);
  });
});

test.describe("nền tối", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("tie:theme", "dark"));
  });

  test("ô chủ đề Thuế và nút phương án rê chuột → nền tối --hover", async ({ page }) => {
    await page.goto("/");
    const row = page.locator('[data-testid="topic-row"][data-topic="thue"]');
    await row.hover();
    await expect.poll(() => bg(row)).toBe(DARK_HOVER);

    await openStory(page, "/chu-de/thue/3");
    await through(page, ["s1", "s2", "s3", "c1"]);
    await settled(page);
    const opt = page.getByTestId("story-option").first();
    await opt.hover();
    await expect.poll(() => bg(opt)).toBe(DARK_HOVER);
  });
});

test("bấm nút đổi nền rồi rê chuột: dùng màu --hover của nền mới", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("tie:theme", "light"));
  await page.goto("/");
  await page.getByRole("button", { name: "đổi nền sáng tối" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const row = page.locator('[data-testid="topic-row"][data-topic="thue"]');
  await row.hover();
  await expect.poll(() => bg(row)).toBe(DARK_HOVER);
});
