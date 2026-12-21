import { test, expect, type Page } from "@playwright/test";

// Smoke vào bản đã deploy: thẻ chạm (trang chủ → thẻ 1 → màn 7 → xong). Không dùng helper cần dev server;
// mỗi test dùng context mới nên localStorage ("đã xem") không rò giữa các test.

const HOME = /\/$/;
const link = (page: Page) => page.getByTestId("card-link");
const card = (page: Page) => page.getByTestId("tap-card");

/**
 * Bấm "tiếp →" từ màn 1 tới màn n (kiểm data-screen sau mỗi bước). Tới màn cuối thẻ lờ cú bấm ~700ms
 * (data-settling) để cú chạm dồn không lọt vào "xong"/ô món → chờ qua rồi mới bấm tiếp.
 */
async function forwardTo(page: Page, n: number) {
  for (let at = 1; at < n; at++) {
    await page.getByRole("button", { name: "tiếp →" }).click();
    await expect(card(page)).toHaveAttribute("data-screen", String(at + 1));
  }
  await expect(card(page)).not.toHaveAttribute("data-settling", "true");
}

/** Từ trang chủ vào thẻ 1, chờ trang chạy xong phía trình duyệt rồi bấm "tiếp →" tới màn n. */
async function openCardAndGoTo(page: Page, n: number) {
  await page.goto("/");
  await link(page).click();
  await expect(page).toHaveURL(/\/chu-de\/thue\/1$/);
  await expect(page.locator('[data-testid="tap-card"][data-ready="true"]')).toBeVisible();
  await forwardTo(page, n);
}

/** Màn 7: chọn cà phê, xe, bữa trưa → thuế 12.000đ. */
async function pickThree(page: Page) {
  await page.getByRole("button", { name: /Ly cà phê/ }).click();
  await page.getByRole("button", { name: /Cuốc xe/ }).click();
  await page.getByRole("button", { name: /Bữa trưa/ }).click();
  await expect(page.getByTestId("pick-total")).toHaveText("12.000đ");
}

test("trang chủ → thẻ 1 → màn 7 → xong", async ({ page }) => {
  await openCardAndGoTo(page, 7);
  await pickThree(page);
  await page.getByRole("button", { name: "xong" }).click();
  await expect(page).toHaveURL(HOME);
  await expect(link(page)).toContainText("đã xem ✓");
});

test("không có lỗi đỏ qua trang chủ → thẻ 1", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

  await openCardAndGoTo(page, 1);
  // Mở rồi đóng tấm nguồn ở màn 1
  await page.getByRole("button", { name: "nguồn" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await forwardTo(page, 7);
  await pickThree(page);
  await page.getByRole("button", { name: "xong" }).click();
  await expect(page).toHaveURL(HOME);
  await expect(link(page)).toContainText("đã xem ✓");
  await page.waitForLoadState("networkidle").catch(() => {});

  expect(errors).toEqual([]);
});
