# Sổ bài — Gross / Net

Sổ của chủ đề Gross / Net (`id: gross-net` trong `content/topics/index.ts`). Skill `viet-bai` đọc file này trước tiên và
ghi lại mỗi khi một bài qua trạm. Ba bậc: **1 · Nó là gì** → **2 · Nó đụng tới mình thế nào** → **3 · Mình tự xử lý được**.

## Bảng bài

Trạng thái ghi theo trạm: `① nhận ý` · `② dàn ý` · `③ tra luật` · `④ nháp` · `⑤ Minh sửa` · `⑥ soát` · `⑦ trên web`.

| id | bậc | kiểu | tên bài | trạng thái | ngày lên web | commit | file |
|---|---|---|---|---|---|---|---|
| gross-net-01 | 1 | tình huống | Deal lương 20 triệu, là 20 triệu nào? (tạm) | ⑥ soát | | | `content/topics/gross-net/story-01.ts` |

## Bài đang làm

### gross-net-01 · Deal lương 20 triệu, là 20 triệu nào? (tên tạm)
- Bậc · kiểu: 1 · Nó là gì — tình huống (Minh chốt 2026-12-23)
- Ý từ đâu: backlog 0c trong `docs/workflow/STATE.md` (ý Minh 2026-12-22: hai người ngồi bàn lương trước khi ký hợp
  đồng, HR hỏi "em muốn lương net hay gross…", mỗi lựa chọn ra một kết quả khác).
- Câu hỏi gốc của người đọc: HR hỏi "gross hay net", chọn cái nào thì tháng đầu về tài khoản bao nhiêu?
- Nhân vật: Minh (dev lương 7 triệu ở công ty F, như thue-03) đi phỏng vấn chỗ mới; người hỏi lương gọi là "chị HR",
  không đặt tên riêng.
- Dàn ý (Minh chốt 2026-12-23; không thêm nhánh "lương đóng bảo hiểm"):
  1. Chán lương 7 triệu, Minh đi phỏng vấn công ty khác.
  2. Phỏng vấn xong, chị HR hỏi: "Em mong muốn mức lương bao nhiêu?" — Minh: "Dạ, 20 triệu ạ."
  3. Chị HR: "20 triệu gross hay net em?"
  4. Màn chọn "Gross hay net?": Gross · Net · "Gross là gì vậy chị?"
     - "Gross là gì": 2 màn — gross là lương ghi trên hợp đồng, chưa trừ gì; net là tiền về tài khoản, đã trừ bảo
       hiểm và thuế → quay lại màn chọn.
     - Gross: tháng đầu tài khoản báo +17.780.000, "Ủa jztr?" → bảng lương: trừ bảo hiểm 10,5% = 2.100.000 → còn
       17,9 triệu, trừ 15,5 triệu giảm trừ bản thân, 2,4 triệu còn lại chịu thuế 5% = 120.000 → về tay 17,78 triệu.
     - Net: tháng đầu về đúng 20.000.000 → trên hợp đồng ghi gross khoảng 22,6 triệu, công ty trừ bảo hiểm và thuế
       giùm → cùng là "20 triệu", nói net thì công ty trả thêm chừng 2,6 triệu mỗi tháng.
  5. Chụm: không có cái nào "lời" hơn; miễn hai bên hiểu cùng một con số.
  6. Khi deal, nói rõ cả hai: "20 triệu net, tức gross khoảng 22,6 triệu, đúng không chị?"
  7. Kết bằng lời kể: Minh đọc dòng "Mức lương: … (gross)" trong hợp đồng, lần này biết là 20 triệu nào.
- Khái niệm mới: lương gross, lương net, bảo hiểm bắt buộc (phần người lao động đóng), giảm trừ bản thân.
- Minh chọn câu n3 (2026-12-23): "lương trên hợp đồng cao hơn 2,6 triệu" (thay "công ty trả thêm 2,6 triệu", vì công ty còn đóng 21% bảo hiểm phần riêng).
- Nhánh: `bai/gross-net-01` · link Preview: https://takeiteasy-9rrudlcdb-minhly-3677s-projects.vercel.app/chu-de/gross-net/1
- Con số cần tra: tỷ lệ người lao động đóng BHXH 8% · BHYT 1,5% · BHTN 1%; mức giảm trừ 15,5 triệu/tháng và thuế
  suất 5% bậc 1 (đã đọc gốc ở `docs/superpowers/specs/2026-12-23-thue-dot-2-luat-goc.md`, kiểm còn đúng cho 2027);
  trần lương đóng bảo hiểm (20 tháng lương cơ sở) để chắc 20–22,6 triệu không chạm trần; giả định không có người phụ
  thuộc, lương đóng bảo hiểm = lương gross. → kết quả ở `docs/content/gross-net/gross-net-01-luat-goc.md`
- Nhật ký: 2026-12-23 ① nhận ý · 2026-12-23 ② gửi dàn ý cho Minh · 2026-12-23 ② Minh chốt dàn ý (bậc 1, không thêm nhánh bảo hiểm) · 2026-12-23 ③ bắt đầu tra luật · 2026-12-23 ③ tra xong, số khớp; hỏi Minh câu "trả thêm 2,6 triệu" · 2026-12-23 ④ nháp trên nhánh `bai/gross-net-01` (17 màn, hình riêng `content/topics/gross-net/story-figures.ts`) · 2026-12-23 ④ gửi link Preview cho Minh · 2026-12-23 ⑤ Minh: "ổn", không sửa câu nào · 2026-12-23 ⑥ soát: verify xanh (vitest 332, e2e 135), smoke Preview 6/6, chờ Minh duyệt

## Chữ Minh — đừng sửa

**gross-net-01**
- màn n3: "lương trên hợp đồng cao hơn 2,6 triệu" (Minh chọn 2026-12-23)

## Luật đã tra

- **gross-net-01**: `docs/content/gross-net/gross-net-01-luat-goc.md` (tra 2026-12-23) — mọi số KHỚP dàn ý: BHXH 8%
  (Luật 41/2024/QH15 Điều 33), BHYT 1,5% (NĐ 188/2025 Điều 6, phần người lao động 1/3), BHTN 1% (NĐ 374/2025 Điều 4,
  Luật Việc làm 74/2025), 20 và 22,611 triệu dưới mọi trần; giảm trừ 15,5 triệu + bậc 5% chưa thấy đổi cho 2027.
  Gross cần để net 20 triệu = 22.611.000. Công ty còn đóng phần riêng 21% ngoài gross (chưa đọc gốc mức tai nạn lao động).

Mốc phải tra lại: lương cơ sở / trần đóng bảo hiểm mỗi lần đổi; giảm trừ gia cảnh nếu UBTVQH điều chỉnh.

## Ý cho bài sau

- "Lương đóng bảo hiểm" thấp hơn lương thật (HR: "bên chị ghi đóng bảo hiểm 5 triệu, còn lại là phụ cấp nhé"): về tay
  nhiều hơn hôm nay nhưng ốm đau, thai sản, thất nghiệp, lương hưu tính trên con số nhỏ — hợp bậc 2 hoặc 3.
- Ký net mà luật thuế đổi (giảm trừ tăng…) thì phần lợi về ai — hợp bậc 2.
- Tờ phiếu lương sinh ra từ lựa chọn của người chơi, và nút mở thẻ khái niệm giữa tình huống (backlog 0c, ý 3–4): cần
  kiểu màn mới → việc code, đưa vào backlog khi Minh muốn.
