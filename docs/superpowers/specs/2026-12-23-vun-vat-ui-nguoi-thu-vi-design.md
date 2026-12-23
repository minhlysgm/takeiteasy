# Vụn vặt UI "Người thú vị" (gộp backlog 0f + 0g)

Ngày: 2026-12-23 · Cỡ M · UI · Mockup: https://claude.ai/artifact/NQfpe3ZSggCUNzLBYzSzQX

## Mục tiêu

Dọn các chỗ nhỏ còn sót từ đợt 1 và đợt 2 khi code còn mới: vài chỗ nhìn thấy (thanh trên ở máy tính, màu rê chuột,
màu dính sau cú chạm, nháy 0/3, chừa vạch đáy iPhone), vài chỗ cho trình đọc màn hình, và cho trang nhẹ hơn
(không gửi cả chủ đề xuống máy người đọc).

## Phạm vi

1. **Thanh trên ở máy tính** — nền và vạch dưới vẫn trải hết bề ngang; ✕, tên bài, nút đổi nền nằm trong cột 440px
   (mép trái/phải của cột). Điện thoại không đổi. (Minh chọn 2026-12-23.)
2. **Màu rê chuột** — token mới `--hover`: nền sáng `#e3d6b9`, nền tối `#182a26` (= `--accent-soft` hiện giờ).
   Mọi chỗ đang `hover:bg-accent-soft` đổi sang `hover:bg-hover`; chữ phụ (`text-muted`) trong ô đổi sang `--text`
   lúc rê chuột cho đủ tương phản. (Minh chọn 2026-12-23.)
3. **Màu không dính sau cú chạm** — bật `future.hoverOnlyWhenSupported` của Tailwind cho cả app (hover chỉ có tác dụng
   trên máy có chuột); gỡ `HOVER_BG` tự viết ở StoryPlayer/SalaryGame.
4. **Hết nháy 0/3 → ✓** ở trang chủ đề (và trang chủ): chỗ hiện tiến độ để trống cho tới khi đọc xong tiến độ đã lưu.
5. **Chip "thử gõ"** cao ≥ 44px, có trạng thái lúc nhấn (`active:`).
6. **Chừa vạch đáy iPhone** ở chân trang của thẻ chạm và bài tình huống (`env(safe-area-inset-bottom)`,
   `viewport-fit=cover`).
7. **Trình đọc màn hình đọc được ✓ của bậc** (chữ ẩn "đã xong").
8. **Ô tìm**: bấm ✕ xoá chữ rồi bấm chủ đề ngay (trong 0,4 giây) → quay lại thấy ô tìm trống.
9. **Trang nhẹ hơn** — máy chủ tính sẵn "bài nào đã đăng, bao nhiêu màn"; trang chủ và trang chủ đề chỉ nhận danh sách
   gọn (không có hình, lời); mỗi bài chỉ nhận nội dung của chính nó. Tách các hàm thuần (đếm tiếng…) khỏi
   `lib/topics.ts` để không kéo cả nội dung vào JS. (Minh chọn 2026-12-23.)
10. **Màn kể** — thời gian "đang vẽ" tự kéo tới lúc chữ cuối hiện xong (7 màn đang hụt 0,07–0,3 giây).
11. Việc trong code, không đổi gì nhìn thấy: `FRAME` dùng chung (Library/TopicRow); `Lesson` là thẻ chạm **hoặc**
    tình huống (kiểu dữ liệu chặn có cả hai); focus không nhảy khi dev chạy hai lần (StrictMode); chú thích `liveText`
    về đúng chỗ; vùng đọc của trò lương luôn gắn sẵn; thêm test còn thiếu (kẹp `defaultIndex`, in đậm cả màn,
    đánh dấu xong khi tới màn cuối).
12. Chụp các màn tình huống bằng WebKit của Playwright (gần Safari nhất có được trên máy) để xem hiệu ứng chữ quét/bật;
    lỗi thấy được thì sửa, không thì ghi lại.

## Ngoài phạm vi

- Thử iPhone thật (việc của Minh).
- Đổi `--accent-soft` (màu "đang chọn") của cả app.

## Tiêu chí nghiệm thu

1. Khi mở thẻ chạm, bài tình huống hoặc trang chủ đề ở màn 1280px thì ✕ và nút đổi nền nằm cách mép cột 440px
   không quá 1px, còn vạch dưới thanh trên rộng bằng cả màn.
2. Khi mở các trang đó ở màn 390px thì thanh trên như cũ (✕ sát mép trái màn, không tràn ngang ở 320px).
3. Khi rê chuột lên ô chủ đề, ô bài hoặc nút phương án ở nền sáng thì nền là `--hover` (#e3d6b9) và chữ phụ trong ô
   có màu `--text`; ở nền tối nền là #182a26.
4. Khi giả lập máy cảm ứng (không có hover) và chạm vào nút phương án rồi sang màn khác bằng "← trước" thì nút không
   giữ nền `--hover`.
5. Khi trang chủ đề tải lại với bài 1 đã xem thì chưa lúc nào hiện "0/3" (chỉ trống rồi ra số đúng).
6. Khi đo chip "thử gõ" thì cao ≥ 44px.
7. Khi xem thanh dưới của thẻ chạm và bài tình huống thì có khoảng đệm dưới theo `safe-area-inset-bottom`.
8. Khi bậc đã xong thì trong ô bậc có chữ (đọc được bằng trình đọc màn hình) "đã xong".
9. Khi gõ chữ vào ô tìm, bấm ✕ rồi bấm một chủ đề ngay, rồi "quay lại" thì ô tìm trống và URL không còn `?q=`.
10. Khi tải trang chủ thì HTML và JS của trang không chứa lời của bài tình huống (ví dụ "Nhắc lại chút"); khi tải
    bài 1 thì không chứa lời bài 4; khi tải bài 4 thì không chứa lời bài 1.
11. Khi chạm lớp chạm sau khi chữ cuối của màn kể đã hiện xong thì sang màn kế ngay (không phải chạm hai lần).
12. Khi tới màn cuối của bài tình huống rồi bấm ✕ thì bài vẫn tính là đã xem.
13. Trò lương với `defaultIndex` ngoài khoảng (unit) vẫn hiện, không lỗi; màn kể có `strong` thì cả đoạn lời in đậm.

## Quyết định tui tự chọn

- Màu `#e3d6b9` (tương phản với nền ô 1,2:1 — màu ấm nên thấy rõ hơn con số); chữ phụ đậm lên lúc rê chuột vì
  `--muted` trên nền mới chỉ 3,8:1.
- Bật `hoverOnlyWhenSupported` cho cả app thay vì sửa từng chỗ: một dòng cấu hình, phủ cả phần đọc sách cũ.
- Tiến độ lúc chưa đọc xong để trống chứ không để "…", để không nhảy chữ.
