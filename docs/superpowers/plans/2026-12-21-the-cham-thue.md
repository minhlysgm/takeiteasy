# Thẻ chạm + thẻ 1 chủ đề Thuế — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trang chủ mới + khung "thẻ chạm" + thẻ 1 chủ đề Thuế chạy ở `/` và `/chu-de/thue/1`; kệ sách cũ dời sang `/sach`.

**Architecture:** Thẻ là dữ liệu thuần trong `content/topics/` (câu chữ, hình dạng danh sách nét, món của trò chơi, nguồn). Ba component chung trong `components/card/` đọc dữ liệu đó: `Figure` (vẽ hình), `PickGame` (màn chọn món), `TapCard` (khung chạm + tấm nguồn). Trang chủ `TopicHome` đọc cùng dữ liệu. Không dùng lại `PassageSketch`/`Sketch` của màn đọc sách.

**Tech Stack:** Next.js 16 App Router · React 19 · Tailwind 3 · TypeScript · vitest + Testing Library (jsdom) · Playwright.

**Spec:** `docs/superpowers/specs/2026-12-18-the-cham-thue-design.md` — đọc cùng plan. Nguồn toạ độ hình, câu chữ, chuyển động: `docs/superpowers/specs/2026-12-18-the-cham-thue-mockup.html`.

## Global Constraints

- Câu chữ của thẻ, trang chủ, tấm nguồn: **chép nguyên văn** từ spec mục A, C. Không sửa, không thêm dấu câu.
- Màu chỉ dùng token trong `lib/theme.css` (class Tailwind `text-bright`, `border-line`… hoặc `var(--text)`); không mã hex ở `components/`, `content/`, `app/`. Không thêm, không sửa token. Mã màu trong file mockup **không** dùng.
- Mọi chuyển động tắt được khi `prefers-reduced-motion: reduce` (theo kiểu khối `@media` cuối `app/globals.css`).
- Vùng bấm ≥ 44×44px. Font chữ thường: mặc định của trang (`font-mono`); chữ trong hình: `var(--font-hand)`.
- Hình: khung `0 0 360 350`; chữ trong hình cách mọi nét ≥ 6 đơn vị.
- Mỗi câu của màn "hình + câu" ≤ 35 tiếng.
- Test trước, code sau. Mỗi task một commit, message `feat:` / `fix:` / `chore:`, `git add` đúng từng file (cấm `git add -A`, `git add .`).
- Không đụng: `components/reader/`, `lib/sketch/`, `content/books/`, `app/api/`, `scripts/content/`.
- Sau mỗi task: `npx tsc --noEmit && npm run lint` phải sạch. Task cuối chạy `npm run verify`.
- Model cho implementer: ghi ở đầu mỗi task (theo bảng trong `.claude/skills/workflow/SKILL.md`). Review từng task: sonnet.

## Review Focus

Năm tình huống spec không nói rõ nhưng người dùng thật sẽ gặp; mỗi dòng đã có test ở task ghi kèm:

1. **Bấm dồn dập** (10 lần liên tiếp ở màn 1) → dừng đúng ở màn cuối, không vượt, không lỗi console. *(Task 5, e2e)*
2. **Giữ phím `→`** (auto-repeat) → chỉ sang một màn mỗi lần nhấn; sự kiện `repeat` bị bỏ qua. *(Task 5, unit)*
3. **`localStorage` bị chặn hoặc `tie:cards-done` chứa rác** → thẻ và trang chủ vẫn chạy, coi như chưa xem. *(Task 5, unit)*
4. **Màn thấp** (360×640): phần giữa cuộn được tới hết câu, thanh dưới vẫn nằm trong màn hình và bấm được. *(Task 5, e2e mobile)*
5. **Số thẻ viết lạ** (`01`, `0`, `1.0`, `-1`, `1abc`) → chuyển về `/`, không ra trang lỗi. *(Task 2 unit + Task 5 e2e)*

---

### Task 1: Kệ sách có đường dẫn `/sach` *(model: sonnet)*

Sau task này `/` vẫn là kệ sách (Task 7 mới thay); mọi test cũ đi qua `/sach`.

**Files:**
- Create: `app/sach/page.tsx`, `e2e/sach.spec.ts`
- Modify: `app/read/[bookId]/[chapterId]/layout.tsx:18,22` (`redirect("/")` → `redirect("/sach")`)
- Modify (chỉ đổi `goto("/")` → `goto("/sach")`): `e2e/shelf.mobile.spec.ts:15`, `e2e/reader.spec.ts:20,57`, `e2e/focus-ring.spec.ts:72,86,104`, `e2e/sketch-ssr.spec.ts:86`, `e2e/dev-indicator.spec.ts:21`, `e2e/smoke/reader.smoke.ts:14,69`

**Interfaces:**
- Produces: route `/sach` render `<BookShelf books={books} />` y như `app/page.tsx` hiện tại.

- [ ] **Step 1: Viết test đỏ** `e2e/sach.spec.ts`

```ts
import { test, expect } from "@playwright/test";

test("/sach hiện kệ sách như trước", async ({ page }) => {
  await page.goto("/sach");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("The Subtle Art");
  await page.getByRole("link", { name: /Don't Try/ }).click();
  await expect(page).toHaveURL(/\/read\/the-subtle-art\/ch01\/1$/);
});

test("sách không có thật → về /sach", async ({ page }) => {
  await page.goto("/read/khong-co/ch01/1");
  await expect(page).toHaveURL(/\/sach$/);
});
```

- [ ] **Step 2:** `npx playwright test e2e/sach.spec.ts --project=desktop` → FAIL (404 và URL `/`).
- [ ] **Step 3:** Tạo `app/sach/page.tsx` (copy `app/page.tsx`, tên hàm `ShelfPage`); sửa hai `redirect` trong layout; đổi các `goto` liệt kê ở trên.
- [ ] **Step 4:** `npx playwright test e2e/sach.spec.ts e2e/shelf.mobile.spec.ts e2e/reader.spec.ts e2e/focus-ring.spec.ts e2e/sketch-ssr.spec.ts e2e/dev-indicator.spec.ts` → PASS. `grep -rn 'goto("/")' e2e` → không còn dòng nào.
- [ ] **Step 5:** Commit `feat: kệ sách có đường dẫn /sach` (add đúng các file trên).

---

### Task 2: Dữ liệu thẻ 1 *(model: sonnet)*

**Files:**
- Create: `content/topics/types.ts`, `content/topics/thue/card-01.ts`, `content/topics/index.ts`, `lib/topics.ts`, `tests/topics.test.ts`

**Interfaces:**
- Produces:

```ts
// content/topics/types.ts
export type Tone = "text" | "ink" | "accent"; // → token --text / --ink / --accent
/** `at` = giây bắt đầu chuyển động; không có `at` = hiện sẵn, không chuyển động. */
export type FigurePart =
  | { kind: "path"; d: string; tone: Tone; solid?: true; at?: number }      // nét; solid = tô đặc cùng màu (đồng xu)
  | { kind: "fill"; d: string; tone: Tone; opacity: number; at?: number }   // mảng tô không viền
  | { kind: "text"; text: string; x: number; y: number; size: number; tone: Tone; anchor?: "middle"; at?: number; enter?: "slide" }
  | { kind: "group"; enter: "fall"; at: number; parts: FigurePart[] };
export interface Figure { alt: string; parts: FigurePart[] }
export interface SayScreen { kind: "say"; figure: Figure; say: string; strong?: true }
export interface PickItem { id: string; name: string; price: number; tax: number; note?: string } // tax = 0 thì bắt buộc có note
export interface PickScreen {
  kind: "pick"; title: string; hint: string; items: PickItem[];
  totalLabel: string; yearLine: string; // yearLine chứa "{year}"
  jarLabel: string; jarAlt: string;
}
export type Screen = SayScreen | PickScreen;
export interface Card {
  id: string; question: string; minutes: number; rate: number; // rate: % thuế đang dùng
  screens: Screen[]; sourceTitle: string; sources: string[]; checkedOn: string; // ISO "2026-12-18"
}
export interface Topic { id: string; title: string; cards: Card[]; nextNote: string }

// content/topics/index.ts
export const topics: Topic[];

// lib/topics.ts
export { topics };
export function getTopic(id: string): Topic | undefined;
/** index là chuỗi lấy từ URL; chỉ nhận dạng /^[1-9]\d*$/ và phải có thẻ đó. */
export function getCard(topicId: string, index: string): { topic: Topic; card: Card; number: number } | undefined;
export function formatVnd(n: number): string;      // 12000 → "12.000đ", 0 → "0đ", 4380000 → "4.380.000đ" (tự chèn dấu chấm, không dùng toLocaleString)
export function formatDate(iso: string): string;   // "2026-12-18" → "18/12/2026"
export function countSyllables(s: string): number; // bỏ dấu câu và ngoặc kép, đếm cụm cách nhau bởi khoảng trắng; "5.000đ" tính 1
export function taxIncluded(price: number, rate: number): number; // price * rate / (100 + rate)
```

Giá trị cố định của thẻ 1: `id: "thue-01"`, `question: "Tháng này bạn có đóng thuế không?"`, `minutes: 1`, `rate: 10`, `sourceTitle: "Số và luật lấy ở đâu?"`, `checkedOn: "2026-12-18"`, `sources` = 7 dòng 1–7 ở spec mục C (không gồm dòng "Kiểm lại"). Chủ đề: `id: "thue"`, `title: "Thuế"`, `nextNote: "Thẻ tiếp theo của chủ đề Thuế đang viết."`. Màn 7: `title: "Hôm nay bạn mua gì?"`, `hint`, 4 món (id `ca-phe`, `xe`, `bua-trua`, `rau`; giá/thuế theo bảng spec; `note` của `rau` là câu "Bó rau không có thuế…"), `totalLabel: "hôm nay bạn đã âm thầm đóng"`, `yearLine: "Ngày nào cũng vậy thì một năm là {year}."`, `jarLabel: "quỹ chung"`, `jarAlt: "Hũ quỹ chung, mỗi món có thuế thả vào một đồng xu xanh"`. Màn 6 có `strong: true`.

- [ ] **Step 1: Viết test đỏ** `tests/topics.test.ts`. Các khẳng định (viết đủ thành `it`):

```ts
const card = topics[0].cards[0];
const says = card.screens.filter((s) => s.kind === "say");
const labels = (s: SayScreen) => s.figure.parts.flatMap((p) => (p.kind === "text" ? [p.text] : []));
const kinds = (s: SayScreen) => { /* đếm phần ở tầng ngoài: path, fill, text, group */ };

expect(card.screens).toHaveLength(7);
expect(says.map((s) => s.say)).toEqual([/* 6 câu nguyên văn ở spec mục C, màn 1 → 6 */]);
expect(says.map((s) => s.figure.alt)).toEqual([
  "Ly trà sữa trân châu hoàng kim size S giá 55.000 đồng",
  "Ly trà sữa tách làm hai phần: quán giữ 50.000 đồng, một lớp 5.000 đồng là thuế",
  "Hoá đơn: trà sữa 50.000 đồng, thuế 5.000 đồng có ổ khoá vì bắt buộc, bạn trả 55.000 đồng",
  "Bạn hồi nhỏ đeo cặp đi tới trường công lập, học phí 0 đồng",
  "Hũ quỹ chung chia tiền ra ba việc: xây trường, mua bàn ghế, trả lương thầy cô",
  "Ly trà sữa của bạn có 5.000 đồng thuế, tiền đó rơi vào quỹ chung rồi đi tới ngôi trường",
]);
expect(says.map(labels)).toEqual([
  ["size S", "55.000đ"],
  ["thuế", "5.000đ", "quán giữ", "50.000đ"],
  ["hoá đơn", "trà sữa", "50.000đ", "thuế", "5.000đ", "bạn trả", "55.000đ"],
  ["bạn", "trường công lập", "học phí: 0đ"],
  ["quỹ chung", "xây trường", "bàn ghế", "lương thầy cô"],
  ["5.000đ", "ly trà sữa", "quỹ chung", "trường"],
]);
// số phần ở tầng ngoài [path, fill, text, group] — khớp file mockup
expect(says.map(kinds)).toEqual([[12,1,2,0],[13,2,4,0],[6,1,7,0],[15,0,3,0],[35,0,4,0],[31,3,4,1]]);
// màn 2: 12 nét của ly không có `at` (hiện sẵn); nhãn "5.000đ" có enter "slide"
// màn 6: group có at = 1, bên trong đúng 1 path solid tone accent
// mọi chữ trong hình size ≥ 20
expect(says.every((s) => countSyllables(s.say) <= 35)).toBe(true);
expect(countSyllables(says[2].say)).toBe(33);
// trò chơi
const pick = card.screens[6] as PickScreen;
expect(pick.items.map((i) => [i.name, i.price, i.tax])).toEqual([
  ["Ly cà phê ở chuỗi lớn", 33000, 3000], ["Cuốc xe công nghệ", 44000, 4000],
  ["Bữa trưa ở cửa hàng tiện lợi", 55000, 5000], ["Bó rau ngoài chợ", 20000, 0],
]);
for (const i of pick.items) {
  if (i.tax > 0) expect(i.tax).toBe(taxIncluded(i.price, card.rate)); else expect(i.note).toBeTruthy();
}
expect(pick.items.filter((i) => i.tax > 0).length).toBeLessThanOrEqual(3); // hũ chỉ có 3 chỗ xu
expect(taxIncluded(55000, 10)).toBe(5000);
// nguồn
expect(card.sources).toHaveLength(7);
expect(card.sources[2]).toBe("Thuế 10%: Điều 9, Luật Thuế giá trị gia tăng 48/2024/QH15. Tới hết 31/12/2026 đang được giảm còn 8% (Nghị quyết 204/2025/QH15).");
// mọi thẻ của mọi chủ đề: có ≥ 1 nguồn, checkedOn dạng YYYY-MM-DD
// đọc chữ của mọi file content/topics/**/*.ts: không có mã màu dạng #abc / #aabbcc
// hàm tiện ích
expect([formatVnd(0), formatVnd(12000), formatVnd(4380000)]).toEqual(["0đ", "12.000đ", "4.380.000đ"]);
expect(formatDate("2026-12-18")).toBe("18/12/2026");
expect(getCard("thue", "1")?.number).toBe(1);
for (const bad of ["01", "0", "9", "x", "1.0", "-1", "1abc", ""]) expect(getCard("thue", bad)).toBeUndefined();
expect(getCard("abc", "1")).toBeUndefined();
```

- [ ] **Step 2:** `npx vitest run tests/topics.test.ts` → FAIL (chưa có module).
- [ ] **Step 3:** Viết `types.ts`, `lib/topics.ts`, `content/topics/index.ts`.
- [ ] **Step 4: Chuyển hình từ mockup sang dữ liệu.** Viết script dùng-một-lần (đặt ngoài repo, **không commit**) đọc 6 thẻ `<svg viewBox="0 0 360 350">` trong file mockup theo thứ tự và in ra mảng `parts`. Quy tắc đổi:
  - màu `var(--text)` / `var(--ink)` / `var(--accent)` → `tone` `"text"` / `"ink"` / `"accent"` (lấy ở `stroke` với nét, ở `fill` với mảng tô và chữ);
  - `<path class="pen" …>` → `{ kind: "path", d, tone, at }`; `<path>` không có class → như trên nhưng **không** có `at`; path có `fill` khác `none` và có `stroke` → thêm `solid: true`;
  - `<path class="late fillonly" stroke="none" opacity>` → `{ kind: "fill", d, tone, opacity, at }`;
  - `<text class="late">` → `{ kind: "text", text, x, y, size, tone, at }`, `text-anchor="middle"` → `anchor: "middle"`; `class="out"` → thêm `enter: "slide"`;
  - `<g class="fall" style="animation-delay: 1s">` → `{ kind: "group", enter: "fall", at: 1, parts }`;
  - `at` = số trong `animation-delay` (có class mà không ghi delay → `0`).

  Dán kết quả vào `card-01.ts`, giữ nguyên chuỗi `d`.
- [ ] **Step 5:** `npx vitest run tests/topics.test.ts` → PASS. `npx tsc --noEmit` sạch.
- [ ] **Step 6:** Commit `feat: dữ liệu thẻ chạm — thẻ 1 chủ đề Thuế`.

---

### Task 3: Bộ vẽ hình `Figure` *(model: sonnet)*

**Files:**
- Create: `components/card/Figure.tsx`, `tests/figure.test.tsx`
- Modify: `app/globals.css` (thêm lớp `fig-*` + dòng trong khối `prefers-reduced-motion`)

**Interfaces:**
- Consumes: `Figure`, `FigurePart`, `Tone` từ `@/content/topics/types`.
- Produces: `export function Figure({ figure }: { figure: Figure })` — không cần `"use client"`.
  - `<svg viewBox="0 0 360 350" role="img" aria-label={alt} data-testid="figure" class="block h-auto w-full">`
  - Mỗi phần có `data-part="path|fill|text"`; màu qua thuộc tính `stroke`/`fill` = `var(--text|--ink|--accent)`.
  - `path`: `fill="none"` (hoặc màu tone nếu `solid`), `stroke-width="2.4"`, `stroke-linecap/linejoin="round"`; có `at` → `class="fig-pen"`, `pathLength={1}`, `style={{ animationDelay: "<at>s" }}`.
  - `fill`: `stroke="none"`, `opacity`; có `at` → `class="fig-fade"` + delay.
  - `text`: `font-family: var(--font-hand), "Comic Sans MS", cursive`, `font-size`, `text-anchor`; có `at` → `fig-fade` (hoặc `fig-slide` nếu `enter: "slide"`) + delay.
  - `group`: `<g class="fig-fall" style delay>` bọc các phần con.
- CSS thêm vào `app/globals.css` (giá trị chốt theo spec mục B):

```css
/* thẻ chạm: hình hiện dần — components/card/Figure dùng */
@keyframes fig-pen { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes fig-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes fig-slide { from { transform: translate(-80px, 22px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes fig-fall { from { transform: translateY(-120px); opacity: 0; } 30% { opacity: 1; } to { transform: none; opacity: 1; } }
.fig-pen { stroke-dasharray: 1; animation: fig-pen 0.7s ease-out backwards; }
.fig-fade { animation: fig-fade 0.4s ease-out backwards; }
.fig-slide { animation: fig-slide 0.7s ease-out backwards; }
.fig-fall { animation: fig-fall 0.7s ease-in backwards; }
.fig-coin { transition: transform 0.45s cubic-bezier(0.5, 0, 0.9, 0.6), opacity 0.15s; }
/* trong khối @media (prefers-reduced-motion: reduce): */
.fig-pen, .fig-fade, .fig-slide, .fig-fall { animation: none; }
.fig-coin { transition: none; }
```

- [ ] **Step 1: Viết test đỏ** `tests/figure.test.tsx` (render bằng Testing Library, một hình mẫu nhỏ tự dựng + cả 6 hình thẻ 1):
  - `getByRole("img", { name: alt })` có `viewBox="0 0 360 350"`;
  - path có `at: 0.5` → `class` chứa `fig-pen`, `pathLength="1"`, `style.animationDelay === "0.5s"`; path không `at` → không có class `fig-pen`, không có `animation-delay`;
  - tone `ink` → `stroke="var(--ink)"`; `solid` → `fill="var(--accent)"` (với tone accent);
  - fill → `stroke="none"`, `opacity` đúng, `data-part="fill"`;
  - text `enter: "slide"` → class `fig-slide`; `anchor: "middle"` → `text-anchor="middle"`;
  - group → phần tử `g.fig-fall` chứa path con;
  - với cả 6 hình thẻ 1: `container.innerHTML` không khớp `/#[0-9a-f]{3,8}\b/i`; số `[data-part="text"]` bằng số nhãn trong dữ liệu.
- [ ] **Step 2:** `npx vitest run tests/figure.test.tsx` → FAIL.
- [ ] **Step 3:** Viết `Figure.tsx` và CSS như trên.
- [ ] **Step 4:** `npx vitest run tests/figure.test.tsx tests/motion-tokens.test.ts` → PASS.
- [ ] **Step 5:** Commit `feat: bộ vẽ hình cho thẻ chạm`.

---

### Task 4: Màn chọn món `PickGame` *(model: sonnet)*

**Files:**
- Create: `components/card/PickGame.tsx`, `tests/pick-game.test.tsx`

**Interfaces:**
- Consumes: `PickScreen` (type), `formatVnd` từ `@/lib/topics`; lớp `fig-coin` (Task 3).
- Produces: `export function PickGame({ screen }: { screen: PickScreen })` — `"use client"`, tự giữ trạng thái món đã chọn (unmount là mất).
  - `<h2>` = `screen.title`; `<p>` = `screen.hint`.
  - Mỗi món một `<button type="button" aria-pressed>`; tên truy cập bắt đầu bằng tên món. Trong ô: tên, `formatVnd(price)`, và khi đã chọn thêm `thuế <formatVnd(tax)>`.
  - Viền ô: chưa chọn `border-line` nền trong suốt; đã chọn nền `bg-surface`, viền `border-accent` nếu `tax > 0`, `border-ink` nếu `tax === 0`; chữ thuế `text-accent-strong` / `text-ink`.
  - `data-testid="pick-total"` = `formatVnd(tổng thuế các món đã chọn)`; phía trên là `screen.totalLabel`.
  - `data-testid="pick-year"` chỉ có khi tổng > 0 = `yearLine` với `{year}` → `formatVnd(tổng × 365)`.
  - `data-testid="pick-note"`: một `<p>` cho mỗi món **đang chọn** có `note`.
  - Hũ: `<svg viewBox="0 0 150 148" role="img" aria-label={jarAlt} data-testid="pick-jar">`, rộng 124px. Nét hũ + 4 xu vàng: chép 7 `path` của SVG màn 7 trong file mockup (đổi màu sang `var(--text)` / `var(--ink)`). Nhãn `jarLabel`: `x=75 y=140`, size 20, `text-anchor="middle"`, màu `var(--ink)`. *(Mockup đặt `y=136` trong khung cao 142: đo lại thì chỉ cách nét 5,4 và tràn đáy; hạ 4 đơn vị, nới khung lên 148 để đạt chuẩn ≥ 6.)*
  - Xu xanh: một `<circle r="11" fill="var(--accent)" class="fig-coin" data-testid="pick-coin" data-on>` cho mỗi món có thuế, theo thứ tự món, ở các chỗ `(46,76)`, `(72,77)`, `(98,76)`. Tắt: `opacity: 0; transform: translateY(-70px)`. Bật: `opacity: 1; transform: none`.
  - Bố cục theo file mockup: lưới 2 cột cách 10px; ô `min-h-[96px]`, đệm 10/12px, viền 1,5px; tên 14,5px, giá 13px `text-muted`, thuế 13px đậm; khung tổng viền `border-line` nền `bg-surface`, số tổng 30px đậm `text-accent-strong` `tabular-nums`; dòng dẫn và ghi chú 14px.

- [ ] **Step 1: Viết test đỏ** `tests/pick-game.test.tsx` (dùng màn 7 thật của thẻ 1; `btn(name)` = `getByRole("button", { name: new RegExp(name) })`):

```ts
it("lúc đầu: bốn ô chưa chọn, tổng 0đ, chưa có dòng một năm", () => {
  // 4 nút aria-pressed="false"; pick-total "0đ"; queryByTestId("pick-year") null; không ô nào có chữ "thuế"
});
it("chọn cà phê → xe → bữa trưa: 3.000đ → 7.000đ → 12.000đ", () => {
  // sau mỗi click: pick-total đúng; ô vừa chọn chứa "thuế 3.000đ" / "thuế 4.000đ" / "thuế 5.000đ";
  // số pick-coin[data-on="true"] là 1, 2, 3; cuối cùng pick-year === "Ngày nào cũng vậy thì một năm là 4.380.000đ."
});
it("chọn bó rau: tổng không đổi, hiện thuế 0đ và ghi chú, không thêm xu", () => {
  // pick-total vẫn như trước; ô rau chứa "thuế 0đ"; pick-note chứa "Bó rau không có thuế"; số xu bật không đổi
});
it("bỏ chọn cà phê sau khi chọn đủ: còn 9.000đ, một năm 3.285.000đ", () => {
  // nút cà phê aria-pressed="false", không còn chữ "thuế 3.000đ"; pick-year chứa "3.285.000đ"
});
it("bỏ chọn hết → mất dòng một năm, mất ghi chú", () => {});
```

- [ ] **Step 2:** `npx vitest run tests/pick-game.test.tsx` → FAIL.
- [ ] **Step 3:** Viết `PickGame.tsx`.
- [ ] **Step 4:** `npx vitest run tests/pick-game.test.tsx` → PASS.
- [ ] **Step 5:** Commit `feat: màn chọn món của thẻ chạm`.

---

### Task 5: Khung thẻ `TapCard` + route *(model: opus — nhiều file, nhiều hành vi)*

**Files:**
- Create: `lib/cardsDone.ts`, `components/card/TopBar.tsx`, `components/card/TapCard.tsx`, `app/chu-de/[topicId]/[cardIndex]/page.tsx`
- Test: `tests/cards-done.test.ts`, `tests/tap-card.test.tsx`, `e2e/tap-helpers.ts`, `e2e/tap-card.spec.ts`, `e2e/tap-card.mobile.spec.ts`, `e2e/card-figures.spec.ts`

**Interfaces:**
- Consumes: `getCard`, `topics` (Task 2); `Figure` (Task 3); `PickGame` (Task 4); `useTheme` (`lib/useTheme.ts`).
- Produces:

```ts
// lib/cardsDone.ts — khoá localStorage "tie:cards-done", giá trị là JSON mảng id thẻ
export function getCardsDone(): string[];        // lỗi đọc / không phải mảng chuỗi → []
export function markCardDone(id: string): void;  // không ghi trùng; lỗi ghi → bỏ qua

// components/card/TopBar.tsx ("use client")
export function TopBar({ title, closeHref }: { title: string; closeHref?: string }): JSX.Element;
//  cao 48px, viền dưới border-line, nền bg-surface; trái: <Link href={closeHref} aria-label="về trang chủ">✕</Link>
//  (không có closeHref thì để ô trống 44px); giữa: title; phải: <button aria-label="đổi nền sáng tối"> gọi toggle của useTheme.

// components/card/TapCard.tsx ("use client")
export function TapCard({ topic, card, number }: { topic: Topic; card: Card; number: number }): JSX.Element;

// e2e/tap-helpers.ts
export const CARD_1 = "/chu-de/thue/1";
export async function openCard(page: Page, path?: string): Promise<void>;   // goto rồi chờ [data-testid="tap-card"][data-ready="true"]
export async function goToScreen(page: Page, n: number): Promise<void>;     // bấm "tiếp →" tới khi data-screen = n
export async function labelProblems(svg: Locator): Promise<string[]>;       // xem Step 1c
```

`TapCard` — hợp đồng đánh dấu (test dựa vào đây):
- gốc: `data-testid="tap-card"`, `data-screen` (1 → N), `data-ready="true"` sau khi mount; cao `h-dvh`, cột dọc: `TopBar` · phần giữa · thanh dưới.
- `TopBar title={`${topic.title} · thẻ ${number}`} closeHref="/"`.
- phần giữa: `data-testid="card-body"`, `flex-1 overflow-y-auto relative`; bên trong một cột `max-w-[440px] mx-auto`, đệm 16px (đáy 24px), cách nhau 16px:
  - vạch tiến độ `data-testid="card-progress"` (`aria-hidden`), mỗi màn một vạch cao 4px `data-on="true|false"` (màn ≤ hiện tại là `true`, màu `bg-accent`; còn lại `bg-line`);
  - `<h1 data-testid="card-question">` = `card.question`, 19px đậm; màn 1 `text-bright`, từ màn 2 `text-muted` + `data-dim="true"`; **không render** ở màn `pick`;
  - `<div aria-live="polite" key={màn}>`: màn `say` → `<Figure>` rồi `<p data-testid="card-say" class="fig-fade" style delay 0.15s>` 22px, `leading-[1.6]`, `text-bright` (màn `strong`: `text-accent-strong font-semibold` + `data-strong="true"`); màn `pick` → `<PickGame>`.
- màn `say`: thêm `<button aria-label="câu tiếp theo">` trong suốt phủ kín phần giữa (`absolute inset-0`); màn `pick` không có nút này.
- thanh dưới `<footer>` cao 64px, viền trên: nút "← trước" · nút phải ghi "tiếp →" (màn cuối: "xong"); mỗi nút `min-h-[44px]`; nút phải viền `border-accent` chữ `text-accent-strong`. (Task 6 chèn nút "nguồn" vào giữa.)

Hành vi:
- tới (lớp chạm, "tiếp →", phím `ArrowRight` ở màn `say`): màn + 1, không vượt màn cuối; phần giữa `scrollTop = 0`.
- lùi ("← trước", phím `ArrowLeft`): màn − 1; ở màn 1 → `router.push("/")`.
- "xong" (màn cuối) → `router.push("/")`.
- Vừa chuyển tới màn cuối → `markCardDone(card.id)`.
- Phím: bỏ qua khi `event.repeat`, hoặc đang giữ Ctrl/Meta/Alt; `ArrowRight` không làm gì ở màn `pick`.
- `app/chu-de/[topicId]/[cardIndex]/page.tsx`: `params` là Promise (như `app/read/.../layout.tsx`); `getCard(topicId, cardIndex)` không có → `redirect("/")`; có → `<TapCard …>`. Thêm `generateMetadata` → `title: `${card.question} — takeiteasy``.

- [ ] **Step 1a: Test đỏ, unit** `tests/cards-done.test.ts`: rỗng → `[]`; `markCardDone("thue-01")` hai lần → `["thue-01"]`; `localStorage.setItem("tie:cards-done", "{rác")` → `[]`; giá trị `"\"abc\""` hoặc `"[1,2]"` → `[]`; `vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("x"); })` → `markCardDone` không ném; `getItem` ném → `getCardsDone()` trả `[]`.
- [ ] **Step 1b: Test đỏ, unit** `tests/tap-card.test.tsx` (mock `next/navigation` `useRouter` → `{ push }`; render `<TapCard>` với thẻ 1):
  - màn 1: `card-say` đúng câu 1; `card-progress` có 7 vạch, 1 vạch `data-on="true"`; `card-question` không có `data-dim`;
  - click nút "câu tiếp theo" → `data-screen="2"`, `card-question` có `data-dim="true"`;
  - `fireEvent.keyDown(window, { key: "ArrowRight" })` → tới; với `repeat: true` → **không** đổi; với `ctrlKey: true` → không đổi; `ArrowLeft` → lùi;
  - "← trước" ở màn 1 → `push("/")`;
  - đi tới màn 6 → `getCardsDone()` vẫn `[]`; sang màn 7 → `["thue-01"]`, không còn `card-question`, không còn nút "câu tiếp theo", nút phải ghi "xong"; `ArrowRight` ở màn 7 không đổi gì; "xong" → `push("/")`;
  - ở màn 7 chọn một món, "← trước", rồi "tiếp →" → mọi nút món `aria-pressed="false"`.
- [ ] **Step 1c: Test đỏ, e2e.**

`e2e/tap-helpers.ts` — `labelProblems(svg)` chạy trong trình duyệt, sau `document.fonts.ready`:
  - nét = mọi `path, circle` trong svg **trừ** `[data-part="fill"]`; lấy điểm dọc nét cách nhau 1 đơn vị (`getTotalLength` / `getPointAtLength`);
  - với mỗi `text`: `b = getBBox()`; khoảng cách = nhỏ nhất của `hypot(max(b.x − x, 0, x − b.x − b.width), max(b.y − y, 0, y − b.y − b.height))` trên mọi điểm; `< 6` → báo `chữ "<text>" cách nét <d>`;
  - `b` phải nằm trọn trong `viewBox` → nếu không báo `ra ngoài khung`;
  - hai chữ đè nhau khi khung giao ngang (nới 2) và phần giao dọc > 35% chiều cao khung thấp hơn → báo `chồng lên` (cùng quy tắc `labelClashes` trong `scripts/content/cards.ts`).

  *(Đã đo trên mockup bằng đúng cách này: 6 hình thẻ 1 nhỏ nhất 7,8; hũ màn 7 với nhãn `y=140` trong khung 148 đạt.)*

`e2e/card-figures.spec.ts` (tiêu chí 22): `test.use({ reducedMotion: "reduce" })`; lặp `topics` → từng thẻ → `openCard` → từng màn: màn `say` kiểm `labelProblems(getByTestId("figure"))` bằng `[]`, màn `pick` kiểm `getByTestId("pick-jar")`; sang màn kế bằng "tiếp →".

`e2e/tap-card.spec.ts` (project desktop). `SAYS` = các câu lấy từ `topics[0].cards[0]`:

| Test | Khẳng định |
|---|---|
| TC5 mở thẻ | `card-say` = `SAYS[0]`; `getByRole("img", { name: /^Ly trà sữa/ })` thấy; 7 vạch, 1 vạch bật; thanh trên có "Thuế · thẻ 1"; ở khổ 1440 cột chứa `card-say` rộng ≤ 440px và nằm giữa |
| TC6 chạm 5 lần | mỗi lần `page.getByTestId("card-body").click({ position: { x: 200, y: 300 } })` → `card-say` lần lượt `SAYS[1..5]`, số vạch bật 2 → 6; màn 6 có `data-strong` |
| TC7 nút và phím | "tiếp →" → màn 2; `ArrowRight` → 3; `ArrowLeft` → 2 |
| TC8 lùi | ở màn 3 "← trước" → màn 2; về màn 1 rồi "← trước" → URL `/` |
| TC9 ✕ | bấm "về trang chủ" → URL `/` |
| TC10 câu hỏi | màn 1 không `data-dim`; màn 2 `data-dim="true"` và màu chữ khác màn 1; màn 7 không còn `card-question` |
| TC11 đổi nền | bấm "đổi nền sáng tối" → `documentElement.dataset.theme` đổi; `reload` → vẫn giữ; ở cả hai nền `card-say` có màu chữ khác màu nền `body` |
| TC12 giảm chuyển động | `emulateMedia({ reducedMotion: "reduce" })`: mọi `[data-part]` và `card-say` có `animationName === "none"`; ở màn 7 `pick-coin` có `transitionDuration` toàn `0s` |
| TC14 đường dẫn sai | `/chu-de/abc/1`, `/chu-de/thue/9`, `/chu-de/thue/x`, `/chu-de/thue/01`, `/chu-de/thue/0`, `/chu-de/thue/1.0` → URL `/` |
| TC15 tới màn 7 | thấy heading "Hôm nay bạn mua gì?"; 4 nút `aria-pressed="false"`; `pick-total` "0đ"; nút phải "xong"; click vào chỗ trống của `card-body` → vẫn `data-screen="7"` |
| TC16–18 | như test unit Task 4 nhưng trên trang thật: 3.000đ → 7.000đ → 12.000đ + "4.380.000đ"; rau → tổng giữ, "thuế 0đ", ghi chú; bỏ cà phê → 9.000đ, "3.285.000đ" |
| TC19 | ở màn 7 chọn 2 món, "← trước" → màn 6; "tiếp →" → 4 nút `aria-pressed="false"`, tổng "0đ" |
| RF1 bấm dồn | ở màn 1 bấm "tiếp →" 10 lần liên tiếp không chờ → `data-screen="7"`; không có `console.error` / `pageerror` |

`e2e/tap-card.mobile.spec.ts` (project mobile, 390×844):
  - **TC13** với từng màn 1 → 7 (màn 7 kiểm cả lúc chưa chọn và lúc chọn đủ 4): `card-body` có `scrollHeight <= clientHeight`; `document.documentElement.scrollWidth <= clientWidth`. Dùng `reducedMotion: "reduce"`.
  - đặt khổ 320×640: từng màn không tràn ngang.
  - **RF4** khổ 360×640, màn 3: nút "tiếp →" nằm trọn trong khung nhìn; cuộn `card-body` tới đáy thì `card-say` nằm trọn trong `card-body`; đang cuộn ở đáy mà bấm "tiếp →" → `card-body.scrollTop === 0`.
  - chạm bằng `page.getByTestId("card-body").tap({ position: { x: 180, y: 300 } })` → sang màn 2.

- [ ] **Step 2:** `npx vitest run tests/cards-done.test.ts tests/tap-card.test.tsx` → FAIL; `npx playwright test e2e/tap-card.spec.ts e2e/tap-card.mobile.spec.ts e2e/card-figures.spec.ts` → FAIL.
- [ ] **Step 3:** Viết `lib/cardsDone.ts`, `TopBar.tsx`, `TapCard.tsx`, route.
- [ ] **Step 4:** Chạy lại các lệnh ở Step 2 → PASS. Nếu TC13 đỏ ở màn 3 hoặc màn 7: co khoảng trống hoặc giới hạn chiều cao hình; **không** cắt chữ, không hạ cỡ câu dưới 20px.
- [ ] **Step 5:** Commit `feat: khung thẻ chạm và đường dẫn /chu-de`.

---

### Task 6: Tấm "nguồn" *(model: sonnet)*

**Files:**
- Create: `components/card/SourceSheet.tsx`, `e2e/tap-card-source.spec.ts`
- Modify: `components/card/TapCard.tsx`, `tests/tap-card.test.tsx`, `app/globals.css`

**Interfaces:**
- Consumes: `Card`, `formatDate`; `useSheetBehavior` (`lib/useSheetBehavior.ts`, tuỳ chọn `restoreFocus`).
- Produces: `export function SourceSheet({ card, onClose, returnFocus }: { card: Card; onClose: () => void; returnFocus: () => HTMLElement | null })`
  - nền mờ: `<div data-testid="source-scrim" class="fixed inset-0 bg-scrim">`, bấm → `onClose`;
  - tấm: `<section role="dialog" aria-modal="true" aria-label={card.sourceTitle} tabIndex={-1}>`, `fixed inset-x-0 bottom-0 max-h-[85%] overflow-y-auto`, viền trên `border-line`, nền `bg-surface`, đệm 8/20/28px; từ 900px: `min-[900px]:left-auto min-[900px]:top-0 min-[900px]:w-[460px] min-[900px]:max-h-none`;
  - trong tấm: nút `aria-label="đóng"` (✕, 44×44) · `<h2>` = `card.sourceTitle` (21px đậm `text-ink-strong`) · mỗi dòng `card.sources` một `<p data-testid="source-line">` (14,5px, `leading-[1.75]`) · `<p data-testid="source-checked">Kiểm lại: {formatDate(card.checkedOn)}</p>`;
  - hiện ra: lớp `sheet-up` (thêm vào `globals.css`: `@keyframes sheet-up { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }`, `.sheet-up { animation: sheet-up 0.25s ease-out backwards; }`, và `animation: none` trong khối giảm chuyển động).
- `TapCard` thêm: nút "nguồn" giữa thanh dưới (13px, `text-muted`, gạch chân, `min-h-[44px]`); đang mở thì lớp chạm, "tiếp →", "← trước", `ArrowRight`, `ArrowLeft` **không** đổi màn; `Escape` → đóng; đóng thì focus về nút "nguồn".

- [ ] **Step 1: Test đỏ.**
  - Thêm vào `tests/tap-card.test.tsx`: bấm "nguồn" → `getByRole("dialog", { name: "Số và luật lấy ở đâu?" })`; `ArrowRight` lúc đang mở → `data-screen` không đổi; `Escape` → dialog mất, `document.activeElement` là nút "nguồn".
  - `e2e/tap-card-source.spec.ts`:
    - **TC20**: bấm "nguồn" → dialog thấy; `source-line` có đúng `card.sources.length` dòng, chữ từng dòng `toEqual(card.sources)` (lấy từ dữ liệu, không gõ cứng); `source-checked` = `Kiểm lại: 18/12/2026` tính bằng `formatDate(card.checkedOn)`; bấm lên nền mờ ở góc trên trái → dialog đóng **và** `data-screen` vẫn 1.
    - **TC21**: ba cách đóng (nút "đóng", bấm `source-scrim`, phím `Escape`) → dialog mất, nút "nguồn" đang focus.
    - mở được ở màn 7; khổ 390×844: tấm không cao quá 85% màn; khổ 1440: tấm rộng 460px sát mép phải.
- [ ] **Step 2:** chạy `npx vitest run tests/tap-card.test.tsx` và `npx playwright test e2e/tap-card-source.spec.ts` → FAIL.
- [ ] **Step 3:** Viết `SourceSheet.tsx`, nối vào `TapCard`, thêm CSS.
- [ ] **Step 4:** Chạy lại + `npx playwright test e2e/tap-card.spec.ts e2e/tap-card.mobile.spec.ts` → PASS (TC13 vẫn xanh sau khi thêm nút "nguồn").
- [ ] **Step 5:** Commit `feat: tấm nguồn của thẻ chạm`.

---

### Task 7: Trang chủ mới *(model: sonnet)*

**Files:**
- Create: `components/home/TopicHome.tsx`, `tests/topic-home.test.tsx`, `e2e/home.spec.ts`, `e2e/home.mobile.spec.ts`
- Modify: `app/page.tsx` (render `<TopicHome topics={topics} />`), `app/layout.tsx:18-21` (metadata)

**Interfaces:**
- Consumes: `topics` (Task 2), `getCardsDone` (Task 5), `TopBar` (Task 5).
- Produces: `export function TopicHome({ topics }: { topics: Topic[] })` — `"use client"`; đọc `getCardsDone()` sau khi mount (lần render đầu coi như chưa xem, để khớp bản server).
  - `<TopBar title="takeiteasy" />`; cột `max-w-[440px] mx-auto px-4 py-6`.
  - `<h1>Những thứ ai cũng cần mà trường ít dạy</h1>`; `<p>Mỗi thẻ vài lần chạm, có hình vẽ, có con số thật.</p>`.
  - Mỗi chủ đề: `<section>` có `<h2>` = `topic.title`; mỗi thẻ một `<Link data-testid="card-link" href={`/chu-de/${topic.id}/${i + 1}`}>` (viền `border-accent`, nền `bg-surface`, đệm 20/16px) chứa: `card.question` · dòng nhỏ `{card.screens.length} lần chạm · khoảng {card.minutes} phút` (đã xem thì nối ` · đã xem ✓`) · chữ `bắt đầu →` (đã xem: `xem lại →`); cuối section `<p>` = `topic.nextNote`.
- Metadata gốc: `title: "takeiteasy — những thứ trường ít dạy"`, `description: "Kiến thức đời sống qua thẻ có hình vẽ, mỗi lần chạm một ý."`.

- [ ] **Step 1: Test đỏ.**
  - `tests/topic-home.test.tsx`: render → heading cấp 1 đúng chữ; link có `href="/chu-de/thue/1"`, chứa "Tháng này bạn có đóng thuế không?", "7 lần chạm · khoảng 1 phút", "bắt đầu →"; có "Thẻ tiếp theo của chủ đề Thuế đang viết."; `queryByText(/sắp viết/)` null; sau `markCardDone("thue-01")` rồi render → `findByText(/đã xem ✓/)` và "xem lại →".
  - `e2e/home.spec.ts`:
    - **TC1**: `/` có heading "Những thứ ai cũng cần mà trường ít dạy", heading "Thuế", `card-link` chứa câu hỏi và "bắt đầu →"; không có chữ "The Subtle Art", không có "sắp viết"; `page` có title "takeiteasy — những thứ trường ít dạy".
    - **TC2**: bấm `card-link` → URL `/chu-de/thue/1`, `card-say` là câu màn 1.
    - **TC3**: vào thẻ, đi tới màn 6, bấm ✕ → `/` vẫn "bắt đầu →"; vào lại, tới màn 7, bấm "xong" → `/` có "đã xem ✓" và "xem lại →"; `reload` → vẫn vậy. Lượt khác: tới màn 7 rồi bấm ✕ → cũng "đã xem ✓".
    - nút đổi nền ở trang chủ đổi `data-theme`.
  - `e2e/home.mobile.spec.ts` — **TC4**: khổ 320×640 và 390×844, `documentElement.scrollWidth <= clientWidth`; `card-link` cao ≥ 44px.
- [ ] **Step 2:** chạy → FAIL.
- [ ] **Step 3:** Viết `TopicHome.tsx`, sửa `app/page.tsx` và metadata.
- [ ] **Step 4:** `npx vitest run tests/topic-home.test.tsx tests/bookshelf.test.tsx` và `npx playwright test e2e/home.spec.ts e2e/home.mobile.spec.ts e2e/sach.spec.ts` → PASS.
- [ ] **Step 5:** Commit `feat: trang chủ mới theo chủ đề`.

---

### Task 8: Smoke, ảnh chụp, giấy tờ, verify *(model: sonnet)*

**Files:**
- Create: `e2e/smoke/card.smoke.ts`
- Modify: `scripts/ui-snap.mjs`, `CLAUDE.md`

- [ ] **Step 1: Smoke** `e2e/smoke/card.smoke.ts` (project desktop của `playwright.smoke.config.ts`, không dùng helper cần dev server):
  1. `"trang chủ → thẻ 1 → màn 7 → xong"`: `/` → bấm `card-link` → bấm "tiếp →" tới `data-screen="7"` → chọn cà phê, xe, bữa trưa → `pick-total` "12.000đ" → "xong" → `/` có "đã xem ✓".
  2. `"không có lỗi đỏ qua trang chủ → thẻ 1"`: cùng lượt đó (kèm mở rồi đóng tấm nguồn), gom `console` kiểu `error` và `pageerror` như `reader.smoke.ts`, chờ `networkidle`, mong `[]`.

  Chạy thử tại máy (cần `npm run dev` đang chạy): `SMOKE_URL=http://localhost:3000 npx playwright test -c playwright.smoke.config.ts e2e/smoke/card.smoke.ts e2e/smoke/reader.smoke.ts` → PASS. Tổng số kịch bản smoke: 11.
- [ ] **Step 2: `scripts/ui-snap.mjs`.** Route mặc định thành: `"/"`, `"/chu-de/thue/1"`, `"/chu-de/thue/1#m6"`, `"/chu-de/thue/1#m7"`, `"/sach"`, hai route `/read/…` cũ. Cờ `m<N>`: sau khi tải, bấm "tiếp →" N − 1 lần; riêng `m7` bấm thêm cả 4 ô món. Sửa dòng chú thích đầu file. Chạy `npm run ui:snap` → có đủ file `home__*`, `chu-de_thue_1__*`, `chu-de_thue_1-m6__*`, `chu-de_thue_1-m7__*`, `sach__*` (4 ảnh mỗi nhóm).
- [ ] **Step 3: `CLAUDE.md`.**
  - Bảng lệnh: dòng `npm run smoke` đổi "9 kịch bản" → "11 kịch bản".
  - Mục Cấu trúc: dòng `app/` ghi `/` (trang chủ theo chủ đề), `/chu-de/[topicId]/[cardIndex]` (thẻ chạm), `/sach` (kệ sách cũ), `/read/…`; thêm dòng `components/card/` — Figure, PickGame, TapCard, SourceSheet, TopBar · `components/home/` — TopicHome · `content/topics/<chủ đề>/` — dữ liệu thẻ chạm · `lib/topics.ts`, `lib/cardsDone.ts` (`tie:cards-done`).
  - Thêm mục `## Thẻ chạm (kiến thức đời sống)`: một câu mô tả hướng mới + 7 quy tắc nội dung chép từ spec mục G + dòng "thêm thẻ = thêm file trong `content/topics/`, test `tests/topics.test.ts` và `e2e/card-figures.spec.ts` tự chạy trên thẻ mới".
  - Không xoá phần mô tả đọc sách.
- [ ] **Step 4:** `npm run verify` → xanh hết (dán số test vitest / e2e vào báo cáo).
- [ ] **Step 5:** Commit `chore: smoke, ui:snap và CLAUDE.md cho thẻ chạm`.

---

## Bảng tiêu chí nghiệm thu → test

| Tiêu chí (spec) | Test |
|---|---|
| 1–3 | `e2e/home.spec.ts` TC1–TC3 |
| 4 | `e2e/home.mobile.spec.ts` |
| 5–12, 14 | `e2e/tap-card.spec.ts` TC5–TC12, TC14 |
| 13 | `e2e/tap-card.mobile.spec.ts` |
| 15–19 | `e2e/tap-card.spec.ts` TC15–TC19 · `tests/pick-game.test.tsx` |
| 20–21 | `e2e/tap-card-source.spec.ts` |
| 22 | `e2e/card-figures.spec.ts` |
| 23 | `tests/topics.test.ts` |
| 24–25 | `e2e/sach.spec.ts` + các spec cũ đã đổi sang `/sach` |
| 26 | Task 8 Step 4; smoke Preview/Production ở trạm ⑥, ⑦ |

## Ngoài plan này (làm ở trạm ⑥–⑦, không phải task con)

- `ui-review`, review cả nhánh (opus), push nhánh → `deploy:wait` → smoke Preview → Minh bấm thử trên điện thoại.
- **Cổng nội dung 8%/10%** (spec mục "Cổng nội dung & rủi ro"): tra lại văn bản trước khi merge, cập nhật `checkedOn` và dòng nguồn 3 trong `card-01.ts` theo lựa chọn của Minh.
