import { test, expect, type Page } from "@playwright/test";
import { openCard } from "./tap-helpers";

// Thanh trên: nền + vạch trải ngang, nút nằm đúng cột 440px ở máy tính; mobile không đổi; chừa vạch đáy iPhone.

const PAGES = ["/chu-de/thue/1", "/chu-de/thue/3", "/chu-de/thue"];

/** Cột nội dung rộng 440px đầu tiên nằm ngoài <header> (thẻ, tình huống, trang chủ đề đều có). */
const column = (page: Page) =>
  page.evaluate(() => {
    const el = [...document.querySelectorAll<HTMLElement>('[class*="max-w-[440px]"]')].find((e) => !e.closest("header"));
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right };
  });

const barButtons = (page: Page) =>
  page.evaluate(() => {
    const header = document.querySelector("header")!;
    const els = header.querySelectorAll<HTMLElement>("a, button");
    const rects = [...els].map((e) => e.getBoundingClientRect());
    const h = header.getBoundingClientRect();
    return {
      headerWidth: h.width,
      first: { left: rects[0].left, width: rects[0].width },
      theme: { right: rects[rects.length - 1].right },
    };
  });

async function open(page: Page, path: string) {
  if (path === "/chu-de/thue/1") await openCard(page, path);
  else await page.goto(path);
  await expect(page.locator("header")).toBeVisible();
}

test.describe("máy tính 1280×800", () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  for (const path of PAGES) {
    test(`TC1 ${path}: nút trái/phải thẳng cột 440px, thanh trải hết bề ngang`, async ({ page }) => {
      await open(page, path);
      const col = (await column(page))!;
      const bar = await barButtons(page);
      expect(Math.abs(bar.first.left - col.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(bar.theme.right - col.right)).toBeLessThanOrEqual(1);
      expect(bar.headerWidth).toBe(1280);
    });
  }
});

for (const width of [390, 320]) {
  test.describe(`điện thoại ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });
    for (const path of PAGES) {
      test(`TC2 ${path}: nút sát mép trái, ≥44px, không tràn ngang`, async ({ page }) => {
        await open(page, path);
        const bar = await barButtons(page);
        expect(bar.first.left).toBe(0);
        expect(bar.first.width).toBeGreaterThanOrEqual(44);
        const over = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
        expect(over).toBe(true);
      });
    }
  });
}

test("TC7 viewport-fit=cover và chân trang chừa vạch đáy iPhone", async ({ page }) => {
  const viewportMeta = page.locator('meta[name="viewport"]');
  await openCard(page, "/chu-de/thue/1");
  await expect(viewportMeta).toHaveAttribute("content", /viewport-fit=cover/);
  const footerClass = (testid: string) => page.getByTestId(testid).locator("footer").getAttribute("class");
  expect(await footerClass("tap-card")).toContain("safe-area-inset-bottom");
  await page.goto("/chu-de/thue/3");
  await expect(page.getByTestId("story-body")).toBeVisible();
  await expect(viewportMeta).toHaveAttribute("content", /viewport-fit=cover/);
  expect(await footerClass("story")).toContain("safe-area-inset-bottom");

  // Chỉ trang bài (có chân trang chừa vạch đáy) mới tràn tới tai thỏ; các trang khác — kể cả màn đọc sách tiếng Anh chưa
  // chừa safe-area ở hai bên — giữ viewport thường để nút không chui xuống dưới tai thỏ khi xoay ngang.
  for (const path of ["/", "/chu-de/thue", "/sach"]) {
    await page.goto(path);
    await expect(viewportMeta).toHaveAttribute("content", /width=device-width/);
    expect(await viewportMeta.getAttribute("content")).not.toContain("viewport-fit");
  }

  // Tấm "nguồn" cũng kéo tới sát đáy → đáy phải chừa vạch home; khi inset = 0 vẫn 28px như cũ
  await openCard(page, "/chu-de/thue/1");
  await page.getByRole("button", { name: "nguồn" }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  expect(await sheet.getAttribute("class")).toContain("safe-area-inset-bottom");
  expect(await sheet.evaluate((el) => getComputedStyle(el).paddingBottom)).toBe("28px");
});
