import { test, expect } from "@playwright/test";

// Link cũ của phần đọc sách (đã gỡ) phải chuyển vĩnh viễn về trang chủ trên bản deploy; API tra nghĩa cũ không còn.
// Vercel có thể trả `location` tuyệt đối → so theo pathname.

test("link cũ chuyển vĩnh viễn (308) về trang chủ, API tra nghĩa cũ 404", async ({ request, baseURL }) => {
  for (const path of ["/read/the-subtle-art/ch01/1", "/sach"]) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status(), path).toBe(308);
    const location = res.headers()["location"];
    expect(location, path).toBeTruthy();
    expect(new URL(location, baseURL).pathname, path).toBe("/");
  }
  const api = await request.post("/api/lookup", { data: {} });
  expect(api.status()).toBe(404);
});
