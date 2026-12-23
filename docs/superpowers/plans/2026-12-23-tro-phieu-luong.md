# Trò "Phiếu lương của bạn" · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thẻ chạm có kiểu màn trò mới `payslip`: người đọc gõ lương của mình, ra tờ phiếu lương ước tính (BHXH, BHYT, BHTN, thuế 5 bậc, về tay); có trang thử `/thu/phieu-luong` (dev + Preview, 404 ở Production).

**Architecture:** Hàm thuần `lib/payslip.ts` (hằng số luật + dòng nguồn, tính phiếu) không nhập nội dung; component client `components/card/PayslipGame.tsx` dùng hàm đó; `TapCard` chọn component theo `screen.kind`. Trang thử là route server tự gọi `notFound()` khi `VERCEL_ENV === "production"`.

**Tech Stack:** Next.js 16 App Router · React 19 · Tailwind 3 · TypeScript · vitest · Playwright.

**Spec:** `docs/superpowers/specs/2026-12-23-tro-phieu-luong-design.md` (tiêu chí 1–10). Mockup: https://claude.ai/artifact/Y4pDdTWgWSywbtbqbLf2UJ

## Global Constraints

- Màu chỉ dùng token `lib/theme.css` (qua class Tailwind `bg-surface`, `text-bright`, `text-muted`, `text-accent-strong`, `text-ink`, `border-line`…); hỗ trợ sáng/tối; animation có `motion-reduce`.
- Component phía trình duyệt **không nhập `lib/topics`** (luật lint có sẵn).
- Hằng số (áp từ 01/01/2027): giảm trừ bản thân 15.500.000; người phụ thuộc 6.200.000; trần BHXH + BHYT 50.600.000 (20 × lương cơ sở 2.530.000); trần BHTN 114.000.000 (20 × lương tối thiểu vùng I 5.700.000); tỷ lệ người lao động BHXH 8%, BHYT 1,5%, BHTN 1%; biểu tháng 5 bậc: tới 10 tr 5% · trên 10–30 tr 10% · trên 30–60 tr 20% · trên 60–100 tr 30% · trên 100 tr 35%.
- Làm tròn **từng dòng** về đồng (`Math.round`); về tay = gross − (bhxh + bhyt + bhtn) − thuế; thu nhập tính thuế = max(0, gross − bảo hiểm − 15.500.000 − 6.200.000 × người phụ thuộc).
- Chữ trên web (đúng nguyên văn): tiêu đề "Phiếu lương của bạn"; nhãn "Lương gross (trên hợp đồng), đồng/tháng", "Lương đóng bảo hiểm, đồng/tháng", "Người phụ thuộc (con, cha mẹ… đã đăng ký)"; nhắc "đang bằng lương gross — công ty ghi khác thì sửa ở đây"; nút "↺ cho bằng lương gross"; đầu phiếu "phiếu lương tháng này" (chữ tay); dòng "Lương gross", "− BHXH 8%", "− BHYT 1,5%", "− BHTN 1%", "− Thuế TNCN", "Về tay"; dòng nhỏ "Phần tính thuế: {gross} − bảo hiểm {bh} − giảm trừ {gt} = {tntt} → thuế cao nhất {x}%" hoặc "… → chưa tới mức chịu thuế"; nhắc trần "BHXH, BHYT chỉ tính tới 50,6 triệu (trần đóng), phần trên không trừ bảo hiểm."; nhắc "Lương đóng bảo hiểm thường không cao hơn lương gross."; chân "Ước tính theo luật kiểm ngày {checkedOn}, vùng I; chưa gồm thưởng và các khoản không chịu thuế. Số bạn gõ chỉ tính trên máy, không lưu, không gửi đi đâu."
- Số gõ không lưu localStorage, không gửi mạng.
- Commit nhỏ, `git add <file>…` (cấm `-A`/`.`), message `feat:`/`test:`/`chore:`, không dòng ghi công.

## Review Focus

1. Dán "20,000,000 đ" hoặc "25tr.000" → ô chỉ giữ chữ số, phiếu không NaN. (Task 3 e2e.)
2. Số rất lớn (10 chữ số, 9.999.999.999) ở 390px → không tràn ngang, phiếu vẫn đọc được. (Task 3 e2e.)
3. Lương đóng bảo hiểm > gross → vẫn tính, hiện dòng nhắc. (Task 1 unit + Task 3 e2e.)
4. Gõ liền "35000000" vào ô đã xoá trắng → ô hiện "35.000.000" (con trỏ không nhảy làm lộn chữ số). (Task 3 e2e.)
5. Nút − ở 0 và + ở 9 → không ra âm / quá 9, nút bị `disabled`. (Task 3 e2e.)

---

### Task 1: `lib/payslip.ts` — hằng số luật + tính phiếu

**Model:** sonnet.

**Files:**
- Create: `lib/payslip.ts`, `tests/payslip.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export interface PayslipInput { gross: number; base: number; dependents: number }
  export interface Payslip { bhxh: number; bhyt: number; bhtn: number; insurance: number; deduction: number;
    taxable: number; tax: number; net: number; topRate: number /* 0 khi không chịu thuế, else 5|10|20|30|35 */;
    capped: boolean /* base > trần BHXH */; baseAboveGross: boolean }
  export function computePayslip(input: PayslipInput): Payslip
  export const PAYSLIP_CHECKED_ON: string            // "2026-12-23"
  export const PAYSLIP_SOURCES: readonly string[]    // mỗi hằng số một dòng nguồn "Điều …, văn bản số …"
  export function digitsOnly(text: string): number   // bỏ ký tự không phải số, tối đa 10 chữ số, rỗng = 0
  ```

- [ ] **Step 1: Đọc văn bản gốc mức giảm trừ người phụ thuộc** — mở NQ 110/2025/UBTVQH15 (https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/nq110cuaubtvqh.pdf, bản scan: OCR rồi nhìn ảnh trang) và Luật 109/2025/QH15 Điều 10 khoản 1 điểm b. Ghi câu trích + kết luận vào cuối `docs/content/gross-net/gross-net-01-luat-goc.md` (mục mới "Bổ sung cho trò phiếu lương"). Lệch 6.200.000 → dừng, báo controller (không tự đổi số).
- [ ] **Step 2: Test hỏng** — `tests/payslip.test.ts`, `describe("computePayslip")`:
  - gross 20.000.000, base 20.000.000, 0 → bhxh 1.600.000, bhyt 300.000, bhtn 200.000, tax 120.000, net 17.780.000, topRate 5.
  - base 6.000.000 (gross 20 tr) → insurance 630.000, tax 193.500, net 19.176.500.
  - gross 30 tr, 1 người phụ thuộc → deduction 21.700.000, tax 257.500, net 26.592.500.
  - gross 60 tr → bhxh 4.048.000, bhyt 759.000, bhtn 600.000, capped true, tax 4.318.600, net 50.274.400, topRate 20.
  - gross 15 tr → tax 0, taxable 0, topRate 0.
  - ranh bậc (base 0, 0 người phụ thuộc): gross 25.500.000 · 45.500.000 · 75.500.000 · 115.500.000 → taxable 10 · 30 · 60 · 100 triệu, tax 500.000 · 2.500.000 · 8.500.000 · 20.500.000, topRate 5 · 10 · 20 · 30; gross 115.500.001 → topRate 35.
  - base 25 tr > gross 20 tr → baseAboveGross true, net = 20 tr − 2.625.000 − thuế.
  - gross 0 → mọi số 0, không NaN.
  - `digitsOnly("20,000,000 đ")` = 20000000; `digitsOnly("25tr.000")` = 25000; `digitsOnly("")` = 0; `digitsOnly("12345678901234")` = 1234567890.
  - `PAYSLIP_SOURCES` có ≥ 6 dòng, mỗi dòng chứa "Điều"; `PAYSLIP_CHECKED_ON` khớp `/^\d{4}-\d{2}-\d{2}$/`.
  Chạy `npx vitest run tests/payslip.test.ts` → FAIL (chưa có file).
- [ ] **Step 3: Viết `lib/payslip.ts`** — hằng số theo Global Constraints, mỗi hằng số một chú thích nguồn; `PAYSLIP_SOURCES` lấy từ dòng nguồn đã có trong `docs/content/gross-net/gross-net-01-luat-goc.md` (BHXH 8% Luật 41/2024 Điều 33; BHYT NĐ 188/2025 Điều 6 + Luật BHYT Điều 13; BHTN NĐ 374/2025 Điều 4; trần Luật BHXH Điều 31 khoản 1 điểm đ + NĐ 161/2026; trần BHTN Luật Việc làm 74/2025 Điều 34 khoản 2 + NĐ 399/2026; giảm trừ Luật 109/2025 Điều 10 + NQ 110/2025; biểu thuế Luật 109/2025 Điều 9 khoản 2; trừ bảo hiểm trước thuế Luật 109/2025 Điều 8 khoản 2). Không nhập gì từ `content/`.
- [ ] **Step 4:** `npx vitest run tests/payslip.test.ts` → PASS; `npm run lint` sạch.
- [ ] **Step 5: Commit** — `git add lib/payslip.ts tests/payslip.test.ts docs/content/gross-net/gross-net-01-luat-goc.md` → `feat: hàm tính phiếu lương`.

---

### Task 2: Kiểu màn `payslip` trong dữ liệu + luật nội dung

**Model:** sonnet.

**Files:**
- Modify: `content/topics/types.ts`, `tests/topics.test.ts`

**Interfaces:**
- Consumes: `PAYSLIP_SOURCES` (Task 1).
- Produces:
  ```ts
  export interface PayslipScreen { kind: "payslip"; title: string; hint: string }
  export type Screen = SayScreen | PickScreen | PayslipScreen
  // Card.rate thành tuỳ chọn: rate?: number — bắt buộc khi thẻ có màn "pick"
  ```

- [ ] **Step 1: Test hỏng** — trong `tests/topics.test.ts`, thêm vào `cardProblems`: màn `pick` mà `c.rate` không có → lỗi "`… pick cần rate`"; màn `payslip` → mỗi dòng `PAYSLIP_SOURCES` phải có trong `c.sources` (thiếu → lỗi "`… thiếu nguồn: <dòng>`"); `title` rỗng → lỗi. Thêm `describe("cardProblems với màn payslip")`: thẻ mẫu (dựng trong test, không đăng ký) có màn payslip + đủ nguồn → `[]`; bỏ một dòng nguồn → đúng một lỗi "thiếu nguồn"; thẻ có pick mà xoá `rate` → lỗi "pick cần rate". Chạy `npx vitest run tests/topics.test.ts` → FAIL (type chưa có).
- [ ] **Step 2: Sửa `content/topics/types.ts`** theo Interfaces; `npx tsc --noEmit` chỉ đỏ ở nơi dùng `screen.title`/`screen.items` nếu có — `TapCard.tsx` sẽ nhánh `payslip` ở Task 3, ở task này cho `TapCard` render `null` với `payslip` (một dòng) để type-check xanh.
- [ ] **Step 3:** `npx vitest run` + `npx tsc --noEmit` + `npm run lint` xanh.
- [ ] **Step 4: Commit** — `feat: kiểu màn trò phiếu lương trong thẻ chạm`.

---

### Task 3: `PayslipGame` + gắn vào `TapCard` + trang thử + e2e

**Model:** opus (UI, nhiều file, ô nhập định dạng số).

**Files:**
- Create: `components/card/PayslipGame.tsx`, `app/thu/phieu-luong/page.tsx`, `lib/trial.ts`, `tests/trial.test.ts`, `e2e/payslip.spec.ts`
- Modify: `components/card/TapCard.tsx`

**Interfaces:**
- Consumes: `computePayslip`, `digitsOnly`, `PAYSLIP_CHECKED_ON` (Task 1); `PayslipScreen` (Task 2).
- Produces:
  ```ts
  export function PayslipGame(props: { screen: PayslipScreen; settling?: boolean; titleRef?: Ref<HTMLHeadingElement> }): JSX.Element
  export function trialPagesEnabled(vercelEnv: string | undefined): boolean   // lib/trial.ts — false chỉ khi "production"
  ```

- [ ] **Step 1: Test hỏng**
  - `tests/trial.test.ts`: `trialPagesEnabled("production")` false; `"preview"`, `"development"`, `undefined` true.
  - `e2e/payslip.spec.ts` trên `/thu/phieu-luong` (định vị theo nhãn `getByLabel`, phiếu theo `data-testid`: `slip-bhxh`, `slip-bhyt`, `slip-bhtn`, `slip-tax`, `slip-net`, `slip-taxline`, `slip-cap`, `slip-above`):
    - TC1 mặc định: tiêu đề "Phiếu lương của bạn"; ô gross "20.000.000", ô bảo hiểm "20.000.000", người phụ thuộc "0"; phiếu 1.600.000 · 300.000 · 200.000 · 120.000 · 17.780.000.
    - TC2 ô bảo hiểm gõ 6000000 → 630.000 tổng (480.000/90.000/60.000), thuế 193.500, về tay 19.176.500; nút "↺ cho bằng lương gross" → về 17.780.000 và nút biến mất.
    - TC3 gross 30000000, bấm "+" một lần → thuế 257.500, về tay 26.592.500.
    - TC4 gross 60000000 → 4.048.000 · 759.000 · 600.000, `slip-cap` hiện, thuế 4.318.600, về tay 50.274.400.
    - TC5 gross 15000000 → thuế 0, `slip-taxline` chứa "chưa tới mức chịu thuế".
    - TC6 dán "25tr.000" vào gross → ô "25.000"; xoá trắng → phiếu toàn "0", không có "NaN" trong trang.
    - TC7 gõ số ở cả ba ô → không có request mạng mới (theo dõi `page.on("request")` sau khi trang tải xong) và `localStorage.length` không đổi.
    - TC8 390px, sáng và tối (`localStorage` theme theo cách `e2e/` hiện dùng): `scrollWidth <= clientWidth`; ô nhập và nút −/+ cao ≥ 44; mọi chữ trong trò có `font-size` tính ra ≥ 12.5px; phiếu có `aria-live="polite"`.
    - Review Focus: gõ liền "35000000" sau khi xoá trắng → "35.000.000"; "9999999999" ở 390px không tràn ngang; bảo hiểm 25000000 > gross → `slip-above` hiện; − ở 0 và + ở 9 `disabled`.
  - Chạy `npx vitest run tests/trial.test.ts` và `npx playwright test e2e/payslip.spec.ts` → FAIL.
- [ ] **Step 2: Viết `PayslipGame`** theo mockup (h1 21px như `PickGame`, ô nhập `inputMode="numeric"` hiện số có dấu chấm, phiếu viền `border-text` nền `bg-surface`, đầu phiếu chữ tay `font-hand` màu `text-ink`, "Về tay" 30px `text-accent-strong`, bảng số `tabular-nums`). State: `gross`, `base`, `linked` (base theo gross tới khi người đọc sửa ô bảo hiểm), `dependents` (0–9). `settling` true → bỏ qua thao tác như `PickGame`. Câu chữ đúng Global Constraints; ngày lấy `PAYSLIP_CHECKED_ON` hiện dạng dd/mm/yyyy (`lib/format.ts` có sẵn thì dùng).
- [ ] **Step 3: `TapCard.tsx`** — nhánh `payslip` render `PayslipGame` (thay chỗ render `null` của Task 2); focus tiêu đề khi vào màn áp cho cả `pick` lẫn `payslip`; dòng sr-only "màn {at}/{last}" dùng `screen.title` cho cả hai.
- [ ] **Step 4: Trang thử** — `lib/trial.ts`; `app/thu/phieu-luong/page.tsx` (server): `if (!trialPagesEnabled(process.env.VERCEL_ENV)) notFound()`; `export const metadata = { robots: { index: false } }`; khung giữa màn rộng tối đa 440px như trang bài, render `<PayslipGame screen={{ kind: "payslip", title: "Phiếu lương của bạn", hint: "Gõ lương của bạn vào, rồi đặt phiếu này cạnh phiếu lương thật mà so từng dòng." }} />`.
- [ ] **Step 5:** `npx vitest run tests/trial.test.ts`, `npx playwright test e2e/payslip.spec.ts` → PASS; rồi `npm run verify` xanh.
- [ ] **Step 6: Commit** — `feat: trò phiếu lương và trang thử`. Ghi vào Backlog của `docs/workflow/STATE.md` một dòng: "[S] Xoá trang thử `/thu/phieu-luong` + `lib/trial.ts` khi bài gross-net-03 lên web" (commit cùng).

---

**Tiêu chí 9 (404 ở Production)** không chạy được trong e2e local: unit `tests/trial.test.ts` lo phần logic; ở ⑥ kiểm `curl -s -o /dev/null -w '%{http_code}' <URL Preview>/thu/phieu-luong` = 200, ở ⑦ sau smoke Production kiểm `https://takeiteasy-navy.vercel.app/thu/phieu-luong` = 404.
