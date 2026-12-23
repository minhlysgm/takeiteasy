# Sổ bài — Gross / Net

Sổ của chủ đề Gross / Net (`id: gross-net` trong `content/topics/index.ts`). Skill `viet-bai` đọc file này trước tiên và
ghi lại mỗi khi một bài qua trạm. Ba bậc: **1 · Nó là gì** → **2 · Nó đụng tới mình thế nào** → **3 · Mình tự xử lý được**.

## Bảng bài

Trạng thái ghi theo trạm: `① nhận ý` · `② dàn ý` · `③ tra luật` · `④ nháp` · `⑤ Minh sửa` · `⑥ soát` · `⑦ trên web`.

| id | bậc | kiểu | tên bài | trạng thái | ngày lên web | commit | file |
|---|---|---|---|---|---|---|---|
| gross-net-01 | 1 | tình huống | Deal lương 20 triệu, là 20 triệu nào? | ⑦ trên web | 2026-12-23 | 9c3c3f8 | `content/topics/gross-net/story-01.ts` |
| gross-net-02 | 2 | tình huống | Ghi lương bảo hiểm 6 triệu, mình mất gì? | ⑦ trên web | 2026-12-23 | ccb0c0f | `content/topics/gross-net/story-02.ts` |

## Bài đang làm

(chưa có — dàn ý và nhật ký của gross-net-01, gross-net-02 xem trong lịch sử git của file này)

## Chữ Minh — đừng sửa

**gross-net-01**
- màn n3: "lương trên hợp đồng cao hơn 2,6 triệu" (Minh chọn 2026-12-23)

## Luật đã tra

- **gross-net-01**: `docs/content/gross-net/gross-net-01-luat-goc.md` (tra 2026-12-23) — mọi số KHỚP dàn ý: BHXH 8%
  (Luật 41/2024/QH15 Điều 33), BHYT 1,5% (NĐ 188/2025 Điều 6, phần người lao động 1/3), BHTN 1% (NĐ 374/2025 Điều 4,
  Luật Việc làm 74/2025), 20 và 22,611 triệu dưới mọi trần; giảm trừ 15,5 triệu + bậc 5% chưa thấy đổi cho 2027.
  Gross cần để net 20 triệu = 22.611.000. Công ty còn đóng phần riêng 21% ngoài gross (chưa đọc gốc mức tai nạn lao động).

- **gross-net-02**: `docs/content/gross-net/gross-net-02-luat-goc.md` (tra 2026-12-23) — phụ cấp trả đều vẫn tính vào lương đóng
  bảo hiểm (Luật BHXH Điều 31), khai thấp = trốn đóng (Điều 39), phạt cả người lao động (NĐ 283/2026 Điều 48); trợ cấp
  thất nghiệp 60%, 2 năm → 3 tháng (Luật Việc làm 74/2025 Điều 39); phần công ty hơn 21% (21,5% → 21,3% từ 01/02/2027).

Mốc phải tra lại: phần công ty đóng TNLĐ-BNN (0,3% hết 2027, NĐ 424/2026); lương tối thiểu vùng I (5,7 triệu năm 2027 — 6 triệu chỉ dư 300.000); lương cơ sở / trần đóng bảo hiểm mỗi lần đổi; giảm trừ gia cảnh nếu UBTVQH điều chỉnh.

## Ý cho bài sau

- "Lương đóng bảo hiểm" thấp hơn lương thật (HR: "bên chị ghi đóng bảo hiểm 5 triệu, còn lại là phụ cấp nhé"): về tay
  nhiều hơn hôm nay nhưng ốm đau, thai sản, thất nghiệp, lương hưu tính trên con số nhỏ — hợp bậc 2 hoặc 3.
- Ký net mà luật thuế đổi (giảm trừ tăng…) thì phần lợi về ai — hợp bậc 2.
- Tờ phiếu lương sinh ra từ lựa chọn của người chơi, và nút mở thẻ khái niệm giữa tình huống (backlog 0c, ý 3–4): cần
  kiểu màn mới → việc code, đưa vào backlog khi Minh muốn.
