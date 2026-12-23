import type { Figure } from "../types";

// 20 hình + 2 biến thể (HoiTrong, ChatNoti) của ba bài tình huống Thuế.
// Chuyển từ docs/superpowers/specs/2026-12-22-tinh-huong-thue-mockup.dc.html (khung 360×260, nên crop { y: 0, h: 260 }).
export const figMinh: Figure = {
  alt: "Minh ngồi gõ máy tính, bên cạnh là toà nhà công ty F và con dấu lương 7 triệu",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M82 98 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0", tone: "text", at: 0 },
    { kind: "path", d: "M100 116 L100 176 M100 138 L146 164", tone: "text", at: 0.3 },
    { kind: "text", text: "Minh", x: 100, y: 62, size: 22, tone: "text", anchor: "middle", at: 0.5, enter: "sweep" },
    { kind: "path", d: "M45 176 L215 176 M58 176 L58 200 M202 176 L202 200", tone: "text", at: 1.3 },
    { kind: "path", d: "M152 124 L204 124 L204 164 L152 164 Z M142 170 L214 170", tone: "text", at: 1.6 },
    { kind: "text", text: "</>", x: 178, y: 152, size: 20, tone: "text", anchor: "middle", font: "mono", at: 1.9, enter: "sweep" },
    { kind: "path", d: "M232 176 L352 176 M250 176 L250 72 L334 72 L334 176", tone: "text", at: 2 },
    { kind: "path", d: "M264 90 L282 90 L282 106 L264 106 Z M302 90 L320 90 L320 106 L302 106 Z M264 122 L282 122 L282 138 L264 138 Z M302 122 L320 122 L320 138 L302 138 Z M283 176 L283 152 L301 152 L301 176", tone: "text", at: 2.4 },
    { kind: "path", d: "M268 14 L316 14 L316 60 L268 60 Z M292 60 L292 72", tone: "ink", at: 2.8 },
    { kind: "text", text: "F", x: 292, y: 45, size: 22, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 3, enter: "sweep" },
    { kind: "text", text: "công ty F", x: 292, y: 204, size: 20, tone: "text", anchor: "middle", at: 3.1, enter: "sweep" },
    { kind: "group", enter: "pop", at: 4.7, parts: [
      { kind: "path", d: "M88 211 L212 211 A4 4 0 0 1 216 215 L216 245 A4 4 0 0 1 212 249 L88 249 A4 4 0 0 1 84 245 L84 215 A4 4 0 0 1 88 211 Z", tone: "ink" },
      { kind: "text", text: "7.000.000đ", x: 150, y: 237.5, size: 20, tone: "ink", anchor: "middle", font: "mono", weight: 600 },
    ] },
  ],
};
export const figJob: Figure = {
  alt: "Buổi tối Minh ngồi làm thêm một app gọi món cho chuỗi quán nhậu, được trả 10 triệu",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M48 16 a17 17 0 1 0 17 23 a13 13 0 0 1 -17 -23", tone: "ink", at: 0 },
    { kind: "path", d: "M63 94 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0", tone: "text", at: 0.2 },
    { kind: "path", d: "M78 109 L78 162 M78 128 L114 150", tone: "text", at: 0.4 },
    { kind: "path", d: "M36 162 L164 162 M48 162 L48 186 M152 162 L152 186", tone: "text", at: 0.7 },
    { kind: "path", d: "M120 114 L160 114 L160 150 L120 150 Z M112 156 L168 156", tone: "text", at: 1 },
    { kind: "text", text: "10.000.000đ", x: 100, y: 232, size: 21, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 2, enter: "pop" },
    { kind: "path", d: "M206 36 L266 36 A10 10 0 0 1 276 46 L276 162 A10 10 0 0 1 266 172 L206 172 A10 10 0 0 1 196 162 L196 46 A10 10 0 0 1 206 36 Z", tone: "text", at: 2.8 },
    { kind: "path", d: "M226 48 L246 48 M208 70 L218 70 L218 80 L208 80 Z M226 75 L264 75 M208 96 L218 96 L218 106 L208 106 Z M226 101 L264 101 M208 122 L218 122 L218 132 L208 132 Z M226 127 L254 127", tone: "text", at: 3.1 },
    { kind: "path", d: "M212 146 L260 146 A4 4 0 0 1 264 150 L264 156 A4 4 0 0 1 260 160 L212 160 A4 4 0 0 1 208 156 L208 150 A4 4 0 0 1 212 146 Z", tone: "accent", at: 3.5 },
    { kind: "text", text: "app gọi món", x: 236, y: 200, size: 20, tone: "text", anchor: "middle", at: 3.6, enter: "sweep" },
    { kind: "path", d: "M300 114 L300 170 L336 170 L336 114 M336 126 q16 0 16 14 q0 14 -16 14", tone: "text", at: 3.8 },
    { kind: "path", d: "M296 114 q4 -12 13 -5 q7 -10 15 0 q10 -6 16 5 Z", tone: "ink", at: 4 },
    { kind: "text", text: "chuỗi", x: 322, y: 198, size: 20, tone: "text", anchor: "middle", at: 4.1, enter: "sweep" },
    { kind: "text", text: "quán nhậu", x: 322, y: 218, size: 20, tone: "text", anchor: "middle", at: 4.25, enter: "sweep" },
  ],
};
export const figHoi: Figure = {
  alt: "Minh giơ hai tay thắc mắc, 1 triệu bay đi nộp thuế",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M92 122 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0", tone: "text", at: 0 },
    { kind: "path", d: "M110 140 L110 196 M110 158 L84 140 M110 158 L136 140 M110 196 L92 232 M110 196 L128 232", tone: "text", at: 0.2 },
    { kind: "text", text: "?", x: 110, y: 86, size: 40, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 0.7, enter: "pop" },
    { kind: "path", d: "M152 152 C184 152 204 142 216 120 M216 120 L203 125 M216 120 L215 134", tone: "accent", at: 1 },
    { kind: "text", text: "1.000.000đ", x: 262, y: 100, size: 20, tone: "accent-strong", anchor: "middle", font: "mono", weight: 600, at: 1.3, enter: "sweep" },
    { kind: "text", text: "đi nộp thuế", x: 262, y: 68, size: 20, tone: "text", anchor: "middle", at: 1.5, enter: "sweep" },
  ],
};
export const figQuy: Figure = {
  alt: "Hũ quỹ chung chia tiền ra ba nơi: trường công lập, bệnh viện, cầu đường",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M126 7.6 L126 77.8 C126 90.4 131.4 94 142.2 94 L217.8 94 C228.6 94 234 90.4 234 77.8 L234 7.6 M118.8 7.6 L133.2 7.6 M226.8 7.6 L241.2 7.6", tone: "text", at: 0 },
    { kind: "path", d: "M132.3 81.4 a9.9 9.9 0 1 0 19.8 0 a9.9 9.9 0 1 0 -19.8 0 M155.7 82.3 a9.9 9.9 0 1 0 19.8 0 a9.9 9.9 0 1 0 -19.8 0 M179.1 81.4 a9.9 9.9 0 1 0 19.8 0 a9.9 9.9 0 1 0 -19.8 0 M202.5 82.3 a9.9 9.9 0 1 0 19.8 0 a9.9 9.9 0 1 0 -19.8 0 M144 63.4 a9.9 9.9 0 1 0 19.8 0 a9.9 9.9 0 1 0 -19.8 0 M190.8 63.4 a9.9 9.9 0 1 0 19.8 0 a9.9 9.9 0 1 0 -19.8 0", tone: "ink", at: 0.5 },
    { kind: "text", text: "quỹ chung", x: 250.2, y: 58, size: 23, tone: "ink", at: 0.9, enter: "sweep" },
    { kind: "path", d: "M153 103 C136.8 121 99 117.4 77.4 137.2 M90 133.6 L77.4 137.2 L81 123.7", tone: "ink", at: 1.6 },
    { kind: "path", d: "M31.5 209.2 L31.5 179.5 L112.5 179.5 L112.5 209.2 M27.9 179.5 L59.4 179.5 M84.6 179.5 L116.1 179.5 M59.4 179.5 L72 167.8 L84.6 179.5 M72 167.8 L72 153.4 M66.6 209.2 L66.6 193.9 L77.4 193.9 L77.4 209.2 M39.6 186.7 L51.3 186.7 L51.3 196.6 L39.6 196.6 Z M92.7 186.7 L104.4 186.7 L104.4 196.6 L92.7 196.6 Z", tone: "text", at: 1.8 },
    { kind: "path", d: "M72 153.4 L81.9 156.6 L72 159.7", tone: "ink", at: 2.1 },
    { kind: "text", text: "trường công lập", x: 72, y: 238, size: 20, tone: "text", anchor: "middle", at: 2, enter: "sweep" },
    { kind: "path", d: "M180 103 L180 139 M171.9 130 L180 139.9 L188.1 130", tone: "ink", at: 2.2 },
    { kind: "path", d: "M153 209.2 L153 162.4 L207 162.4 L207 209.2 M145.8 209.2 L214.2 209.2 M173.7 209.2 L173.7 194.8 L186.3 194.8 L186.3 209.2", tone: "text", at: 2.4 },
    { kind: "path", d: "M180 169.6 L180 185.8 M171.9 177.7 L188.1 177.7", tone: "ink", at: 2.6 },
    { kind: "text", text: "bệnh viện", x: 180, y: 238, size: 20, tone: "text", anchor: "middle", at: 2.6, enter: "sweep" },
    { kind: "path", d: "M207 103 C223.2 121 261 117.4 282.6 137.2 M270 133.6 L282.6 137.2 L279 123.7", tone: "ink", at: 2.8 },
    { kind: "path", d: "M244.8 189.4 L331.2 189.4 M250.2 189.4 Q288 144.4 325.8 189.4 M269.1 189.4 L269.1 172.3 M288 189.4 L288 166.9 M306.9 189.4 L306.9 172.3", tone: "text", at: 3 },
    { kind: "path", d: "M253.8 205.6 q5.4 -5.4 10.8 0 q5.4 5.4 10.8 0 M298.8 205.6 q5.4 -5.4 10.8 0 q5.4 5.4 10.8 0", tone: "ink", at: 3.3 },
    { kind: "text", text: "cầu đường", x: 288, y: 238, size: 20, tone: "text", anchor: "middle", at: 3.3, enter: "sweep" },
  ],
};
export const figCua: Figure = {
  alt: "Nhà Minh. Trước cửa chỉ có một hình người nét đứt và dấu hỏi: chưa thấy ai tới thu tiền",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M48 114 L130 54 L212 114 M64 104 L64 220 L196 220 L196 104", tone: "text", at: 0 },
    { kind: "path", d: "M112 220 L112 162 L148 162 L148 220 M140 191 L140 195", tone: "text", at: 0.6 },
    { kind: "path", d: "M162 136 L182 136 L182 156 L162 156 Z", tone: "text", at: 0.8 },
    { kind: "text", text: "nhà Minh", x: 130, y: 248, size: 20, tone: "text", anchor: "middle", at: 0.9, enter: "sweep" },
    { kind: "path", d: "M283 132 A15 15 0 0 1 281.7 138 M277.4 143.7 A15 15 0 0 1 271.8 146.5 M264.7 146.6 A15 15 0 0 1 259.1 144 M254.5 138.5 A15 15 0 0 1 253 132.5 M254.5 125.5 A15 15 0 0 1 258.2 120.6 M264.7 117.4 A15 15 0 0 1 270.8 117.3 M277.4 120.3 A15 15 0 0 1 281.3 125", tone: "ink", at: 2 },
    { kind: "path", d: "M268 147 L268 153 M268 160 L268 166 M268 173 L268 179 M268 186 L268 192 M268 162 L262.4 164.2 M255.9 166.7 L250.3 168.8 M243.7 171.3 L242 172 M268 162 L273 165.3 M278.8 169.2 L283.8 172.5 M289.6 176.4 L292 178 M268 196 L265.5 201.4 M262.5 207.8 L260 213.2 M257 219.6 L254.5 225 M268 196 L270.5 201.4 M273.5 207.8 L276 213.2 M279 219.6 L281.5 225", tone: "ink", at: 2.1 },
    { kind: "text", text: "?", x: 268, y: 100, size: 34, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 2.4, enter: "pop" },
    { kind: "text", text: "chưa thấy ai tới thu", x: 268, y: 253, size: 20, tone: "ink", anchor: "middle", at: 2.6, enter: "sweep" },
  ],
};
export const figGop: Figure = {
  alt: "Mọi người góp thuế vào quỹ chung, quỹ chung đem đi xây trường: góp sẵn rồi nên khỏi gõ cửa từng nhà",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M26 96 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M36 106 L36 140 M60 96 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M70 106 L70 140 M94 96 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M104 106 L104 140", tone: "text", at: 0 },
    { kind: "text", text: "mọi người", x: 70, y: 170, size: 20, tone: "text", anchor: "middle", at: 0.6, enter: "sweep" },
    { kind: "path", d: "M124 120 L160 120 M151 112 L160 120 L151 128", tone: "ink", at: 1 },
    { kind: "text", text: "thuế", x: 142, y: 98, size: 20, tone: "ink", anchor: "middle", at: 1.1, enter: "sweep" },
    { kind: "path", d: "M172 86 L240 86 M179 86 L179 140 Q179 156 195 156 L217 156 Q233 156 233 140 L233 86", tone: "text", at: 1.4 },
    { kind: "path", d: "M190 141 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M208 141 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M199 125 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0", tone: "ink", at: 1.6 },
    { kind: "text", text: "quỹ chung", x: 206, y: 184, size: 20, tone: "ink", anchor: "middle", at: 1.7, enter: "sweep" },
    { kind: "path", d: "M250 120 L284 120 M275 112 L284 120 L275 128", tone: "ink", at: 2.1 },
    { kind: "path", d: "M296 150 L296 114 L348 114 L348 150 M292 150 L352 150 M322 114 L322 94 M316 150 L316 134 L328 134 L328 150", tone: "text", at: 2.3 },
    { kind: "path", d: "M322 94 L333 98 L322 102", tone: "ink", at: 2.5 },
    { kind: "text", text: "trường", x: 322, y: 178, size: 20, tone: "text", anchor: "middle", at: 2.5, enter: "sweep" },
    { kind: "text", text: "góp sẵn rồi, khỏi gõ cửa từng nhà", x: 180, y: 234, size: 21, tone: "text", anchor: "middle", at: 2.8, enter: "sweep" },
  ],
};
export const figCoc: Figure = {
  alt: "Toà nhà cơ quan thuế, bên dưới là tấm thẻ ghi tên Minh, tạm nộp 1 triệu",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M104 76 L180 34 L256 76 Z M100 140 L260 140", tone: "text", at: 0 },
    { kind: "path", d: "M126 84 L126 132 M162 84 L162 132 M198 84 L198 132 M234 84 L234 132", tone: "text", at: 0.5 },
    { kind: "text", text: "cơ quan thuế", x: 180, y: 168, size: 20, tone: "text", anchor: "middle", at: 0.9, enter: "sweep" },
    { kind: "path", d: "M66 182 L294 182 A6 6 0 0 1 300 188 L300 242 A6 6 0 0 1 294 248 L66 248 A6 6 0 0 1 60 242 L60 188 A6 6 0 0 1 66 182 Z", tone: "ink", at: 1.6 },
    { kind: "text", text: "tên: Minh", x: 180, y: 210, size: 20, tone: "text", anchor: "middle", at: 1.9, enter: "sweep" },
    { kind: "text", text: "tạm nộp 1.000.000đ", x: 180, y: 234, size: 20, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 2.3, enter: "sweep" },
  ],
};
export const figBuoc: Figure = {
  alt: "Ba việc để lấy lại tiền: xin khách tờ chứng từ khấu trừ thuế, khai quyết toán trên eTax Mobile, chọn hoàn thuế và điền số tài khoản",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M52 52 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0", tone: "ink", at: 0 },
    { kind: "text", text: "1", x: 74, y: 59.5, size: 20, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 0.2, enter: "sweep" },
    { kind: "text", text: "xin khách tờ chứng từ", x: 108, y: 48, size: 22, tone: "text", at: 0.4, enter: "sweep" },
    { kind: "text", text: "khấu trừ thuế", x: 108, y: 72, size: 22, tone: "text", at: 0.7, enter: "sweep" },
    { kind: "path", d: "M52 126 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0", tone: "ink", at: 1.3 },
    { kind: "text", text: "2", x: 74, y: 133.5, size: 20, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 1.5, enter: "sweep" },
    { kind: "text", text: "khai quyết toán", x: 108, y: 122, size: 22, tone: "text", at: 1.6, enter: "sweep" },
    { kind: "text", text: "trên eTax Mobile", x: 108, y: 146, size: 22, tone: "text", at: 1.9, enter: "sweep" },
    { kind: "path", d: "M52 200 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0", tone: "ink", at: 2.5 },
    { kind: "text", text: "3", x: 74, y: 207.5, size: 20, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 2.7, enter: "sweep" },
    { kind: "text", text: "chọn hoàn thuế,", x: 108, y: 196, size: 22, tone: "text", at: 2.8, enter: "sweep" },
    { kind: "text", text: "điền số tài khoản", x: 108, y: 220, size: 22, tone: "text", at: 3.1, enter: "sweep" },
  ],
};
export const figKhoa: Figure = {
  alt: "Ổ khoá: thuế là khoản bắt buộc phải đóng. Loại Minh vừa gặp là thuế thu nhập cá nhân",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M154 62 L206 62 A4 4 0 0 1 210 66 L210 104 A4 4 0 0 1 206 108 L154 108 A4 4 0 0 1 150 104 L150 66 A4 4 0 0 1 154 62 Z", tone: "accent", at: 0 },
    { kind: "path", d: "M162 62 L162 46 C162 22 198 22 198 46 L198 62 M180 78 L180 92", tone: "accent", at: 0.4 },
    { kind: "text", text: "bắt buộc phải đóng", x: 180, y: 140, size: 22, tone: "text", anchor: "middle", at: 0.9, enter: "sweep" },
    { kind: "text", text: "thuế thu nhập cá nhân", x: 180, y: 198, size: 25, tone: "ink", anchor: "middle", at: 2.9, enter: "sweep" },
    { kind: "path", d: "M72 216 Q180 224 288 214", tone: "ink", at: 3.5 },
    { kind: "text", text: "kiếm được tiền thì góp một phần", x: 180, y: 248, size: 20, tone: "text", anchor: "middle", at: 3.7, enter: "sweep" },
  ],
};
export const figSplit: Figure = {
  alt: "10 triệu tách làm hai: 9 triệu về tay Minh, 1 triệu nộp thuế",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M106 22 L254 22 A6 6 0 0 1 260 28 L260 64 A6 6 0 0 1 254 70 L106 70 A6 6 0 0 1 100 64 L100 28 A6 6 0 0 1 106 22 Z", tone: "text", at: 0 },
    { kind: "text", text: "10.000.000đ", x: 180, y: 52, size: 20, tone: "text", anchor: "middle", font: "mono", at: 0.3, enter: "sweep" },
    { kind: "path", d: "M150 70 L105 136 M105 136 L106 121 M105 136 L118 129", tone: "text", at: 0.7 },
    { kind: "text", text: "9.000.000đ", x: 95, y: 172, size: 20, tone: "text", anchor: "middle", font: "mono", at: 1, enter: "sweep" },
    { kind: "text", text: "về tay Minh", x: 95, y: 200, size: 20, tone: "text", anchor: "middle", at: 1.2, enter: "sweep" },
    { kind: "path", d: "M210 70 L255 136 M255 136 L254 121 M255 136 L242 129", tone: "accent", at: 1.6 },
    { kind: "text", text: "1.000.000đ", x: 265, y: 172, size: 20, tone: "accent-strong", anchor: "middle", font: "mono", weight: 600, at: 2, enter: "pop" },
    { kind: "text", text: "nộp thuế thay Minh", x: 265, y: 200, size: 20, tone: "text", anchor: "middle", at: 2.2, enter: "sweep" },
  ],
};
export const figTam: Figure = {
  alt: "Con số 10% trong vòng nét đứt, ghi chú tạm tính thôi",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M254 112 A74 74 0 0 1 253.6 119.9 M251.8 129.7 A74 74 0 0 1 249.5 137.3 M245.5 146.4 A74 74 0 0 1 241.5 153.2 M235.4 161.1 A74 74 0 0 1 229.8 166.7 M222 172.9 A74 74 0 0 1 215.3 177.1 M206.2 181.2 A74 74 0 0 1 198.7 183.6 M188.9 185.5 A74 74 0 0 1 181 186 M171.1 185.5 A74 74 0 0 1 163.3 184.1 M153.8 181.2 A74 74 0 0 1 146.5 178 M138 172.9 A74 74 0 0 1 131.7 168 M124.6 161.1 A74 74 0 0 1 119.7 154.9 M114.5 146.4 A74 74 0 0 1 111.2 139.2 M108.2 129.7 A74 74 0 0 1 106.7 121.9 M106 112 A74 74 0 0 1 106.4 104.1 M108.2 94.3 A74 74 0 0 1 110.5 86.7 M114.5 77.6 A74 74 0 0 1 118.5 70.8 M124.6 62.9 A74 74 0 0 1 130.2 57.3 M138 51.1 A74 74 0 0 1 144.7 46.9 M153.8 42.8 A74 74 0 0 1 161.3 40.4 M171.1 38.5 A74 74 0 0 1 179 38 M188.9 38.5 A74 74 0 0 1 196.7 39.9 M206.2 42.8 A74 74 0 0 1 213.5 46 M222 51.1 A74 74 0 0 1 228.3 56 M235.4 62.9 A74 74 0 0 1 240.3 69.1 M245.5 77.6 A74 74 0 0 1 248.8 84.8 M251.8 94.3 A74 74 0 0 1 253.3 102.1", tone: "ink", at: 0 },
    { kind: "text", text: "10%", x: 180, y: 131, size: 54, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 0.3, enter: "pop" },
    { kind: "text", text: "tạm tính thôi", x: 180, y: 232, size: 23, tone: "text", anchor: "middle", at: 0.9, enter: "sweep" },
  ],
};
export const figCan: Figure = {
  alt: "Quyết toán thuế như cái cân: một bên là thuế thật, một bên là số đã tạm nộp",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M180 62 L180 222 M140 222 L220 222 M80 78 L280 78 M80 78 L58 132 M80 78 L102 132 M52 132 Q80 158 108 132 M280 78 L258 132 M280 78 L302 132 M252 132 Q280 158 308 132", tone: "text", at: 0 },
    { kind: "text", text: "thuế thật", x: 80, y: 186, size: 20, tone: "text", anchor: "middle", at: 1.1, enter: "sweep" },
    { kind: "text", text: "đã tạm nộp", x: 282, y: 186, size: 20, tone: "ink", anchor: "middle", at: 1.5, enter: "sweep" },
    { kind: "text", text: "quyết toán thuế", x: 180, y: 38, size: 23, tone: "ink", anchor: "middle", at: 2.5, enter: "sweep" },
  ],
};
export const figDoc: Figure = {
  alt: "Tờ quyết toán công ty làm thay: lương được tính lại, khoản job ngoài bị bỏ qua",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M76 20 L284 20 A6 6 0 0 1 290 26 L290 232 A6 6 0 0 1 284 238 L76 238 A6 6 0 0 1 70 232 L70 26 A6 6 0 0 1 76 20 Z", tone: "text", at: 0 },
    { kind: "path", d: "M92 60 L190 60 M92 138 L268 138", tone: "text", at: 0.5 },
    { kind: "text", text: "lương: tính lại", x: 92, y: 110, size: 20, tone: "text", at: 0.8, enter: "sweep" },
    { kind: "path", d: "M240 98 L248 108 L264 86", tone: "accent", at: 1.2 },
    { kind: "text", text: "job ngoài: bỏ qua", x: 92, y: 182, size: 20, tone: "ink", at: 1.6, enter: "sweep" },
  ],
};
export const figHu: Figure = {
  alt: "Cái hũ của nhà nước, bên trong còn 1 triệu của Minh",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M118 72 L242 72 M128 72 L128 196 Q128 224 156 224 L204 224 Q232 224 232 196 L232 72", tone: "text", at: 0 },
    { kind: "fill", d: "M156 186 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0", tone: "ink", opacity: 0.2, at: 0.8 },
    { kind: "path", d: "M156 186 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0", tone: "ink", at: 0.8 },
    { kind: "text", text: "1.000.000đ", x: 180, y: 42, size: 20, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 1.1, enter: "pop" },
    { kind: "text", text: "ở lại với nhà nước", x: 180, y: 252, size: 20, tone: "text", anchor: "middle", at: 1.5, enter: "sweep" },
  ],
};
export const figApp: Figure = {
  alt: "Điện thoại mở ứng dụng eTax Mobile: cộng lương cả năm với 10 triệu job ngoài, thuế thật 0 đồng",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M118 15 L242 15 A18 18 0 0 1 260 33 L260 227 A18 18 0 0 1 242 245 L118 245 A18 18 0 0 1 100 227 L100 33 A18 18 0 0 1 118 15 Z", tone: "text", at: 0 },
    { kind: "path", d: "M165 33 L195 33", tone: "text", at: 0.4 },
    { kind: "text", text: "eTax Mobile", x: 180, y: 61, size: 20, tone: "text", anchor: "middle", font: "mono", at: 0.5, enter: "sweep" },
    { kind: "text", text: "lương cả năm", x: 180, y: 88, size: 20, tone: "text", anchor: "middle", at: 0.7, enter: "sweep" },
    { kind: "text", text: "+ 10 triệu job ngoài", x: 180, y: 114, size: 20, tone: "text", anchor: "middle", at: 1.1, enter: "sweep" },
    { kind: "path", d: "M125 132 L235 132", tone: "text", at: 1.5 },
    { kind: "text", text: "thuế thật", x: 180, y: 168, size: 20, tone: "text", anchor: "middle", at: 1.8, enter: "sweep" },
    { kind: "text", text: "0đ", x: 180, y: 208, size: 26, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 2.5, enter: "pop" },
  ],
};
export const figPhone: Figure = {
  alt: "Điện thoại hiện thông báo tiền thuế nộp thừa về lại tài khoản",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M118 15 L242 15 A18 18 0 0 1 260 33 L260 227 A18 18 0 0 1 242 245 L118 245 A18 18 0 0 1 100 227 L100 33 A18 18 0 0 1 118 15 Z", tone: "text", at: 0 },
    { kind: "path", d: "M165 33 L195 33", tone: "text", at: 0.4 },
    { kind: "group", enter: "fall", at: 0.8, parts: [
      { kind: "path", d: "M114 70 L246 70 A8 8 0 0 1 254 78 L254 116 A8 8 0 0 1 246 124 L114 124 A8 8 0 0 1 106 116 L106 78 A8 8 0 0 1 114 70 Z", tone: "ink" },
      { kind: "text", text: "+1.000.000đ", x: 180, y: 103, size: 20, tone: "ink", anchor: "middle", font: "mono", weight: 600 },
    ] },
    { kind: "text", text: "tiền thuế nộp dư", x: 180, y: 172, size: 20, tone: "text", anchor: "middle", at: 1.4, enter: "sweep" },
  ],
};
export const figMuc: Figure = {
  alt: "Vạch 15,5 triệu một tháng là mức bắt đầu tính thuế. Cột thu nhập của Minh, lương 7 triệu cộng job ngoài, còn thấp xa vạch đó",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M60 210 L300 210", tone: "text", at: 0 },
    { kind: "path", d: "M60 92 L68 92 M76 92 L84 92 M92 92 L100 92 M108 92 L116 92 M124 92 L132 92 M140 92 L148 92 M156 92 L164 92 M172 92 L180 92 M188 92 L196 92 M204 92 L212 92 M220 92 L228 92 M236 92 L244 92 M252 92 L260 92 M268 92 L276 92 M284 92 L292 92", tone: "ink", at: 0.3 },
    { kind: "text", text: "15,5 triệu/tháng", x: 180, y: 76, size: 20, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 0.5, enter: "sweep" },
    { kind: "text", text: "trên vạch này mới bị tính thuế", x: 180, y: 44, size: 20, tone: "text", anchor: "middle", at: 0.9, enter: "sweep" },
    { kind: "path", d: "M110 156 L170 156 L170 210 L110 210 Z", tone: "text", at: 1.9 },
    { kind: "text", text: "Minh", x: 140, y: 238, size: 20, tone: "text", anchor: "middle", at: 2.1, enter: "sweep" },
    { kind: "text", text: "lương 7 triệu", x: 186, y: 192, size: 20, tone: "text", at: 2.3, enter: "sweep" },
    { kind: "fill", d: "M110 148 L170 148 L170 156 L110 156 Z", tone: "ink", opacity: 0.3, at: 2.7 },
    { kind: "path", d: "M110 148 L170 148 L170 156 L110 156 Z", tone: "ink", at: 2.7 },
    { kind: "text", text: "+ job ngoài", x: 186, y: 158, size: 20, tone: "ink", at: 2.8, enter: "sweep" },
  ],
};

/** Màn "khách báo đã chuyển khoản": khung chat và hai bóng chat vẽ dần. */
export const figChat: Figure = {
  alt: "Khung chat: Minh gửi file báo giá, khách hàng báo đã chuyển khoản",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M46 6 L314 6 A16 16 0 0 1 330 22 L330 238 A16 16 0 0 1 314 254 L46 254 A16 16 0 0 1 30 238 L30 22 A16 16 0 0 1 46 6 Z", tone: "text", at: 0 },
    { kind: "text", text: "khách hàng", x: 180, y: 34, size: 20, tone: "text", anchor: "middle", at: 0.4, enter: "sweep" },
    { kind: "path", d: "M44 48 L316 48", tone: "text", at: 0.5 },
    { kind: "path", d: "M92 56 L306 56 A12 12 0 0 1 318 68 L318 108 A12 12 0 0 1 306 120 L92 120 A12 12 0 0 1 80 108 L80 68 A12 12 0 0 1 92 56 Z", tone: "text", at: 1 },
    { kind: "text", text: "Chị ơi em gửi file báo giá,", x: 94, y: 84, size: 20, tone: "text", at: 1.2, enter: "sweep" },
    { kind: "text", text: "chị kiểm tra nhé", x: 94, y: 107, size: 20, tone: "text", at: 1.6, enter: "sweep" },
    { kind: "path", d: "M54 130 L280 130 A12 12 0 0 1 292 142 L292 160 A12 12 0 0 1 280 172 L54 172 A12 12 0 0 1 42 160 L42 142 A12 12 0 0 1 54 130 Z", tone: "ink", at: 2.2 },
    { kind: "text", text: "Chị chuyển rồi, em check nghe", x: 56, y: 158, size: 20, tone: "text", at: 2.4, enter: "sweep" },
  ],
};

/** Màn "sao có 9 triệu": khung chat có sẵn, thông báo +9.000.000đ rơi xuống. */
export const figChatNoti: Figure = {
  alt: "Khung chat với khách hàng, thông báo tài khoản cộng 9 triệu",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M46 6 L314 6 A16 16 0 0 1 330 22 L330 238 A16 16 0 0 1 314 254 L46 254 A16 16 0 0 1 30 238 L30 22 A16 16 0 0 1 46 6 Z", tone: "text" },
    { kind: "path", d: "M92 56 L306 56 A12 12 0 0 1 318 68 L318 108 A12 12 0 0 1 306 120 L92 120 A12 12 0 0 1 80 108 L80 68 A12 12 0 0 1 92 56 Z", tone: "text" },
    { kind: "text", text: "Chị ơi em gửi file báo giá,", x: 94, y: 84, size: 20, tone: "text" },
    { kind: "text", text: "chị kiểm tra nhé", x: 94, y: 107, size: 20, tone: "text" },
    { kind: "path", d: "M54 130 L280 130 A12 12 0 0 1 292 142 L292 160 A12 12 0 0 1 280 172 L54 172 A12 12 0 0 1 42 160 L42 142 A12 12 0 0 1 54 130 Z", tone: "ink" },
    { kind: "text", text: "Chị chuyển rồi, em check nghe", x: 56, y: 158, size: 20, tone: "text" },
    { kind: "group", enter: "fall", at: 0.2, parts: [
      { kind: "path", d: "M46 12 L314 12 A8 8 0 0 1 322 20 L322 46 A8 8 0 0 1 314 54 L46 54 A8 8 0 0 1 38 46 L38 20 A8 8 0 0 1 46 12 Z", tone: "accent", bg: true },
      { kind: "text", text: "Tài khoản: +9.000.000đ", x: 180, y: 39, size: 20, tone: "accent-strong", anchor: "middle", font: "mono", weight: 600 },
    ] },
    { kind: "text", text: "chốt 10 triệu mà?", x: 180, y: 220, size: 21, tone: "ink", anchor: "middle", at: 0.9, enter: "sweep" },
  ],
};

/** Minh nhắn khách hàng, khách trả lời. Chữ nằm trong ba tham số. */
export const figTalk2 = (m1: string, m2: string, bong: string, alt: string): Figure => ({
  alt,
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M45 148 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0", tone: "text", at: 0 },
    { kind: "path", d: "M60 163 L60 200 M60 174 L40 192 M60 174 L80 192 M60 200 L46 222 M60 200 L74 222", tone: "text", at: 0.2 },
    { kind: "text", text: "Minh", x: 60, y: 252, size: 20, tone: "text", anchor: "middle", at: 0.4, enter: "sweep" },
    { kind: "path", d: "M20 2 L192 2 A12 12 0 0 1 204 14 L204 58 A12 12 0 0 1 192 70 L20 70 A12 12 0 0 1 8 58 L8 14 A12 12 0 0 1 20 2 Z", tone: "text", at: 0.6 },
    { kind: "path", d: "M52 70 L57 124", tone: "text", at: 0.8 },
    { kind: "text", text: m1, x: 22, y: 31, size: 20, tone: "text", at: 0.9, enter: "sweep" },
    { kind: "text", text: m2, x: 22, y: 55, size: 20, tone: "text", at: 1.2, enter: "sweep" },
    { kind: "path", d: "M285 148 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0", tone: "text", at: 1.7 },
    { kind: "path", d: "M308 135 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0", tone: "text", at: 1.8 },
    { kind: "path", d: "M300 163 L300 200 M300 174 L280 192 M300 174 L320 192 M300 200 L286 222 M300 200 L314 222", tone: "text", at: 1.9 },
    { kind: "text", text: "khách hàng", x: 300, y: 252, size: 20, tone: "text", anchor: "middle", at: 2.1, enter: "sweep" },
    { kind: "path", d: "M162 78 L340 78 A12 12 0 0 1 352 90 L352 114 A12 12 0 0 1 340 126 L162 126 A12 12 0 0 1 150 114 L150 90 A12 12 0 0 1 162 78 Z", tone: "ink", at: 2.3 },
    { kind: "path", d: "M296 126 L298 131", tone: "ink", at: 2.5 },
    { kind: "text", text: bong, x: 251, y: 108, size: 20, tone: "text", anchor: "middle", at: 2.6, enter: "sweep" },
  ],
});

/** Minh nói chuyện với chị nhân sự; `bong` là chữ trong bóng của chị. */
export const figTalk = (bong: string): Figure => ({
  alt: "Minh và chị nhân sự đang nói chuyện",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M62 122 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0", tone: "text", at: 0 },
    { kind: "path", d: "M80 140 L80 195 M80 156 L55 180 M80 156 L105 180 M80 195 L62 224 M80 195 L98 224", tone: "text", at: 0.2 },
    { kind: "text", text: "Minh", x: 80, y: 253, size: 20, tone: "text", anchor: "middle", at: 0.4, enter: "sweep" },
    { kind: "path", d: "M267 122 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0", tone: "text", at: 0.6 },
    { kind: "path", d: "M295 106 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0", tone: "text", at: 0.7 },
    { kind: "path", d: "M285 140 L285 195 M285 156 L260 180 M285 156 L310 180 M285 195 L267 224 M285 195 L303 224", tone: "text", at: 0.8 },
    { kind: "text", text: "chị nhân sự", x: 285, y: 253, size: 20, tone: "text", anchor: "middle", at: 1, enter: "sweep" },
    { kind: "path", d: "M126 22 L302 22 A14 14 0 0 1 316 36 L316 60 A14 14 0 0 1 302 74 L126 74 A14 14 0 0 1 112 60 L112 36 A14 14 0 0 1 126 22 Z", tone: "ink", at: 1.3 },
    { kind: "path", d: "M250 74 L258 90 L270 74", tone: "ink", at: 1.5 },
    { kind: "text", text: bong, x: 214, y: 55, size: 20, tone: "text", anchor: "middle", at: 1.6, enter: "sweep" },
  ],
});

/** Biến thể của figHoi cho bài 2: chưa nhắc tới 1 triệu. */
export const figHoiTrong: Figure = {
  alt: "Minh giơ hai tay thắc mắc",
  crop: { y: 0, h: 260 },
  parts: [
    { kind: "path", d: "M92 122 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0", tone: "text", at: 0 },
    { kind: "path", d: "M110 140 L110 196 M110 158 L84 140 M110 158 L136 140 M110 196 L92 232 M110 196 L128 232", tone: "text", at: 0.2 },
    { kind: "text", text: "?", x: 110, y: 86, size: 40, tone: "ink", anchor: "middle", font: "mono", weight: 600, at: 0.7, enter: "pop" },
  ],
};
