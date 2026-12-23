# Sổ bài — Gross / Net

Sổ của chủ đề Gross / Net (`id: gross-net` trong `content/topics/index.ts`). Skill `viet-bai` đọc file này trước tiên và
ghi lại mỗi khi một bài qua trạm. Ba bậc: **1 · Nó là gì** → **2 · Nó đụng tới mình thế nào** → **3 · Mình tự xử lý được**.

## Bảng bài

Trạng thái ghi theo trạm: `① nhận ý` · `② dàn ý` · `③ tra luật` · `④ nháp` · `⑤ Minh sửa` · `⑥ soát` · `⑦ trên web`.

| id | bậc | kiểu | tên bài | trạng thái | ngày lên web | commit | file |
|---|---|---|---|---|---|---|---|
| gross-net-01 | 1 | tình huống | Deal lương 20 triệu, là 20 triệu nào? | ⑦ trên web | 2026-12-23 | 9c3c3f8 | `content/topics/gross-net/story-01.ts` |
| gross-net-02 | 2 | tình huống | Ghi lương bảo hiểm 6 triệu, mình mất gì? | ⑥ soát | | | `content/topics/gross-net/story-02.ts` |

## Bài đang làm

### gross-net-02 · Ghi lương bảo hiểm 6 triệu, mình mất gì? (tên tạm)
- Bậc · kiểu: 2 · Nó đụng tới mình thế nào — tình huống (Minh chốt 2026-12-23)
- Ý từ đâu: "Ý cho bài sau" của sổ này (HR ghi lương đóng bảo hiểm thấp, phần còn lại là phụ cấp).
- Câu hỏi gốc: HR muốn ghi lương đóng bảo hiểm thấp hơn lương thật — mình được gì, mất gì, và có đúng luật không?
- Nối bài 1: Minh đã chốt 20 triệu gross ở công ty mới, tới ngày ký hợp đồng.
- Dàn ý (Minh chốt 2026-12-23, giữ 6 triệu):
  1. Ngày ký hợp đồng 20 triệu gross. Chị HR: "Bên chị ghi lương đóng bảo hiểm 6 triệu, còn lại là phụ cấp nha em."
  2. Chị HR: "Vậy em đóng bảo hiểm ít, mỗi tháng về tay nhiều hơn."
  3. Màn chọn: "Dạ, vậy cũng được chị" · "Sao không ghi đủ 20 triệu ạ?" · "Phụ cấp thì có phải đóng bảo hiểm không chị?"
     - "Cũng được": tháng đầu về tay 19,18 triệu thay vì 17,78 — thêm khoảng 1,4 triệu.
     - "Sao không ghi đủ": chị HR: "ghi đủ thì công ty cũng phải đóng phần của công ty trên 20 triệu" → công ty bớt được
       khoảng 2,9 triệu mỗi tháng (21% × 14 triệu).
     - "Phụ cấp có phải đóng không": luật tính lương đóng bảo hiểm gồm cả phụ cấp trả đều mỗi tháng (chờ ③ xác nhận,
       và các khoản được loại ra như tiền ăn…).
  4. Chụm: tua nhanh 2 năm sau, công ty cắt giảm, Minh mất việc.
  5. Trợ cấp thất nghiệp tính 60% lương đóng bảo hiểm: 3,6 triệu/tháng thay vì 12 triệu.
  6. Lương hưu sau này cũng tính trên số đã đóng: những năm ghi 6 triệu kéo lương hưu xuống.
  7. Kết bằng lời kể: hai năm Minh về tay thêm khoảng 33 triệu, công ty bớt khoảng 70 triệu; Minh mất phần trợ cấp và
     lương hưu. Giờ Minh biết mình đang đổi cái gì lấy cái gì (không phán nên chọn gì).
- Khái niệm mới: lương đóng bảo hiểm, phụ cấp, trợ cấp thất nghiệp (là gì, bắt buộc không, tiền đi đâu).
- Con số cần tra: lương đóng bảo hiểm gồm những gì, khoản nào được loại ra (Luật BHXH 2024 Điều 31 + nghị định);
  sàn lương đóng bảo hiểm = lương tối thiểu vùng (6 triệu có trên sàn vùng I không); trợ cấp thất nghiệp 60% bình quân,
  trần, số tháng hưởng (Luật Việc làm 74/2025); phần công ty đóng 21% (+ tai nạn lao động); lương hưu tính trên bình
  quân tiền lương đóng; HR làm vậy có trái luật không, phạt gì (chỉ nói nếu luật ghi rõ).
- Nhật ký: 2026-12-23 ① nhận ý · 2026-12-23 ② gửi dàn ý cho Minh · 2026-12-23 ② Minh chốt dàn ý (ý a, giữ 6 triệu) · 2026-12-23 ③ bắt đầu tra luật · 2026-12-23 ③ tra xong (`docs/content/gross-net/gross-net-02-luat-goc.md`): ghi 14 triệu là "phụ cấp" để đóng trên 6 triệu = trốn đóng (Luật BHXH Điều 39.1.c), người lao động đồng ý cũng bị phạt 500.000–1 triệu (NĐ 283/2026 Điều 48.2.a); công ty bớt ~3 triệu/tháng (21,5%), >70 triệu/2 năm; trợ cấp thất nghiệp 3 tháng, hụt 25,2 triệu — hỏi Minh đổi mạch kết · 2026-12-23 Minh chọn A: thêm màn "trốn đóng", kết không phán · 2026-12-23 ④ tạo nhánh `bai/gross-net-02` · 2026-12-23 ④ nháp 17 màn; màn w2 ghi "hơn 21%" thay 21,5% (từ 01/02/2027 phần công ty là 21,3%, NĐ 424/2026) · 2026-12-23 ④ gửi link Preview https://takeiteasy-r9f8c5ecm-minhly-3677s-projects.vercel.app/chu-de/gross-net/2 · 2026-12-23 ⑤ Minh: "ổn", không sửa câu nào · 2026-12-23 ⑥ soát: verify xanh (vitest 333, e2e 136), smoke Preview 6/6, chờ Minh duyệt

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
