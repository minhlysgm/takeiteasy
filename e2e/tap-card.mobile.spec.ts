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
  }
  for (const name of ITEMS) await page.getByRole("button", { name: new RegExp(name) }).click();
  await expect(page.getByTestId("pick-note")).toBeVisible();
  const o = await overflow(page);
  expect(o.dọc, "màn 7 chọn đủ 4 món cuộn dọc").toBeLessThanOrEqual(0);
  expect(o.ngang, "màn 7 chọn đủ 4 món tràn ngang").toBeLessThanOrEqual(0);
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

  // màn 4 cũng cuộn được ở khổ này: cuộn tới đáy rồi bấm "tiếp →" → về đầu
  await body.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "tiếp →" }).click();
  await expect(page.getByTestId("tap-card")).toHaveAttribute("data-screen", "5");
  await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(0);
});

test("chạm vào phần giữa → sang màn 2", async ({ page }) => {
  await openCard(page);
  await page.getByTestId("card-body").tap({ position: { x: 180, y: 300 } });
  await expect(page.getByTestId("tap-card")).toHaveAttribute("data-screen", "2");
});
