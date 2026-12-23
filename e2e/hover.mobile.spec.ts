import { test, expect } from "@playwright/test";
import { back, openStory, settled, story, through } from "./story-helpers";

// Cảm ứng: không có hover → chạm xong nền không dính; chip "thử gõ" đủ 44px — tiêu chí 4, 6 (spec 2026-12-23-vun-vat-ui).
test.use({ reducedMotion: "reduce" });

test("máy cảm ứng không có hover; chạm phương án rồi '← trước' thì nền nút không dính màu rê chuột", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("tie:theme", "light"));
  await page.goto("/");
  expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(false);

  await openStory(page, "/chu-de/thue/3");
  await through(page, ["s1", "s2", "s3", "c1"]);
  await settled(page);
  const opt = page.getByTestId("story-option").first();
  await opt.tap();
  await expect(story(page)).not.toHaveAttribute("data-screen", "c1");
  await back(page, "c1");
  const bg = await opt.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(bg).not.toBe("rgb(227, 214, 185)");
  expect(bg).not.toBe("rgb(224, 224, 210)");
});

test("chip 'thử gõ' ở thư viện cao ≥ 44px", async ({ page }) => {
  await page.goto("/");
  const first = page.getByText("thử gõ:").locator("xpath=following-sibling::button[1]");
  const box = await first.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
});

test("đang đè ngón lên phương án: nền đổi sang màu --hover (cảm ứng không có hover nên cần :active)", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("tie:theme", "light"));
  await openStory(page, "/chu-de/thue/3");
  await through(page, ["s1", "s2", "s3", "c1"]);
  await settled(page);
  const opt = page.getByTestId("story-option").first();
  const bgOf = () => opt.evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(await bgOf()).not.toBe("rgb(227, 214, 185)");
  const box = (await opt.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  try {
    await expect.poll(bgOf).toBe("rgb(227, 214, 185)");
  } finally {
    await page.mouse.up();
  }
});
