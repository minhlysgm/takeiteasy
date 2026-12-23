import { PAYSLIP_SOURCES } from "../../../lib/payslip";
import type { Card, Figure, FigurePart, Tone } from "../types";

// Hình của thẻ chạm thue-07 (khung 360 rộng, vẽ tay đơn giản; chữ cỡ ≥ 20, cách nét ≥ 6).
// `crop` = hộp bao thật của mọi nét + chữ ở vị trí cuối, chừa ~8 đơn vị mỗi phía.
// Câu chữ là nguyên văn đã duyệt; không sửa khi chưa có duyệt.

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Hộp bo góc. */
const rr = (x: number, y: number, w: number, h: number, r = 8) =>
  `M${x + r} ${y} L${x + w - r} ${y} A${r} ${r} 0 0 1 ${x + w} ${y + r} L${x + w} ${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} L${x + r} ${y + h} A${r} ${r} 0 0 1 ${x} ${y + h - r} L${x} ${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;

/** Đường thẳng có đầu mũi tên ở (x2, y2). */
const arrow = (x1: number, y1: number, x2: number, y2: number) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = (da: number) => `${r1(x2 - 10 * Math.cos(a + da))} ${r1(y2 - 10 * Math.sin(a + da))}`;
  return `M${x1} ${y1} L${x2} ${y2} M${h(0.5)} L${x2} ${y2} L${h(-0.5)}`;
};

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`;

const stroke = (d: string, tone: Tone, at: number): FigurePart => ({ kind: "path", d, tone, at });
const fill = (d: string, tone: Tone, opacity: number, at: number): FigurePart => ({ kind: "fill", d, tone, opacity, at });
const label = (
  text: string,
  x: number,
  y: number,
  tone: Tone,
  at: number,
  o: { size?: number; middle?: boolean; mono?: boolean; strong?: boolean } = {},
): FigurePart => ({
  kind: "text",
  text,
  x,
  y,
  size: o.size ?? 20,
  tone,
  ...(o.middle ? { anchor: "middle" as const } : {}),
  ...(o.mono ? { font: "mono" as const } : {}),
  ...(o.strong ? { weight: 600 as const } : {}),
  at,
  enter: "sweep",
});

// ── 1. Điện thoại (không logo): "+ thưởng Tết", 20.000.000, mũi tên xuống "hụt ~2tr"; bao lì xì bên cạnh ────────────

const fig1: Figure = {
  alt: "Màn hình điện thoại ghi '+ thưởng Tết 20.000.000', mũi tên đi xuống tới chữ 'hụt ~2tr'; bên cạnh là một bao lì xì",
  crop: { y: 14, h: 268 },
  parts: [
    stroke(rr(24, 24, 196, 250, 20), "text", 0),
    stroke("M92 42 L152 42", "text", 0.3),
    label("+ thưởng Tết", 42, 90, "ink", 0.6),
    label("20.000.000", 42, 136, "text", 1.0, { mono: true }),
    stroke(arrow(122, 154, 122, 182), "accent", 1.5),
    label("hụt ~2tr", 122, 226, "accent-strong", 1.9, { middle: true, strong: true }),
    stroke(`${rr(256, 96, 80, 120, 6)} M256 96 L296 134 L336 96`, "ink", 2.4),
    stroke(circle(296, 172, 12), "accent", 2.8),
  ],
};

// ── 2. Hai xấp "lương" và "thưởng" chảy vào một túi "thu nhập chịu thuế" ───────────────────────────────────────────

const fig2: Figure = {
  alt: "Hai ô 'lương' và 'thưởng' ở trên, hai mũi tên cùng đi xuống một túi lớn ghi 'thu nhập chịu thuế'",
  crop: { y: 16, h: 232 },
  parts: [
    stroke(rr(20, 24, 130, 52), "text", 0),
    label("lương", 85, 58, "text", 0.2, { middle: true, strong: true }),
    stroke(rr(210, 24, 130, 52), "text", 0.5),
    label("thưởng", 275, 58, "ink", 0.7, { middle: true, strong: true }),
    stroke(arrow(85, 82, 130, 146), "text", 1.2),
    stroke(arrow(275, 82, 230, 146), "ink", 1.5),
    fill(rr(40, 150, 280, 90, 14), "accent", 0.25, 2.0),
    stroke(rr(40, 150, 280, 90, 14), "accent", 2.0),
    label("thu nhập chịu thuế", 180, 203, "accent-strong", 2.5, { middle: true, strong: true }),
  ],
};

// ── 3. Mười hai cột tháng: T1 cao vọt (lương + thưởng chồng lên), vạch bậc 10tr cắt ngang ─────────────────────────

const bx = (i: number) => 40 + i * 25;
const bar = (i: number) => `M${bx(i)} 250 L${bx(i)} 210 L${bx(i) + 19} 210 L${bx(i) + 19} 250`;

const fig3: Figure = {
  alt: "Mười hai cột tháng: mười một cột thấp đều, riêng cột tháng 1 cao vọt vì lương cộng thưởng chồng lên, vượt vạch ngang 'bậc 10tr'",
  crop: { y: 102, h: 190 },
  parts: [
    stroke("M30 250 L344 250", "text", 0),
    ...Array.from({ length: 11 }, (_, k) => stroke(bar(k + 1), "text", 0.2 + k * 0.1)),
    stroke("M40 250 L40 110 L59 110 L59 250 M40 210 L59 210", "ink", 1.4),
    fill("M40 210 L40 110 L59 110 L59 210 Z", "accent", 0.4, 1.8),
    label("thưởng", 74, 156, "accent-strong", 2.2, { strong: true }),
    stroke("M24 190 L344 190", "ink", 2.6),
    label("bậc 10tr", 250, 176, "ink", 3.0, { middle: true }),
    label("T1", 50, 278, "ink", 3.3, { middle: true, strong: true }),
    label("T12", 324, 278, "text", 3.4, { middle: true }),
  ],
};

// ── Cầu thang hai bậc dùng chung cho màn 4–5: chân y = 250; bậc 1 rộng 120 (10tr), bậc 2 rộng 180 (15tr) ─────────────

const STAIR3 = "M20 250 L20 200 L140 200 L140 160 L320 160 L320 250 Z";

// ── 4. 5tr nhỏ ở bậc 1 ghi 250.000; 25tr tràn sang bậc 2 có dấu "?" ─────────────────────────────────────────────────

const fig4: Figure = {
  alt: "Cầu thang hai bậc: khúc 5tr nhỏ ở bậc đầu ghi 250.000; ngoặc phía trên chỉ 25tr kéo dài sang bậc hai, ghi dấu hỏi",
  crop: { y: 62, h: 196 },
  parts: [
    stroke(STAIR3, "text", 0),
    stroke("M20 126 L20 112 L320 112 L320 126", "ink", 0.4),
    label("25tr = ?", 170, 92, "ink", 0.8, { size: 24, middle: true, mono: true, strong: true }),
    fill("M20 250 L20 200 L80 200 L80 250 Z", "accent", 0.4, 1.4),
    label("5tr", 50, 234, "accent-strong", 1.6, { middle: true, strong: true }),
    label("250.000", 20, 184, "accent-strong", 1.8, { mono: true }),
    label("5%", 110, 234, "text", 2.2, { middle: true }),
    fill("M140 250 L140 160 L320 160 L320 250 Z", "ink", 0.3, 2.4),
    label("10%", 230, 234, "ink", 2.6, { middle: true }),
  ],
};

// ── 5. 10tr × 5% = 500.000; 15tr × 10% = 1.500.000; = 2.000.000; +1.750.000 ──────────────────────────────────────────

const fig5: Figure = {
  alt: "Cầu thang hai bậc: bậc đầu 10tr × 5% = 500.000, bậc hai 15tr × 10% = 1.500.000, cộng lại 2.000.000; dòng nhỏ '+1.750.000'",
  crop: { y: 16, h: 242 },
  parts: [
    stroke(STAIR3, "text", 0),
    fill("M20 250 L20 200 L140 200 L140 250 Z", "accent", 0.35, 0.3),
    label("10tr × 5% = 500.000", 20, 38, "accent-strong", 0.5, { mono: true }),
    fill("M140 250 L140 160 L320 160 L320 250 Z", "ink", 0.35, 1.2),
    label("15tr × 10% = 1.500.000", 20, 76, "ink", 1.4, { mono: true }),
    label("= 2.000.000", 20, 122, "ink", 2.2, { size: 26, mono: true, strong: true }),
    label("+1.750.000", 226, 122, "accent-strong", 2.8, { mono: true, strong: true }),
  ],
};

// ── 6. Thanh "cả năm": 80tr nằm trọn trước mốc 120tr (bậc 5%); 80tr × 5% = 4.000.000 ────────────────────────────────

const fig6: Figure = {
  alt: "Một thanh dài ghi 'cả năm', mốc 120tr ở cuối là hết bậc 5%; phần tô 80tr nằm trọn trước mốc; dòng lớn '80tr × 5% = 4.000.000'",
  crop: { y: 78, h: 204 },
  parts: [
    label("cả năm", 20, 102, "text", 0, { strong: true }),
    stroke(rr(20, 120, 300, 50, 8), "text", 0.3),
    fill("M20 120 L220 120 L220 170 L20 170 Z", "accent", 0.4, 0.9),
    label("80tr", 120, 153, "accent-strong", 1.2, { middle: true, strong: true }),
    label("bậc 5%", 270, 153, "text", 1.6, { middle: true }),
    stroke("M320 170 L320 186", "ink", 2.0),
    label("120tr", 320, 214, "ink", 2.3, { middle: true }),
    label("80tr × 5% = 4.000.000", 20, 268, "ink", 2.8, { size: 22, mono: true, strong: true }),
  ],
};

// ── 7. Hai cột "đã trừ" 4.750.000 và "thuế thật" 4.000.000; phần chênh accent, mũi tên về ví ─────────────────────────

const fig7: Figure = {
  alt: "Hai cột: 'đã trừ 4.750.000' cao hơn 'thuế thật 4.000.000'; phần chênh tô màu ghi 'dư 750.000', mũi tên quay về chiếc ví",
  crop: { y: 68, h: 258 },
  parts: [
    stroke("M30 250 L30 108 L110 108 L110 250 Z", "text", 0),
    fill("M30 250 L30 108 L110 108 L110 250 Z", "ink", 0.2, 0.2),
    fill("M30 108 L110 108 L110 130 L30 130 Z", "accent", 0.55, 0.8),
    stroke("M30 130 L110 130", "accent", 0.8),
    stroke("M160 250 L160 130 L240 130 L240 250 Z", "text", 1.2),
    fill("M160 250 L160 130 L240 130 L240 250 Z", "ink", 0.2, 1.3),
    label("đã trừ", 70, 284, "text", 1.6, { middle: true }),
    label("4.750.000", 70, 312, "text", 1.8, { middle: true, mono: true }),
    label("thuế thật", 200, 284, "text", 2.0, { middle: true }),
    label("4.000.000", 200, 312, "text", 2.2, { middle: true, mono: true }),
    stroke(arrow(116, 119, 256, 119), "accent", 2.6),
    label("dư 750.000", 186, 92, "accent-strong", 2.9, { middle: true, mono: true, strong: true }),
    stroke(`${rr(262, 92, 78, 52, 8)} M262 108 L340 108 ${circle(322, 126, 5)}`, "ink", 3.2),
    label("ví", 301, 174, "ink", 3.5, { middle: true }),
  ],
};

export const card07: Card = {
  id: "thue-07",
  question: "Thưởng Tết có bị trừ thuế không?",
  minutes: 2,
  screens: [
    { kind: "say", figure: fig1, say: "Tháng 1, công ty trả lương kèm thưởng Tết 20 triệu. Mở app ngân hàng thì thấy thưởng hụt mất gần 2 triệu. Thưởng cũng bị trừ thuế à?" },
    { kind: "say", figure: fig2, say: "Đúng vậy. Thưởng Tết cũng là thu nhập từ tiền lương, tiền công, nên chịu thuế thu nhập cá nhân y như lương." },
    { kind: "say", figure: fig3, say: "Thưởng trả tháng nào thì tính vào tháng đó: công ty cộng thưởng với lương rồi mới tính thuế, nên phần tính thuế tháng đó vọt lên bậc cao hơn." },
    { kind: "say", figure: fig4, say: "Ví dụ tháng thường phần tính thuế của bạn là 5 triệu, thuế 250.000đ. Tháng có thưởng 20 triệu, phần tính thuế thành 25 triệu. Thuế bao nhiêu?" },
    { kind: "say", figure: fig5, say: "10 triệu đầu chịu 5% là 500.000đ, 15 triệu sau chịu 10% là 1,5 triệu: thuế 2.000.000đ. Riêng tháng đó bị trừ thêm 1.750.000đ." },
    { kind: "say", figure: fig6, say: "Nhưng thuế thật tính theo cả năm. Cộng cả năm, phần tính thuế là 80 triệu, vẫn trong bậc 5% của năm (tới 120 triệu), nên thuế thật chỉ 4 triệu.", strong: true },
    { kind: "say", figure: fig7, say: "Cả năm công ty đã trừ 4.750.000đ, dư 750.000đ. Hết năm, quyết toán là lấy lại được: ủy quyền thì công ty trả, tự làm thì xin hoàn trên eTax Mobile." },
    {
      kind: "payslip",
      title: "Phiếu lương tháng có thưởng",
      hint: "Gõ lương cộng thưởng vào ô lương. Ô lương đóng bảo hiểm giữ lương thường, vì thưởng Tết thường không tính đóng bảo hiểm.",
    },
  ],
  sourceTitle: "Số và luật lấy ở đâu?",
  sources: [
    ...PAYSLIP_SOURCES,
    "Ví dụ trong bài: tháng thường phần tính thuế 5 triệu → 250.000đ; tháng có thưởng 25 triệu → 10.000.000 × 5% + 15.000.000 × 10% = 2.000.000đ. Cả năm: 11 × 250.000 + 2.000.000 = 4.750.000đ đã trừ; thuế thật 80.000.000 × 5% = 4.000.000đ; dư 750.000đ.",
    "Thưởng bằng tiền là thu nhập từ tiền lương, tiền công, chịu thuế: Điều 3 khoản 2, Luật Thuế thu nhập cá nhân số 109/2025/QH15; Điều 8 khoản 2 điểm i, Nghị định số 253/2026/NĐ-CP. Thưởng kèm danh hiệu thi đua, giải thưởng nhà nước, sáng chế… không tính thuế (Điều 8 khoản 4 điểm a).",
    "Thu nhập tính theo lúc trả; công ty khấu trừ hằng tháng theo biểu lũy tiến (hợp đồng lao động từ 3 tháng; dưới 3 tháng thì trừ 10%): Điều 8 khoản 3, Luật số 109/2025/QH15; Điều 46 khoản 3, Điều 50 khoản 1 và khoản 2, Nghị định số 253/2026/NĐ-CP.",
    "Biểu theo năm: bậc 1 đến 120 triệu/năm (10 triệu/tháng) chịu 5%: Điều 9 khoản 2, Luật số 109/2025/QH15. Kỳ tính thuế theo năm dương lịch: Điều 66 khoản 1 điểm a, Nghị định số 253/2026/NĐ-CP.",
    "Quyết toán và nộp dư: ủy quyền thì công ty quyết toán và trả lại người lao động thuế nộp thừa; tự quyết toán thì đề nghị hoàn: Điều 51, Nghị định số 253/2026/NĐ-CP; Điều 42 khoản 2 điểm đ, Thông tư số 89/2026/TT-BTC.",
    "Lương đóng bảo hiểm chỉ gồm khoản trả thường xuyên, ổn định mỗi kỳ lương, nên thưởng Tết thường không tính: Điều 31 khoản 1 điểm b, Luật Bảo hiểm xã hội số 41/2024/QH15; Điều 7 khoản 1 điểm c, Nghị định số 158/2025/NĐ-CP.",
  ],
  checkedOn: "2026-12-23",
};
