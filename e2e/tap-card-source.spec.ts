import { test, expect, type Page } from "@playwright/test";
import { formatDate } from "@/lib/topics";
import { card01 } from "@/content/topics/thue/card-01";
import { goToScreen, openCard } from "./tap-helpers";

// Tấm "nguồn" của thẻ chạm — tiêu chí 20, 21 trong spec 2026-12-18-the-cham-thue-design.md.

const card1 = card01;

const dialog = (page: Page) => page.getByRole("dialog", { name: card1.sourceTitle });
const sourceBtn = (page: Page) => page.getByRole("button", { name: "nguồn" });
const screenAt = (page: Page) => page.getByTestId("tap-card");

test("TC20 bấm 'nguồn': đủ dòng nguồn, ngày kiểm lại; bấm nền mờ góc trên trái → đóng, vẫn màn 1", async ({ page }) => {
  await openCard(page);
  await sourceBtn(page).click();
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page)).toBeFocused();
  await expect(page.getByTestId("source-line")).toHaveCount(card1.sources.length);
  expect(await page.getByTestId("source-line").allTextContents()).toEqual(card1.sources);
  await expect(page.getByTestId("source-checked")).toHaveText(`Kiểm lại: ${formatDate(card1.checkedOn)}`);

  await page.getByTestId("source-scrim").click({ position: { x: 5, y: 5 } });
  await expect(dialog(page)).toHaveCount(0);
  await expect(screenAt(page)).toHaveAttribute("data-screen", "1");
});

test("TC21 ba cách đóng: nút 'đóng', nền mờ, phím Escape → nút 'nguồn' đang focus", async ({ page }) => {
  await openCard(page);
  const ways: Array<() => Promise<void>> = [
    () => dialog(page).getByRole("button", { name: "đóng" }).click(),
    () => page.getByTestId("source-scrim").click({ position: { x: 5, y: 5 } }),
    () => page.keyboard.press("Escape"),
  ];
  for (const close of ways) {
    await sourceBtn(page).click();
    await expect(dialog(page)).toBeVisible();
    await close();
    await expect(dialog(page)).toHaveCount(0);
    await expect(sourceBtn(page)).toBeFocused();
  }
});

test("mở được ở màn 7 (trò chơi), phím → không đổi màn khi đang mở", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, card1.screens.length);
  await sourceBtn(page).click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(screenAt(page)).toHaveAttribute("data-screen", String(card1.screens.length));
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
});

test("khổ 1440: tấm rộng 460px sát mép phải, cao kín màn", async ({ page }) => {
  await openCard(page);
  await sourceBtn(page).click();
  await expect(dialog(page)).toBeVisible();
  const box = (await dialog(page).boundingBox())!;
  const vp = page.viewportSize()!;
  expect(Math.round(box.width)).toBe(460);
  expect(Math.round(box.x + box.width)).toBe(vp.width);
  expect(Math.round(box.height)).toBe(vp.height);
});

test("khổ 1440: '← trước' và nút phải của chân trang nằm trong cột nội dung ± 16px", async ({ page }) => {
  await openCard(page);
  const say = (await page.getByTestId("card-say").boundingBox())!;
  const prev = (await page.getByRole("button", { name: "← trước" }).boundingBox())!;
  const next = (await page.getByRole("button", { name: "tiếp →" }).boundingBox())!;
  expect(prev.x).toBeGreaterThanOrEqual(say.x - 16);
  expect(next.x + next.width).toBeLessThanOrEqual(say.x + say.width + 16);
});

test("tấm mở: Shift+Tab rồi Enter nhiều lần không đổi màn, không rời thẻ, focus không lọt ra ngoài tấm", async ({ page }) => {
  await openCard(page);
  await page.getByRole("button", { name: "tiếp →" }).click();
  await expect(screenAt(page)).toHaveAttribute("data-screen", "2");
  const url = page.url();
  await sourceBtn(page).click();
  await expect(dialog(page)).toBeVisible();
  const where = () =>
    page.evaluate(() => {
      const a = document.activeElement;
      return a === document.body || !!a?.closest('[role="dialog"]') ? "ok" : (a?.textContent ?? "?");
    });
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Shift+Tab");
    // Enter chỉ thử khi focus không nằm trên nút ✕ của tấm (Enter lên ✕ là đóng tấm, đúng ý)
    if ((await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))) === false) {
      await page.keyboard.press("Enter");
    }
    expect(await where()).toBe("ok");
    await expect(dialog(page)).toBeVisible();
    await expect(screenAt(page)).toHaveAttribute("data-screen", "2");
    expect(page.url()).toBe(url);
  }
  // đóng bằng Escape: focus phải quay về nút "nguồn" dù trước đó focus đã lang thang
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(sourceBtn(page)).toBeFocused();
});
