import { test, expect, type Page } from "@playwright/test";
import { card01 } from "@/content/topics/thue/card-01";
import type { SayScreen } from "@/content/topics/types";
import { CARD_1, goToScreen, openCard } from "./tap-helpers";

// Khung thẻ chạm, khổ desktop 1440×900 — tiêu chí 5–12, 14–19 trong spec 2026-12-18-the-cham-thue-design.md.

const SAYS = card01.screens.filter((s): s is SayScreen => s.kind === "say").map((s) => s.say);
const HOME = /:3000\/$/;

const card = (page: Page) => page.getByTestId("tap-card");
const barsOn = (page: Page) => page.getByTestId("card-progress").locator('[data-on="true"]');
const item = (page: Page, name: string) => page.getByRole("button", { name: new RegExp(name) });
const color = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluate((el) => getComputedStyle(el).color);

test("TC5 mở thẻ: câu màn 1, hình ly trà sữa, 7 vạch, cột giữa ≤ 440px", async ({ page }) => {
  await openCard(page);
  await expect(page.getByTestId("card-say")).toHaveText(SAYS[0]);
  await expect(page.getByRole("img", { name: /^Ly trà sữa/ })).toBeVisible();
  await expect(page.getByTestId("card-progress").locator("[data-on]")).toHaveCount(7);
  await expect(barsOn(page)).toHaveCount(1);
  await expect(page.locator("header")).toContainText("Thuế · thẻ 1");

  const say = (await page.getByTestId("card-say").boundingBox())!;
  const body = (await page.getByTestId("card-body").boundingBox())!;
  expect(say.width).toBeLessThanOrEqual(440);
  expect(Math.abs(say.x + say.width / 2 - (body.x + body.width / 2))).toBeLessThanOrEqual(1);
});

test("TC6 chạm phần giữa 5 lần: câu màn 2 → 6, vạch bật tăng dần", async ({ page }) => {
  await openCard(page);
  for (let i = 1; i <= 5; i++) {
    await page.getByTestId("card-body").click({ position: { x: 200, y: 300 } });
    await expect(page.getByTestId("card-say")).toHaveText(SAYS[i]);
    await expect(barsOn(page)).toHaveCount(i + 1);
  }
  await expect(page.getByTestId("card-say")).toHaveAttribute("data-strong", "true");
});

test("TC7 nút và phím: tiếp →, phím →, phím ←", async ({ page }) => {
  await openCard(page);
  await page.getByRole("button", { name: "tiếp →" }).click();
  await expect(card(page)).toHaveAttribute("data-screen", "2");
  await page.keyboard.press("ArrowRight");
  await expect(card(page)).toHaveAttribute("data-screen", "3");
  await page.keyboard.press("ArrowLeft");
  await expect(card(page)).toHaveAttribute("data-screen", "2");
});

test("TC8 lùi: màn 3 → 2 → 1 → về trang chủ", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, 3);
  const back = page.getByRole("button", { name: "← trước" });
  await back.click();
  await expect(card(page)).toHaveAttribute("data-screen", "2");
  await back.click();
  await expect(card(page)).toHaveAttribute("data-screen", "1");
  await back.click();
  await expect(page).toHaveURL(HOME);
});

test("TC9 nút ✕ về trang chủ", async ({ page }) => {
  await openCard(page);
  await page.getByRole("link", { name: "về trang chủ" }).click();
  await expect(page).toHaveURL(HOME);
});

test("TC10 câu hỏi: sáng ở màn 1, mờ từ màn 2, mất ở màn 7", async ({ page }) => {
  await openCard(page);
  const q = page.getByTestId("card-question");
  await expect(q).not.toHaveAttribute("data-dim");
  const bright = await color(page, "card-question");
  await goToScreen(page, 2);
  await expect(q).toHaveAttribute("data-dim", "true");
  expect(await color(page, "card-question")).not.toBe(bright);
  await goToScreen(page, 7);
  await expect(q).toHaveCount(0);
});

test("TC11 đổi nền: đổi ngay, tải lại vẫn giữ, câu đọc được ở cả hai nền", async ({ page }) => {
  await openCard(page);
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  const bodyBg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const before = await theme();
  expect(await color(page, "card-say")).not.toBe(await bodyBg());

  await page.getByRole("button", { name: "đổi nền sáng tối" }).click();
  await expect.poll(theme).not.toBe(before);
  const after = await theme();
  expect(await color(page, "card-say")).not.toBe(await bodyBg());

  await page.reload();
  await openCard(page, page.url());
  await expect.poll(theme).toBe(after);
  expect(await color(page, "card-say")).not.toBe(await bodyBg());
});

test("TC12 giảm chuyển động: hình, câu và đồng xu không chạy", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openCard(page);
  for (let n = 1; n <= 6; n++) {
    await goToScreen(page, n);
    const names = await page
      .locator('[data-part], [data-testid="card-say"]')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
    expect(names.length).toBeGreaterThan(1);
    expect(new Set(names), `màn ${n}`).toEqual(new Set(["none"]));
  }
  await goToScreen(page, 7);
  const durations = await page
    .getByTestId("pick-coin")
    .evaluateAll((els) => els.flatMap((el) => getComputedStyle(el).transitionDuration.split(", ")));
  expect(durations.length).toBeGreaterThan(0);
  expect(new Set(durations)).toEqual(new Set(["0s"]));
});

for (const path of ["/chu-de/abc/1", "/chu-de/thue/9", "/chu-de/thue/x", "/chu-de/thue/01", "/chu-de/thue/0", "/chu-de/thue/1.0"]) {
  test(`TC14 đường dẫn sai ${path} → về trang chủ`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(HOME);
  });
}

test("TC15 tới màn 7: trò chơi chọn món, chạm chỗ trống không rời màn", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, 7);
  await expect(page.getByRole("heading", { level: 1, name: "Hôm nay bạn mua gì?" })).toBeVisible();
  const items = page.locator("[aria-pressed]");
  await expect(items).toHaveCount(4);
  for (const b of await items.all()) await expect(b).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByTestId("pick-total")).toHaveText("0đ");
  await expect(page.getByRole("button", { name: "xong" })).toBeVisible();
  await expect(page.getByRole("button", { name: "câu tiếp theo" })).toHaveCount(0);
  await page.getByTestId("card-body").click({ position: { x: 10, y: 10 } });
  await expect(card(page)).toHaveAttribute("data-screen", "7");
});

test("TC16–18 chọn món trên trang thật: tổng, dòng một năm, bó rau, bỏ chọn", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, 7);
  const total = page.getByTestId("pick-total");

  await item(page, "Ly cà phê").click();
  await expect(total).toHaveText("3.000đ");
  await item(page, "Cuốc xe").click();
  await expect(total).toHaveText("7.000đ");
  await item(page, "Bữa trưa").click();
  await expect(total).toHaveText("12.000đ");
  await expect(page.getByTestId("pick-year")).toHaveText("Ngày nào cũng vậy thì một năm là 4.380.000đ.");
  await expect(page.locator('[data-testid="pick-coin"][data-on="true"]')).toHaveCount(3);

  await item(page, "Bó rau").click();
  await expect(total).toHaveText("12.000đ");
  await expect(item(page, "Bó rau")).toContainText("thuế 0đ");
  await expect(page.getByTestId("pick-note")).toContainText("Bó rau không có thuế");
  await expect(page.locator('[data-testid="pick-coin"][data-on="true"]')).toHaveCount(3);

  await item(page, "Ly cà phê").click();
  await expect(item(page, "Ly cà phê")).toHaveAttribute("aria-pressed", "false");
  await expect(total).toHaveText("9.000đ");
  await expect(page.getByTestId("pick-year")).toContainText("3.285.000đ");
});

test("TC19 rời màn 7 rồi quay lại: các món về chưa chọn", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, 7);
  await item(page, "Ly cà phê").click();
  await item(page, "Cuốc xe").click();
  await expect(page.getByTestId("pick-total")).toHaveText("7.000đ");
  await page.getByRole("button", { name: "← trước" }).click();
  await expect(card(page)).toHaveAttribute("data-screen", "6");
  await page.getByRole("button", { name: "tiếp →" }).click();
  await expect(card(page)).toHaveAttribute("data-screen", "7");
  const items = page.locator("[aria-pressed]");
  await expect(items).toHaveCount(4);
  for (const b of await items.all()) await expect(b).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByTestId("pick-total")).toHaveText("0đ");
});

test("nút 'nguồn' không nhích khi 'tiếp →' đổi thành 'xong' (màn 6 → 7), 'tiếp →' không xuống dòng", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, 6);
  // bề rộng cố định vẫn đủ cho "tiếp →" trên một dòng (đếm số dòng chữ thật, không đo chiều cao nút vì min-h 44px che mất)
  await page.evaluate(() => document.fonts.ready);
  const lines = await page.getByRole("button", { name: "tiếp →" }).evaluate((el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size;
  });
  expect(lines).toBe(1);
  const x6 = (await page.getByRole("button", { name: "nguồn" }).boundingBox())!.x;
  await goToScreen(page, 7);
  const x7 = (await page.getByRole("button", { name: "nguồn" }).boundingBox())!.x;
  expect(Math.abs(x7 - x6)).toBeLessThanOrEqual(1);
});

test("bàn phím: Tab tới lớp chạm ở màn 6, Enter → sang màn 7, focus ở tiêu đề trò chơi", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, 6);
  const layer = page.getByRole("button", { name: "câu tiếp theo" });
  for (let i = 0; i < 10 && !(await layer.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
  }
  await expect(layer).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(card(page)).toHaveAttribute("data-screen", "7");
  await expect(page.getByRole("heading", { level: 1, name: "Hôm nay bạn mua gì?" })).toBeFocused();
});

test("RF1 bấm chuột dồn 10 lần vào cùng chỗ nút 'tiếp →' (cách ~120ms): dừng ở màn 7, không văng khỏi thẻ", async ({ page }) => {
  await openCard(page);
  const b = (await page.getByRole("button", { name: "tiếp →" }).boundingBox())!;
  for (let i = 0; i < 10; i++) {
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(120);
  }
  await expect(card(page)).toHaveAttribute("data-screen", "7");
  expect(new URL(page.url()).pathname).toBe(CARD_1);
  await page.waitForTimeout(800);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await expect(page).toHaveURL(HOME);
});

test("RF1 chạm dồn 10 lần vào giữa thẻ (cách ~120ms): tới màn 7 nhưng không món nào bị bật", async ({ page }) => {
  // đo chỗ ô món đầu tiên ở màn 7 rồi tải lại (màn đang xem không lưu → về màn 1)
  await openCard(page);
  await goToScreen(page, 7);
  const tile = (await item(page, "Ly cà phê").boundingBox())!;
  const at = { x: tile.x + tile.width / 2, y: tile.y + tile.height / 2 };
  await page.reload();
  await openCard(page, page.url());
  // 4 cú chạm dư bật/tắt triệt nhau → ghi lại nếu có ô nào TỪNG được bật
  await page.evaluate(() => {
    const w = window as unknown as { everPressed: boolean };
    w.everPressed = false;
    new MutationObserver(() => {
      if (document.querySelector('[aria-pressed="true"]')) w.everPressed = true;
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"], childList: true });
  });

  for (let i = 0; i < 10; i++) {
    await page.mouse.click(at.x, at.y);
    await page.waitForTimeout(120);
  }
  await expect(card(page)).toHaveAttribute("data-screen", "7");
  expect(await page.evaluate(() => (window as unknown as { everPressed: boolean }).everPressed)).toBe(false);
  await expect(page.locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(page.getByTestId("pick-total")).toHaveText("0đ");
});

test("RF1 giữ Enter trên nút 'tiếp →': chỉ sang một màn", async ({ page }) => {
  await openCard(page);
  await page.getByRole("button", { name: "tiếp →" }).focus();
  for (let i = 0; i < 8; i++) await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await expect(card(page)).toHaveAttribute("data-screen", "2");
});

test("RF1 bấm dồn phím → 10 lần: dừng ở màn 7, không lỗi", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await openCard(page, CARD_1);
  for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowRight");
  await expect(card(page)).toHaveAttribute("data-screen", "7");
  expect(errors).toEqual([]);
});
