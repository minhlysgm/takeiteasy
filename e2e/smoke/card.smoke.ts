import { test, expect, type Page } from "@playwright/test";

// Smoke vào bản đã deploy: thư viện → chủ đề → bài (thẻ 1 → màn 7 → xong → về trang chủ đề). Không dùng helper cần
// dev server; mỗi test dùng context mới nên localStorage ("đã xem", "đã hiểu") không rò giữa các test.

const TOPIC = /\/chu-de\/thue$/;
const LESSON_1 = /\/chu-de\/thue\/1$/;
const card = (page: Page) => page.getByTestId("tap-card");
const topicRow = (page: Page) => page.locator('[data-testid="topic-row"][data-topic="thue"]');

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

/** Từ thư viện vào chủ đề Thuế, bấm "bắt đầu →" vào bài 1, chờ trang chạy xong phía trình duyệt rồi bấm "tiếp →" tới màn n. */
async function openCardAndGoTo(page: Page, n: number) {
  await page.goto("/");
  await topicRow(page).click();
  await expect(page).toHaveURL(TOPIC);
  await page.locator('[data-lesson="thue-01"]').getByRole("link", { name: "bắt đầu →" }).click();
  await expect(page).toHaveURL(LESSON_1);
  await expect(page.locator('[data-testid="tap-card"][data-ready="true"]')).toBeVisible();
  await forwardTo(page, n);
}

/** Xong bài 1 thì về trang chủ đề: bài 1 thành "đọc lại"; bậc 1 còn bài 2 (tình huống) nên chưa xong. */
async function expectLesson1Done(page: Page) {
  await expect(page).toHaveURL(TOPIC);
  await expect(page.locator('[data-lesson="thue-01"]').getByRole("link", { name: "đọc lại" })).toBeVisible();
  await expect(page.getByTestId("topic-progress")).toContainText("đã hiểu 0/3 bậc");
}

/** Màn 7: chọn cà phê, xe, bữa trưa → thuế 12.000đ. */
async function pickThree(page: Page) {
  await page.getByRole("button", { name: /Ly cà phê/ }).click();
  await page.getByRole("button", { name: /Cuốc xe/ }).click();
  await page.getByRole("button", { name: /Bữa trưa/ }).click();
  await expect(page.getByTestId("pick-total")).toHaveText("12.000đ");
}

test("thư viện → chủ đề → bài 1 → màn 7 → xong → về trang chủ đề", async ({ page }) => {
  await openCardAndGoTo(page, 7);
  await pickThree(page);
  await page.getByRole("button", { name: "xong" }).click();
  await expectLesson1Done(page);
});

test("thư viện → gõ tìm → bài", async ({ page }) => {
  await page.goto("/");
  const hit = page.locator('[data-lesson="thue-01"]');
  // fill có thể rơi trước lúc hydrate (React xoá chữ) → thử lại tới khi kết quả hiện
  await expect(async () => {
    await page.getByRole("searchbox", { name: "tìm chủ đề hoặc câu hỏi" }).fill("trà sữa");
    await expect(hit).toBeVisible({ timeout: 1500 });
  }).toPass();
  await hit.click();
  await expect(page).toHaveURL(LESSON_1);
});

test("không có lỗi đỏ qua thư viện → chủ đề → bài 1", async ({ page }) => {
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
  await expectLesson1Done(page);
  await page.waitForLoadState("networkidle").catch(() => {});

  expect(errors).toEqual([]);
});

// T28 — bài tình huống (bài 4 của Thuế): nhánh "tự làm" → trò cuối → "xong". Giảm chuyển động để một lần chạm là sang màn.
test.describe("bài tình huống", () => {
  test.use({ reducedMotion: "reduce" });

  test("T28 bài 4 → nhánh tự làm → trò lương 40 triệu → xong → về trang chủ đề", async ({ page }) => {
    const story = page.getByTestId("story");
    const settled = () => expect(story).not.toHaveAttribute("data-settling", "true");
    const next = async (to: string) => {
      await page.getByRole("button", { name: "tiếp →" }).click();
      await expect(story).toHaveAttribute("data-screen", to);
    };

    await page.goto("/chu-de/thue/5");
    await expect(page.locator('[data-testid="story"][data-ready="true"]')).toBeVisible();
    await expect(story).toHaveAttribute("data-screen", "n0");
    for (const to of ["q0", "s4", "c2"]) await next(to);

    await settled();
    await page.getByRole("button", { name: "“Dạ để em tự làm.”", exact: true }).click();
    await expect(story).toHaveAttribute("data-screen", "r2b");
    for (const to of ["whyB", "hB", "endB", "game"]) await next(to);

    await expect(page.getByRole("heading", { level: 1, name: "Còn lương của bạn thì sao?" })).toBeVisible();
    await settled();
    await page.getByRole("button", { name: "40 triệu" }).click();
    await expect(page.getByTestId("salary-self")).toContainText("không thêm, không bớt");

    await page.getByRole("button", { name: "xong" }).click();
    await expect(page).toHaveURL(TOPIC);
  });
});
