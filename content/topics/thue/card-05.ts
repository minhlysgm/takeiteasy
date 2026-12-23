import { PAYSLIP_SOURCES } from "../../../lib/payslip";
import type { Card, Figure, FigurePart, Tone } from "../types";

// Hình của thẻ chạm thue-05 (khung 360 rộng, vẽ tay đơn giản; chữ cỡ ≥ 20, cách nét ≥ 6).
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

/** Dấu ✓ vẽ bằng nét, (x, y) = điểm bắt đầu bên trái. */
const tick = (x: number, y: number) => `M${x} ${y} L${x + 7} ${y + 8} L${x + 20} ${y - 10}`;

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`;

/** Người que: đầu tròn ở (x, y), cao ~96. */
const person = (x: number, y: number) =>
  `${circle(x, y, 16)} M${x} ${y + 16} L${x} ${y + 60} M${x} ${y + 30} L${x - 24} ${y + 50} M${x} ${y + 30} L${x + 24} ${y + 50} M${x} ${y + 60} L${x - 18} ${y + 96} M${x} ${y + 60} L${x + 18} ${y + 96}`;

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

// Cầu thang năm bậc dùng chung cho màn 3–7: chân ở y = 260, mỗi bậc cao thêm 24, rộng 64.
const STAIR = "M20 260 L20 236 L84 236 L84 212 L148 212 L148 188 L212 188 L212 164 L276 164 L276 140 L340 140 L340 260 Z";
const stair = (at: number): FigurePart => stroke(STAIR, "text", at);
const stepFill = (i: number, h: number | undefined, w: number | undefined, tone: Tone, opacity: number, at: number): FigurePart => {
  const x = 20 + i * 64;
  const top = 260 - (i + 1) * 24;
  return fill(`M${x} 260 L${x} ${h ?? top} L${x + (w ?? 64)} ${h ?? top} L${x + (w ?? 64)} 260 Z`, tone, opacity, at);
};

// ── 1. Hai người: một người nhắc "nhảy bậc thuế!", mũi tên lương lên ────────────────────────────────────────────

const fig1: Figure = {
  alt: "Hai người đứng cạnh nhau: người bên phải nói 'nhảy bậc thuế!', bên trái là mũi tên đi lên ghi 'lương +'",
  crop: { y: 6, h: 272 },
  parts: [
    stroke(person(60, 130), "text", 0),
    stroke(arrow(130, 226, 130, 110), "accent", 0.6),
    label("lương +", 130, 256, "accent-strong", 0.9, { middle: true, strong: true }),
    stroke(person(300, 130), "text", 1.2),
    stroke(`${rr(100, 14, 240, 52, 10)} M286 66 L298 104 L310 66`, "ink", 1.7),
    label("nhảy bậc thuế!", 220, 48, "ink", 2, { middle: true }),
  ],
};

// ── 2. Thanh lương cắt bỏ bảo hiểm và 15,5 triệu, phần còn lại là "phần tính thuế" ───────────────────────────────

const fig2: Figure = {
  alt: "Thanh lương; bên dưới thanh được cắt thành ba khúc: bảo hiểm và 15,5 triệu bị bỏ đi, khúc còn lại là phần tính thuế",
  crop: { y: 12, h: 242 },
  parts: [
    stroke(rr(20, 24, 320, 48, 8), "text", 0),
    label("lương", 180, 56, "ink", 0.2, { middle: true, strong: true }),
    stroke(arrow(180, 76, 180, 104), "ink", 0.6),
    fill("M20 112 L130 112 L130 160 L20 160 Z M130 112 L255 112 L255 160 L130 160 Z", "ink", 0.18, 1.0),
    stroke("M20 112 L340 112 L340 160 L20 160 Z M130 112 L130 160 M255 112 L255 160", "text", 1.0),
    label("bảo hiểm", 75, 144, "text", 1.3, { middle: true }),
    label("15,5 triệu", 192, 144, "text", 1.6, { middle: true }),
    fill("M255 112 L340 112 L340 160 L255 160 Z", "accent", 0.35, 2.1),
    stroke("M255 112 L340 112 L340 160 L255 160 Z", "accent", 2.1),
    stroke("M297 160 L297 170", "accent", 2.4),
    label("phần", 297, 210, "accent-strong", 2.6, { middle: true, strong: true }),
    label("tính thuế", 297, 238, "accent-strong", 2.8, { middle: true, strong: true }),
  ],
};

// ── 3. Cầu thang năm bậc: 5% · 10% · 20% · 30% · 35% ─────────────────────────────────────────────────────────────

const pct = ["5%", "10%", "20%", "30%", "35%"];
const marks = ["10tr", "30tr", "60tr", "100tr"];

const fig3: Figure = {
  alt: "Cầu thang năm bậc đi lên, mỗi bậc ghi một mức thuế: 5%, 10%, 20%, 30%, 35%; dưới chân các mốc 10tr, 30tr, 60tr, 100tr",
  crop: { y: 96, h: 222 },
  parts: [
    stair(0),
    ...pct.map((p, i) => label(p, 52 + i * 64, 220 - i * 24, "accent-strong", 0.6 + i * 0.4, { middle: true, strong: true, size: 22 })),
    stroke("M84 260 L84 270 M148 260 L148 270 M212 260 L212 270 M276 260 L276 270", "text", 2.6),
    ...marks.map((m, i) => label(m, 84 + i * 64, 302, "text", 2.8 + i * 0.2, { middle: true })),
  ],
};

// ── 4. 10 triệu × 5% = 500.000; mẩu nhô sang bậc 2 có dấu hỏi ────────────────────────────────────────────────────

const fig4: Figure = {
  alt: "Cầu thang năm bậc: bậc đầu tô kín, ghi 10 triệu × 5% = 500.000; một mẩu nhỏ nhô sang bậc hai có dấu hỏi",
  crop: { y: 20, h: 248 },
  parts: [
    stair(0),
    label("10 triệu × 5%", 20, 54, "accent-strong", 0.3, { size: 24, mono: true }),
    label("= 500.000", 20, 92, "accent-strong", 0.7, { size: 24, mono: true, strong: true }),
    stepFill(0, undefined, undefined, "accent", 0.35, 1.1),
    stepFill(1, undefined, 20, "ink", 0.5, 1.7),
    label("?", 94, 194, "ink", 2.1, { middle: true, size: 32, strong: true }),
  ],
};

// ── 5. 500.000 + 100.000 = 600.000 ────────────────────────────────────────────────────────────────────────────────

const fig5: Figure = {
  alt: "Cầu thang năm bậc: bậc đầu 10tr × 5% = 500.000, mẩu bậc hai 1tr × 10% = 100.000, cộng lại 600.000",
  crop: { y: 16, h: 252 },
  parts: [
    stair(0),
    stepFill(0, undefined, undefined, "accent", 0.35, 0.3),
    label("10tr × 5% = 500.000", 20, 38, "accent-strong", 0.5, { mono: true }),
    stepFill(1, undefined, 20, "ink", 0.5, 1.2),
    label("1tr × 10% = 100.000", 20, 74, "ink", 1.4, { mono: true }),
    label("tổng 600.000", 20, 118, "ink", 2.2, { size: 26, mono: true, strong: true }),
  ],
};

// ── 6. Hai cột: "cả lương × 10%" bị gạch; "từng bậc" có dấu ✓ ─────────────────────────────────────────────────────

const fig6: Figure = {
  alt: "Hai cột so sánh: bên trái 'cả lương × 10%' bị gạch bỏ; bên phải 'từng bậc' có hình bậc thang và dấu tích",
  crop: { y: 30, h: 168 },
  parts: [
    label("cả lương", 92, 62, "text", 0, { middle: true }),
    label("× 10%", 92, 94, "text", 0.2, { middle: true }),
    stroke("M68 124 L116 172 M116 124 L68 172", "ink", 0.7),
    stroke("M180 40 L180 188", "text", 1.2),
    label("từng bậc", 268, 62, "text", 1.5, { middle: true, strong: true }),
    stroke("M200 144 L200 128 L230 128 L230 114 L260 114 L260 100 L290 100 L290 86 L340 86", "ink", 1.8),
    stroke(tick(258, 170), "accent", 2.4),
  ],
};

// ── 7. Phần tính thuế 20 triệu: 500.000 + 1.000.000 = 1.500.000, bằng 7,5% ────────────────────────────────────────

const fig7: Figure = {
  alt: "Cầu thang năm bậc: bậc đầu đầy ghi 500.000, bậc hai đầy ghi 1.000.000, cộng lại 1.500.000, bằng 7,5%",
  crop: { y: 16, h: 252 },
  parts: [
    stair(0),
    stepFill(0, undefined, undefined, "accent", 0.35, 0.3),
    label("bậc 1: 500.000", 20, 38, "accent-strong", 0.5, { mono: true }),
    stepFill(1, undefined, undefined, "ink", 0.35, 1.1),
    label("bậc 2: 1.000.000", 20, 74, "ink", 1.3, { mono: true }),
    label("= 1.500.000 · 7,5%", 20, 118, "ink", 2.1, { size: 24, mono: true, strong: true }),
  ],
};

export const card05: Card = {
  id: "thue-05",
  question: "Tăng lương mà nhảy bậc thuế, có bị lỗ không?",
  minutes: 2,
  screens: [
    {
      kind: "say",
      figure: fig1,
      say: 'Sếp vừa tăng lương cho bạn. Đồng nghiệp nhắc: "Coi chừng nhảy bậc thuế, về tay còn ít hơn đó." Có đúng vậy không?',
    },
    {
      kind: "say",
      figure: fig2,
      say: 'Thuế lương không tính trên cả lương, mà trên "phần tính thuế": lương trừ tiền bảo hiểm, trừ thêm 15,5 triệu giảm trừ bản thân, chưa kể người phụ thuộc.',
    },
    {
      kind: "say",
      figure: fig3,
      say: "Phần tính thuế được cắt thành từng bậc: 10 triệu đầu chịu 5%, tới 30 triệu chịu 10%, tới 60 triệu 20%, tới 100 triệu 30%, trên nữa 35%.",
    },
    {
      kind: "say",
      figure: fig4,
      say: "Phần tính thuế 10 triệu thì thuế là 500.000đ. Lên 11 triệu thì sao, cả 11 triệu bị tính 10%, tức là 1,1 triệu?",
    },
    {
      kind: "say",
      figure: fig5,
      say: "Không. Chỉ 1 triệu vượt bậc mới bị 10%: thuế là 500.000đ + 100.000đ = 600.000đ. Phần tính thuế tăng 1 triệu, về tay vẫn thêm 900.000đ.",
    },
    {
      kind: "say",
      figure: fig6,
      say: 'Đó là "lũy tiến từng phần": nhảy bậc không bao giờ làm về tay ít đi. Thuế cao nhất 10% khác hẳn bị trừ 10% cả lương.',
      strong: true,
    },
    {
      kind: "say",
      figure: fig7,
      say: "Phần tính thuế 20 triệu: 10 triệu đầu 500.000đ, 10 triệu sau 1 triệu, cộng 1,5 triệu thuế, chỉ bằng 7,5% chứ không phải 10%. Lương của bạn thì sao?",
    },
    {
      kind: "payslip",
      title: "Phiếu lương của bạn",
      hint: "Gõ lương của bạn vào. Dòng nhỏ dưới phiếu cho biết phần tính thuế và bậc cao nhất bạn chạm tới.",
    },
  ],
  sourceTitle: "Số và luật lấy ở đâu?",
  sources: [
    ...PAYSLIP_SOURCES,
    "Ví dụ trong bài: phần tính thuế 10 triệu → 10.000.000 × 5% = 500.000đ; 11 triệu → 500.000 + 1.000.000 × 10% = 600.000đ; 20 triệu → 500.000 + 10.000.000 × 10% = 1.500.000đ, bằng 7,5%.",
    "Cách tính từng bậc: Điều 46 khoản 1, Nghị định số 253/2026/NĐ-CP (số thuế tính theo từng bậc = phần thu nhập tính thuế của bậc × thuế suất của bậc đó, rồi cộng các bậc).",
    '"Phần tính thuế" là thu nhập tính thuế: Điều 8 khoản 2, Luật Thuế thu nhập cá nhân số 109/2025/QH15. Ngoài bảo hiểm và giảm trừ bản thân còn được trừ 6,2 triệu mỗi người phụ thuộc (Điều 10 khoản 1 điểm b) và một số khoản khác (Điều 11).',
    "Công ty trừ thuế lương hằng tháng theo biểu này (hợp đồng lao động từ 3 tháng): Điều 50 khoản 2, Nghị định số 253/2026/NĐ-CP.",
  ],
  checkedOn: "2026-12-23",
};
