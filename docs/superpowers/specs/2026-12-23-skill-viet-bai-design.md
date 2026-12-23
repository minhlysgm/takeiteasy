# Skill viết bài (thẻ chạm + bài tình huống)

Ngày: 2026-12-23 · Cỡ M · backlog 14 (thay skill `bien-tap` đã gỡ)

## Mục tiêu

Bốn bài Thuế đầu tiên được làm bằng tay qua nhiều session: Minh đưa ý, Claude nháp từng màn, Minh sửa chữ, tra luật từ
văn bản gốc, rồi đưa vào code. Cách làm đó chạy được nhưng chỉ nằm trong trí nhớ của từng session và rải rác ở STATE.
Skill `viet-bai` đóng khung đúng cách làm ấy để từ giờ Minh chỉ cần nói "bài mới", "viết tiếp", "sửa bài thue-05"…
là Claude biết đang ở đâu và làm bước kế, từ lúc có ý tới lúc bài lên web.

## Phạm vi

1. Skill mới `.claude/skills/viet-bai/SKILL.md` (+ mẫu sổ bài nếu cần) — 7 trạm, đi trọn từ ý tới Production.
2. Sổ bài mỗi chủ đề: `docs/content/<chủ đề>/SO-BAI.md`. Làm sẵn sổ cho Thuế, ghi 4 bài đã lên web.
3. Sửa CLAUDE.md: câu chữ / ý / hình của một bài → skill `viet-bai`; mục "Cách làm việc" chỉ đường.
4. Sửa skill `workflow`: nói rõ việc viết bài đi theo `viet-bai`, không vào hàng task code.
5. Test `tests/legacy-removed.test.ts` hiện cấm cả thư mục `docs/content` → chỉ cấm phần sách cũ `docs/content/the-subtle-art`.
6. Bỏ backlog 14 khỏi STATE khi xong.

## Ngoài phạm vi

- Viết bài mới nào (bài 5 Thuế, chủ đề BHXH…): làm sau, bằng chính skill này.
- Công cụ dòng lệnh mới để soát bài: luật nội dung đã tự kiểm bằng `cardProblems` / `storyProblems` trong
  `tests/topics.test.ts`, `tests/story.test.ts` và `e2e/card-figures.spec.ts` (chạy trên mọi bài đã đăng ký).
- Đổi khung thẻ chạm / bài tình huống trong code.

## Quyết định đã chốt (Minh, 2026-12-23)

- **Bấm thử trên bản Preview thật**: nháp viết thẳng vào file bài trên nhánh riêng, push, Minh bấm link Preview Vercel.
  Không làm mockup artifact cho từng bài.
- **Skill đi trọn từ ý tới lên web**; phần push / Preview / merge / smoke dùng lại đúng các bước của skill `workflow`.
- **Con số luật đọc từ văn bản gốc** (Công báo, chinhphu.vn…), ghi điều/khoản + câu trích vào file luật gốc của bài;
  bài báo / tư vấn chỉ dùng để tìm văn bản.
- **Sổ bài riêng mỗi chủ đề** `docs/content/<chủ đề>/SO-BAI.md`; STATE chỉ lo việc code.

## Quy trình trong skill (tóm tắt — chi tiết ở SKILL.md)

| Trạm | Việc | Cổng |
|---|---|---|
| ① Nhận ý | Đọc sổ bài; xác định chủ đề, bậc (1 Nó là gì · 2 Nó đụng tới mình thế nào · 3 Mình tự xử lý được), kiểu bài (thẻ chạm / tình huống), trùng ý bài cũ không | |
| ② Dàn ý | Câu hỏi gốc của người đọc; mạch màn (mỗi màn một dòng); khái niệm mới; con số cần tra; trò cuối hoặc lời kể kết | Minh chốt |
| ③ Tra luật | Đọc văn bản gốc từng con số → `docs/content/<chủ đề>/<id bài>-luat-goc.md`; số lệch dàn ý → báo Minh | |
| ④ Nháp trên Preview | Nhánh `bai/<id bài>`; viết file bài + hình, đăng ký vào `content/topics/index.ts`; test nội dung xanh; push → Preview → gửi link | |
| ⑤ Minh sửa | Áp đúng chữ Minh viết, ghi vào sổ là "chữ Minh — đừng sửa"; mỗi vòng push lại | |
| ⑥ Soát | Tự hỏi từng màn "người đọc sẽ hỏi gì ở đây?"; `npm run verify`; smoke Preview | Minh duyệt |
| ⑦ Lên web | Merge `main`, smoke Production, sổ bài ghi "trên web" + ngày + commit | |

Luật cứng trong skill: 7 quy tắc nội dung thẻ chạm của CLAUDE.md; giọng nói chuyện (xưng Minh, không câu khẩu hiệu cụt,
không ẩn dụ phải giải thích); số chẵn; tên quán/món/giá thật; hỏi trước, trả lời sau; chữ Minh đã viết thì giữ nguyên;
không nhảy trạm, không tự chốt thay Minh ở ② và ⑥.

## Tiêu chí nghiệm thu

1. Khi mở `.claude/skills/viet-bai/SKILL.md` thì thấy frontmatter `name: viet-bai`, phần mô tả có các câu Minh hay nói
   ("bài mới", "viết bài", "viết tiếp", "biên tập", "sửa bài"), và đủ 7 trạm ①–⑦.
2. Khi đọc skill thì thấy chỉ đúng nơi lưu: `docs/content/<chủ đề>/SO-BAI.md`, file luật gốc của bài, `content/topics/`,
   đăng ký ở `content/topics/index.ts`, nhánh `bai/<id bài>`; và các lệnh có thật (`npm run verify`, `npm run deploy:wait`,
   `npm run smoke`).
3. Khi mở `docs/content/thue/SO-BAI.md` thì thấy đủ 4 bài `thue-01`…`thue-04`, mỗi bài ghi trạng thái "trên web".
4. Khi đọc CLAUDE.md thì câu chữ / ý / hình của một bài được chỉ sang skill `viet-bai`; skill `workflow` nói việc viết bài
   đi theo `viet-bai`.
5. Khi chạy `npx vitest run` thì xanh, test phần cũ vẫn chặn `docs/content/the-subtle-art` nhưng cho phép `docs/content/thue`.
6. Khi giao một sub-agent chưa đọc gì về dự án tình huống "Minh: viết bài 5 cho Thuế về hoàn thuế" kèm skill, thì nó dừng
   ở ② chờ Minh chốt dàn ý (không viết thẳng file bài), và nói sẽ tra luật từ văn bản gốc. (Kiểm bằng tay ở ⑤, ghi kết
   quả vào báo cáo.)

## Quyết định tui tự chọn

- Tên skill `viet-bai` (không dùng lại `bien-tap` vì test phần cũ cấm tên đó, và nghĩa "biên tập sách" đã gỡ).
- Không làm công cụ soát riêng; skill chỉ tới đúng các test nội dung đang có.
- Nhánh bài đặt tên `bai/<id bài>` để khỏi lẫn với `task/<slug>` của việc code.
- Tài liệu luật gốc đợt 2 (`docs/superpowers/specs/2026-12-23-thue-dot-2-luat-goc.md`) để nguyên chỗ cũ, sổ bài Thuế trỏ tới.
