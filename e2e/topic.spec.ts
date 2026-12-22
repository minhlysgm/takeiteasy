import { test, expect, type Page } from "@playwright/test";
import { goToScreen, openCard } from "./tap-helpers";

const TOPIC = /\/chu-de\/thue$/;
const HOME = /:3000\/$/;
const level = (page: Page, n: number) => page.locator(`[data-testid="level"][data-level="${n}"]`);

test("TC9 trang chủ đề Thuế: tên, bậc, bài", async ({ page }) => {
  await page.goto("/chu-de/thue");
  await expect(page).toHaveTitle("Thuế — Người thú vị");
  await expect(page.getByText("Tiền & công việc · chủ đề 1/5")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Thuế" })).toBeVisible();
  await expect(page.getByText("Làm thêm 10 triệu, sao về có 9?").first()).toBeVisible();
  await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 0/3 bậc");
  await expect(level(page, 1)).toContainText("Bậc 1 · Nó là gì");
  await expect(level(page, 2)).toContainText("Bậc 2 · Nó đụng tới mình thế nào");
  await expect(level(page, 3)).toContainText("Bậc 3 · Mình tự xử lý được");
  const l1 = page.locator('[data-lesson="thue-01"]');
  await expect(l1).toContainText("Tháng này bạn có đóng thuế không?");
  await expect(l1).toContainText("7 màn · chừng 1 phút");
  await expect(l1.getByRole("link", { name: "bắt đầu →" })).toHaveAttribute("href", "/chu-de/thue/1");
  for (const id of ["thue-02", "thue-03", "thue-04"]) {
    await expect(page.locator(`[data-lesson="${id}"]`)).toContainText("đang viết");
    await expect(page.locator(`[data-lesson="${id}"]`).getByRole("link")).toHaveCount(0);
  }
  await expect(page.getByText("quỹ chung · thuế thu nhập cá nhân · khấu trừ thuế · tạm tính · quyết toán thuế · hoàn thuế")).toBeVisible();
  const next = page.locator('[data-testid="topic-row"][data-topic="bhxh"]');
  await expect(next).toHaveAttribute("data-state", "draft");
  await expect(next).toContainText("chủ đề 2/5");
  await expect(page.getByRole("button", { name: /lưu/ })).toHaveCount(0);
});

test("TC10 xem xong thẻ 1: 'xong' về trang chủ đề, bậc 1 thành ✓, còn nguyên sau reload", async ({ page }) => {
  await page.goto("/chu-de/thue");
  await page.getByRole("link", { name: "bắt đầu →" }).click();
  await expect(page).toHaveURL(/\/chu-de\/thue\/1$/);
  await expect(page.locator("header")).toContainText("Thuế · bậc 1");
  await expect(page.locator('[data-testid="tap-card"][data-ready="true"]')).toBeVisible();
  await goToScreen(page, 7);
  await page.getByRole("button", { name: "xong" }).click();
  await expect(page).toHaveURL(TOPIC);
  for (let i = 0; i < 2; i++) {
    await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 1/3 bậc");
    await expect(level(page, 1)).toHaveAttribute("data-done", "true");
    await expect(level(page, 2)).toHaveAttribute("data-done", "false");
    await expect(page.locator('[data-lesson="thue-01"]').getByRole("link", { name: "đọc lại" })).toBeVisible();
    await page.reload();
  }
});

test("✕ ở màn 6 về trang chủ đề và chưa tính là xong; ← ở màn 1 cũng về trang chủ đề", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, 6);
  await page.getByRole("link", { name: "đóng bài" }).click();
  await expect(page).toHaveURL(TOPIC);
  await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 0/3 bậc");
  await openCard(page);
  await page.getByRole("button", { name: "← trước" }).click();
  await expect(page).toHaveURL(TOPIC);
});

test("nút ‹ ở trang chủ đề về thư viện", async ({ page }) => {
  await page.goto("/chu-de/thue");
  await page.getByRole("link", { name: "về thư viện" }).click();
  await expect(page).toHaveURL(HOME);
});

for (const [path, to] of [
  ["/chu-de/bhxh", HOME], ["/chu-de/khong-co", HOME], ["/chu-de/abc/1", HOME], ["/chu-de/bhxh/1", HOME],
  ["/chu-de/thue/2", TOPIC], ["/chu-de/thue/9", TOPIC], ["/chu-de/thue/x", TOPIC],
  ["/chu-de/thue/01", TOPIC], ["/chu-de/thue/0", TOPIC], ["/chu-de/thue/1.0", TOPIC],
] as const) {
  test(`TC13 đường dẫn ${path} được đưa về đúng chỗ`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(to);
  });
}

test("TC14 localStorage hỏng hoặc bị chặn: trang vẫn hiện, ghi 0/3, không lỗi console", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("tie:cards-done", "{hỏng"));
  await page.goto("/chu-de/thue");
  await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 0/3 bậc");
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error("chặn"); };
    Storage.prototype.setItem = () => { throw new Error("chặn"); };
  });
  await page.reload();
  await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 0/3 bậc");
  expect(errors).toEqual([]);
});
