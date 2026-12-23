import { expect, type Locator, type Page } from "@playwright/test";

// Dùng chung cho các e2e của thẻ chạm (/chu-de/<chủ đề>/<số thẻ>).

export const CARD_1 = "/chu-de/thue/1";

/** Mở thẻ và chờ khung thẻ đã chạy xong phía trình duyệt (data-ready="true"). */
export async function openCard(page: Page, path: string = CARD_1): Promise<void> {
  await page.goto(path);
  await expect(page.locator('[data-testid="tap-card"][data-ready="true"]')).toBeVisible();
}

/**
 * Bấm "tiếp →" cho tới khi đứng ở màn n (chỉ đi tới, không lùi). Tới màn cuối thì chờ qua khoảng ~700ms
 * thẻ lờ cú bấm (data-settling) để bước sau bấm "xong" / chọn món được ngay.
 */
export async function goToScreen(page: Page, n: number): Promise<void> {
  const card = page.getByTestId("tap-card");
  let at = Number(await card.getAttribute("data-screen"));
  while (at < n) {
    await page.getByRole("button", { name: "tiếp →" }).click();
    at += 1;
    await expect(card).toHaveAttribute("data-screen", String(at));
  }
  await expect(card).not.toHaveAttribute("data-settling", "true");
}

/**
 * Soát chữ trong một hình SVG (tiêu chí 22): chữ cách mọi nét ≥ 6 đơn vị, nằm trong khung, không đè nhau.
 * Trả danh sách lỗi; [] = đạt.
 */
export async function labelProblems(svg: Locator): Promise<string[]> {
  await svg.page().evaluate(() => document.fonts.ready);
  return svg.evaluate((el) => {
    const out: string[] = [];
    const root = el as SVGSVGElement;
    const strokes = [...root.querySelectorAll("path, circle")].filter(
      (s) => s.getAttribute("data-part") !== "fill",
    ) as SVGGeometryElement[];
    const pts: DOMPoint[] = [];
    for (const s of strokes) {
      const L = s.getTotalLength();
      for (let t = 0; t <= L; t += 1) pts.push(s.getPointAtLength(t));
    }
    const vb = root.viewBox.baseVal;
    const texts = [...root.querySelectorAll("text")];
    texts.forEach((t, i) => {
      const b = t.getBBox();
      let d = Infinity;
      for (const p of pts) {
        const dx = Math.max(b.x - p.x, 0, p.x - b.x - b.width);
        const dy = Math.max(b.y - p.y, 0, p.y - b.y - b.height);
        d = Math.min(d, Math.hypot(dx, dy));
      }
      if (d < 6) out.push(`chữ "${t.textContent}" cách nét ${d.toFixed(1)}`);
      if (b.x < vb.x || b.y < vb.y || b.x + b.width > vb.x + vb.width || b.y + b.height > vb.y + vb.height)
        out.push(`chữ "${t.textContent}" ra ngoài khung`);
      for (const u of texts.slice(i + 1)) {
        const c = u.getBBox();
        // quy tắc chữ chồng chữ (lấy từ công cụ soát thẻ đã gỡ): giao ngang (nới 2) và giao dọc > 35% dòng thấp hơn
        const overlapY = Math.min(b.y + b.height, c.y + c.height) - Math.max(b.y, c.y);
        if (b.x < c.x + c.width + 2 && c.x < b.x + b.width + 2 && overlapY > 0.35 * Math.min(b.height, c.height))
          out.push(`chữ "${t.textContent}" chồng lên chữ "${u.textContent}"`);
      }
    });
    return out;
  });
}
