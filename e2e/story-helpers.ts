import { expect, type Locator, type Page } from "@playwright/test";

// Dùng chung cho các e2e của bài tình huống (/chu-de/thue/2, /3, /4).

export const story = (page: Page): Locator => page.getByTestId("story");

/** Mở bài và chờ trình chơi chạy xong phía trình duyệt (data-ready="true"). */
export async function openStory(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator('[data-testid="story"][data-ready="true"]')).toBeVisible();
}

/** Màn chọn / trò cuối / màn cuối lờ cú bấm ~700ms đầu (data-settling) — chờ qua rồi mới bấm. */
export async function settled(page: Page): Promise<void> {
  await expect(story(page)).not.toHaveAttribute("data-settling", "true");
}

/** Bấm "tiếp →" rồi chờ tới màn `to` (cần giảm chuyển động để một lần bấm là sang màn). */
export async function next(page: Page, to: string): Promise<void> {
  await page.getByRole("button", { name: "tiếp →" }).click();
  await expect(story(page)).toHaveAttribute("data-screen", to);
}

/** Bấm "tiếp →" lần lượt qua các màn trong `ids`. */
export async function through(page: Page, ids: string[]): Promise<void> {
  for (const id of ids) await next(page, id);
}

/** Bấm một phương án ở màn chọn (đã qua khoảng lờ) rồi chờ tới màn `to`. */
export async function choose(page: Page, label: string, to: string): Promise<void> {
  await settled(page);
  await page.getByRole("button", { name: label, exact: true }).click();
  await expect(story(page)).toHaveAttribute("data-screen", to);
}

/** Bấm "← trước" rồi chờ về màn `to`. */
export async function back(page: Page, to: string): Promise<void> {
  await page.getByRole("button", { name: "← trước" }).click();
  await expect(story(page)).toHaveAttribute("data-screen", to);
}
