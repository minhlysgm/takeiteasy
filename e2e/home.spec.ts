import { test, expect, type Page } from "@playwright/test";
import { goToScreen } from "./tap-helpers";
import { choose, next, openStory, settled, through } from "./story-helpers";

const row = (page: Page, id: string) => page.locator(`[data-testid="topic-row"][data-topic="${id}"]`);
const box = (page: Page) => page.getByRole("searchbox", { name: "tìm chủ đề hoặc câu hỏi" });
const hits = (page: Page) => page.locator('[data-testid="topic-row"], [data-testid="lesson-hit"]');
const ids = (page: Page) => hits(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-topic") ?? e.getAttribute("data-lesson")));

test("TC1 thư viện: tên, câu chữ, năm chủ đề theo lộ trình", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Người thú vị — ai cũng biết, ít người hiểu");
  await expect(page.locator("header")).toContainText("Người thú vị");
  await expect(page.getByText("Ai cũng “biết”, nhưng ít người “hiểu”")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Hôm nay bạn muốn hiểu chuyện gì?" })).toBeVisible();
  expect(await ids(page)).toEqual(["thue", "bhxh", "bhyt", "luong-huu", "gross-net"]);
  await expect(page.getByTestId("route-box")).toContainText("1 Thuế → 2 BHXH → 3 BHYT → 4 Lương hưu → 5 Gross / Net");
  await expect(page.getByText("takeiteasy")).toHaveCount(0);
});

test("TC2 Thuế và Gross / Net là link có tiến độ; ba chủ đề kia 'đang viết', không phải link, không nhận focus", async ({ page }) => {
  await page.goto("/");
  for (const id of ["thue", "gross-net"]) {
    await expect(row(page, id)).toHaveAttribute("href", `/chu-de/${id}`);
    await expect(row(page, id)).toContainText("3 bậc · đã hiểu 0/3");
    await expect(row(page, id).locator('[data-testid="level-dot"][data-on="true"]')).toHaveCount(0);
  }
  for (const id of ["bhxh", "bhyt", "luong-huu"]) {
    await expect(row(page, id)).toHaveAttribute("data-state", "draft");
    await expect(row(page, id)).toContainText("đang viết");
    expect(await row(page, id).evaluate((e) => e.tagName === "A" || e.querySelector("a,button") !== null || e.tabIndex >= 0)).toBe(false);
  }
  await expect(row(page, "luong-huu")).toContainText("30 năm sau bạn nhận được gì?");
});

test("TC3+TC4 gõ 'thuế' / 'thue' / 'THUẾ': cùng kết quả, hộp 'Mới vào?' ẩn", async ({ page }) => {
  await page.goto("/");
  for (const q of ["thuế", "thue", "THUẾ"]) {
    await box(page).fill(q);
    await expect(page.getByTestId("search-count")).toHaveText(`9 kết quả cho “${q}”`);
    expect(await ids(page)).toEqual(["thue", "thue-01", "thue-02", "thue-03", "thue-05", "thue-07", "thue-04", "thue-06", "gross-net-03"]);
    await expect(page.getByTestId("route-box")).toHaveCount(0);
  }
  await expect(page.locator('[data-lesson="thue-04"]')).toContainText("Thuế · bậc 3 · mình tự xử lý được");
  await expect(page.locator('[data-lesson="thue-04"]')).toHaveAttribute("data-state", "open");
});

test("TC5 'sao lương bị trừ' ra bài thưởng Tết (thue-07), BHXH (đang viết, không phải link), Gross / Net và bài gross-net-03 (ba link)", async ({ page }) => {
  await page.goto("/");
  await box(page).fill("sao lương bị trừ");
  expect(await ids(page)).toEqual(["thue-07", "bhxh", "gross-net", "gross-net-03"]);
  await expect(row(page, "bhxh")).toHaveAttribute("data-state", "draft");
  await expect(page.getByRole("main").getByRole("link")).toHaveCount(3);
  await expect(row(page, "gross-net")).toHaveAttribute("href", "/chu-de/gross-net");
  await expect(page.locator('[data-lesson="gross-net-03"]')).toHaveAttribute("href", "/chu-de/gross-net/3");
});

test("TC6 bấm kết quả là bài mở được → vào thẳng bài; quay lại thì ô tìm còn nguyên", async ({ page }) => {
  await page.goto("/");
  await box(page).fill("trà sữa");
  await expect(page).toHaveURL(/\?q=tr%C3%A0%20s%E1%BB%AFa$/);
  await page.locator('[data-lesson="thue-01"]').click();
  await expect(page).toHaveURL(/\/chu-de\/thue\/1$/);
  await page.goBack();
  await expect(box(page)).toHaveValue("trà sữa");
  expect(await ids(page)).toEqual(["thue-01"]);
});

test("RF4 mở thẳng link có ?q= thì ô tìm có sẵn chữ và kết quả", async ({ page }) => {
  await page.goto("/?q=" + encodeURIComponent("trà sữa"));
  await expect(box(page)).toHaveValue("trà sữa");
  expect(await ids(page)).toEqual(["thue-01"]);
});

test("TC7 không khớp → 'Chưa có bài nào khớp.'; ✕ thì về như cũ, focus trong ô tìm", async ({ page }) => {
  await page.goto("/");
  await box(page).fill("bitcoin");
  await expect(page.getByTestId("search-empty")).toContainText("Chưa có bài nào khớp.");
  await expect(page.getByTestId("search-count")).toHaveCount(0);
  await page.getByRole("button", { name: "xoá ô tìm" }).click();
  await expect(box(page)).toHaveValue("");
  await expect(box(page)).toBeFocused();
  await expect(page.getByTestId("route-box")).toBeVisible();
  expect(await ids(page)).toHaveLength(5);
  await expect(page).toHaveURL(/^http:\/\/localhost:\d+\/$/);
  await expect(page.getByRole("button", { name: "xoá ô tìm" })).toHaveCount(0);
});

test("RF2 ô tìm toàn khoảng trắng coi như chưa tìm", async ({ page }) => {
  await page.goto("/");
  await box(page).fill("   ");
  await expect(page.getByTestId("route-box")).toBeVisible();
  await expect(page.getByTestId("search-count")).toHaveCount(0);
  await expect(page.getByTestId("search-empty")).toHaveCount(0);
});

test("TC8 mỗi gợi ý 'thử gõ' điền đúng chữ và ra kết quả có bài mở được", async ({ page }) => {
  for (const s of ["thuế là gì", "trà sữa", "quỹ chung"]) {
    await page.goto("/");
    await page.getByRole("button", { name: s, exact: true }).click();
    await expect(box(page)).toHaveValue(s);
    await expect(box(page)).toBeFocused();
    await expect(page.locator('[data-testid="lesson-hit"][data-state="open"]').first()).toBeVisible();
  }
});

test("TC10 xem xong thẻ 1 và bài 2 rồi về thư viện: 'đã hiểu 1/3', một ô tô đặc", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/chu-de/thue/1");
  await expect(page.locator('[data-testid="tap-card"][data-ready="true"]')).toBeVisible();
  await goToScreen(page, 7);
  await page.getByRole("button", { name: "xong" }).click();
  await openStory(page, "/chu-de/thue/2");
  await through(page, ["t1", "tq", "cq"]);
  await choose(page, "Vì nhà nước có sẵn tiền rồi.", "g1");
  await next(page, "t2");
  await settled(page);
  await page.getByRole("button", { name: "xong" }).click();
  await page.getByRole("link", { name: "về thư viện" }).click();
  await expect(row(page, "thue")).toContainText("3 bậc · đã hiểu 1/3");
  await expect(row(page, "thue").locator('[data-testid="level-dot"][data-on="true"]')).toHaveCount(1);
});

test("TC14 localStorage hỏng: thư viện vẫn hiện đủ, ghi 0/3, không lỗi console", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("tie:cards-done", "{hỏng"));
  await page.goto("/");
  await expect(row(page, "thue")).toContainText("3 bậc · đã hiểu 0/3");
  expect(errors).toEqual([]);
});

test("nút đổi nền ở thư viện đổi data-theme", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.getByRole("button", { name: "đổi nền sáng tối" }).click();
  await expect(html).not.toHaveAttribute("data-theme", before ?? "");
});

test("RF5 gõ nhanh nhiều chữ: URL chỉ ghi vài lần (Safari chặn >100 lần/10 giây), cuối cùng là ?q=", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __rs: number };
    w.__rs = 0;
    const orig = History.prototype.replaceState;
    History.prototype.replaceState = function (...args: Parameters<History["replaceState"]>) {
      w.__rs++;
      return orig.apply(this, args);
    };
  });
  await page.goto("/");
  await expect(page.getByTestId("route-box")).toBeVisible();
  await page.waitForTimeout(600); // chờ trang hydrate xong, các lần ghi lúc tải trang không tính
  const before = await page.evaluate(() => (window as unknown as { __rs: number }).__rs);
  const text = "sao luong bi tru cho bao hiem xa hoi";
  await box(page).click();
  await box(page).pressSequentially(text, { delay: 15 });
  const during = await page.evaluate(() => (window as unknown as { __rs: number }).__rs);
  expect(during - before).toBeLessThanOrEqual(5);
  await expect(page).toHaveURL("/?q=" + encodeURIComponent(text));
  const after = await page.evaluate(() => (window as unknown as { __rs: number }).__rs);
  expect(after - before).toBeLessThanOrEqual(5);
});

test("RF6 gõ rồi bấm kết quả ngay (chưa kịp ghi URL) → quay lại vẫn còn ô tìm", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("route-box")).toBeVisible();
  await page.waitForTimeout(600); // chờ hydrate
  await box(page).fill("trà sữa");
  await page.locator('[data-lesson="thue-01"]').click(); // không chờ URL: phải ghi ngay lúc bấm
  await expect(page).toHaveURL(/\/chu-de\/thue\/1$/);
  await page.goBack();
  await expect(box(page)).toHaveValue("trà sữa");
  await expect(page).toHaveURL(/\?q=tr%C3%A0%20s%E1%BB%AFa$/);
});

test("tiêu chí 9: gõ rồi ✕ rồi vào chủ đề ngay → quay lại ô tìm rỗng, URL không còn ?q=", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("route-box")).toBeVisible();
  await page.waitForTimeout(600); // chờ hydrate
  await box(page).fill("thue");
  await expect(page).toHaveURL(/\?q=thue$/); // ?q= đã ghi vào URL
  await page.getByRole("button", { name: "xoá ô tìm" }).click();
  await row(page, "thue").click(); // chưa kịp chờ hẹn giờ nào
  await expect(page).toHaveURL(/\/chu-de\/thue$/);
  await page.goBack();
  await expect(box(page)).toHaveValue("");
  expect(new URL(page.url()).search).toBe("");
});

test("thư viện không nháy 0/3: HTML từ server không có", async ({ request }) => {
  const html = (await (await request.get("/")).text()).replace(/<!--.*?-->/g, ""); // React chèn <!-- --> giữa các mảnh chữ
  expect(html).not.toContain("0/3");
});
