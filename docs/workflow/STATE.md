# Trạng thái workflow

> File này là "bộ nhớ" giữa các session. Claude cập nhật ở mọi cổng duyệt và sau mỗi task con.
> Hook SessionStart trong `.claude/settings.json` in cả file này vào mỗi session mới → Minh chỉ cần gõ "tiếp".

## Đang làm

**Thẻ chạm + thẻ 1 chủ đề Thuế** (cỡ L · UI) — bước đầu của việc chuyển hướng sang "kiến thức đời sống trường ít dạy".

- **Trạm: ⑤ Build — đang làm.** Spec + plan Minh duyệt 2026-12-21. Nhánh `task/the-cham-thue`.
- Tiến độ task con: _(chưa xong task nào)_
- Plan: `docs/superpowers/plans/2026-12-21-the-cham-thue.md` — 8 task con (1 `/sach` · 2 dữ liệu thẻ · 3 `Figure` · 4 `PickGame` · 5 `TapCard` + route · 6 tấm nguồn · 7 trang chủ · 8 smoke/ui:snap/CLAUDE.md + verify). Model ghi ở đầu từng task (task 5 opus, còn lại sonnet).
- Cách làm ⑤: `superpowers:subagent-driven-development`, mỗi task một implementer (model ghi ở đầu task) + một review sonnet; đọc spec + plan trước. Minh bảo dựng luôn trong session viết plan (không đổi session).
- Spec: `docs/superpowers/specs/2026-12-18-the-cham-thue-design.md` · file mockup 7 màn (toạ độ hình + câu chữ + chuyển động): `2026-12-18-the-cham-thue-mockup.html` cùng thư mục.
- Bản bấm thử Minh đã duyệt: https://claude.ai/artifact/6yDDdJWLa5WpCEcrbMph5J (hàng "Thẻ 1 đang chọn: trường công lập").
- Đã chốt với Minh: thẻ chạm (mỗi chạm một hình + một câu), 7 màn thẻ 1 nguyên văn trong spec mục C, trò "Hôm nay bạn mua gì?", bản đầu chỉ cần thẻ 1.
- Spec đã qua một lượt soát độc lập (3 câu hỏi, đều đã trả lời trong spec).
- Việc treo: mức thuế 8%/10% phải tra lại trước khi lên Production (spec mục "Cổng nội dung"); Minh chưa nhìn hoá đơn KOI thật.

_(đề xuất kế: "[S] Tra nghĩa: vụn vặt hoãn từ ⑥ task B" — đây là phép thử tiêu chí 9 của workflow v2: chỉ nghe "tiếp"/"ok" mà tự đi hết đường; vấp chỗ nào thì sửa skill `workflow` ngay trong task đó. Khi chuyển task đó sang "Đã xong", bỏ câu này.)_

## Backlog
1. **[S] Giọng đọc: còn lại** — iOS có thể chặn giọng máy (dự phòng khi file lỗi) vì gọi ngoài cú chạm → cần thử iPhone thật; ~1,6 MB audio/thẻ → tính Git LFS/kho ngoài trước ~50 thẻ.
2. **[M] Affiliate link mua sách** (sau khi có user): ghi rõ là link affiliate; có thu tiền = thương mại → cần gói ElevenLabs trả phí; ảnh bìa lấy từ chương trình affiliate.
3. **[M] Giọng đọc: phần hoãn từ task giọng AI** — highlight chữ đang đọc (cần dịch vụ trả thời điểm từng chữ), chỉnh tốc độ, giọng AI cho chữ bôi đen + từ tra (gọi lúc dùng, cần trần chi phí như lookup).
4. **[S] Tra nghĩa: vụn vặt hoãn từ ⑥ task B** — giới hạn lượt dựa IP `x-forwarded-for` (giả được nếu không chạy sau Vercel; đổi sang `x-vercel-forwarded-for`/`x-real-ip`); `sentenceAt` dùng lại `ABBREV` của `lib/content` (Mr./Dr., `."` khi lùi) — nội dung hiện chưa gặp.
5. **[S] Tra nghĩa: `chunkAt` nhận cả trường hợp chữ khớp `chunk.match` ở chỗ khác trong đoạn** (spec task B ghi "hoặc chữ khớp").
6. **[S · UI] Vụn vặt danh sách đoạn** (từ ⑥ task A, mức thấp): tấm mobile đóng không trượt xuống (ChunkDrawer có `closing`); ô nổi desktop hiện bụp (fade 150ms); hover dòng gần như không thấy; gợi ý phím chân ô xuống 2 dòng; "Chương" hoa vs "chương" thường; ô nổi neo mép phải chứ không trên bộ đếm; 320px + explain chỉ dư 2px (mất ▾); readAll lặp logic `lib/progress.ts`.
7. **[S] Vụn vặt từ ⑥ task "vẽ trước"** (không chặn, mức thấp): giữ Enter (auto-repeat) có thể nhảy qua thẻ; test chưa kiểm nét gạch chân rough-notation; test chữ-cách-nét liệt kê cứng thẻ 1–3 (thẻ mới phải tự thêm); flake `e2e/lookup.spec.ts:194` và `e2e/sketch.spec.ts:455/471` khi máy bận; vài tiêu đề test e2e còn chữ "nguyên văn"; thanh mẹo + footer dính chiếm 17% màn mobile (26% màn ngang) — cân nhắc ẩn mẹo lúc đang vẽ; ở 1440 "is a mess" xuống dòng, ghi chú ngang dòng đầu; "happy" (thẻ 3) cách nét 6.4 sát ngưỡng.
8. **[S] Minh xem lại 5 quyết định Claude tự chọn ở ⑤ task "vẽ trước"**: (1) nét vẽ trơn (`plain`) thay vì rung kiểu roughjs; (2) sang thẻ đã xem → hiện đủ ngay; (3) bôi đen đúng chunk rồi "tra nghĩa" → mở drawer chunk, không gọi API; (4) kệ sách đổi "đoạn" → "thẻ"; (5) Tab lúc đang vẽ = hiện đủ nhưng vẫn chuyển focus, Space trên nút footer = hiện đủ + bấm luôn (trừ "xem ngay ⏭").
9. **[S · UI] Vụn vặt của hình phác thảo** (còn lại sau ⑥, đều mức thấp): bút chì "nhảy cóc" 100–150px giữa các đoạn con của một nét; "↻" "⏭" rơi sang font dự phòng (Safari có thể ra emoji, chưa kiểm); làm tròn số chỉ giảm chứ chưa triệt hẳn lỗi lệch hình giữa server và trình duyệt (hydration), hướng triệt là tính sẵn path vào content; chưa thử trên Firefox/Safari; ngưỡng 90% không tính lại khi đổi cỡ cửa sổ.
10. **[M] Bỏ setState trong effect (luật React 19 `set-state-in-effect`, đang tắt)** — ~8 chỗ: FirstTimeHint, PassageSketch (2), PassageView (speechOk + `clearSelection()`/`typing.skip()` trong effect đổi đoạn — reset explain/drawer đã chuyển sang lúc vẽ), BookShelf, useTheme, useTypingText. Đọc localStorage/theme/speech bằng `useSyncExternalStore`, reset khi chuyển đoạn ngay lúc vẽ (như PassageView đã làm) — KHÔNG dùng `key` cho PassageView vì sẽ dựng lại màn đọc, mất vạch tiến độ trượt; xong thì bật lại luật trong `eslint.config.mjs`. Coi chừng lệch hình giữa server và trình duyệt.
11. **[S · UI] Vụn vặt của bôi đen** (hoãn sau ⑥, mức thấp): thanh/popup bật ra đột ngột (trượt lên + hiện dần 180ms); popup theme tối viền/bóng mờ khó thấy mép; popup lật xuống dưới chưa chặn mép dưới (câu dài sát đầu trang có thể chui dưới footer); đổi cỡ cửa sổ khi đang chọn thì popup dùng toạ độ cũ; bôi đen trong ~0.35s đầu khi đoạn mới trượt vào thì popup lệch ≤10px; tiêu chí 1 (≤ 0.5s) chỉ dư ~250ms, để ý khi chạy CI; thêm project e2e WebKit (iPhone) cho 2 file selection.
12. **[S] Vụn vặt từ review AI workflow v2** (mức thấp): `deploy:wait` mạng chập chờn / GitHub 5xx thì bỏ cuộc luôn (thử lại 2 lần), giới hạn phụ của GitHub (403 + `retry-after`) chưa nhận ra; smoke prod chưa chứng minh site đang chạy đúng commit mới (lộ `VERCEL_GIT_COMMIT_SHA` rồi smoke so); bản Preview có thể có lỗi console do script Vercel chèn vào (lọc theo origin nếu gặp); smoke ghi đè `test-results/` của e2e. Thêm (review lần sửa): `wait.ts` lỗi git chỉ in "Command failed…" mà mất lý do (lấy `stderr`); fetch kiểm khoá của smoke chưa có timeout (`AbortSignal.timeout(15000)`); `deploy:wait` báo "chưa push" nếu commit được push từ máy khác mà máy này chưa fetch.
13. **[S] File quyền `.claude/settings.json` lần 2** (Minh chép tay, Claude soạn): thêm `git pull --ff-only*`, `git add *` vào allow (deny vẫn chặn `-A`/`.`); chặn thêm `git checkout .`, `git checkout -- *`, `git restore *`, `git add ./`, `git add -- .`; cân nhắc bỏ `npm run audio` (gọi ElevenLabs trả tiền) khỏi phần tự cho chạy; dọn tiếp các dòng dùng-một-lần trong `settings.local.json` (`node -e '*`, `python3 -c '*` chạy được mọi lệnh).

## Đã xong

- 2026-12-04 · AI workflow v2: phân tầng model + deploy tự kiểm (cỡ M) — bảng model trong skill `workflow` (haiku đọc · sonnet code/review · opus review nhánh), ⑥ push nhánh → `deploy:wait` → smoke Preview, ⑦ "ok" một lần → merge + push main → smoke prod; `npm run deploy:wait`, `npm run smoke` (9 kịch bản, tra nghĩa cụm ngẫu nhiên), `verify` có `next build`, `.claude/settings.json` (hook nạp STATE, chặn force-push/add -A/reset --hard), STATE gọn + `DA-XONG.md`. Tắt Vercel Authentication (Preview công khai). Spec `2026-12-04-ai-workflow-v2-design.md`, plan `2026-12-04-ai-workflow-v2.md`. vitest 561 / e2e 268. Merge `eefa9df`, smoke prod `https://takeiteasy-navy.vercel.app` 9/9 xanh.
- 2026-11-07 · Giọng đọc: vụn vặt từ ⑥ (cỡ S · UI): viền focus cả dòng giọng, ←/→, Safari focus khi bấm, nhớ giọng khi localStorage chặn, hook `useCloseOnFocusOut` dùng chung, `npm run audio` báo đúng lỗi `.env.local` + thử lại 429, gia cố test (không Web Speech, mẫu dừng, ✕, Shift+Tab). Giữ nút "thử" trong radiogroup. vitest 525 / e2e 268
- 2026-11-07 · Header mobile dính, ẩn khi cuộn xuống / hiện khi cuộn lên (cỡ S · UI) — mockup B https://claude.ai/artifact/MQCiiRy7KPJkK38nsARH9i; `lib/useHideOnScroll.ts` (≤ 44px luôn hiện, ngưỡng 8px, focus vào header đang ẩn → hiện + giữ chỗ đang đọc), chỉ mobile, 200ms ease-out + motion-reduce. Test `e2e/header-autohide(.mobile).spec.ts`, `tests/hide-on-scroll.test.ts`. vitest 517 / e2e 261. **Chưa thử máy thật** (iOS bounce cuối trang có thể làm header hiện thoáng)
- Cũ hơn: `docs/workflow/DA-XONG.md`
