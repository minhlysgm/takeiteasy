import { test, expect, type Locator, type Page } from "@playwright/test";
import { getLesson } from "@/lib/topics";
import { goToScreen, openCard } from "./tap-helpers";

// Trò "Phiếu lương của bạn" ở màn cuối bài gross-net-03 — tiêu chí 1–8 (spec 2026-12-23-tro-phieu-luong).
test.use({ reducedMotion: "reduce" });

const LESSON = "/chu-de/gross-net/3";
// số màn của trò lấy từ dữ liệu bài: thêm/bớt màn kể thì test vẫn tới đúng màn trò
const GAME_SCREEN = (getLesson("gross-net", "3")?.lesson.card?.screens.findIndex((s) => s.kind === "payslip") ?? -1) + 1;
const GROSS = "Lương gross (trên hợp đồng), đồng/tháng";
const BASE = "Lương đóng bảo hiểm, đồng/tháng";
const DEPS = "Người phụ thuộc (con, cha mẹ… đã đăng ký)";
const LINKED_HINT = "đang bằng lương gross — công ty ghi khác thì sửa ở đây";
const RELINK = "↺ cho bằng lương gross";

const field = (page: Page, label: string) => page.getByLabel(label, { exact: true });
const slip = (page: Page, id: string) => page.getByTestId(`slip-${id}`);
const plus = (page: Page) => page.getByRole("button", { name: "thêm một người phụ thuộc" });
const minus = (page: Page) => page.getByRole("button", { name: "bớt một người phụ thuộc" });

test("bài gross-net-03 có màn trò phiếu lương", () => expect(GAME_SCREEN).toBeGreaterThan(0));

async function open(page: Page) {
  await openCard(page, LESSON);
  await goToScreen(page, GAME_SCREEN);
  await expect(page.locator('[data-testid="payslip"][data-ready="true"]')).toBeVisible();
}

/** BHXH · BHYT · BHTN · thuế · về tay */
async function expectSlip(page: Page, [bhxh, bhyt, bhtn, tax, net]: string[]) {
  await expect(slip(page, "bhxh")).toHaveText(bhxh);
  await expect(slip(page, "bhyt")).toHaveText(bhyt);
  await expect(slip(page, "bhtn")).toHaveText(bhtn);
  await expect(slip(page, "tax")).toHaveText(tax);
  await expect(slip(page, "net")).toHaveText(net);
}

test("TC1 mặc định: tiêu đề, ba ô, phiếu gross 20 triệu", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("heading", { level: 1, name: "Phiếu lương của bạn" })).toBeVisible();
  await expect(field(page, GROSS)).toHaveValue("20.000.000");
  await expect(field(page, BASE)).toHaveValue("20.000.000");
  await expect(field(page, DEPS)).toHaveText("0");
  await expect(page.getByText(LINKED_HINT)).toBeVisible();
  await expect(page.getByRole("button", { name: RELINK })).toHaveCount(0);
  await expect(page.getByText("phiếu lương tháng này")).toBeVisible();
  await expect(slip(page, "gross")).toHaveText("20.000.000");
  await expectSlip(page, ["1.600.000", "300.000", "200.000", "120.000", "17.780.000"]);
  await expect(slip(page, "taxline")).toHaveText(
    "Phần tính thuế: 20.000.000 − bảo hiểm 2.100.000 − giảm trừ 15.500.000 = 2.400.000 → thuế cao nhất 5%",
  );
  await expect(slip(page, "cap")).toHaveCount(0);
  await expect(slip(page, "above")).toHaveCount(0);
  await expect(
    page.getByText(
      "Ước tính theo luật kiểm ngày 23/12/2026, vùng I; chưa gồm thưởng và các khoản không chịu thuế. Số bạn gõ chỉ tính trên máy, không lưu, không gửi đi đâu.",
    ),
  ).toBeVisible();
});

test("TC2 lương đóng bảo hiểm 6 triệu, rồi cho bằng lương gross", async ({ page }) => {
  await open(page);
  await field(page, BASE).fill("6000000");
  await expect(field(page, BASE)).toHaveValue("6.000.000");
  await expect(field(page, GROSS)).toHaveValue("20.000.000");
  await expectSlip(page, ["480.000", "90.000", "60.000", "193.500", "19.176.500"]);
  await expect(slip(page, "taxline")).toContainText("bảo hiểm 630.000");
  await expect(page.getByText(LINKED_HINT)).toHaveCount(0);

  await page.getByRole("button", { name: RELINK }).click();
  await expect(slip(page, "net")).toHaveText("17.780.000");
  await expect(field(page, BASE)).toHaveValue("20.000.000");
  await expect(page.getByRole("button", { name: RELINK })).toHaveCount(0);
  await expect(page.getByText(LINKED_HINT)).toBeVisible();
  // nút ↺ biến mất → tiêu điểm chuyển sang ô lương đóng bảo hiểm, không rơi về <body>
  await expect(field(page, BASE)).toBeFocused();

  // đã nối lại: sửa gross thì lương đóng bảo hiểm theo
  await field(page, GROSS).fill("30000000");
  await expect(field(page, BASE)).toHaveValue("30.000.000");
});

test("TC3 gross 30 triệu, một người phụ thuộc", async ({ page }) => {
  await open(page);
  await field(page, GROSS).fill("30000000");
  await expect(field(page, BASE)).toHaveValue("30.000.000");
  await plus(page).click();
  await expect(field(page, DEPS)).toHaveText("1");
  await expect(slip(page, "tax")).toHaveText("257.500");
  await expect(slip(page, "net")).toHaveText("26.592.500");
});

test("TC4 gross 60 triệu: chạm trần BHXH/BHYT, có dòng nhắc trần", async ({ page }) => {
  await open(page);
  await field(page, GROSS).fill("60000000");
  await expectSlip(page, ["4.048.000", "759.000", "600.000", "4.318.600", "50.274.400"]);
  await expect(slip(page, "cap")).toHaveText(
    "BHXH, BHYT chỉ tính tới 50,6 triệu (trần đóng), phần trên không trừ bảo hiểm.",
  );
  await expect(slip(page, "taxline")).toContainText("thuế cao nhất 20%");
});

test("TC5 gross 15 triệu: chưa tới mức chịu thuế", async ({ page }) => {
  await open(page);
  await field(page, GROSS).fill("15000000");
  await expect(slip(page, "tax")).toHaveText("0");
  // tính ra âm thì không ghi "= 0": bỏ phần "= …", chỉ còn mũi tên
  await expect(slip(page, "taxline")).toHaveText(
    "Phần tính thuế: 15.000.000 − bảo hiểm 1.575.000 − giảm trừ 15.500.000 → chưa tới mức chịu thuế",
  );
});

test("TC6 dán chữ lẫn số chỉ giữ chữ số; ô trống = 0, không NaN", async ({ page }) => {
  await open(page);
  await field(page, GROSS).fill("25tr.000");
  await expect(field(page, GROSS)).toHaveValue("25.000");
  await expect(slip(page, "gross")).toHaveText("25.000");
  await expect(slip(page, "bhxh")).toHaveText("2.000");

  await field(page, GROSS).fill("20,000,000 đ");
  await expect(field(page, GROSS)).toHaveValue("20.000.000");

  await field(page, GROSS).fill("");
  await expect(field(page, GROSS)).toHaveValue("");
  await expect(field(page, BASE)).toHaveValue("");
  await expectSlip(page, ["0", "0", "0", "0", "0"]);
  await expect(slip(page, "gross")).toHaveText("0");
  await expect(page.locator("body")).not.toContainText("NaN");
});

test("TC7 gõ số: không request mạng mới, localStorage không thêm khoá", async ({ page }) => {
  await open(page);
  await page.waitForLoadState("networkidle");
  const before = await page.evaluate(() => Object.keys(localStorage).sort());
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));

  await field(page, GROSS).fill("");
  await field(page, GROSS).pressSequentially("41000000");
  await field(page, BASE).pressSequentially("5");
  await plus(page).click();
  await plus(page).click();
  await minus(page).click();
  await expect(slip(page, "gross")).toHaveText("41.000.000");
  await page.waitForTimeout(500);

  expect(requests).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(before);
});

test("RF4 gõ liền 35000000 vào ô đã xoá trắng → 35.000.000; sửa giữa số không lộn chữ số", async ({ page }) => {
  await open(page);
  const g = field(page, GROSS);
  await g.fill("");
  await g.pressSequentially("35000000");
  await expect(g).toHaveValue("35.000.000");
  await expect(slip(page, "gross")).toHaveText("35.000.000");

  // xoá lùi trúng dấu chấm (con trỏ sau "35.") → xoá chữ số trước nó, gõ tiếp đúng chỗ
  await caretAt(g, 3);
  await g.press("Backspace");
  await expect(g).toHaveValue("3.000.000");
  await g.press("4");
  await expect(g).toHaveValue("34.000.000");

  // gõ giữa số làm thêm dấu chấm: "5|00" gõ "1", "2" → 5.100 → 51.200 (con trỏ không nhảy về cuối)
  await g.fill("500");
  await caretAt(g, 1);
  await g.press("1");
  await expect(g).toHaveValue("5.100");
  await g.press("2");
  await expect(g).toHaveValue("51.200");

  // xoá chữ số đầu làm mất dấu chấm: "1|.000" xoá lùi → "000" (phiếu tính 0), gõ "2" → 2.000
  await g.fill("1000");
  await caretAt(g, 1);
  await g.press("Backspace");
  await expect(g).toHaveValue("000");
  await expect(slip(page, "gross")).toHaveText("0");
  await g.press("2");
  await expect(g).toHaveValue("2.000");
});

const caretAt = (input: Locator, pos: number) =>
  input.evaluate((el: HTMLInputElement, p) => el.setSelectionRange(p, p), pos);

test("RF3 lương đóng bảo hiểm cao hơn gross: vẫn tính, có dòng nhắc", async ({ page }) => {
  await open(page);
  await field(page, BASE).fill("25000000");
  await expect(slip(page, "above")).toHaveText("Lương đóng bảo hiểm thường không cao hơn lương gross.");
  await expect(slip(page, "bhxh")).toHaveText("2.000.000");
});

test("RF5 người phụ thuộc chỉ từ 0 tới 9; − ở 0 và + ở 9 mờ đi nhưng vẫn giữ tiêu điểm", async ({ page }) => {
  await open(page);
  await expect(minus(page)).toHaveAttribute("aria-disabled", "true");
  await expect(plus(page)).not.toHaveAttribute("aria-disabled", "true");
  await minus(page).click({ force: true }); // đang ở 0: bấm thêm không làm gì (Playwright coi aria-disabled là "không bấm được")
  await expect(field(page, DEPS)).toHaveText("0");
  for (let i = 1; i <= 9; i++) {
    await plus(page).click();
    await expect(field(page, DEPS)).toHaveText(String(i));
  }
  await expect(plus(page)).toHaveAttribute("aria-disabled", "true");
  await expect(minus(page)).not.toHaveAttribute("aria-disabled", "true");
  await plus(page).click({ force: true });
  await expect(field(page, DEPS)).toHaveText("9");
  await minus(page).click();
  await expect(field(page, DEPS)).toHaveText("8");
  await expect(plus(page)).not.toHaveAttribute("aria-disabled", "true");

  // bàn phím: bấm + tới 9 thì nút vẫn giữ tiêu điểm
  await plus(page).focus();
  await page.keyboard.press("Enter");
  await expect(field(page, DEPS)).toHaveText("9");
  await expect(plus(page)).toHaveAttribute("aria-disabled", "true");
  await expect(plus(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(field(page, DEPS)).toHaveText("9");
  // và bấm − tới 0 cũng vậy
  await minus(page).focus();
  for (let i = 0; i < 9; i++) await page.keyboard.press("Enter");
  await expect(field(page, DEPS)).toHaveText("0");
  await expect(minus(page)).toHaveAttribute("aria-disabled", "true");
  await expect(minus(page)).toBeFocused();
});

test("Về tay ở đầu trò: trên ô gross, bằng số của phiếu, đổi ngay khi gõ, không đọc hai lần", async ({ page }) => {
  await open(page);
  const top = page.getByTestId("net-top");
  await expect(top).toContainText("Về tay");
  await expect(top).toHaveAccessibleName("Về tay 17.780.000, xem cả phiếu");
  await expect(page.getByTestId("net-top-value")).toHaveText("17.780.000");
  await expect(slip(page, "net")).toHaveText("17.780.000");
  // nằm trên ô lương gross
  const topBox = (await top.boundingBox())!;
  const grossBox = (await field(page, GROSS).boundingBox())!;
  expect(topBox.y + topBox.height).toBeLessThanOrEqual(grossBox.y);
  // không phải vùng live (phiếu đã đọc lại khi đổi số)
  expect(await top.evaluate((el) => el.closest("[aria-live]"))).toBeNull();

  await field(page, BASE).fill("6000000");
  await expect(page.getByTestId("net-top-value")).toHaveText("19.176.500");
  await expect(slip(page, "net")).toHaveText("19.176.500");
});

test("chạm 'Về tay' ở đầu trò thì phiếu cuộn vào khung nhìn (390×664)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await open(page);
  await expect(page.getByTestId("slip")).not.toBeInViewport({ ratio: 0.5 });
  await page.getByTestId("net-top").click();
  await expect(page.getByTestId("slip")).toBeFocused();
  // phiếu hiện trọn trong khung thẻ (không chỉ lộ một góc)
  await expect(page.getByTestId("slip")).toBeInViewport({ ratio: 1 });
});

/** Chiều cao các ô nhập và nút −/+; font-size tính ra của mọi chữ trong trò. */
async function measure(game: Locator) {
  return game.evaluate((root) => {
    const heights = [...root.querySelectorAll("input, button")].map((el) => ({
      name: el.getAttribute("aria-label") ?? el.getAttribute("id") ?? el.textContent ?? "",
      h: el.getBoundingClientRect().height,
    }));
    const small: string[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = n.textContent?.trim();
      const el = n.parentElement;
      if (!text || !el) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 12.5) small.push(`${size}px "${text}"`);
    }
    for (const el of root.querySelectorAll("input")) {
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 12.5) small.push(`${size}px ô ${el.id}`);
    }
    return { heights, small };
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`TC8 390px, theme ${theme === "light" ? "sáng" : "tối"}: không tràn ngang, chạm ≥ 44, chữ ≥ 12.5px, phiếu aria-live`, async ({
    page,
  }) => {
    await page.addInitScript((t) => localStorage.setItem("tie:theme", t), theme);
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

    // trò nằm trong khung thẻ có thanh cuộn riêng (card-body): đo cả trang lẫn khung
    const noOverflow = async () =>
      (await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)) &&
      (await page.getByTestId("card-body").evaluate((el) => el.scrollWidth <= el.clientWidth));
    expect(await noOverflow()).toBe(true);

    const game = page.getByTestId("payslip");
    const { heights, small } = await measure(game);
    for (const { name, h } of heights) expect(h, `${name} cao ${h}`).toBeGreaterThanOrEqual(44);
    expect(small).toEqual([]);
    await expect(page.getByTestId("slip")).toHaveAttribute("aria-live", "polite");
    for (const label of [GROSS, BASE]) {
      expect(await field(page, label).evaluate((el) => el.tagName)).toBe("INPUT");
      await expect(field(page, label)).toHaveAttribute("inputmode", "numeric");
    }

    // RF2 số 10 chữ số, có bảo hiểm khác gross (hiện nút ↺, dòng nhắc trần) — vẫn không tràn
    await field(page, GROSS).fill("99999999999");
    await expect(field(page, GROSS)).toHaveValue("9.999.999.999");
    await field(page, BASE).fill("9999999999");
    await expect(slip(page, "cap")).toBeVisible();
    await plus(page).click();
    await expect(slip(page, "net")).not.toHaveText("0");
    expect(await noOverflow()).toBe(true);
    const again = await measure(game);
    for (const { name, h } of again.heights) expect(h, `${name} cao ${h}`).toBeGreaterThanOrEqual(44);
    expect(again.small).toEqual([]);
    // phiếu nằm trọn trong bề ngang màn
    const box = await page.getByTestId("slip").boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  });
}

test("trang thử cũ /thu/phieu-luong đã gỡ: ra 404", async ({ page }) => {
  const res = await page.goto("/thu/phieu-luong");
  expect(res?.status()).toBe(404);
});
