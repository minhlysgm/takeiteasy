import { test, expect } from "@playwright/test";

// Phần đọc sách tiếng Anh đã gỡ: link cũ chuyển về trang chủ, API/audio cũ không còn, khoá localStorage cũ không gây lỗi.

// Một file giọng thật từng nằm trong public/audio (đã gỡ cùng thư mục).
const OLD_AUDIO = "/audio/adam/218095ab7c6e6277.mp3";

// Mọi khoá `tie:*` của phần đọc sách cũ (progress, giọng, đoạn đã mở, mẹo, thẻ đã vẽ).
const OLD_KEYS: Record<string, string> = {
  "tie:progress": JSON.stringify({ bookId: "the-subtle-art", chapterId: "ch01", passageIndex: 2 }),
  "tie:voice": "adam",
  "tie:read": JSON.stringify({ "the-subtle-art/ch01": [1, 2, 3] }),
  "tie:hint:select": "1",
  "tie:sketch-seen:v2:ch01-p01": "1",
};

for (const p of ["/sach", "/read", "/read/the-subtle-art/ch01/1", "/read/x/y/z"]) {
  test(`${p} chuyển vĩnh viễn (308) về trang chủ`, async ({ request }) => {
    const res = await request.get(p, { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toBe("/");
  });
}

test("mở link đọc sách cũ → rơi về trang chủ, thấy ô tìm của thư viện", async ({ page }) => {
  await page.goto("/read/the-subtle-art/ch01/1");
  expect(new URL(page.url()).pathname).toBe("/");
  await expect(page.getByRole("searchbox", { name: "tìm chủ đề hoặc câu hỏi" })).toBeVisible();
});

test("API tra nghĩa cũ không còn", async ({ request }) => {
  const res = await request.post("/api/lookup", { data: {} });
  expect(res.status()).toBe(404);
});

test("file giọng cũ không còn", async ({ request }) => {
  const res = await request.get(OLD_AUDIO);
  expect(res.status()).toBe(404);
});

test("khoá localStorage cũ còn sót không làm hỏng trang mới", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  await page.addInitScript((keys) => {
    for (const [k, v] of Object.entries(keys)) localStorage.setItem(k, v);
  }, OLD_KEYS);

  await page.goto("/");
  await expect(page.getByRole("searchbox", { name: "tìm chủ đề hoặc câu hỏi" })).toBeVisible();
  await page.goto("/chu-de/thue/1");
  await expect(page.locator('[data-testid="tap-card"][data-ready="true"]')).toBeVisible();
  expect(errors).toEqual([]);
});
