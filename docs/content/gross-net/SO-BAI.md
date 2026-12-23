# Sổ bài — Gross / Net

Sổ của chủ đề Gross / Net (`id: gross-net` trong `content/topics/index.ts`). Skill `viet-bai` đọc file này trước tiên và
ghi lại mỗi khi một bài qua trạm. Ba bậc: **1 · Nó là gì** → **2 · Nó đụng tới mình thế nào** → **3 · Mình tự xử lý được**.

## Bảng bài

Trạng thái ghi theo trạm: `① nhận ý` · `② dàn ý` · `③ tra luật` · `④ nháp` · `⑤ Minh sửa` · `⑥ soát` · `⑦ trên web`.

| id | bậc | kiểu | tên bài | trạng thái | ngày lên web | commit | file |
|---|---|---|---|---|---|---|---|
| gross-net-01 | 1 | tình huống | Deal lương 20 triệu, là 20 triệu nào? | ⑦ trên web | 2026-12-23 | 9c3c3f8 | `content/topics/gross-net/story-01.ts` |
| gross-net-02 | 2 | tình huống | Ghi lương bảo hiểm 6 triệu, mình mất gì? | ⑦ trên web | 2026-12-23 | ccb0c0f | `content/topics/gross-net/story-02.ts` |
| gross-net-03 | 3 | thẻ chạm | Lương về rồi, sao biết bị trừ đúng? | ⑥ soát (nhánh `bai/gross-net-03`) | | | `content/topics/gross-net/card-03.ts` |

## Bài đang làm

### gross-net-03 · Lương về rồi, sao biết bị trừ đúng?
- Bậc · kiểu: 3 · Mình tự xử lý được — thẻ chạm, kết bằng trò "Phiếu lương của bạn" (Minh chốt 2026-12-23)
- Câu hỏi gốc: lương về tài khoản rồi, làm sao tự kiểm công ty trừ bảo hiểm, thuế có đúng không, và có đóng thật không?
- Vướng: chủ đề Gross / Net chưa có trò nào áp vào đời người đọc (quy tắc 5); trò hợp nhất là "phiếu lương của bạn"
  (nhập gross + lương đóng bảo hiểm → ra số bảo hiểm, thuế, net để so với phiếu thật) — `content/topics/types.ts` chưa có
  kiểu trò này → việc code. Hỏi Minh.
- Dàn ý (Minh chốt 2026-12-23, giữ nguyên), mỗi màn một hình + một câu:
  1. Lương về rồi, làm sao biết công ty trừ đúng?
  2. Mở phiếu lương: tìm ba dòng — lương gross, tiền bảo hiểm trừ, tiền thuế trừ.
  3. Bảo hiểm: lương đóng bảo hiểm × 10,5%. Ghi 20 triệu thì trừ 2,1 triệu. Lệch thì hỏi.
  4. Lương đóng bảo hiểm thấp hơn lương thật? Đó là chuyện ở bài 2.
  5. Công ty có đóng thật không? Mở ứng dụng VssID của BHXH: xem từng tháng công ty đóng trên mức lương bao nhiêu.
  6. Thuế: thuế tạm trừ mỗi tháng; cuối năm xin công ty chứng từ khấu trừ, hoặc xem trên eTax Mobile.
  7. Thấy lệch: hỏi HR/kế toán trước; vẫn không ổn thì báo cơ quan BHXH (kênh nào — tra).
  8. Trò cuối (nếu làm): "Phiếu lương của bạn".
- Khái niệm mới: phiếu lương, VssID (ứng dụng), quá trình đóng bảo hiểm.
- Con số / điều cần tra: quyền người lao động được biết thông tin đóng bảo hiểm, công ty phải cung cấp (Luật BHXH 2024);
  VssID là ứng dụng chính thức của BHXH Việt Nam, mục xem quá trình đóng (trang baohiemxahoi.gov.vn); kênh phản ánh khi
  công ty không đóng / đóng thiếu (luật + trang chính thức); công ty phải trả phiếu lương / thông báo bảng kê lương
  (Bộ luật Lao động); chứng từ khấu trừ thuế.
- Nhật ký: 2026-12-23 ① nhận ý · 2026-12-23 ② gửi dàn ý cho Minh · 2026-12-23 ② Minh chốt dàn ý; chọn làm trò "Phiếu lương của bạn" trước (task code theo skill `workflow`), bài chờ — xong task thì sang ③ · 2026-12-23 trò phiếu lương lên web (merge 45492ae) → ③ tra luật · 2026-12-23 ③ tra xong, 3 chỗ lệch dàn ý (màn 5, 6, 7) · 2026-12-23 Minh chọn: màn 5 tự xem VssID (thiếu tháng/mức thấp → hỏi công ty trước, không kết luận "không đóng"); màn 6 tách hai trường hợp (ủy quyền → công ty quyết toán thay; không ủy quyền → công ty phải cấp 1 chứng từ cả năm) + xem eTax Mobile; màn 7 hỏi HR/kế toán trước, rồi tổng đài BHXH 1900 90 68 hoặc phản ánh với cơ quan BHXH; sai thuế → hỏi công ty, xem eTax Mobile · 2026-12-23 ④ nháp trên nhánh `bai/gross-net-03`: 9 màn kể + trò phiếu lương (màn 7–8 tách thuế: trừ mỗi tháng / ủy quyền hay chứng từ; màn 9 bỏ "phản ánh với cơ quan BHXH" cho vừa 35 tiếng, để trong tấm nguồn) · 2026-12-23 ④ gửi Minh link nháp https://takeiteasy-a1ywfwqv1-minhly-3677s-projects.vercel.app/chu-de/gross-net/3 · 2026-12-23 ⑤ Minh: "ổn rồi", không sửa chữ → ⑥ soát · 2026-12-23 ⑥ verify xanh (359 unit / 149 e2e; sửa 4 test tìm kiếm vì bài mới khớp "thuế", "lương bị trừ"), Preview https://takeiteasy-fenadybwk-minhly-3677s-projects.vercel.app/chu-de/gross-net/3 smoke 6/6 · 2026-12-23 ⑥ Minh duyệt + chọn thêm vào màn 8 "…, để bạn tự quyết toán" → ⑦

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

Mốc phải tra lại: phần công ty đóng TNLĐ-BNN (0,3% hết 2027, NĐ 424/2026); lương tối thiểu vùng I (5,7 triệu năm 2027 — 6 triệu chỉ dư 300.000); lương cơ sở / trần đóng bảo hiểm mỗi lần đổi; giảm trừ gia cảnh nếu UBTVQH điều chỉnh.

## Ý cho bài sau

- ~~"Lương đóng bảo hiểm" thấp hơn lương thật~~ → đã viết thành gross-net-02.
- Ký net mà luật thuế đổi (giảm trừ tăng…) thì phần lợi về ai — hợp bậc 2.
- Tờ phiếu lương sinh ra từ lựa chọn của người chơi, và nút mở thẻ khái niệm giữa tình huống (backlog 0c, ý 3–4): cần
  kiểu màn mới → việc code, đưa vào backlog khi Minh muốn.
