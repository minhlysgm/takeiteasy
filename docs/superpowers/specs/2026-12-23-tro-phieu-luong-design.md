# Trò "Phiếu lương của bạn"

Ngày: 2026-12-23 · Cỡ M · UI · cho thẻ chạm gross-net-03 (sổ `docs/content/gross-net/SO-BAI.md`)
Mockup: https://claude.ai/artifact/Y4pDdTWgWSywbtbqbLf2UJ

## Mục tiêu

Chủ đề Gross / Net chưa có trò nào áp vào đời người đọc (quy tắc 5 trong CLAUDE.md). Bài bậc 3 "Lương về rồi, sao biết
bị trừ đúng?" cần một màn cuối nơi người đọc gõ lương **của chính mình** và nhận một tờ phiếu lương ước tính, đặt cạnh
phiếu thật mà so từng dòng. Thẻ chạm hiện chỉ có trò `pick` (thuế GTGT), nên phải thêm một kiểu màn mới.

## Phạm vi

1. Kiểu màn mới `payslip` cho `Card` (`content/topics/types.ts`), component `components/card/PayslipGame.tsx`, `TapCard`
   chọn theo `screen.kind` như `pick`.
2. Hàm thuần `lib/payslip.ts`: từ (gross, lương đóng bảo hiểm, số người phụ thuộc) ra BHXH, BHYT, BHTN, thuế, về tay.
   Hằng số luật nằm trong file này, mỗi hằng số có dòng nguồn (điều, văn bản) và ngày kiểm.
3. `rate` của `Card` chỉ bắt buộc khi thẻ có màn `pick`; `cardProblems` (`tests/topics.test.ts`) nhận màn `payslip`.
4. Trang thử `/thu/phieu-luong` để bấm thử trò trước khi có bài: có ở dev và Preview, **404 ở Production**
   (`VERCEL_ENV === "production"`). Xoá trang này khi bài gross-net-03 lên web (ghi vào backlog).

## Ngoài phạm vi

- Nội dung bài gross-net-03 (viết sau bằng skill `viet-bai`, dàn ý đã chốt trong sổ).
- Lưu số đã gõ, gửi số đi đâu, so tự động với phiếu thật (ô "số về tay trên phiếu" — Minh không chọn).
- Vùng II–IV cho trần BHTN, lương tháng 13, thưởng, phụ cấp không chịu thuế, người không cư trú, hợp đồng dưới 3 tháng.
- Phiếu lương làm kết cục của bài tình huống (backlog 0c ý 4).

## Quyết định đã chốt (Minh, 2026-12-23)

- Ô nhập: **lương gross**, **lương đóng bảo hiểm** (mặc định bằng gross, sửa được, có nút "cho bằng lương gross"),
  **người phụ thuộc** (nút − / +, 0–9).
- Tính **đủ 5 bậc thuế** (Luật 109/2025/QH15 Điều 9 khoản 2) và **trần đóng bảo hiểm**.
- Kết quả là **tờ phiếu lương vẽ tay**: Lương gross, − BHXH 8%, − BHYT 1,5%, − BHTN 1%, − Thuế TNCN, = Về tay; dòng nhỏ
  "Phần tính thuế: gross − bảo hiểm − giảm trừ = … → thuế cao nhất …%". Số đổi ngay khi gõ.

## Quyết định tui tự chọn

- Số gõ chỉ tính trên máy, không lưu localStorage, không gửi mạng; câu này ghi ngay dưới phiếu.
- Hằng số (áp từ 01/01/2027, vì bài lên web sau mốc này): giảm trừ bản thân 15.500.000, người phụ thuộc 6.200.000
  (NQ 110/2025/UBTVQH15 — **đọc lại văn bản gốc cho mức người phụ thuộc ở Task 1**); trần BHXH, BHYT 20 × lương cơ sở
  2.530.000 = 50.600.000; trần BHTN 20 × lương tối thiểu vùng I 5.700.000 = 114.000.000 (ghi "vùng I" dưới phiếu).
- Làm tròn từng dòng về đồng; về tay = gross − tổng bảo hiểm − thuế.
- Ô số: `inputmode="numeric"`, hiện dấu chấm ngăn nghìn, bỏ ký tự không phải số, tối đa 10 chữ số; ô trống = 0.
- Lương đóng bảo hiểm lớn hơn gross: vẫn tính, hiện dòng nhắc "thường không cao hơn lương gross".
- Thẻ có màn `payslip` thì tấm "nguồn" phải có dòng cho mọi hằng số (test kiểm).

## Tiêu chí nghiệm thu

1. Khi mở `/thu/phieu-luong` thì thấy tiêu đề "Phiếu lương của bạn", ba ô (gross 20.000.000, lương đóng bảo hiểm
   20.000.000, người phụ thuộc 0) và phiếu: BHXH 1.600.000 · BHYT 300.000 · BHTN 200.000 · thuế 120.000 · về tay 17.780.000.
2. Khi sửa lương đóng bảo hiểm thành 6.000.000 thì phiếu ra bảo hiểm 630.000 (480.000 + 90.000 + 60.000), thuế 193.500,
   về tay 19.176.500; bấm "cho bằng lương gross" thì về lại 17.780.000.
3. Khi gross 30.000.000 và 1 người phụ thuộc thì thuế 257.500, về tay 26.592.500.
4. Khi gross 60.000.000 (bảo hiểm theo gross) thì BHXH 4.048.000, BHYT 759.000 (chạm trần 50,6 triệu, có dòng nhắc trần),
   BHTN 600.000, thuế 4.318.600, về tay 50.274.400.
5. Khi gross 15.000.000 thì thuế 0 và dòng nhỏ ghi "chưa tới mức chịu thuế".
6. Khi gõ "25tr.000" vào ô gross thì ô hiện 25.000 (chỉ giữ chữ số) và phiếu tính theo 25.000; ô trống thì phiếu toàn 0, không lỗi.
7. Khi gõ số trong trò thì không có request mạng mới và localStorage không có khoá mới.
8. Khi mở trò ở 390px, cả theme sáng và tối, thì không tràn ngang, chữ nhỏ nhất 12.5px, nút − / + và ô nhập cao ≥ 44px;
   phiếu là vùng `aria-live` đọc lại khi đổi số; ô nhập có `<label>`.
9. Khi mở `/thu/phieu-luong` trên Production thì ra 404.
10. Khi chạy `npx vitest run` thì `lib/payslip.ts` đúng các bộ số ở 1–5 và các ranh bậc (10, 30, 60, 100 triệu thu nhập
    tính thuế), và `cardProblems` báo lỗi khi thẻ `payslip` thiếu dòng nguồn.
