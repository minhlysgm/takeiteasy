# Sổ bài — Thuế

Sổ của chủ đề Thuế (`id: thue` trong `content/topics/index.ts`). Skill `viet-bai` đọc file này trước tiên và ghi lại
mỗi khi một bài qua trạm. Ba bậc: **1 · Nó là gì** → **2 · Nó đụng tới mình thế nào** → **3 · Mình tự xử lý được**.

## Bảng bài

Trạng thái ghi theo trạm: `① nhận ý` · `② dàn ý` · `③ tra luật` · `④ nháp` · `⑤ Minh sửa` · `⑥ soát` · `⑦ trên web`.

| id | bậc | kiểu | tên bài | trạng thái | ngày lên web | commit | file |
|---|---|---|---|---|---|---|---|
| thue-01 | 1 | thẻ chạm | Tháng này bạn có đóng thuế không? | ⑦ trên web | 2026-12-21 | 00dd24b | `content/topics/thue/card-01.ts` |
| thue-02 | 1 | tình huống | Thuế là gì, sao tui phải đóng? | ⑦ trên web | 2026-12-23 | 9b00b5a | `content/topics/thue/story-02.ts` |
| thue-03 | 2 | tình huống | Làm thêm 10 triệu, sao về có 9? | ⑦ trên web | 2026-12-23 | 9b00b5a | `content/topics/thue/story-03.ts` |
| thue-04 | 3 | tình huống | Cuối năm: uỷ quyền hay tự quyết toán? | ⑦ trên web | 2026-12-23 | 9b00b5a | `content/topics/thue/story-04.ts` |
| thue-05 | 2 | thẻ chạm | Tăng lương mà nhảy bậc thuế, có bị lỗ không? | ⑦ trên web | 2026-12-23 | 0b640fd | `content/topics/thue/card-05.ts` |
| thue-06 | 3 | thẻ chạm | Nuôi mẹ ở quê, có được bớt thuế không? | ⑦ trên web | 2026-12-23 | 7707aac | `content/topics/thue/card-06.ts` |
| thue-07 | 2 | thẻ chạm | Thưởng Tết có bị trừ thuế không? | ⑦ trên web | 2026-12-23 | 9ea7999 | `content/topics/thue/card-07.ts` |

Hình của ba bài tình huống nằm chung ở `content/topics/thue/story-figures.ts`. Commit là commit merge vào `main`.

## Bài đang làm

Không có bài đang làm.

<!-- Mẫu cho một bài đang làm — chép xuống dưới, điền dần theo trạm:
### thue-05 · <tên tạm>
- Bậc · kiểu: …
- Câu hỏi gốc của người đọc: …
- Dàn ý (Minh chốt ngày …): mỗi màn một dòng
- Khái niệm mới: …
- Con số cần tra: …  → kết quả ở `docs/content/thue/thue-05-luat-goc.md`
- Nhánh: `bai/thue-05` · link Preview: …
- Nhật ký: YYYY-MM-DD ② Minh chốt dàn ý · …
-->

## Chữ Minh — đừng sửa

Chép nguyên từ `docs/superpowers/specs/2026-12-22-nguoi-thu-vi-lich-su-thao-luan.md` (chỗ đánh dấu "chữ của Minh").
Dưới đây giữ nguyên lời Minh. Trên web có đổi chút ít: ngoặc kép thẳng thành ngoặc cong, ngắt dòng theo nhịp chữ
chạy, thêm dấu chấm cuối câu (vd. thue-02), và có câu Claude viết nối tiếp chữ Minh (thue-04: "Minh mở ứng dụng eTax
Mobile, khai cả lương lẫn job ngoài."). Muốn sửa câu nào của Minh thì hỏi Minh trước.

**thue-03 · Làm thêm 10 triệu, sao về có 9?**
- Đây là Minh. Minh là Lập trình viên (dân trong ngành gọi là Dev) ở công ty F, với mức lương mà người người "ao ước".. 7 TRIỆU 1 THÁNG!
- Do lương thấp quá, Minh tìm thêm job ngoài và được trả 10 triệu cho phần mềm gọi món của 1 chuỗi quán nhậu
  (Minh gật đổi "quán nhậu" → "chuỗi quán nhậu" 2026-12-22)
- Làm xong phần mềm, sau khi bàn giao, khách báo đã chuyển khoản
- Khung chat trong hình: Chị ơi em gửi file báo giá, chị kiểm tra nhé / Chị chuyển rồi, em check nghe (rồi thông báo +9.000.000)
- Ủa jztr, sao có 9 triệu dẫy?
- Màn chọn: 1 triệu của tui đâu? + Minh nên làm gì?
- Chọn "Nhắn đòi" thì vẽ lời Minh: Chị ơi, bên chị chuyển thiếu 1 triệu
- Gọi người trả tiền là "khách hàng", không đặt tên riêng (không dùng "chị Hạnh kế toán").

**thue-02 · Thuế là gì, sao tui phải đóng?**
- Thuế là khoản tiền bắt buộc phải đóng, không có chuyện "muốn" hay "không muốn"

**thue-04 · Cuối năm: uỷ quyền hay tự quyết toán?**
- Minh mở ứng dụng eTax Mobile

Chữ Minh ở trang chủ (mockup B cũ, cùng file lịch sử) không thuộc bài Thuế nên không chép vào đây.

## Luật đã tra

- **thue-01** (thuế GTGT, trà sữa): nguồn nằm ngay trong bài, `sources` + `checkedOn` (2026-12-23) của
  `content/topics/thue/card-01.ts` — Luật Thuế GTGT 48/2024/QH15 (Điều 5, Điều 9), Nghị quyết 204/2025/QH15 (mức 8%
  tới hết 31/12/2026), Luật Quản lý thuế 108/2025/QH15 (Điều 4), Luật Giáo dục 2019 (Điều 99), Nghị quyết 217/2025/QH15.
- **thue-02 … thue-04** (thuế TNCN): `docs/superpowers/specs/2026-12-23-thue-dot-2-luat-goc.md` — đã đọc văn bản gốc
  Luật 109/2025/QH15, NQ 110/2025/UBTVQH15, NĐ 253/2026, Luật 108/2025/QH15, NĐ 252/2026, NĐ 254/2026, TT 89/2026.
  File này để nguyên chỗ cũ; bài mới thì ghi luật vào `docs/content/thue/<id bài>-luat-goc.md`.
- **thue-05** (biểu lũy tiến từng phần): `docs/content/thue/thue-05-luat-goc.md` — Luật 109/2025/QH15 Điều 8 khoản 2,
  Điều 9 khoản 2, Điều 10; NĐ 253/2026 Điều 46 khoản 1, Điều 50 khoản 2. Kiểm 2026-12-23.
- **thue-06** (người phụ thuộc): `docs/content/thue/thue-06-luat-goc.md` — Luật 109/2025 Điều 10; NĐ 253/2026 Điều 47, 48;
  NĐ 252/2026 Điều 6; TT 87/2026/TT-BTC Điều 3, 4 (lần đầu đọc); TT 90/2026/TT-BTC Điều 21, 23 (đăng ký thuế). Kiểm 2026-12-23.
- **thue-07** (thưởng Tết): `docs/content/thue/thue-07-luat-goc.md` — Luật 109/2025 Điều 3, 8, 9; NĐ 253/2026 Điều 8, 46,
  50, 51, 66; TT 89/2026 Điều 42; Luật BHXH 41/2024 Điều 31; NĐ 158/2025 Điều 7. Kiểm 2026-12-23.

Mốc phải tra lại:
- **Đầu 01/2027: mức thuế GTGT 8% hay 10%** (backlog 0h trong `docs/workflow/STATE.md`). Tới 14/12/2026 chưa có văn
  bản gia hạn 8%, nên thue-01 đang dùng 10%. Có gia hạn → hỏi Minh đổi bộ số (sẵn: trà sữa mật ong size S
  54.000đ = 50.000 + 4.000) + câu chữ; không có → sửa dòng nguồn 3 và `checkedOn` của thue-01.
- Chưa đọc: bản đính chính TT 89 (QĐ 2551/QĐ-BTC). (TT 87/2026 đã đọc cho thue-06: Điều 3, 4.) Bài nào dựa vào mẫu biểu,
  hồ sơ quyết toán thì đọc trước.
- **Hạn đăng ký người phụ thuộc 31/12** (thue-06) và mức 3 triệu (TT 87) / 6,2 triệu (NQ 110): kiểm lại khi có văn bản sửa;
  mức giảm trừ có thể đổi cho 2027.

## Ý cho bài sau

- Chỗ trống của ba bậc: bậc 1 có 2 bài, bậc 2 có 3 bài (thue-03, 05, 07), bậc 3 có 2 bài (thue-04, 06).
- Ý Claude gợi ý, Minh chưa chọn (2026-12-23): kiểm tra công ty đã nộp thuế cho mình chưa (bậc 3); đổi việc giữa năm thì
  quyết toán sao (bậc 3); bán hàng online có phải đóng thuế (bậc 1–2, luật mới đổi ngưỡng doanh thu).
- Ý có sẵn từ lúc tra luật đợt 2 (Claude gợi ý, Minh chưa chọn):
  - Bậc 2: sao có tiền bảo hiểm bắt buộc trừ trước khi tính thuế; lương cao lên thì thuế tính theo từng bậc ra sao.
  - Bậc 2: người phụ thuộc (giảm trừ gia cảnh) làm thuế nhẹ đi thế nào.
  - Bậc 3: hạn tự quyết toán "cuối tháng 4" rơi vào lễ 30/4 thì hạn thật là khi nào; nhớ xin chứng từ khấu trừ thuế.
- Tình huống "deal lương" (backlog 0c): hai người ngồi bàn lương trước khi ký hợp đồng, HR hỏi "em muốn lương net hay
  gross…", mỗi lựa chọn dẫn tới một kết quả khác. Ý này hợp với chủ đề Gross/Net hơn Thuế; ghi ở đây vì có đụng tới thuế
  bị trừ trong lương.
