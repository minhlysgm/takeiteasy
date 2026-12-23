import { test, expect, type Page } from "@playwright/test";
import { story02 } from "@/content/topics/thue/story-02";
import { story03 } from "@/content/topics/thue/story-03";
import { story04 } from "@/content/topics/thue/story-04";
import { card05 } from "@/content/topics/thue/card-05";
import { card06 } from "@/content/topics/thue/card-06";
import { card07 } from "@/content/topics/thue/card-07";
import type { Story } from "@/content/topics/types";
import { drawEndMs, screenById } from "@/lib/story";
import { goToScreen, openCard } from "./tap-helpers";
import { back, choose, next, openStory, settled, story, through } from "./story-helpers";

// Bài tình huống — tiêu chí 18–25, 27 và Review Focus 1, 2, 3, 5 (spec 2026-12-22-nguoi-thu-vi-thu-vien-design.md).

const TOPIC = /\/chu-de\/thue$/;
const tap = (page: Page) => page.getByRole("button", { name: "câu tiếp theo" });
const say = (page: Page) => page.getByTestId("story-say");
const sayOf = (s: Story, id: string) => {
  const x = screenById(s, id);
  if (x?.kind !== "say") throw new Error(`${s.id} màn ${id} không phải màn kể`);
  return x.lines.map((l) => l.text).join(" ");
};

test.describe("chuyển động bình thường", () => {
  test("T19 chạm lúc đang vẽ: hiện đủ, chưa sang màn; chạm nữa mới sang", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await expect(story(page)).toHaveAttribute("data-revealed", "false");
    await tap(page).click();
    await expect(story(page)).toHaveAttribute("data-screen", "s0");
    await expect(story(page)).toHaveAttribute("data-revealed", "true");
    // hiện đủ thật: chữ và nét vẽ trong hình đều hết hoạt hình
    const names = await story(page)
      .locator(".fig-word, [class*='fig-']")
      .evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName));
    expect(names.length).toBeGreaterThan(5);
    expect(new Set(names)).toEqual(new Set(["none"]));
    await tap(page).click();
    await expect(story(page)).toHaveAttribute("data-screen", "s1");
    await expect(story(page)).toHaveAttribute("data-revealed", "false");
  });

  test("T19b vào bài bằng link từ trang chủ đề (đã ở trong trang lâu): chạm đầu chỉ hiện đủ, chưa sang màn", async ({ page }) => {
    await page.goto("/chu-de/thue");
    // ở trang lâu hơn thời lượng vẽ màn đầu (5,5s) trước khi bấm vào bài — giờ tải trang cũ hơn nhiều so với lúc vào bài
    await page.waitForFunction(() => performance.now() > 6500);
    await page.locator('[data-lesson="thue-03"]').getByRole("link", { name: "bắt đầu →" }).click();
    await expect(page.locator('[data-testid="story"][data-ready="true"]')).toBeVisible();
    await tap(page).click();
    await expect(story(page)).toHaveAttribute("data-screen", "s0");
    await expect(story(page)).toHaveAttribute("data-revealed", "true");
    await tap(page).click();
    await expect(story(page)).toHaveAttribute("data-screen", "s1");
  });

  test("J + K màn kể: bản chữ cho trình đọc là cả câu, từng chữ bị ẩn; vùng aria-live đọc đúng lời màn kể", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await expect(page.getByTestId("story-say-sr")).toHaveText(sayOf(story03, "s0"));
    await expect(say(page)).toHaveAttribute("aria-hidden", "true");
    await expect(page.getByTestId("story-live")).toHaveText(sayOf(story03, "s0"));
    await expect(page.getByTestId("story-live")).toHaveAttribute("aria-live", "polite");
  });

  test("RF1 bấm đúp lớp chạm ngay khi vào: lần 1 hiện đủ, lần 2 sang s1 — không nhảy tới s2", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await tap(page).dblclick();
    await expect(story(page)).toHaveAttribute("data-screen", "s1");
    await page.waitForTimeout(300);
    await expect(story(page)).toHaveAttribute("data-screen", "s1");
    await expect(story(page)).toHaveAttribute("data-revealed", "false");
    // lùi về s0 là lần ghé mới: vẽ lại, chạm lần đầu chỉ hiện đủ
    await page.getByRole("button", { name: "← trước" }).click();
    await expect(story(page)).toHaveAttribute("data-screen", "s0");
    await expect(story(page)).toHaveAttribute("data-revealed", "false");
  });

  test("RF1 giữ Enter trên lớp chạm: chỉ nhận lần đầu (hiện đủ), không sang màn", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await tap(page).focus();
    for (let i = 0; i < 6; i++) await page.keyboard.down("Enter");
    await page.keyboard.up("Enter");
    await expect(story(page)).toHaveAttribute("data-revealed", "true");
    await expect(story(page)).toHaveAttribute("data-screen", "s0");
  });

  test("phím → lúc đang vẽ cũng chỉ hiện đủ; lần nữa mới sang", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await page.keyboard.press("ArrowRight");
    await expect(story(page)).toHaveAttribute("data-revealed", "true");
    await expect(story(page)).toHaveAttribute("data-screen", "s0");
    await page.keyboard.press("ArrowRight");
    await expect(story(page)).toHaveAttribute("data-screen", "s1");
  });
});

test("vừa mở bài (dev chạy effect hai lần): focus không bị cướp về lớp chạm", async ({ page }) => {
  await openStory(page, "/chu-de/thue/3");
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
});

test.describe("mốc vẽ xong theo chữ cuối (tiêu chí 11)", () => {
  // Màn kể mà chữ cuối còn đang hiện sau `duration`: tìm bằng drawEndMs trên bài 3, không gõ cứng.
  const over = story03.screens.flatMap((x) => (x.kind === "say" && drawEndMs(x) > x.duration * 1000 ? [x] : []));
  const target = over.find((x) => x.id === "k2");

  /**
   * Đi tới k1 bằng giảm chuyển động (mỗi chạm là sang màn), rồi trả lại chuyển động thường, chạm vào k2.
   * `freezeClock`: đóng băng `Date.now` của trang TRƯỚC cú chạm vào k2 (nên giờ vào màn là giờ đóng băng, không trôi theo
   * tải máy); trả về hàm đặt đồng hồ đã trôi bao nhiêu ms kể từ lúc vào k2.
   */
  async function toBeforeK2(page: Page, freezeClock = false): Promise<(elapsedMs: number) => Promise<void>> {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openStory(page, "/chu-de/thue/3");
    await through(page, ["s1", "s2", "s3", "c1"]);
    await choose(page, "Hỏi: “Chị ơi, 1 triệu kia đi đâu ạ?”", "r1c");
    await next(page, "k1");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(story(page)).toHaveAttribute("data-revealed", "false");
    await tap(page).click(); // k1 mới ghé lại ở chuyển động thường: chạm đầu chỉ hiện đủ
    await expect(story(page)).toHaveAttribute("data-screen", "k1");
    await expect(story(page)).toHaveAttribute("data-revealed", "true");
    if (freezeClock) {
      await page.evaluate(() => {
        const w = window as unknown as { __t0: number; __elapsed: number };
        w.__t0 = Date.now();
        w.__elapsed = 0;
        Date.now = () => w.__t0 + w.__elapsed;
      });
    }
    await tap(page).click();
    await expect(story(page)).toHaveAttribute("data-screen", "k2");
    await expect(story(page)).toHaveAttribute("data-revealed", "false");
    return (elapsedMs) =>
      page.evaluate((ms) => {
        (window as unknown as { __elapsed: number }).__elapsed = ms;
      }, elapsedMs);
  }

  test("bài 3 có màn k2 chạy lố duration (nền của hai test dưới)", () => {
    expect(target, `các màn lố: ${over.map((x) => x.id).join(", ")}`).toBeDefined();
    expect(drawEndMs(target!)).toBeGreaterThan(target!.duration * 1000);
  });

  test("T11a chờ tới mốc chữ cuối + 100ms rồi chạm một lần → sang màn kế", async ({ page }) => {
    await toBeforeK2(page);
    await page.waitForTimeout(drawEndMs(target!) + 100);
    await tap(page).click();
    await expect(story(page)).toHaveAttribute("data-screen", "k3");
  });

  test("T11b chạm sau `duration` nhưng trước chữ cuối: chỉ hiện đủ, chưa sang màn", async ({ page }) => {
    // đồng hồ đóng băng từ trước khi vào k2: giờ vào màn = T; rồi cho trôi tới (duration + 20ms) — nằm trong khoảng (duration, drawEndMs)
    const setElapsed = await toBeforeK2(page, true);
    await setElapsed(target!.duration * 1000 + 20);
    await tap(page).click();
    await expect(story(page)).toHaveAttribute("data-screen", "k2");
    await expect(story(page)).toHaveAttribute("data-revealed", "true");
    await tap(page).click();
    await expect(story(page)).toHaveAttribute("data-screen", "k3");
  });
});

test.describe("giảm chuyển động", () => {
  test.use({ reducedMotion: "reduce" });

  test("T18 mở bài 2, 3, 4: đúng màn đầu, đúng lời, đúng tên bài, thanh trên ghi chủ đề · bậc", async ({ page }) => {
    for (const [path, s, title, level] of [
      ["/chu-de/thue/2", story02, "Thuế là gì, sao tui phải đóng?", 1],
      ["/chu-de/thue/3", story03, "Làm thêm 10 triệu, sao về có 9?", 2],
      ["/chu-de/thue/6", story04, "Cuối năm: uỷ quyền hay tự quyết toán?", 3],
    ] as const) {
      await openStory(page, path);
      await expect(story(page)).toHaveAttribute("data-screen", s.start);
      await expect(say(page)).toHaveText(sayOf(s, s.start));
      await expect(page.getByTestId("story-title")).toHaveText(title);
      await expect(page.locator("header")).toContainText(`Thuế · bậc ${level}`);
      await expect(page).toHaveTitle(`${title} — Người thú vị`);
    }
    await expect(say(page)).toContainText("Nhắc lại chút:");
    await openStory(page, "/chu-de/thue/2");
    await expect(say(page)).toHaveText("“Thuế là gì? Sao tui phải đóng?”");
  });

  test("T27 + RF5 chạm một lần là sang màn ngay; lời hiện đủ, không vẽ dần", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await expect(story(page)).toHaveAttribute("data-revealed", "true");
    await tap(page).click();
    await expect(story(page)).toHaveAttribute("data-screen", "s1");
    const names = await page.locator("[data-testid='story-say'] .fig-word").evaluateAll((els) =>
      els.map((e) => getComputedStyle(e).animationName),
    );
    expect(names.length).toBeGreaterThan(5);
    expect(new Set(names)).toEqual(new Set(["none"]));
  });

  test("giữ Enter trên lớp chạm (giảm chuyển động): chỉ sang một màn", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await tap(page).focus();
    for (let i = 0; i < 6; i++) await page.keyboard.down("Enter");
    await page.keyboard.up("Enter");
    await expect(story(page)).toHaveAttribute("data-screen", "s1");
    await page.waitForTimeout(200);
    await expect(story(page)).toHaveAttribute("data-screen", "s1");
  });

  test("T20 màn chọn: không có 'tiếp →', phím → không làm gì; bấm phương án → đúng màn", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await through(page, ["s1", "s2", "s3", "c1"]);
    await expect(page.getByRole("button", { name: "tiếp →" })).toHaveCount(0);
    // nút "tiếp →" vừa bấm bị gỡ → focus về đầu màn chọn, không rơi về body
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await expect(page.getByRole("heading", { level: 1, name: "“1 triệu của tui đâu?”" })).toBeVisible();
    await expect(page.getByTestId("story-body").getByText("Minh nên làm gì?")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(story(page)).toHaveAttribute("data-screen", "c1");
    // K: màn chọn do focus đọc tiêu đề, vùng aria-live không đọc lại lần hai
    await expect(page.getByTestId("story-live")).toHaveText("");
    await choose(page, "Thôi kệ, chắc là phí gì đó.", "r1b");
  });

  test("B + F màn chọn: có chuột thì phương án đổi nền khi rê; '← trước' viền rõ khi bấm được, mờ hẳn khi không", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    const prev = page.getByRole("button", { name: "← trước" });
    const disabledOpacity = await prev.evaluate((e) => getComputedStyle(e).opacity);
    expect(Number(disabledOpacity)).toBeLessThan(1);
    await through(page, ["s1", "s2", "s3", "c1"]);
    await expect(prev).toBeEnabled();
    expect(await prev.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    // viền "← trước" là màu --muted (đậm hơn --line), cả hai theme
    const tokenColor = (v: string) =>
      page.evaluate((name) => {
        const el = document.createElement("i");
        el.style.color = `var(${name})`;
        document.body.append(el);
        const c = getComputedStyle(el).color;
        el.remove();
        return c;
      }, v);
    expect(await prev.evaluate((e) => getComputedStyle(e).borderTopColor)).toBe(await tokenColor("--muted"));
    await settled(page);
    const opt = page.getByTestId("story-option").first();
    const before = await opt.evaluate((e) => getComputedStyle(e).backgroundColor);
    await opt.hover();
    await expect.poll(() => opt.evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe(before);
  });

  test("T21 + RF2 '← trước' lùi đúng đường đã đi; màn đầu thì nút không bấm được", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await expect(page.getByRole("button", { name: "← trước" })).toBeDisabled();
    await page.keyboard.press("ArrowLeft");
    await expect(story(page)).toHaveAttribute("data-screen", "s0");
    await expect(page).toHaveURL(/\/chu-de\/thue\/3$/);
    await through(page, ["s1", "s2", "s3", "c1"]);
    await choose(page, "Thôi kệ, chắc là phí gì đó.", "r1b");
    await back(page, "c1");
    // RF2: chọn r1a, lùi, chọn r1c → đi đúng lối mới, lùi tiếp theo đúng đường mới
    await choose(page, "Nhắn đòi: “Chị ơi, bên chị chuyển thiếu 1 triệu”", "r1a");
    await back(page, "c1");
    await choose(page, "Hỏi: “Chị ơi, 1 triệu kia đi đâu ạ?”", "r1c");
    await next(page, "k1");
    await back(page, "r1c");
    await back(page, "c1");
    await page.keyboard.press("ArrowLeft");
    await expect(story(page)).toHaveAttribute("data-screen", "s3");
  });

  test("T22 bài 4: lối uỷ quyền, lối tự làm, lối hỏi lại — cả ba tới trò cuối", async ({ page }) => {
    await openStory(page, "/chu-de/thue/6");
    await through(page, ["q0", "s4", "c2"]);
    await choose(page, "“Dạ em uỷ quyền, cho khoẻ.”", "r2a");
    await through(page, ["whyA", "endA"]);
    await expect(say(page)).toContainText("Minh phải tự quyết toán.");
    await next(page, "game");
    await expect(page.getByRole("heading", { level: 1, name: "Còn lương của bạn thì sao?" })).toBeVisible();

    await openStory(page, "/chu-de/thue/6");
    await through(page, ["q0", "s4", "c2"]);
    await choose(page, "“Dạ để em tự làm.”", "r2b");
    await through(page, ["whyB", "hB", "endB"]);
    await expect(page.getByTestId("figure")).toContainText("+1.000.000đ");
    await next(page, "game");

    await openStory(page, "/chu-de/thue/6");
    await through(page, ["q0", "s4", "c2"]);
    await choose(page, "“Tự làm có khó không chị?”", "e1");
    await next(page, "c2b");
    await expect(page.getByTestId("story-body").getByText("Giờ thì Minh nên trả lời sao?")).toBeVisible();
    await settled(page);
    const opts = page.getByTestId("story-option");
    await expect(opts).toHaveCount(2);
    expect(await opts.allTextContents()).toEqual(["“Dạ em uỷ quyền, cho khoẻ.”", "“Dạ để em tự làm.”"]);
    await choose(page, "“Dạ em uỷ quyền, cho khoẻ.”", "r2a");
    await through(page, ["whyA", "endA", "game"]);
  });

  test("whyA: dòng 'Thuế thật: 0 đồng.' in đậm, các dòng khác không", async ({ page }) => {
    await openStory(page, "/chu-de/thue/6");
    await through(page, ["q0", "s4", "c2"]);
    await choose(page, "“Dạ em uỷ quyền, cho khoẻ.”", "r2a");
    await next(page, "whyA");
    const weights = await page.locator("[data-testid='story-say'] .fig-word").evaluateAll((els) =>
      els.map((e) => [e.textContent, getComputedStyle(e).fontWeight]),
    );
    const bold = weights.filter(([, w]) => Number(w) >= 600).map(([t]) => t);
    expect(bold).toEqual(["Thuế", "thật:", "0", "đồng."]);
  });

  test("T23 + RF3 trò cuối: bốn mức lương; 'quay lại chọn nhánh kia' rồi '← trước' về màn chị nhân sự", async ({ page }) => {
    await openStory(page, "/chu-de/thue/6");
    await through(page, ["q0", "s4", "c2"]);
    await choose(page, "“Dạ để em tự làm.”", "r2b");
    await through(page, ["whyB", "hB", "endB", "game"]);
    await settled(page);
    const game = screenById(story04, "game");
    if (game?.kind !== "salary-game") throw new Error("game");
    await expect(page.getByRole("button", { name: "20 triệu" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("salary-self")).toHaveText(game.options[1].self);
    // K: kết quả và câu tóm tắt cùng nằm trong một vùng aria-live (đổi theo mức lương)
    const live = page.getByTestId("salary-live");
    await expect(live).toHaveAttribute("aria-live", "polite");
    await expect(live.getByTestId("salary-self")).toHaveCount(1);
    await expect(live.getByTestId("salary-summary")).toHaveCount(1);
    await expect(page.getByTestId("story-live")).toHaveText("");
    await expect(page.getByTestId("salary-result")).toContainText("Nếu tự quyết toán");
    await expect(page.getByTestId("salary-result")).toContainText("Nếu uỷ quyền cho công ty");
    await expect(page.getByTestId("salary-result")).toContainText("1 triệu giữ nguyên");
    const want = ["được trả lại cả 1.000.000đ", "được trả lại 500.000đ", "không thêm, không bớt", "phải nộp thêm 1.000.000đ"];
    for (const [i, label] of ["10 triệu", "20 triệu", "40 triệu", "60 triệu"].entries()) {
      await page.getByRole("button", { name: label }).click();
      await expect(page.getByTestId("salary-self")).toHaveText(want[i]);
      await expect(page.getByTestId("salary-summary")).toHaveText(game.options[i].summary);
      await expect(page.getByRole("button", { name: label })).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator('[data-testid="salary-option"][aria-pressed="true"]')).toHaveCount(1);
    }
    await expect(page.getByText("Tính cho người chưa có người phụ thuộc.")).toBeVisible();
    await page.getByRole("button", { name: "quay lại chọn nhánh kia" }).click();
    await expect(story(page)).toHaveAttribute("data-screen", "c2b");
    await back(page, "s4");
    await back(page, "q0");
  });

  test("T24 xem hết bảy bài: trang chủ đề 3/3 bậc, ba số bậc ✓; thư viện tô đặc ba ô", async ({ page }) => {
    await openCard(page);
    await goToScreen(page, 7);
    await page.getByRole("button", { name: "xong" }).click();
    await expect(page).toHaveURL(TOPIC);
    await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 0/3 bậc"); // bậc 1 còn bài 2

    await openStory(page, "/chu-de/thue/2");
    await through(page, ["t1", "tq", "cq"]);
    await choose(page, "Vì mọi người đã góp sẵn từ trước.", "g2");
    await next(page, "t2");
    await expect(page.getByRole("button", { name: "tiếp →" })).toHaveCount(0);
    await settled(page);
    await page.getByRole("button", { name: "xong" }).click();
    await expect(page).toHaveURL(TOPIC);
    await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 1/3 bậc");

    await openStory(page, "/chu-de/thue/3");
    await through(page, ["s1", "s2", "s3", "c1"]);
    await choose(page, "Hỏi: “Chị ơi, 1 triệu kia đi đâu ạ?”", "r1c");
    await through(page, ["k1", "k2", "k3"]);
    await settled(page);
    await page.getByRole("button", { name: "xong" }).click();
    await expect(page).toHaveURL(TOPIC);
    await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 1/3 bậc"); // bậc 2 còn bài 4, 5

    await openCard(page, "/chu-de/thue/4");
    await goToScreen(page, card05.screens.length);
    await page.getByRole("button", { name: "xong" }).click();
    await expect(page).toHaveURL(TOPIC);
    await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 1/3 bậc"); // bậc 2 còn bài 5

    await openCard(page, "/chu-de/thue/5");
    await goToScreen(page, card07.screens.length);
    await page.getByRole("button", { name: "xong" }).click();
    await expect(page).toHaveURL(TOPIC);
    await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 2/3 bậc");

    await openStory(page, "/chu-de/thue/6");
    await through(page, ["q0", "s4", "c2"]);
    await choose(page, "“Dạ để em tự làm.”", "r2b");
    await through(page, ["whyB", "hB", "endB", "game"]);
    await settled(page);
    await page.getByRole("button", { name: "xong" }).click();
    await expect(page).toHaveURL(TOPIC);
    await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 2/3 bậc"); // bậc 3 còn bài 7

    await openCard(page, "/chu-de/thue/7");
    await goToScreen(page, card06.screens.length);
    await page.getByRole("button", { name: "xong" }).click();
    await expect(page).toHaveURL(TOPIC);

    await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 3/3 bậc");
    for (const n of [1, 2, 3]) {
      const lv = page.locator(`[data-testid="level"][data-level="${n}"]`);
      await expect(lv).toHaveAttribute("data-done", "true");
      await expect(lv).toContainText("✓");
    }
    await page.goto("/");
    const row = page.locator('[data-testid="topic-row"][data-topic="thue"]');
    await expect(row).toContainText("3 bậc · đã hiểu 3/3");
    await expect(row.locator('[data-testid="level-dot"][data-on="true"]')).toHaveCount(3);
  });

  test("tới màn cuối mới tính là xong; ✕ giữa chừng không tính", async ({ page }) => {
    await openStory(page, "/chu-de/thue/2");
    await through(page, ["t1", "tq"]);
    await page.getByRole("link", { name: "đóng bài" }).click();
    await expect(page).toHaveURL(TOPIC);
    await expect(page.locator('[data-lesson="thue-02"]').getByRole("link", { name: "bắt đầu →" })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("tie:cards-done"))).toBeNull();
  });

  test("T25 'nguồn': dòng nguồn + ngày kiểm lại; Esc đóng, focus về nút; tấm mở thì phím mũi tên không đổi màn", async ({ page }) => {
    await openStory(page, "/chu-de/thue/6");
    await next(page, "q0");
    const btn = page.getByRole("button", { name: "nguồn" });
    await btn.click();
    const dialog = page.getByRole("dialog", { name: story04.sourceTitle });
    await expect(dialog).toBeVisible();
    await expect(page.getByTestId("source-line")).toHaveCount(story04.sources.length);
    expect(await page.getByTestId("source-line").count()).toBeGreaterThan(0);
    await expect(page.getByTestId("source-checked")).toContainText("23/12/2026");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await expect(story(page)).toHaveAttribute("data-screen", "q0");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(btn).toBeFocused();
    await expect(story(page)).toHaveAttribute("data-screen", "q0");
  });

  test("bàn phím: chọn phương án bằng Enter → màn kể mới, focus không rơi về body", async ({ page }) => {
    await openStory(page, "/chu-de/thue/3");
    await through(page, ["s1", "s2", "s3", "c1"]);
    await settled(page);
    await page.getByRole("button", { name: "Thôi kệ, chắc là phí gì đó.", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(story(page)).toHaveAttribute("data-screen", "r1b");
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(false);
    await page.keyboard.press("ArrowRight");
    await expect(story(page)).toHaveAttribute("data-screen", "k1");
  });

  test("T12 xem tới màn cuối bài 2 rồi ✕ (không bấm 'xong'): vẫn ghi đã xem thue-02", async ({ page }) => {
    await openStory(page, "/chu-de/thue/2");
    await through(page, ["t1", "tq", "cq"]);
    await choose(page, "Vì mọi người đã góp sẵn từ trước.", "g2");
    await next(page, "t2");
    await page.getByRole("link", { name: "đóng bài" }).click();
    await expect(page).toHaveURL(TOPIC);
    const done = await page.evaluate(() => localStorage.getItem("tie:cards-done"));
    expect(JSON.parse(done ?? "[]")).toContain("thue-02");
  });

  test("T13 màn endA bài 4 (strong): cả câu in đậm 600", async ({ page }) => {
    await openStory(page, "/chu-de/thue/6");
    await through(page, ["q0", "s4", "c2"]);
    await choose(page, "“Dạ em uỷ quyền, cho khoẻ.”", "r2a");
    await through(page, ["whyA", "endA"]);
    await expect(say(page)).toHaveAttribute("data-strong", "true");
    await expect(say(page)).toHaveCSS("font-weight", "600");
  });

  test("vùng đọc salary-live có mặt ngay khi vào màn trò cuối, trước khi chọn mức lương", async ({ page }) => {
    await openStory(page, "/chu-de/thue/6");
    await through(page, ["q0", "s4", "c2"]);
    await choose(page, "“Dạ để em tự làm.”", "r2b");
    await through(page, ["whyB", "hB", "endB"]);
    await page.getByRole("button", { name: "tiếp →" }).click();
    await expect(page.getByTestId("salary-live")).toHaveAttribute("aria-live", "polite");
    await expect(page.getByTestId("salary-live")).toBeAttached();
  });
});
