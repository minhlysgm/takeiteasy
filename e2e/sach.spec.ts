import { test, expect } from "@playwright/test";

test("/sach hiện kệ sách như trước", async ({ page }) => {
  await page.goto("/sach");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("The Subtle Art");
  await page.getByRole("link", { name: /Don't Try/ }).click();
  await expect(page).toHaveURL(/\/read\/the-subtle-art\/ch01\/1$/);
});

test("sách không có thật → về /sach", async ({ page }) => {
  await page.goto("/read/khong-co/ch01/1");
  await expect(page).toHaveURL(/\/sach$/);
});
