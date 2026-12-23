import { PAYSLIP_SOURCES } from "../../../lib/payslip";
import type { Card, Figure, FigurePart, Tone } from "../types";

// Hình của thẻ chạm gross-net-03 (khung 360 rộng, vẽ tay đơn giản; chữ cỡ ≥ 20, cách nét ≥ 6).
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

const stroke = (d: string, tone: Tone, at: number): FigurePart => ({ kind: "path", d, tone, at });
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

// ── 1. Điện thoại báo +17.780.000đ, bên cạnh tờ hợp đồng 20.000.000 ─────────────────────────────────────────────

const fig1: Figure = {
  alt: "Điện thoại báo tiền về tài khoản 17.780.000 đồng, bên cạnh tờ hợp đồng ghi 20.000.000",
  crop: { y: 4, h: 252 },
  parts: [
    stroke(rr(6, 12, 180, 236, 18), "text", 0),
    stroke("M76 28 L116 28", "text", 0.2),
    label("ngân hàng", 96, 176, "text", 0.5, { middle: true }),
    {
      kind: "group",
      enter: "fall",
      at: 0.8,
      parts: [
        { kind: "path", d: rr(14, 70, 164, 54, 8), tone: "accent", bg: true },
        { kind: "text", text: "+17.780.000đ", x: 96, y: 105, size: 20, tone: "accent-strong", anchor: "middle", font: "mono", weight: 600 },
      ],
    },
    stroke("M206 40 L322 40 L350 68 L350 230 L206 230 Z M322 40 L322 68 L350 68", "text", 1.4),
    label("hợp đồng", 278, 108, "text", 1.7, { middle: true }),
    label("20.000.000", 278, 166, "ink", 2, { middle: true, mono: true, strong: true }),
  ],
};

// ── 2. Tờ phiếu lương: ba dòng được khoanh lần lượt ──────────────────────────────────────────────────────────

const fig2: Figure = {
  alt: "Tờ phiếu lương có ba dòng: lương gross 20.000.000, bảo hiểm trừ 2.100.000, thuế trừ 120.000",
  crop: { y: 2, h: 256 },
  parts: [
    stroke("M24 10 L336 10 L336 250 L24 250 Z", "text", 0),
    label("phiếu lương", 180, 42, "text", 0.2, { middle: true, size: 22 }),
    stroke("M40 56 L320 56", "text", 0.4),
    label("lương gross", 46, 108, "text", 0.6),
    label("20.000.000", 196, 108, "ink", 0.7, { mono: true }),
    stroke(rr(32, 76, 296, 48, 8), "accent", 0.8),
    label("bảo hiểm", 46, 164, "text", 1.3),
    label("−2.100.000", 196, 164, "ink", 1.4, { mono: true }),
    stroke(rr(32, 132, 296, 48, 8), "accent", 1.5),
    label("thuế", 46, 220, "text", 2),
    label("−120.000", 196, 220, "ink", 2.1, { mono: true }),
    stroke(rr(32, 188, 296, 48, 8), "accent", 2.2),
  ],
};

// ── 3. 20.000.000 × 10,5% = 2.100.000, tách 8% + 1,5% + 1% ──────────────────────────────────────────────────

const box3 = (x: number, pct: string, name: string, at: number): FigurePart[] => [
  stroke(rr(x, 140, 104, 88, 8), "text", at),
  label(pct, x + 52, 182, "accent-strong", at + 0.2, { middle: true, size: 26, strong: true }),
  label(name, x + 52, 214, "text", at + 0.3, { middle: true }),
];

const fig3: Figure = {
  alt: "20.000.000 nhân 10,5% bằng 2.100.000, tách thành 8% BHXH, 1,5% BHYT và 1% BHTN",
  crop: { y: 20, h: 216 },
  parts: [
    label("20.000.000 × 10,5%", 180, 50, "text", 0, { middle: true, mono: true, size: 22 }),
    label("= 2.100.000", 180, 92, "ink", 0.6, { middle: true, mono: true, size: 22, strong: true }),
    stroke("M66 140 L66 114 L294 114 L294 140 M180 114 L180 140", "ink", 1.1),
    ...box3(14, "8%", "BHXH", 1.5),
    ...box3(128, "1,5%", "BHYT", 2.1),
    ...box3(242, "1%", "BHTN", 2.7),
  ],
};

// ── 4. Hai cột: lương thật 20 tr, lương đóng bảo hiểm 6 tr ──────────────────────────────────────────────────

const fig4: Figure = {
  alt: "Hai cột: lương thật 20 triệu rất cao, lương đóng bảo hiểm 6 triệu thấp, kèm dấu hỏi",
  crop: { y: 2, h: 272 },
  parts: [
    stroke("M20 200 L340 200", "text", 0),
    { kind: "fill", d: "M40 46 L130 46 L130 200 L40 200 Z", tone: "ink", opacity: 0.2, at: 0.2 },
    stroke("M40 200 L40 46 L130 46 L130 200", "text", 0.2),
    label("20 tr", 85, 30, "ink", 0.7, { middle: true, strong: true }),
    label("lương thật", 85, 232, "text", 0.9, { middle: true }),
    { kind: "fill", d: "M190 154 L280 154 L280 200 L190 200 Z", tone: "accent", opacity: 0.35, at: 1.3 },
    stroke("M190 200 L190 154 L280 154 L280 200", "accent", 1.3),
    label("6 tr", 235, 138, "accent-strong", 1.8, { middle: true, strong: true }),
    label("lương đóng", 235, 232, "text", 2, { middle: true }),
    label("bảo hiểm", 235, 260, "text", 2.2, { middle: true }),
    label("?", 318, 156, "accent-strong", 2.6, { middle: true, size: 44 }),
  ],
};

// ── 5. VssID: danh sách tháng đã đóng ───────────────────────────────────────────────────────────────────────

const month5 = (y: number, name: string, at: number): FigurePart[] => [
  stroke(rr(124, y, 112, 44, 8), "text", at),
  label(name, 142, y + 29, "text", at + 0.2),
  stroke(tick(190, y + 23), "accent", at + 0.4),
];

const fig5: Figure = {
  alt: "Điện thoại mở ứng dụng VssID, danh sách các tháng T1, T2, T3 đều có dấu tích: công ty đã đóng",
  crop: { y: 0, h: 260 },
  parts: [
    stroke(rr(110, 6, 140, 248, 18), "text", 0),
    label("VssID", 180, 52, "ink", 0.3, { middle: true, size: 22, strong: true }),
    ...month5(76, "T1", 0.7),
    ...month5(128, "T2", 1.3),
    ...month5(180, "T3", 1.9),
    label("công ty", 262, 122, "text", 2.5),
    label("đã đóng", 262, 150, "accent-strong", 2.7),
  ],
};

// ── 6. Thiếu tháng T4: đừng vội nghĩ, hỏi kế toán trước ─────────────────────────────────────────────────────

const fig6: Figure = {
  alt: "Danh sách tháng có dòng T4 dấu hỏi; mũi tên chỉ tới người kế toán: hỏi trước đã",
  crop: { y: 16, h: 230 },
  parts: [
    stroke(rr(20, 24, 130, 44, 8), "text", 0),
    label("T3", 38, 53, "text", 0.2),
    stroke(tick(100, 47), "text", 0.3),
    stroke(rr(20, 76, 130, 44, 8), "accent", 0.7),
    label("T4", 38, 105, "text", 0.9),
    label("?", 108, 105, "accent-strong", 1, { strong: true }),
    stroke(rr(20, 128, 130, 44, 8), "text", 0.4),
    label("T5", 38, 157, "text", 0.6),
    stroke(tick(100, 151), "text", 0.7),
    stroke(arrow(160, 98, 244, 98), "ink", 1.5),
    label("hỏi", 202, 78, "ink", 1.8, { middle: true }),
    stroke(circle(290, 92, 16), "text", 2),
    stroke("M290 108 L290 160 M290 120 L266 140 M290 120 L314 140 M290 160 L272 196 M290 160 L308 196", "text", 2.2),
    label("kế toán", 290, 232, "text", 2.5, { middle: true }),
  ],
};

// ── 7. Mười hai tháng, mỗi tháng một đồng xu vào "thuế"; cuối năm rẽ hai đường ───────────────────────────────

const cells7 = Array.from({ length: 12 }, (_, i) => {
  const x = 18 + (i % 6) * 56;
  const y = 44 + Math.floor(i / 6) * 40;
  return { x, y };
});

const fig7: Figure = {
  alt: "Mười hai ô tháng, mỗi ô một đồng xu thuế đi vào hộp thuế; cuối năm đường rẽ làm hai nhánh",
  crop: { y: 2, h: 274 },
  parts: [
    label("mỗi tháng một lần", 180, 30, "text", 0, { middle: true }),
    stroke(cells7.map(({ x, y }) => rr(x, y, 44, 32, 6)).join(" "), "text", 0.2),
    ...cells7.map(({ x, y }, i): FigurePart => ({ kind: "path", d: circle(x + 22, y + 16, 8), tone: "accent", solid: true, at: 0.5 + i * 0.1 })),
    stroke(arrow(180, 124, 180, 146), "ink", 1.9),
    stroke(rr(120, 150, 120, 44, 8), "accent", 2.1),
    label("thuế", 180, 178, "accent-strong", 2.3, { middle: true, strong: true }),
    stroke("M180 194 L180 238", "ink", 2.6),
    label("cuối năm", 196, 226, "text", 2.8),
    stroke(arrow(180, 238, 100, 266), "ink", 3.1),
    stroke(arrow(180, 238, 260, 266), "ink", 3.3),
  ],
};

// ── 8. Hai nhánh: ủy quyền / không ủy quyền ─────────────────────────────────────────────────────────────────

const fig8: Figure = {
  alt: "Ngã rẽ: nhánh ủy quyền thì công ty quyết toán thay; nhánh không ủy quyền thì có tờ chứng từ khấu trừ thuế cả năm",
  crop: { y: 2, h: 264 },
  parts: [
    stroke("M180 10 L180 36", "ink", 0),
    stroke(arrow(180, 36, 90, 86), "ink", 0.3),
    stroke(arrow(180, 36, 270, 86), "ink", 0.5),
    label("ủy quyền", 90, 118, "ink", 0.9, { middle: true, strong: true }),
    stroke(rr(10, 140, 160, 118, 8), "text", 1.3),
    label("công ty", 90, 190, "text", 1.6, { middle: true }),
    label("quyết toán thay", 90, 218, "text", 1.9, { middle: true }),
    label("không ủy quyền", 270, 118, "accent-strong", 2.5, { middle: true, strong: true }),
    stroke("M202 140 L322 140 L346 164 L346 258 L202 258 Z M322 140 L322 164 L346 164", "accent", 2.9),
    label("chứng từ", 214, 190, "text", 3.2),
    label("khấu trừ thuế", 214, 216, "text", 3.5),
    label("cả năm", 214, 242, "ink", 3.8),
  ],
};

// ── 9. Ba bước: hỏi kế toán → gọi BHXH; nhánh phụ thuế → eTax Mobile ────────────────────────────────────────

const fig9: Figure = {
  alt: "Bước 1 hỏi kế toán, bước 2 gọi tổng đài BHXH 1900 90 68; riêng thuế thì tự coi lại trên eTax Mobile",
  crop: { y: 20, h: 226 },
  parts: [
    stroke(rr(12, 28, 150, 76, 8), "text", 0),
    label("1. hỏi", 87, 62, "text", 0.2, { middle: true }),
    label("kế toán", 87, 88, "text", 0.4, { middle: true }),
    stroke(arrow(162, 66, 198, 66), "ink", 0.8),
    stroke(rr(198, 28, 150, 76, 8), "accent", 1.1),
    label("2. gọi BHXH", 273, 62, "text", 1.3, { middle: true }),
    label("1900 90 68", 273, 90, "accent-strong", 1.5, { middle: true, mono: true, strong: true }),
    stroke(arrow(87, 104, 87, 158), "ink", 2),
    label("thuế", 101, 138, "ink", 2.3),
    stroke(rr(12, 158, 336, 80, 8), "text", 2.6),
    label("tự coi lại trên ứng dụng", 180, 192, "text", 2.9, { middle: true }),
    label("eTax Mobile", 180, 220, "ink", 3.2, { middle: true, strong: true }),
  ],
};

export const card03: Card = {
  id: "gross-net-03",
  question: "Lương về rồi, sao biết bị trừ đúng?",
  minutes: 3,
  screens: [
    {
      kind: "say",
      figure: fig1,
      say: "Mùng 5, lương về tài khoản 17.780.000đ, trong khi hợp đồng ghi 20 triệu. Làm sao biết công ty trừ đúng?",
    },
    {
      kind: "say",
      figure: fig2,
      say: "Mỗi lần trả lương, công ty phải đưa bạn bảng kê, hay gọi là phiếu lương. Trên đó thường có ba dòng cần coi: lương gross, tiền bảo hiểm, tiền thuế.",
    },
    {
      kind: "say",
      figure: fig3,
      say: "Tiền bảo hiểm là 10,5% lương đóng bảo hiểm. Lương đóng bảo hiểm 20 triệu thì bị trừ 2,1 triệu. Phiếu ghi khác số này thì hỏi kế toán.",
    },
    {
      kind: "say",
      figure: fig4,
      say: "Tiền bảo hiểm ít hơn chưa chắc là lời, có khi công ty ghi lương đóng bảo hiểm thấp như ở bài 2. Mà trừ rồi, công ty có đóng thật không?",
    },
    {
      kind: "say",
      figure: fig5,
      say: 'Mở ứng dụng VssID của BHXH Việt Nam, vào mục "Quá trình tham gia": tháng nào công ty đã đóng cho bạn, đóng bao nhiêu, đều hiện ở đó.',
    },
    {
      kind: "say",
      figure: fig6,
      say: "Thấy thiếu tháng hay mức đóng thấp, đừng vội nghĩ công ty không đóng, có khi dữ liệu chưa cập nhật. Hỏi kế toán trước đã. Còn tiền thuế thì sao?",
    },
    {
      kind: "say",
      figure: fig7,
      say: "Thuế thì công ty trừ mỗi tháng rồi nộp thay bạn. Cuối năm có hai đường, tùy bạn có nhờ công ty quyết toán thay hay không.",
    },
    {
      kind: "say",
      figure: fig8,
      say: "Đã ký giấy ủy quyền thì công ty quyết toán thay bạn. Không ủy quyền thì công ty phải cấp bạn một chứng từ khấu trừ thuế của cả năm, để bạn tự quyết toán.",
    },
    {
      kind: "say",
      figure: fig9,
      say: "Thấy lệch, hỏi HR hay kế toán trước. Bảo hiểm vẫn không ổn thì gọi tổng đài BHXH 1900 90 68. Thuế thì tự coi lại trên ứng dụng eTax Mobile.",
      strong: true,
    },
    {
      kind: "payslip",
      title: "Phiếu lương của bạn",
      hint: "Gõ lương của bạn vào, rồi đặt phiếu này cạnh phiếu lương thật mà so từng dòng.",
    },
  ],
  sourceTitle: "Số và luật lấy ở đâu?",
  sources: [
    ...PAYSLIP_SOURCES,
    "Màn 1: lương gross 20 triệu, đóng bảo hiểm trên 20 triệu, không có người phụ thuộc: 20.000.000 − 2.100.000 bảo hiểm − 120.000 thuế = 17.780.000đ.",
    "Phiếu lương: Điều 95 khoản 3, Bộ luật Lao động số 45/2019/QH14 (mỗi lần trả lương phải thông báo bảng kê trả lương, ghi rõ khoản bị khấu trừ).",
    "Xem quá trình đóng: Điều 10 khoản 1 điểm c và điểm d, Điều 11 khoản 1 điểm b, Luật Bảo hiểm xã hội số 41/2024/QH15 (cơ quan BHXH hằng tháng cung cấp thông tin đóng qua phương tiện điện tử; người lao động có quyền yêu cầu công ty đóng đủ và tự theo dõi việc đóng).",
    "Thuế trừ mỗi tháng: Điều 50 khoản 1 và khoản 2, Nghị định số 253/2026/NĐ-CP.",
    "Chứng từ khấu trừ thuế: Điều 24 khoản 2 và khoản 3, Nghị định số 254/2026/NĐ-CP (một chứng từ mỗi năm; không phải lập nếu đã ủy quyền quyết toán); quyền yêu cầu cấp chứng từ: Điều 37 khoản 1 điểm b, Luật Quản lý thuế số 108/2025/QH15.",
    "Công ty đóng thiếu: Điều 131 khoản 2 và Điều 17 khoản 1, khoản 5, Luật Bảo hiểm xã hội số 41/2024/QH15 (tố cáo gửi cơ quan BHXH; cơ quan BHXH kiểm tra, yêu cầu công ty xuất trình bảng lương).",
    "Ứng dụng VssID và tổng đài 1900 90 68: Cổng thông tin BHXH Việt Nam (baohiemxahoi.gov.vn). eTax Mobile: Cục Thuế (gdt.gov.vn).",
  ],
  checkedOn: "2026-12-23",
};
