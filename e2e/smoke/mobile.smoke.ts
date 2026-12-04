import { test, expect } from "@playwright/test";
import { markCardsSeen } from "../card-helpers";

test("màn 390px dùng được", async ({ page }) => {
  await markCardsSeen(page);
  await page.goto("/read/the-subtle-art/ch01/1");
  await expect(page.getByTestId("caption-col")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: /tiếp →/ }).tap();
  await expect(page).toHaveURL(/\/ch01\/2$/);
  await expect(page.getByTestId("caption-col")).toBeVisible();
});
