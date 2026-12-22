import { test, expect } from "@playwright/test";
import { card01 } from "@/content/topics/thue/card-01";
import { openCard } from "./tap-helpers";

// Tấm "nguồn" trên điện thoại (project mobile, 390×844): nằm sát đáy, không cao quá 85% màn.
test.use({ reducedMotion: "reduce" });

const card1 = card01;

test("khổ 390×844: tấm sát đáy, rộng kín màn, không cao quá 85% màn", async ({ page }) => {
  await openCard(page);
  await page.getByRole("button", { name: "nguồn" }).click();
  const sheet = page.getByRole("dialog", { name: card1.sourceTitle });
  await expect(sheet).toBeVisible();
  const box = (await sheet.boundingBox())!;
  const vp = page.viewportSize()!;
  expect(box.height).toBeLessThanOrEqual(vp.height * 0.85 + 1);
  expect(Math.round(box.width)).toBe(vp.width);
  expect(Math.round(box.y + box.height)).toBe(vp.height);
});
