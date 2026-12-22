import { test, expect, type Page } from "@playwright/test";
import { card01 } from "@/content/topics/thue/card-01";
import type { SayScreen } from "@/content/topics/types";
import { goToScreen, openCard } from "./tap-helpers";

// Trang chủ mới theo chủ đề (/) — TC1–TC3 trong plan 2026-12-21-the-cham-thue.

const card = card01;
const FIRST_SAY = (card.screens[0] as SayScreen).say;
const HOME = /:3000\/$/;

const link = (page: Page) => page.getByTestId("card-link");

test("TC1 trang chủ: tiêu đề, chủ đề Thuế, thẻ 1; không còn kệ sách, không có 'sắp viết'", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("takeiteasy — những thứ trường ít dạy");
  await expect(page.getByRole("heading", { name: "Những thứ ai cũng cần mà trường ít dạy" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Thuế" })).toBeVisible();
  await expect(link(page)).toContainText(card.question);
  await expect(link(page)).toContainText("bắt đầu →");
  await expect(page.getByText("The Subtle Art")).toHaveCount(0);
  await expect(page.getByText(/sắp viết/)).toHaveCount(0);
});

test("TC2 bấm thẻ: sang /chu-de/thue/1, hiện câu màn 1", async ({ page }) => {
  await page.goto("/");
  await link(page).click();
  await expect(page).toHaveURL(/\/chu-de\/thue\/1$/);
  await expect(page.getByTestId("card-say")).toHaveText(FIRST_SAY);
});

test("TC3 đã xem: chỉ tính khi tới màn cuối (bấm xong hoặc ✕ ở màn 7)", async ({ page }) => {
  await page.goto("/");
  await expect(link(page)).toContainText("bắt đầu →");

  // ✕ ở màn 6: chưa tính
  await link(page).click();
  await expect(page.getByTestId("tap-card")).toHaveAttribute("data-ready", "true");
  await goToScreen(page, 6);
  await page.getByRole("link", { name: "về trang chủ" }).click();
  await expect(page).toHaveURL(HOME);
  await expect(link(page)).toContainText("bắt đầu →");
  await expect(link(page)).not.toContainText("đã xem ✓");

  // "xong" ở màn 7: tính, và còn nguyên sau reload
  await link(page).click();
  await expect(page.getByTestId("tap-card")).toHaveAttribute("data-ready", "true");
  await goToScreen(page, 7);
  await page.getByRole("button", { name: "xong" }).click();
  await expect(page).toHaveURL(HOME);
  await expect(link(page)).toContainText("đã xem ✓");
  await expect(link(page)).toContainText("xem lại →");
  await page.reload();
  await expect(link(page)).toContainText("đã xem ✓");
  await expect(link(page)).toContainText("xem lại →");
});

test("TC3 đã xem: tới màn 7 rồi bấm ✕ cũng tính", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, 7);
  await page.getByRole("link", { name: "về trang chủ" }).click();
  await expect(page).toHaveURL(HOME);
  await expect(link(page)).toContainText("đã xem ✓");
  await expect(link(page)).toContainText("xem lại →");
});

test("nút đổi nền ở trang chủ đổi data-theme", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.getByRole("button", { name: "đổi nền sáng tối" }).click();
  await expect(html).not.toHaveAttribute("data-theme", before ?? "");
});
