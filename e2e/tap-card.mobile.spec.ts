import { test, expect, type Page } from "@playwright/test";
import { goToScreen, openCard } from "./tap-helpers";

// Khung thẻ chạm trên điện thoại (project mobile, 390×844) — tiêu chí 13 và RF4.
test.use({ reducedMotion: "reduce" });

const SCREENS = 7;
const ITEMS = ["Ly cà phê", "Cuốc xe", "Bữa trưa", "Bó rau"];

async function overflow(page: Page) {
  return page.evaluate(() => {
    const body = document.querySelector('[data-testid="card-body"]')!;
    const doc = document.documentElement;
    return {
      dọc: body.scrollHeight - body.clientHeight,
      ngang: doc.scrollWidth - doc.clientWidth,
    };
  });
}

test("TC13 390×844: không màn nào phải cuộn dọc hay tràn ngang", async ({ page }) => {
  await openCard(page);
  for (let n = 1; n <= SCREENS; n++) {
    await goToScreen(page, n);
    const o = await overflow(page);
    expect(o.dọc, `màn ${n} cuộn dọc`).toBeLessThanOrEqual(0);
    expect(o.ngang, `màn ${n} tràn ngang`).toBeLessThanOrEqual(0);
    await expect(page.getByTestId("card-fade"), `màn ${n} không cuộn thì không có vệt mờ`).toHaveCount(0);
  }
  for (const name of ITEMS) await page.getByRole("button", { name: new RegExp(name) }).click();
  await expect(page.getByTestId("pick-note")).toBeVisible();
  const o = await overflow(page);
  expect(o.dọc, "màn 7 chọn đủ 4 món cuộn dọc").toBeLessThanOrEqual(0);
  expect(o.ngang, "màn 7 chọn đủ 4 món tràn ngang").toBeLessThanOrEqual(0);
});

/** `pick-total` nằm trọn trong vùng nhìn thấy của `card-body`. */
async function totalInView(page: Page) {
  return page.evaluate(() => {
    const a = document.querySelector('[data-testid="card-body"]')!.getBoundingClientRect();
    const t = document.querySelector('[data-testid="pick-total"]')!.getBoundingClientRect();
    return t.top >= a.top && t.bottom <= a.bottom;
  });
}

test("TC13 390×664 (Safari còn thanh địa chỉ): màn 1–6 không cuộn dọc; màn 7 chọn đủ 4 món vẫn thấy tổng", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await openCard(page);
  for (let n = 1; n <= 6; n++) {
    await goToScreen(page, n);
    const o = await overflow(page);
    expect(o.dọc, `màn ${n} cuộn dọc`).toBeLessThanOrEqual(0);
    expect(o.ngang, `màn ${n} tràn ngang`).toBeLessThanOrEqual(0);
  }
  await goToScreen(page, 7);
  for (const name of ITEMS) await page.getByRole("button", { name: new RegExp(name) }).click();
  await expect(page.getByTestId("pick-note")).toBeVisible();
  expect((await overflow(page)).ngang, "màn 7 tràn ngang").toBeLessThanOrEqual(0);
  expect(await totalInView(page), "màn 7: thấy tổng").toBe(true);
});

test("320×640 màn 3: vệt mờ báo còn chữ bên dưới, không chặn chạm, cuộn tới đáy thì mất", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openCard(page);
  await goToScreen(page, 3);
  const body = page.getByTestId("card-body");
  const fade = page.getByTestId("card-fade");
  await expect(fade).toBeVisible();

  await body.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect(fade).toBeHidden();
  await body.evaluate((el) => (el.scrollTop = 0));
  await expect(fade).toBeVisible();

  // chạm ngay trên vệt mờ → lớp "câu tiếp theo" vẫn nhận
  const b = (await body.boundingBox())!;
  const f = (await fade.boundingBox())!;
  await page.touchscreen.tap(b.x + b.width / 2, f.y + f.height / 2);
  await expect(page.getByTestId("tap-card")).toHaveAttribute("data-screen", "4");
});

for (const [width, height] of [
  [390, 844],
  [320, 640],
] as const) {
  test(`màn 7 ${width}×${height}: ô món không cao lên khi chọn`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openCard(page);
    await goToScreen(page, 7);
    const tiles = page.locator("[aria-pressed]");
    const heights = () => tiles.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    const before = await heights();
    for (const name of ITEMS) await page.getByRole("button", { name: new RegExp(name) }).click();
    await expect(page.locator('[aria-pressed="true"]')).toHaveCount(4);
    expect(await heights()).toEqual(before);
  });
}

for (const [width, height] of [
  [320, 640],
  [390, 664],
  [568, 320],
] as const) {
  test(`màn 7 ${width}×${height}: chọn món đầu tiên vẫn thấy tổng (ô tổng dính đáy)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openCard(page);
    await goToScreen(page, 7);
    await page.getByRole("button", { name: /Ly cà phê/ }).click();
    await expect(page.getByTestId("pick-total")).toHaveText("3.000đ");
    expect(await totalInView(page)).toBe(true);
  });
}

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

test("TC13 320×640: không màn nào tràn ngang", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openCard(page);
  for (let n = 1; n <= SCREENS; n++) {
    await goToScreen(page, n);
    expect((await overflow(page)).ngang, `màn ${n}`).toBeLessThanOrEqual(0);
  }
  for (const name of ITEMS) await page.getByRole("button", { name: new RegExp(name) }).click();
  expect((await overflow(page)).ngang, "màn 7 chọn đủ 4 món").toBeLessThanOrEqual(0);
});

test("RF4 360×640 màn 3: nút tiếp trong khung, cuộn tới đáy thấy trọn câu, sang màn thì về đầu", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await openCard(page);
  await goToScreen(page, 3);

  const next = (await page.getByRole("button", { name: "tiếp →" }).boundingBox())!;
  expect(next.y).toBeGreaterThanOrEqual(0);
  expect(next.x).toBeGreaterThanOrEqual(0);
  expect(next.y + next.height).toBeLessThanOrEqual(640);
  expect(next.x + next.width).toBeLessThanOrEqual(360);

  const body = page.getByTestId("card-body");
  await body.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  const b = (await body.boundingBox())!;
  const say = (await page.getByTestId("card-say").boundingBox())!;
  expect(say.y).toBeGreaterThanOrEqual(b.y);
  expect(say.y + say.height).toBeLessThanOrEqual(b.y + b.height);

  // đang cuộn ở đáy: chạm gần đáy phần giữa (lớp chạm vẫn phủ phần đã cuộn) → sang màn 4, về đầu
  await body.tap({ position: { x: b.width / 2, y: b.height - 20 } });
  await expect(page.getByTestId("tap-card")).toHaveAttribute("data-screen", "4");
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(0);

  // lùi về màn 3 (hình co theo màn nên màn 4 không còn phải cuộn ở khổ này): cuộn tới đáy rồi bấm "tiếp →" → về đầu
  await page.getByRole("button", { name: "← trước" }).click();
  await expect(page.getByTestId("tap-card")).toHaveAttribute("data-screen", "3");
  await body.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "tiếp →" }).click();
  await expect(page.getByTestId("tap-card")).toHaveAttribute("data-screen", "4");
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(0);
});

test("chạm vào phần giữa → sang màn 2", async ({ page }) => {
  await openCard(page);
  await page.getByTestId("card-body").tap({ position: { x: 180, y: 300 } });
  await expect(page.getByTestId("tap-card")).toHaveAttribute("data-screen", "2");
});
