import { PAYSLIP_SOURCES } from "../../../lib/payslip";
import type { Card, Figure, FigurePart, Tone } from "../types";

// Hình của thẻ chạm thue-06 (khung 360 rộng, vẽ tay đơn giản; chữ cỡ ≥ 20, cách nét ≥ 6).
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

// ── 1. Bạn gửi +2tr cho mẹ ở quê; bong bóng "người phụ thuộc?" ───────────────────────────────────────────────────

const fig1: Figure = {
  alt: "Một người cầm điện thoại, mũi tên '+2tr' bay tới ngôi nhà nhỏ có mẹ đứng trong; trên đầu là bong bóng thoại 'người phụ thuộc?'",
  crop: { y: 6, h: 266 },
  parts: [
    stroke(person(60, 130), "text", 0),
    stroke(rr(88, 164, 16, 26, 3), "text", 0.5),
    label("bạn", 60, 254, "text", 0.7, { middle: true }),
    stroke(arrow(116, 206, 232, 206), "accent", 1.0),
    label("+2tr", 174, 190, "accent-strong", 1.3, { middle: true, strong: true }),
    stroke("M250 170 L250 226 L340 226 L340 170 M242 170 L295 130 L348 170 Z", "text", 1.6),
    stroke(`${circle(295, 192, 8)} M295 200 L295 218 M283 208 L307 208`, "ink", 2.0),
    label("mẹ", 295, 254, "text", 2.2, { middle: true }),
    stroke(`${rr(20, 14, 230, 52, 10)} M66 66 L60 100 L92 66`, "ink", 2.5),
    label("người phụ thuộc?", 135, 48, "ink", 2.8, { middle: true }),
  ],
};

// ── 2. Hai nhóm: con dưới 18; bố mẹ hết tuổi đi làm, ≤ 3tr/tháng ─────────────────────────────────────────────────

const fig2: Figure = {
  alt: "Hai nhóm cạnh nhau: bên trái một em bé ghi 'dưới 18'; bên phải hai người già chống gậy ghi 'hết tuổi đi làm' và '≤ 3tr/tháng'",
  crop: { y: 76, h: 212 },
  parts: [
    stroke(
      `${circle(80, 120, 14)} M80 134 L80 172 M80 144 L60 160 M80 144 L100 160 M80 172 L66 204 M80 172 L94 204`,
      "text",
      0,
    ),
    label("dưới 18", 80, 240, "accent-strong", 0.6, { middle: true, strong: true }),
    stroke("M148 90 L148 270", "text", 1.0),
    stroke(person(210, 100), "text", 1.3),
    stroke(person(290, 100), "text", 1.7),
    stroke("M314 150 L314 196", "ink", 2.0),
    label("hết tuổi đi làm", 250, 240, "accent-strong", 2.3, { middle: true, strong: true }),
    label("≤ 3tr/tháng", 250, 272, "ink", 2.8, { middle: true }),
  ],
};

// ── 3. Thanh lương: bảo hiểm · 15,5tr · khúc mới 6,2tr/người · phần tính thuế ngắn lại ─────────────────────────────

const fig3: Figure = {
  alt: "Thanh lương; bên dưới cắt thành bốn khúc: bảo hiểm và 15,5 triệu bị bỏ đi, khúc mới tô màu ghi 6,2 triệu mỗi người, phần còn lại là phần tính thuế đã ngắn lại",
  crop: { y: 16, h: 274 },
  parts: [
    stroke(rr(20, 24, 320, 48), "text", 0),
    label("lương", 180, 56, "ink", 0.2, { middle: true, strong: true }),
    stroke(arrow(180, 76, 180, 104), "ink", 0.6),
    fill("M20 112 L185 112 L185 160 L20 160 Z", "ink", 0.18, 1.0),
    stroke("M20 112 L340 112 L340 160 L20 160 Z M115 112 L115 160 M185 112 L185 160 M270 112 L270 160", "text", 1.0),
    label("bảo hiểm", 67, 144, "text", 1.3, { middle: true }),
    label("15,5tr", 150, 144, "text", 1.6, { middle: true }),
    fill("M185 112 L270 112 L270 160 L185 160 Z", "accent", 0.45, 2.1),
    stroke("M185 112 L270 112 L270 160 L185 160 Z", "accent", 2.1),
    label("6,2tr", 227, 144, "accent-strong", 2.4, { middle: true, strong: true }),
    stroke("M227 160 L227 172", "accent", 2.6),
    label("mỗi người", 227, 206, "accent-strong", 2.8, { middle: true }),
    stroke("M305 160 L305 214", "text", 3.2),
    label("phần", 305, 248, "text", 3.4, { middle: true, strong: true }),
    label("tính thuế", 305, 276, "text", 3.6, { middle: true, strong: true }),
  ],
};

// ── Hai bậc đầu của cầu thang, dùng chung cho màn 4–5: chân y = 250; bậc 1 rộng 200 (10tr), bậc 2 rộng 124 (6,2tr) ──

const STAIR2 = "M20 250 L20 200 L220 200 L220 150 L344 150 L344 250 Z";

// ── 4. 10tr × 5% = 500.000; 6,2tr × 10% = 620.000; tổng 1.120.000; dấu "?" cạnh khúc 6,2tr ───────────────────────────

const fig4: Figure = {
  alt: "Hai bậc đầu của cầu thang thuế: bậc đầu 10 triệu × 5% = 500.000, bậc hai 6,2 triệu × 10% = 620.000, tổng 1.120.000; dấu hỏi cạnh khúc 6,2 triệu",
  crop: { y: 36, h: 222 },
  parts: [
    stroke(STAIR2, "text", 0),
    label("tổng 1.120.000", 20, 64, "ink", 0.3, { size: 26, mono: true, strong: true }),
    label("10tr × 5%", 20, 150, "accent-strong", 0.8, { mono: true }),
    label("= 500.000", 20, 182, "accent-strong", 1.1, { mono: true, strong: true }),
    fill("M20 250 L20 200 L220 200 L220 250 Z", "accent", 0.35, 1.3),
    label("= 620.000", 226, 134, "ink", 1.9, { mono: true, strong: true }),
    fill("M220 250 L220 150 L344 150 L344 250 Z", "ink", 0.35, 1.6),
    label("6,2tr", 282, 196, "ink", 1.9, { middle: true, strong: true }),
    label("× 10%", 282, 226, "ink", 2.1, { middle: true }),
    label("?", 192, 184, "ink", 2.6, { middle: true, size: 32, strong: true }),
  ],
};

// ── 5. Khúc 6,2tr bị gạch: −620.000/tháng, × 12 = 7.440.000 ─────────────────────────────────────────────────────────

const fig5: Figure = {
  alt: "Cùng hai bậc thang: khúc 6,2 triệu ở bậc hai bị gạch chéo, ghi '−620.000/tháng'; bậc đầu còn 500.000; dòng lớn '× 12 = 7.440.000'",
  crop: { y: 30, h: 228 },
  parts: [
    stroke(STAIR2, "text", 0),
    label("× 12 = 7.440.000", 20, 60, "accent-strong", 0.3, { size: 26, mono: true, strong: true }),
    label("−620.000/tháng", 20, 128, "ink", 0.9, { mono: true }),
    fill("M20 250 L20 200 L220 200 L220 250 Z", "accent", 0.35, 1.4),
    label("còn 500.000", 20, 186, "accent-strong", 1.5, { mono: true, strong: true }),
    fill("M220 250 L220 150 L344 150 L344 250 Z", "ink", 0.12, 1.8),
    stroke("M232 160 L332 240 M332 160 L232 240", "ink", 2.0),
  ],
};

// ── 6. Mẹ ở giữa, ba người con; chỉ một người có dấu ✓ "đăng ký" ───────────────────────────────────────────────────

const fig6: Figure = {
  alt: "Một người mẹ ở trên, ba người con đứng bên dưới; chỉ người con bên phải có dấu tích và chữ 'đăng ký'",
  crop: { y: 16, h: 336 },
  parts: [
    stroke(person(180, 40), "ink", 0),
    label("mẹ", 232, 92, "text", 0.4, { middle: true }),
    stroke(person(60, 166), "text", 0.8),
    stroke(person(180, 166), "text", 1.1),
    stroke(person(300, 166), "accent", 1.4),
    stroke(tick(290, 296), "accent", 2.0),
    label("đăng ký", 300, 342, "accent-strong", 2.4, { middle: true, strong: true }),
  ],
};

// ── 7. Ba tờ giấy → toà nhà "công ty" ─────────────────────────────────────────────────────────────────────────────

const fig7: Figure = {
  alt: "Ba tờ giấy xếp chồng ghi 'giấy ủy quyền', 'căn cước mẹ', 'khai sinh'; mũi tên đi tới toà nhà ghi 'công ty'",
  crop: { y: 16, h: 224 },
  parts: [
    stroke(rr(20, 24, 160, 52), "text", 0),
    label("giấy ủy quyền", 100, 58, "accent-strong", 0.2, { middle: true, strong: true }),
    stroke(rr(32, 84, 160, 52), "text", 0.6),
    label("căn cước mẹ", 112, 118, "text", 0.8, { middle: true }),
    stroke(rr(44, 144, 160, 52), "text", 1.2),
    label("khai sinh", 124, 178, "text", 1.4, { middle: true }),
    stroke(arrow(204, 110, 244, 110), "accent", 2.0),
    stroke(
      `${rr(252, 70, 88, 126, 6)} ${rr(262, 86, 20, 18, 3)} ${rr(310, 86, 20, 18, 3)} ${rr(262, 118, 20, 18, 3)} ${rr(310, 118, 20, 18, 3)} M285 196 L285 164 L307 164 L307 196`,
      "ink",
      2.4,
    ),
    label("công ty", 296, 230, "ink", 2.9, { middle: true }),
  ],
};

// ── 8. Dải 12 tháng: 1–8 trừ bù, 9 "nhớ ra", 12 "hạn 31/12" ──────────────────────────────────────────────────────

const CELL_X = (i: number) => 30 + (i % 6) * 50;
const CELL_Y = (i: number) => (i < 6 ? 62 : 106);
const cell = (i: number) => `M${CELL_X(i)} ${CELL_Y(i)} L${CELL_X(i) + 50} ${CELL_Y(i)} L${CELL_X(i) + 50} ${CELL_Y(i) + 44} L${CELL_X(i)} ${CELL_Y(i) + 44} Z`;
const monthLabels = Array.from({ length: 12 }, (_, i) =>
  label(String(i + 1), CELL_X(i) + 25, CELL_Y(i) + 29, i === 8 || i === 11 ? "ink" : "text", 0.3 + i * 0.1, { middle: true, strong: i === 8 || i === 11 }),
);

const fig8: Figure = {
  alt: "Mười hai ô tháng xếp hai hàng: ô 1 đến 8 tô màu ghi 'trừ bù', ô 9 được khoanh ghi 'nhớ ra', ô 12 đánh dấu 'hạn 31/12'",
  crop: { y: 20, h: 190 },
  parts: [
    fill(`${cell(0)} ${cell(1)} ${cell(2)} ${cell(3)} ${cell(4)} ${cell(5)} ${cell(6)} ${cell(7)}`, "accent", 0.25, 0),
    stroke("M30 62 L330 62 L330 150 L30 150 Z M30 106 L330 106 M80 62 L80 150 M130 62 L130 150 M180 62 L180 150 M230 62 L230 150 M280 62 L280 150", "text", 0.1),
    ...monthLabels,
    label("trừ bù", 180, 44, "accent-strong", 1.6, { middle: true, strong: true }),
    stroke(circle(155, 128, 21), "ink", 2.0),
    stroke("M155 150 L155 166", "ink", 2.2),
    label("nhớ ra", 155, 196, "ink", 2.4, { middle: true }),
    fill(cell(11), "ink", 0.3, 2.6),
    stroke("M305 150 L305 166", "ink", 2.8),
    label("hạn 31/12", 296, 196, "ink", 3.0, { middle: true, strong: true }),
  ],
};

export const card06: Card = {
  id: "thue-06",
  question: "Nuôi mẹ ở quê, có được bớt thuế không?",
  minutes: 2,
  screens: [
    {
      kind: "say",
      figure: fig1,
      say: 'Tháng nào bạn cũng gửi mẹ ở quê 2 triệu; mẹ đã hết tuổi đi làm, không có lương hưu. Đồng nghiệp hỏi: "Sao không đăng ký mẹ là người phụ thuộc?"',
    },
    {
      kind: "say",
      figure: fig2,
      say: "Người phụ thuộc là người mình đang nuôi: con dưới 18 tuổi, hoặc bố mẹ đã hết tuổi đi làm mà thu nhập bình quân không quá 3 triệu một tháng.",
    },
    {
      kind: "say",
      figure: fig3,
      say: "Đăng ký rồi thì mỗi tháng, trước khi tính thuế, lương được trừ thêm 6,2 triệu cho mỗi người phụ thuộc. Không đăng ký thì không ai tự trừ giùm.",
    },
    {
      kind: "say",
      figure: fig4,
      say: "Ví dụ phần tính thuế của bạn là 16,2 triệu: thuế 1.120.000đ. Đăng ký mẹ thì phần tính thuế còn 10 triệu. Thuế còn bao nhiêu?",
    },
    {
      kind: "say",
      figure: fig5,
      say: "Còn 500.000đ. 6,2 triệu được trừ ra đúng là phần đang chịu 10%, nên mỗi tháng bạn đỡ 620.000đ, cả năm 7.440.000đ, nằm lại trong lương về tay.",
    },
    {
      kind: "say",
      figure: fig6,
      say: "Một người phụ thuộc chỉ được tính cho một người. Anh chị em cùng gửi tiền nuôi mẹ thì bàn với nhau, chọn một người đăng ký. Vậy đăng ký ở đâu?",
    },
    {
      kind: "say",
      figure: fig7,
      say: "Điền giấy ủy quyền cho công ty đăng ký giùm, kèm bản chụp căn cước của mẹ và giấy khai sinh của bạn. Làm một lần là đủ, trừ khi đổi công ty.",
    },
    {
      kind: "say",
      figure: fig8,
      say: "Lỡ tháng 9 mới nhớ ra cũng còn kịp, miễn là đăng ký trước 31/12 năm đó: quyết toán sẽ trừ bù từ tháng bạn bắt đầu nuôi mẹ.",
    },
    {
      kind: "payslip",
      title: "Phiếu lương của bạn",
      hint: "Gõ lương của bạn, rồi đổi ô người phụ thuộc từ 0 lên 1 để xem thuế bớt bao nhiêu.",
    },
  ],
  sourceTitle: "Số và luật lấy ở đâu?",
  sources: [
    ...PAYSLIP_SOURCES,
    "Ví dụ trong bài: phần tính thuế 16,2 triệu → 10.000.000 × 5% + 6.200.000 × 10% = 1.120.000đ; trừ thêm 6,2 triệu cho mẹ còn 10 triệu → 500.000đ; mỗi tháng đỡ 620.000đ, cả năm 7.440.000đ.",
    "Mỗi người phụ thuộc được trừ 6,2 triệu đồng/tháng trước khi tính thuế, và chỉ được tính vào một người nộp thuế: Điều 10 khoản 1 điểm b và khoản 3, Luật Thuế thu nhập cá nhân số 109/2025/QH15.",
    "Ai là người phụ thuộc: Điều 10 khoản 4, Luật số 109/2025/QH15; Điều 47 khoản 2 và khoản 3, Nghị định số 253/2026/NĐ-CP (con dưới 18 tuổi; cha đẻ, mẹ đẻ ngoài độ tuổi lao động; còn vài trường hợp khác như con đang đi học, con khuyết tật).",
    "Thu nhập bình quân tháng trong năm của người phụ thuộc, từ tất cả các nguồn, không vượt quá 3 triệu đồng: Điều 3 khoản 1, Thông tư số 87/2026/TT-BTC.",
    "Đăng ký người phụ thuộc trước ngày 31/12 của năm tính thuế, làm một lần cho các năm sau; chưa tính trong năm thì được tính từ tháng phát sinh nghĩa vụ nuôi dưỡng; nhiều người cùng nuôi thì tự thỏa thuận một người đăng ký: Điều 48 khoản 2, Nghị định số 253/2026/NĐ-CP.",
    "Đăng ký qua công ty bằng giấy ủy quyền đăng ký thuế mẫu 41/UQ-ĐKT, hoặc tự đăng ký với cơ quan thuế bằng tờ khai mẫu 20-ĐKT: Điều 21 khoản 1 điểm b, Thông tư số 90/2026/TT-BTC. Giấy tờ cho mẹ đẻ (bản chụp căn cước của mẹ, giấy khai sinh của người nộp thuế): Điều 4 khoản 3 điểm a, Thông tư số 87/2026/TT-BTC. Đổi công ty thì đưa hồ sơ cho công ty mới: Điều 23 khoản 4 điểm đ, Thông tư số 90/2026/TT-BTC.",
  ],
  checkedOn: "2026-12-23",
};
