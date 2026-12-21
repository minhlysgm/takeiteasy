import { test, expect, type Page } from "@playwright/test";
import { getPassage } from "@/lib/content";
import { markCardsSeen } from "../card-helpers";

// Smoke vào bản đã deploy (không giả API nào). Mỗi test dùng context mới nên localStorage không rò giữa các test.

const BOOK = "the-subtle-art";
const CH = "ch01";
const P = (n: number) => `/read/${BOOK}/${CH}/${n}`;
const url = (n: number) => new RegExp(`/${CH}/${n}$`);
const PASSAGE_1 = getPassage(BOOK, CH, 1)!;

test("kệ sách mở được", async ({ page }) => {
  await page.goto("/sach");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("The Subtle Art");
  await page.getByRole("link", { name: /Don't Try/ }).click();
  await expect(page).toHaveURL(url(1));
});

test("thẻ 1 vẽ xong thì đoạn văn hiện", async ({ page }) => {
  // Cố ý KHÔNG markCardsSeen: đây là luồng "vẽ trước" lần đầu mở thẻ.
  await page.goto(P(1));
  await expect(page.getByTestId("sketch")).toHaveAttribute("data-state", /waiting|drawing/);
  await page.getByRole("button", { name: "xem ngay ⏭" }).click();
  const caption = page.getByTestId("caption-col");
  await expect(caption).toBeVisible();
  await expect(caption).toContainText(/\S/);
  await expect(page.getByTestId("caption-text")).toBeVisible();
});

test("mở giải thích một chunk", async ({ page }) => {
  await markCardsSeen(page);
  await page.goto(P(1));
  await page.getByRole("button", { name: /giải thích/ }).click();
  const note = page.getByTestId("reader").locator("button.font-hand").first();
  await expect(note).toBeVisible();
  await note.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(PASSAGE_1.chunks[0].meaning);
});

test("sang thẻ kế", async ({ page }) => {
  await markCardsSeen(page);
  await page.goto(P(1));
  await page.getByRole("button", { name: /tiếp →/ }).click();
  await expect(page).toHaveURL(url(2));
  await expect(page.getByTestId("caption-col")).toBeVisible();
});

test("đổi theme", async ({ page }) => {
  await markCardsSeen(page);
  await page.goto(P(1));
  await expect(page.getByTestId("caption-col")).toBeVisible();
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  const before = await theme();
  await page.locator("footer").getByRole("button", { name: /theme/ }).click();
  await expect.poll(theme).not.toBe(before);
});

test("không có lỗi đỏ qua kệ sách → thẻ 1 → thẻ 2", async ({ page }) => {
  await markCardsSeen(page);
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

  await page.goto("/sach");
  await page.getByRole("link", { name: /Don't Try/ }).click();
  await expect(page).toHaveURL(url(1));
  await expect(page.getByTestId("caption-col")).toBeVisible();
  await page.getByRole("button", { name: /tiếp →/ }).click();
  await expect(page).toHaveURL(url(2));
  await expect(page.getByTestId("caption-col")).toBeVisible();
  await waitIdle(page);

  expect(errors).toEqual([]);
});

/** Chờ mạng lặng để lỗi tải muộn (ảnh, font, audio) kịp lọt vào mảng lỗi. */
async function waitIdle(page: Page) {
  await page.waitForLoadState("networkidle").catch(() => {});
}
