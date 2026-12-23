# Sổ bài — Gross / Net

Sổ của chủ đề Gross / Net (`id: gross-net` trong `content/topics/index.ts`). Skill `viet-bai` đọc file này trước tiên và
ghi lại mỗi khi một bài qua trạm. Ba bậc: **1 · Nó là gì** → **2 · Nó đụng tới mình thế nào** → **3 · Mình tự xử lý được**.

## Bảng bài

Trạng thái ghi theo trạm: `① nhận ý` · `② dàn ý` · `③ tra luật` · `④ nháp` · `⑤ Minh sửa` · `⑥ soát` · `⑦ trên web`.

| id | bậc | kiểu | tên bài | trạng thái | ngày lên web | commit | file |
|---|---|---|---|---|---|---|---|
| gross-net-01 | 1 | tình huống | Deal lương 20 triệu, là 20 triệu nào? | ⑦ trên web | 2026-12-23 | 9c3c3f8 | `content/topics/gross-net/story-01.ts` |
| gross-net-02 | 2 | tình huống | Ghi lương bảo hiểm 6 triệu, mình mất gì? | ⑦ trên web | 2026-12-23 | ccb0c0f | `content/topics/gross-net/story-02.ts` |
| gross-net-03 | 3 | thẻ chạm | Lương về rồi, sao biết bị trừ đúng? | ⑦ trên web | 2026-12-23 | 4b55d89 | `content/topics/gross-net/card-03.ts` |

## Bài đang làm

(không có bài đang làm)

## Chữ Minh — đừng sửa

**gross-net-01**
- màn n3: "lương trên hợp đồng cao hơn 2,6 triệu" (Minh chọn 2026-12-23)

**gross-net-03**
- màn 8: "…một chứng từ khấu trừ thuế của cả năm, để bạn tự quyết toán." (Minh chọn 2026-12-23)

## Luật đã tra

- **gross-net-01**: `docs/content/gross-net/gross-net-01-luat-goc.md` (tra 2026-12-23) — mọi số KHỚP dàn ý: BHXH 8%
  (Luật 41/2024/QH15 Điều 33), BHYT 1,5% (NĐ 188/2025 Điều 6, phần người lao động 1/3), BHTN 1% (NĐ 374/2025 Điều 4,
  Luật Việc làm 74/2025), 20 và 22,611 triệu dưới mọi trần; giảm trừ 15,5 triệu + bậc 5% chưa thấy đổi cho 2027.
  Gross cần để net 20 triệu = 22.611.000. Công ty còn đóng phần riêng 21% ngoài gross (chưa đọc gốc mức tai nạn lao động).

- **gross-net-02**: `docs/content/gross-net/gross-net-02-luat-goc.md` (tra 2026-12-23) — phụ cấp trả đều vẫn tính vào lương đóng
  bảo hiểm (Luật BHXH Điều 31), khai thấp = trốn đóng (Điều 39), phạt cả người lao động (NĐ 283/2026 Điều 48); trợ cấp
  thất nghiệp 60%, 2 năm → 3 tháng (Luật Việc làm 74/2025 Điều 39); phần công ty hơn 21% (21,5% → 21,3% từ 01/02/2027).

- **gross-net-03**: `docs/content/gross-net/gross-net-03-luat-goc.md` (tra 2026-12-23) — phiếu lương: BLLĐ 45/2019 Điều 95 khoản 3
  (bảng kê ghi rõ khoản khấu trừ; không bắt đủ 3 dòng); 10,5% khớp bài 1; **cơ quan BHXH** (không phải công ty) hằng tháng
  cung cấp thông tin đóng qua điện tử (Luật BHXH 41/2024 Điều 10 khoản 1 điểm c); VssID còn dùng (12/2026); công ty khấu
  trừ thuế hằng tháng (NĐ 253/2026 Điều 50); chứng từ khấu trừ: công ty phải lập 1 chứng từ/năm, trừ người đã ủy quyền
  quyết toán (NĐ 254/2026 Điều 24); đóng thiếu → tố cáo với cơ quan BHXH (Điều 131 khoản 2), tổng đài 1900 90 68.

Mốc phải tra lại: (gross-net-03) 01/03/2027 Luật 52/2026, 53/2026 — tên cơ quan nhận phản ánh; VssID còn tên cũ / mục "Quá trình tham gia" (chụp màn hình thật); tổng đài 1900 90 68; eTax Mobile có hiện số thuế đã trừ; NĐ 254/2026 Điều 24 + TT 87, 89/2026 phần chứng từ; phần công ty đóng TNLĐ-BNN (0,3% hết 2027, NĐ 424/2026); lương tối thiểu vùng I (5,7 triệu năm 2027 — 6 triệu chỉ dư 300.000); lương cơ sở / trần đóng bảo hiểm mỗi lần đổi; giảm trừ gia cảnh nếu UBTVQH điều chỉnh.

## Ý cho bài sau

- ~~"Lương đóng bảo hiểm" thấp hơn lương thật~~ → đã viết thành gross-net-02.
- Ký net mà luật thuế đổi (giảm trừ tăng…) thì phần lợi về ai — hợp bậc 2.
- Tờ phiếu lương sinh ra từ lựa chọn của người chơi, và nút mở thẻ khái niệm giữa tình huống (backlog 0c, ý 3–4): cần
  kiểu màn mới → việc code, đưa vào backlog khi Minh muốn.
