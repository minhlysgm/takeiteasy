import type { Figure, FigurePart } from "../types";

// Hình của bài tình huống Gross / Net (gross-net-01). Cùng kiểu với content/topics/thue/story-figures.ts:
// khung 360×260 (crop { y: 0, h: 260 }), nét tay đơn giản, chữ cỡ ≥ 20 và cách nét ≥ 6.

const CROP = { y: 0, h: 260 };

// ── Hai người nói chuyện: Minh bên trái, chị HR (búi tóc) bên phải ──────────────────────────────────────────────

const people: FigurePart[] = [
  { kind: "path", d: "M45 148 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0", tone: "text", at: 0 },
  { kind: "path", d: "M60 163 L60 200 M60 174 L40 192 M60 174 L80 192 M60 200 L46 222 M60 200 L74 222", tone: "text", at: 0.2 },
  { kind: "text", text: "Minh", x: 60, y: 252, size: 20, tone: "text", anchor: "middle", at: 0.4, enter: "sweep" },
  { kind: "path", d: "M285 148 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0", tone: "text", at: 0.5 },
  { kind: "path", d: "M308 135 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0", tone: "text", at: 0.6 },
  { kind: "path", d: "M300 163 L300 200 M300 174 L280 192 M300 174 L320 192 M300 200 L286 222 M300 200 L314 222", tone: "text", at: 0.7 },
  { kind: "text", text: "chị HR", x: 300, y: 252, size: 20, tone: "text", anchor: "middle", at: 0.9, enter: "sweep" },
];

/** Bóng của chị HR: hàng trên, bên phải, đuôi chỉ xuống đầu chị. */
const hrBubble = (text: string, at: number): FigurePart[] => [
  { kind: "path", d: "M162 4 L340 4 A12 12 0 0 1 352 16 L352 44 A12 12 0 0 1 340 56 L162 56 A12 12 0 0 1 150 44 L150 16 A12 12 0 0 1 162 4 Z", tone: "ink", at },
  { kind: "path", d: "M296 56 L299 124", tone: "ink", at: at + 0.2 },
  { kind: "text", text, x: 251, y: 37, size: 20, tone: "text", anchor: "middle", at: at + 0.3, enter: "sweep" },
];

/** Bóng của Minh: bên trái, một hoặc hai dòng; `y` = mép trên của bóng. */
const minhBubble = (lines: string[], y: number, at: number): FigurePart[] => {
  const h = 20 + lines.length * 28;
  return [
    {
      kind: "path",
      d: `M20 ${y} L196 ${y} A12 12 0 0 1 208 ${y + 12} L208 ${y + h - 12} A12 12 0 0 1 196 ${y + h} L20 ${y + h} A12 12 0 0 1 8 ${y + h - 12} L8 ${y + 12} A12 12 0 0 1 20 ${y} Z`,
      tone: "text",
      at,
    },
    { kind: "path", d: `M56 ${y + h} L59 128`, tone: "text", at: at + 0.2 },
    ...lines.map(
      (text, i): FigurePart => ({
        kind: "text",
        text,
        x: 108,
        y: y + 33 + i * 28,
        size: 20,
        tone: "text",
        anchor: "middle",
        at: at + 0.3 + i * 0.3,
        enter: "sweep",
      }),
    ),
  ];
};

/**
 * Minh nói chuyện với chị HR. `hr` = chữ trong bóng của chị (hàng trên), `minh` = các dòng trong bóng của Minh
 * (hàng dưới nếu chị cũng nói, hàng trên nếu chỉ Minh nói). `at` = giây bóng hiện ra.
 */
export const figTalkHR = (o: {
  alt: string;
  hr?: { text: string; at: number };
  minh?: { lines: string[]; at: number };
}): Figure => ({
  alt: o.alt,
  crop: CROP,
  parts: [
    ...people,
    ...(o.hr ? hrBubble(o.hr.text, o.hr.at) : []),
    ...(o.minh ? minhBubble(o.minh.lines, o.hr ? 72 : 4, o.minh.at) : []),
  ],
});

// ── Tờ hợp đồng: một dòng lương, khung nhấn, một dòng chú thích bên dưới ──────────────────────────────────────

const figContract = (amount: string, below: string, belowAt: number, alt: string): Figure => ({
  alt,
  crop: CROP,
  parts: [
    { kind: "path", d: "M48 8 L292 8 L312 28 L312 252 L48 252 Z M292 8 L292 28 L312 28", tone: "text", at: 0 },
    { kind: "text", text: "hợp đồng lao động", x: 172, y: 48, size: 22, tone: "text", anchor: "middle", at: 0.2, enter: "sweep" },
    { kind: "path", d: "M68 74 L292 74 M68 92 L250 92", tone: "text", at: 0.4 },
    { kind: "text", text: "lương:", x: 68, y: 128, size: 20, tone: "text", at: 0.6, enter: "sweep" },
    { kind: "text", text: amount, x: 76, y: 182, size: 22, tone: "ink", font: "mono", weight: 600, at: 0.8, enter: "pop" },
    { kind: "text", text: "(gross)", x: 218, y: 181, size: 20, tone: "ink", at: 1.1, enter: "sweep" },
    { kind: "path", d: "M66 146 L294 146 A6 6 0 0 1 300 152 L300 194 A6 6 0 0 1 294 200 L66 200 A6 6 0 0 1 60 194 L60 152 A6 6 0 0 1 66 146 Z", tone: "accent", at: belowAt - 0.3 },
    { kind: "text", text: below, x: 180, y: 234, size: 20, tone: "text", anchor: "middle", at: belowAt, enter: "sweep" },
  ],
});

/** a1: gross là số ghi trên hợp đồng, chưa trừ gì. */
export const figHopDong20 = figContract(
  "20.000.000",
  "chưa trừ đồng nào",
  1.7,
  "Tờ hợp đồng lao động ghi lương 20.000.000 (gross), chưa trừ đồng nào",
);

/** n2: muốn về tay đúng 20 triệu thì hợp đồng phải ghi gross 22.611.000. */
export const figHopDong22: Figure = figContract(
  "22.611.000",
  "trừ xong còn 20 triệu",
  2.4,
  "Tờ hợp đồng lao động ghi lương 22.611.000 (gross); trừ bảo hiểm và thuế xong còn 20 triệu",
);

// ── a2: hợp đồng → trừ bảo hiểm, thuế → tài khoản ─────────────────────────────────────────────────────────

export const figGrossNet: Figure = {
  alt: "Từ hợp đồng (gross) tới tài khoản (net): dọc đường bị trừ bảo hiểm và thuế",
  crop: CROP,
  parts: [
    { kind: "path", d: "M14 40 L80 40 L96 56 L96 150 L14 150 Z M80 40 L80 56 L96 56", tone: "text", at: 0 },
    { kind: "path", d: "M28 66 L68 66", tone: "text", at: 0.2 },
    { kind: "text", text: "gross", x: 55, y: 112, size: 20, tone: "text", anchor: "middle", at: 0.3, enter: "sweep" },
    { kind: "text", text: "hợp đồng", x: 55, y: 190, size: 20, tone: "text", anchor: "middle", at: 0.4, enter: "sweep" },
    { kind: "path", d: "M106 95 L252 95 M242 87 L252 95 L242 103", tone: "ink", at: 0.5 },
    { kind: "path", d: "M274 30 L334 30 A10 10 0 0 1 344 40 L344 150 A10 10 0 0 1 334 160 L274 160 A10 10 0 0 1 264 150 L264 40 A10 10 0 0 1 274 30 Z M294 42 L314 42", tone: "text", at: 0.7 },
    { kind: "text", text: "net", x: 304, y: 104, size: 22, tone: "ink", anchor: "middle", at: 1, enter: "pop" },
    { kind: "text", text: "tài khoản", x: 304, y: 190, size: 20, tone: "text", anchor: "middle", at: 1.1, enter: "sweep" },
    { kind: "path", d: "M140 95 L140 196 M132 186 L140 196 L148 186", tone: "accent", at: 1.6 },
    { kind: "text", text: "− bảo hiểm", x: 140, y: 232, size: 20, tone: "accent-strong", anchor: "middle", at: 1.9, enter: "sweep" },
    { kind: "path", d: "M222 95 L222 196 M214 186 L222 196 L230 186", tone: "accent", at: 2.2 },
    { kind: "text", text: "− thuế", x: 222, y: 232, size: 20, tone: "accent-strong", anchor: "middle", at: 2.5, enter: "sweep" },
  ],
};

// ── g1, n1: điện thoại báo tiền về ────────────────────────────────────────────────────────────────────────

const figPhone = (amount: string, label: string, end: FigurePart, at: { label: number; noti: number }, alt: string): Figure => ({
  alt,
  crop: CROP,
  parts: [
    { kind: "path", d: "M118 15 L242 15 A18 18 0 0 1 260 33 L260 227 A18 18 0 0 1 242 245 L118 245 A18 18 0 0 1 100 227 L100 33 A18 18 0 0 1 118 15 Z", tone: "text", at: 0 },
    { kind: "path", d: "M165 33 L195 33", tone: "text", at: 0.3 },
    { kind: "text", text: label, x: 180, y: 158, size: 20, tone: "text", anchor: "middle", at: at.label, enter: "sweep" },
    { kind: "group", enter: "fall", at: at.noti, parts: [
      { kind: "path", d: "M114 70 L246 70 A8 8 0 0 1 254 78 L254 116 A8 8 0 0 1 246 124 L114 124 A8 8 0 0 1 106 116 L106 78 A8 8 0 0 1 114 70 Z", tone: "accent", bg: true },
      { kind: "text", text: amount, x: 180, y: 104, size: 20, tone: "accent-strong", anchor: "middle", font: "mono", weight: 600 },
    ] },
    end,
  ],
});

/** g1: chốt 20 triệu gross, tài khoản báo +17.780.000. */
export const figPhoneGross = figPhone(
  "+17.780.000",
  "20 triệu gross",
  { kind: "text", text: "?", x: 180, y: 216, size: 38, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 2.8, enter: "pop" },
  { label: 0.4, noti: 1.6 },
  "Điện thoại báo tài khoản +17.780.000, dưới là dòng 20 triệu gross và một dấu hỏi",
);

/** n1: chốt 20 triệu net, tài khoản báo đúng +20.000.000. */
export const figPhoneNet = figPhone(
  "+20.000.000",
  "20 triệu net",
  { kind: "path", d: "M160 198 L176 214 L204 180", tone: "accent", at: 2.4 },
  { label: 0.4, noti: 1.7 },
  "Điện thoại báo tài khoản +20.000.000, dưới là dòng 20 triệu net và dấu tích đúng",
);

// ── g2: bảng lương ────────────────────────────────────────────────────────────────────────────────────────

export const figBangLuong: Figure = {
  alt: "Bảng lương: lương gross 20.000.000, trừ bảo hiểm 10,5% là 2.100.000, còn 17.900.000; tiền bảo hiểm vào quỹ BHXH, BHYT, thất nghiệp",
  crop: CROP,
  parts: [
    { kind: "path", d: "M36 8 L324 8 A6 6 0 0 1 330 14 L330 246 A6 6 0 0 1 324 252 L36 252 A6 6 0 0 1 30 246 L30 14 A6 6 0 0 1 36 8 Z", tone: "text", at: 0 },
    { kind: "text", text: "bảng lương", x: 180, y: 40, size: 22, tone: "text", anchor: "middle", at: 0.2, enter: "sweep" },
    { kind: "path", d: "M48 58 L312 58", tone: "text", at: 0.4 },
    { kind: "text", text: "lương gross", x: 48, y: 94, size: 20, tone: "text", at: 0.6, enter: "sweep" },
    { kind: "text", text: "20.000.000", x: 192, y: 94, size: 20, tone: "text", font: "mono", at: 0.8, enter: "sweep" },
    { kind: "text", text: "− bảo hiểm 10,5%", x: 48, y: 134, size: 20, tone: "accent-strong", at: 1.3, enter: "sweep" },
    { kind: "text", text: "2.100.000", x: 204, y: 134, size: 20, tone: "accent-strong", font: "mono", weight: 600, at: 1.8, enter: "pop" },
    { kind: "path", d: "M48 158 L312 158", tone: "text", at: 2.1 },
    { kind: "text", text: "còn", x: 48, y: 196, size: 20, tone: "text", at: 2.2, enter: "sweep" },
    { kind: "text", text: "17.900.000", x: 192, y: 196, size: 20, tone: "ink", font: "mono", weight: 600, at: 2.4, enter: "sweep" },
    { kind: "text", text: "quỹ BHXH, BHYT, thất nghiệp", x: 180, y: 236, size: 20, tone: "text", anchor: "middle", at: 2.9, enter: "sweep" },
  ],
};

// ── g3: thanh 17,9 triệu, vạch 15,5 triệu giảm trừ bản thân, phần trên vạch chịu thuế 5% ─────────────────────

/** Vạch đứt dọc ở x = 284, từ y 70 tới 180. */
const dashV = Array.from({ length: 10 }, (_, i) => `M284 ${70 + i * 11} L284 ${76 + i * 11}`).join(" ");

export const figGiamTru: Figure = {
  alt: "Thanh 17,9 triệu: 15,5 triệu đầu là giảm trừ bản thân, không tính thuế; 2,4 triệu còn lại nhân 5% ra 120.000đ thuế",
  crop: CROP,
  parts: [
    { kind: "path", d: "M20 50 L20 44 L324 44 L324 50", tone: "text", at: 0.1 },
    { kind: "text", text: "17,9 triệu", x: 172, y: 30, size: 20, tone: "text", anchor: "middle", font: "mono", at: 0.3, enter: "sweep" },
    { kind: "path", d: "M20 100 L324 100 L324 150 L20 150 Z", tone: "text", at: 0 },
    { kind: "path", d: dashV, tone: "ink", at: 0.8 },
    { kind: "text", text: "15,5 triệu", x: 152, y: 133, size: 20, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 1, enter: "sweep" },
    { kind: "text", text: "giảm trừ bản thân", x: 152, y: 82, size: 20, tone: "text", anchor: "middle", at: 1.2, enter: "sweep" },
    { kind: "text", text: "không tính thuế", x: 152, y: 180, size: 20, tone: "text", anchor: "middle", at: 2, enter: "sweep" },
    { kind: "fill", d: "M284 100 L324 100 L324 150 L284 150 Z", tone: "accent", opacity: 0.3, at: 3 },
    { kind: "path", d: "M304 156 L304 184", tone: "accent", at: 3.1 },
    { kind: "text", text: "2,4 triệu × 5%", x: 252, y: 214, size: 20, tone: "text", anchor: "middle", at: 3.2, enter: "sweep" },
    { kind: "text", text: "= 120.000đ", x: 252, y: 244, size: 20, tone: "accent-strong", anchor: "middle", font: "mono", weight: 600, at: 3.7, enter: "pop" },
  ],
};

// ── g4: đặt tính 20 − 2,1 − 0,12 = 17,78 (triệu) ─────────────────────────────────────────────────────────────

// Chữ mono cỡ 26 rộng 15,6 mỗi ký tự; dấu phẩy thẳng cột ở x = 170.
const W = 15.6;
const col = (before: number) => 170 - before * W;

export const figPhepTru: Figure = {
  alt: "Phép trừ đặt theo cột: 20 triệu gross trừ 2,1 bảo hiểm, trừ 0,12 thuế, còn 17,78 triệu net",
  crop: CROP,
  parts: [
    { kind: "text", text: "20", x: col(2), y: 50, size: 26, tone: "text", font: "mono", at: 0.2, enter: "sweep" },
    { kind: "text", text: "triệu gross", x: 236, y: 49, size: 20, tone: "text", at: 0.3, enter: "sweep" },
    { kind: "text", text: "− 2,1", x: col(3), y: 98, size: 26, tone: "accent-strong", font: "mono", at: 0.6, enter: "sweep" },
    { kind: "text", text: "bảo hiểm", x: 236, y: 97, size: 20, tone: "text", at: 0.7, enter: "sweep" },
    { kind: "text", text: "− 0,12", x: col(3), y: 146, size: 26, tone: "accent-strong", font: "mono", at: 1, enter: "sweep" },
    { kind: "text", text: "thuế", x: 236, y: 145, size: 20, tone: "text", at: 1.1, enter: "sweep" },
    { kind: "path", d: "M110 168 L226 168", tone: "text", at: 1.3 },
    { kind: "text", text: "17,78", x: col(2), y: 214, size: 26, tone: "ink", font: "mono", weight: 600, at: 1.5, enter: "pop" },
    { kind: "text", text: "triệu net", x: 240, y: 213, size: 20, tone: "ink", at: 1.7, enter: "sweep" },
    { kind: "path", d: "M132 178 L222 178 A6 6 0 0 1 228 184 L228 226 A6 6 0 0 1 222 232 L132 232 A6 6 0 0 1 126 226 L126 184 A6 6 0 0 1 132 178 Z", tone: "accent", at: 2.5 },
  ],
};

// ── n3: hai tờ, 20 triệu net = 22,6 triệu gross ─────────────────────────────────────────────────────────────

export const figHaiTo: Figure = {
  alt: "Cùng là 20 triệu: tờ 20 triệu net bằng tờ 22,6 triệu gross; trên hợp đồng cao hơn 2,6 triệu",
  crop: CROP,
  parts: [
    { kind: "text", text: "cùng là “20 triệu”", x: 180, y: 34, size: 20, tone: "text", anchor: "middle", at: 0.2, enter: "sweep" },
    { kind: "path", d: "M10 60 L144 60 L160 76 L160 176 L10 176 Z M144 60 L144 76 L160 76", tone: "text", at: 0.4 },
    { kind: "text", text: "20 triệu", x: 85, y: 112, size: 22, tone: "text", anchor: "middle", font: "mono", weight: 600, at: 0.6, enter: "sweep" },
    { kind: "text", text: "net", x: 85, y: 148, size: 22, tone: "text", anchor: "middle", at: 0.8, enter: "sweep" },
    { kind: "text", text: "=", x: 178, y: 126, size: 30, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 1.2, enter: "pop" },
    { kind: "path", d: "M196 60 L334 60 L350 76 L350 176 L196 176 Z M334 60 L334 76 L350 76", tone: "ink", at: 1.4 },
    { kind: "text", text: "22,6 triệu", x: 273, y: 112, size: 22, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 1.6, enter: "sweep" },
    { kind: "text", text: "gross", x: 273, y: 148, size: 22, tone: "ink", anchor: "middle", at: 1.8, enter: "sweep" },
    { kind: "text", text: "trên hợp đồng: cao hơn 2,6 triệu", x: 180, y: 226, size: 20, tone: "accent-strong", anchor: "middle", at: 2.6, enter: "sweep" },
  ],
};

// ── m1, m2: cái cân ─────────────────────────────────────────────────────────────────────────────────────────

const scale: FigurePart[] = [
  { kind: "path", d: "M130 214 L230 214 M180 214 L180 120 M166 120 L180 100 L194 120 Z", tone: "text", at: 0 },
  { kind: "path", d: "M14 100 L346 100", tone: "text", at: 0.3 },
];
const sheet = (x: number, tone: "text" | "ink", at: number): FigurePart => ({
  kind: "path",
  d: `M${x + 6} 20 L${x + 114} 20 A6 6 0 0 1 ${x + 120} 26 L${x + 120} 100 L${x} 100 L${x} 26 A6 6 0 0 1 ${x + 6} 20 Z`,
  tone,
  at,
});

/** m1: tờ gross và tờ net trên cái cân, ở giữa là dấu hỏi. */
export const figCanHoi: Figure = {
  alt: "Cái cân: một bên tờ hợp đồng gross, một bên tờ hợp đồng net, ở giữa là dấu hỏi bên nào lời hơn",
  crop: CROP,
  parts: [
    ...scale,
    sheet(24, "text", 0.6),
    { kind: "text", text: "gross", x: 84, y: 68, size: 22, tone: "text", anchor: "middle", at: 0.8, enter: "sweep" },
    sheet(216, "ink", 0.9),
    { kind: "text", text: "net", x: 276, y: 68, size: 22, tone: "ink", anchor: "middle", at: 1.1, enter: "sweep" },
    { kind: "text", text: "?", x: 180, y: 76, size: 40, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 1.5, enter: "pop" },
    { kind: "text", text: "cái nào lời hơn?", x: 180, y: 250, size: 20, tone: "text", anchor: "middle", at: 1.7, enter: "sweep" },
  ],
};

/** m2: cân thăng bằng, tờ của Minh và tờ của chị HR ghi cùng một con số. */
export const figCanBang: Figure = {
  alt: "Cái cân thăng bằng: tờ của Minh và tờ của chị HR ghi cùng một con số, 20 triệu net",
  crop: CROP,
  parts: [
    ...scale,
    sheet(24, "text", 0.5),
    { kind: "text", text: "20 triệu", x: 84, y: 54, size: 20, tone: "text", anchor: "middle", font: "mono", weight: 600, at: 0.7, enter: "sweep" },
    { kind: "text", text: "net", x: 84, y: 84, size: 20, tone: "text", anchor: "middle", at: 0.8, enter: "sweep" },
    { kind: "text", text: "Minh", x: 84, y: 132, size: 20, tone: "text", anchor: "middle", at: 0.9, enter: "sweep" },
    sheet(216, "text", 0.5),
    { kind: "text", text: "20 triệu", x: 276, y: 54, size: 20, tone: "text", anchor: "middle", font: "mono", weight: 600, at: 0.7, enter: "sweep" },
    { kind: "text", text: "net", x: 276, y: 84, size: 20, tone: "text", anchor: "middle", at: 0.8, enter: "sweep" },
    { kind: "text", text: "chị HR", x: 276, y: 132, size: 20, tone: "text", anchor: "middle", at: 0.9, enter: "sweep" },
    { kind: "text", text: "=", x: 180, y: 72, size: 34, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 1.5, enter: "pop" },
    { kind: "text", text: "cùng một con số", x: 180, y: 250, size: 20, tone: "ink", anchor: "middle", at: 2.4, enter: "sweep" },
  ],
};

// ── e1: Minh cầm hợp đồng, kính lúp soi chữ gross / net cạnh con số lương ─────────────────────────────────────

export const figKinhLup: Figure = {
  alt: "Minh cầm tờ hợp đồng ghi lương 20.000.000; kính lúp soi chữ gross / net cạnh con số lương",
  crop: CROP,
  parts: [
    { kind: "path", d: "M112 10 L324 10 L344 30 L344 250 L112 250 Z M324 10 L324 30 L344 30", tone: "text", at: 0 },
    { kind: "text", text: "hợp đồng", x: 224, y: 50, size: 22, tone: "text", anchor: "middle", at: 0.3, enter: "sweep" },
    { kind: "path", d: "M130 74 L320 74 M130 92 L296 92", tone: "text", at: 0.5 },
    { kind: "path", d: "M40 120 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0", tone: "text", at: 0.6 },
    { kind: "path", d: "M56 136 L56 192 M56 152 L110 140 M56 152 L96 176 M56 192 L42 222 M56 192 L70 222", tone: "text", at: 0.8 },
    { kind: "text", text: "Minh", x: 56, y: 252, size: 20, tone: "text", anchor: "middle", at: 1, enter: "sweep" },
    { kind: "text", text: "lương:", x: 130, y: 132, size: 20, tone: "text", at: 1.1, enter: "sweep" },
    { kind: "text", text: "20.000.000", x: 190, y: 132, size: 20, tone: "text", font: "mono", weight: 600, at: 1.3, enter: "sweep" },
    { kind: "path", d: "M178 186 a72 36 0 1 0 144 0 a72 36 0 1 0 -144 0", tone: "accent", at: 1.6 },
    { kind: "path", d: "M301 212 L326 240", tone: "accent", at: 1.9 },
    { kind: "text", text: "gross / net", x: 250, y: 194, size: 22, tone: "ink", anchor: "middle", at: 2.1, enter: "pop" },
  ],
};
