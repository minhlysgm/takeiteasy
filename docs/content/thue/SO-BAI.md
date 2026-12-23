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
| thue-05 | 2 | thẻ chạm | Tăng lương mà nhảy bậc thuế, có bị lỗ không? | ⑥ soát | | | `content/topics/thue/card-05.ts` |

Hình của ba bài tình huống nằm chung ở `content/topics/thue/story-figures.ts`. Commit là commit merge vào `main`.

## Bài đang làm

### thue-05 · Tăng lương mà nhảy bậc thuế, có bị lỗ không?
- Bậc · kiểu: 2 · Nó đụng tới mình thế nào — thẻ chạm, kết bằng trò "Phiếu lương của bạn" có sẵn (`payslip`), không cần code mới
- Câu hỏi gốc: tăng lương mà "nhảy bậc thuế" thì về tay có ít đi không? Thuế lương tính thế nào khi lương cao lên?
- Dàn ý (Minh chốt 2026-12-23), mỗi màn một hình + một câu:
  1. Sếp tăng lương. Đồng nghiệp nhắc: "Coi chừng nhảy bậc thuế, về tay còn ít hơn." Đúng không?
  2. Thuế lương không tính trên cả lương, mà trên "phần tính thuế" = lương − bảo hiểm − 15,5 triệu giảm trừ.
  3. Phần tính thuế được cắt thành từng nấc: 10 triệu đầu 5%, tới 30 triệu 10%, tới 60 triệu 20%, tới 100 triệu 30%, trên nữa 35%.
  4. Phần tính thuế 10 triệu: thuế 500.000. Lên 11 triệu thì sao, cả 11 triệu bị 10%, tức 1,1 triệu?
  5. Không: chỉ 1 triệu vượt nấc bị 10%. Thuế 500.000 + 100.000 = 600.000; phần tính thuế tăng 1 triệu, về tay vẫn thêm 900.000.
  6. Vậy nhảy bậc không bao giờ làm về tay ít đi. "Thuế cao nhất 10%" khác "bị trừ 10% cả lương".
  7. Phần tính thuế 20 triệu: thuế 1,5 triệu, chỉ bằng 7,5%, không phải 10%.
  8. Trò cuối: "Phiếu lương của bạn" — gõ lương mình, coi dòng "thuế cao nhất …%" và số thuế thật.
- Khái niệm mới: biểu thuế lũy tiến từng phần (là gì: cắt phần tính thuế thành nấc, nấc cao chịu mức cao; bắt buộc:
  luật thuế TNCN; tiền đi đâu: như thuế khác, vào quỹ chung — bài 1–2); phần tính thuế (thu nhập tính thuế).
- Con số / điều cần tra: biểu 5 nấc (Luật 109/2025 Điều 9 khoản 2 — đã đọc, `gross-net-01-luat-goc.md`); giảm trừ
  15,5 triệu (Điều 10); bảo hiểm trừ trước thuế (Điều 8 khoản 2); công ty khấu trừ hằng tháng theo biểu lũy tiến
  (NĐ 253/2026 Điều 50 — `gross-net-03-luat-goc.md`). Kiểm lại: chữ "lũy tiến từng phần" và tên "thu nhập tính thuế" đúng văn bản.
- Luật: `docs/content/thue/thue-05-luat-goc.md` — mọi số khớp văn bản gốc. Chữ đổi theo luật: "nấc" → "bậc" (Điều 9
  khoản 2 gọi là bậc), màn 2 thêm "chưa kể người phụ thuộc" (Điều 10 còn giảm trừ người phụ thuộc). Bài vào bậc 2 sau
  thue-03 nên link đổi: bài này là `/chu-de/thue/4`, thue-04 lùi xuống `/chu-de/thue/5`.
- Nhánh: `bai/thue-05` · link Preview: https://takeiteasy-29jnjfqg7-minhly-3677s-projects.vercel.app/chu-de/thue/4
- Nhật ký: 2026-12-23 ① nhận ý (Minh chọn "thuế bậc thang" trong ý cho bài sau) · 2026-12-23 ② gửi dàn ý cho Minh · 2026-12-23 ② Minh chốt dàn ý → ③
  · 2026-12-23 ③ tra luật xong (`thue-05-luat-goc.md`) · 2026-12-23 ④ nháp: 7 màn kể + trò phiếu lương, verify xanh (vitest 358 / e2e 154)
  · 2026-12-23 ⑤ Minh: "ổn rồi", không sửa chữ · 2026-12-23 ⑥ soát: đọc lại 7 màn, verify xanh (vitest 358 / e2e 154); Minh dặn soát xong lên web luôn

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

Mốc phải tra lại:
- **Đầu 01/2027: mức thuế GTGT 8% hay 10%** (backlog 0h trong `docs/workflow/STATE.md`). Tới 14/12/2026 chưa có văn
  bản gia hạn 8%, nên thue-01 đang dùng 10%. Có gia hạn → hỏi Minh đổi bộ số (sẵn: trà sữa mật ong size S
  54.000đ = 50.000 + 4.000) + câu chữ; không có → sửa dòng nguồn 3 và `checkedOn` của thue-01.
- Chưa đọc: Thông tư 87/2026/TT-BTC (hướng dẫn thuế TNCN) và bản đính chính TT 89 (QĐ 2551/QĐ-BTC). Bài nào dựa vào
  mẫu biểu, hồ sơ quyết toán thì đọc hai văn bản này trước.

## Ý cho bài sau

- Chỗ trống của ba bậc: bậc 1 và bậc 2 mỗi bậc 2 bài (bậc 2 tính cả thue-05), bậc 3 mới có 1 bài.
- Ý có sẵn từ lúc tra luật đợt 2 (Claude gợi ý, Minh chưa chọn):
  - Bậc 2: sao có tiền bảo hiểm bắt buộc trừ trước khi tính thuế; lương cao lên thì thuế tính theo từng bậc ra sao.
  - Bậc 2: người phụ thuộc (giảm trừ gia cảnh) làm thuế nhẹ đi thế nào.
  - Bậc 3: hạn tự quyết toán "cuối tháng 4" rơi vào lễ 30/4 thì hạn thật là khi nào; nhớ xin chứng từ khấu trừ thuế.
- Tình huống "deal lương" (backlog 0c): hai người ngồi bàn lương trước khi ký hợp đồng, HR hỏi "em muốn lương net hay
  gross…", mỗi lựa chọn dẫn tới một kết quả khác. Ý này hợp với chủ đề Gross/Net hơn Thuế; ghi ở đây vì có đụng tới thuế
  bị trừ trong lương.
