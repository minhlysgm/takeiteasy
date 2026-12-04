# AI workflow v2: phân tầng model + deploy tự kiểm — spec

Ngày: 2026-12-04 · Cỡ: M · Nhánh: `task/ai-workflow-v2`

## Mục tiêu & lý do

Minh muốn một đường đi liền mạch: mở session → mô tả task → Claude ghi nhận → session chính (model cao nhất)
đọc hiểu và giao việc cho sub-agent model thấp hơn → test → deploy → tự kiểm trên site thật.

Hai chỗ hiện đang hở:

- **Tốn usage không cần thiết.** Session chạy model cao nhất, skill `workflow` không ghi model khi giao việc,
  nên mọi sub-agent (đọc code, viết code, soi ảnh) đều thừa hưởng model đắt nhất.
- **Quy trình dừng ở "merge vào main".** Push = Vercel deploy lên site thật, nhưng không ai kiểm bản đã deploy.
  Lỗi chỉ có trên prod (thiếu biến môi trường, build khác dev, key hết hạn) không test nào bắt được.

Kèm theo: dọn những chỗ giấy tờ lệch thực tế tìm thấy ở lần soát 2026-12-04.

## Phạm vi

### A. Phân tầng model

Session chính giữ model cao nhất và **chỉ** làm: nhận task, làm rõ, spec, plan, điều phối, nghiệm thu.
Mọi lần giao sub-agent phải ghi rõ model theo bảng (đặt trong skill `workflow`):

| Việc | Model | Ghi chú |
|---|---|---|
| Đọc / tìm code (`Explore`) | haiku | chỉ trả kết luận |
| Viết code theo plan (implementer) | sonnet | task con đụng nhiều file hoặc phải gỡ lỗi khó → opus |
| Soi ảnh chụp UI (`ui-review`) | sonnet | |
| Review từng task con | sonnet | |
| Review cả nhánh ở ⑥ | opus | chỗ này không tiết kiệm |
| Kiểm Preview / prod | không cần model | chạy script, session chính đọc kết quả |

- **Cỡ S: session chính làm thẳng**, không giao implementer (lời giao việc tốn hơn tự làm). Vẫn dùng `Explore`
  haiku nếu phải đọc rộng.
- Sub-agent kẹt 2 vòng sửa mà chưa xong → giao lại cho model cao hơn một bậc, không lặp tiếp ở model cũ.
- Báo cáo nghiệm thu ⑦ thêm một dòng: đã giao bao nhiêu sub-agent, mỗi loại model mấy cái.

### B. Deploy tự kiểm

Trạm ⑥ và ⑦ đổi thành:

**⑥ Kiểm thử & soi** — như cũ (verify, `ui-review`, review cả nhánh, Minh chọn mục sửa), rồi thêm:
1. Push nhánh `task/<slug>` lên GitHub → Vercel dựng bản Preview.
2. `npm run deploy:wait` chờ Vercel báo xong, lấy URL.
3. `npm run smoke -- <URL>` chạy bộ kiểm nhanh trên bản Preview.
4. Gửi Minh link Preview để tự bấm thử (nhất là trên điện thoại).

**⑦ Nghiệm thu** _(cổng: Minh duyệt)_ — Minh "ok" một lần → Claude tự làm hết, không hỏi thêm:
1. Merge nhánh vào `main`, push.
2. `deploy:wait` chờ bản Production, `smoke` trên URL đó.
3. Xanh → ghi "Đã xong" trong STATE (kèm commit + URL đã kiểm), xoá nhánh task (máy + GitHub), gợi ý task kế.
4. **Hỏng → dừng, báo Minh ngay**: lỗi gì, ảnh chụp, đề xuất quay về bản cũ hay sửa tiếp. Không tự revert, không tự sửa.

Công cụ mới:

- **`npm run deploy:wait [commit]`** — hỏi GitHub (`/repos/…/deployments?sha=`) mỗi 30 giây, tối đa 10 phút.
  Xong thì in URL; Vercel báo lỗi hoặc quá giờ thì thoát mã lỗi kèm lý do. Không cần cài `gh` hay `vercel`
  (repo public; nếu sau này chuyển private thì cần token — ghi sẵn trong thông báo lỗi).
- **`npm run smoke -- <URL>`** — bộ Playwright riêng trong `e2e/smoke/`, chạy vào URL được đưa, không bật dev
  server, không giả API. Khoảng 8–10 kịch bản, dưới 1 phút:
  kệ sách mở được · vào thẻ đầu, hình vẽ xong thì đoạn văn hiện · mở giải thích một chunk · sang thẻ kế ·
  đổi theme · một file audio tải được · **một lượt tra nghĩa thật** trả về nghĩa · màn mobile 390px dùng được ·
  không có lỗi đỏ trong console.
- **`npm run verify` thêm `next build`** — lỗi build lộ ra trên máy thay vì trên Vercel.

### C. Dọn chỗ lệch

- Thêm `.claude/settings.json` (commit): hook SessionStart in phần "Đang làm" + "Backlog" của STATE; bộ quyền
  gọn cho lệnh dùng hằng ngày (`npm run …`, `git push origin task/*`, `git push origin main`); **chặn cứng**
  `git push --force`, `git add -A`, `git add .`, `git reset --hard`.
- Dọn `.claude/settings.local.json` (file riêng máy Minh): bỏ các dòng còn lại từ thời game Ghép Câu.
- Skill `workflow`: bỏ tham chiếu skill `artifact-design` (không tồn tại) → ghi thẳng "làm mockup bằng artifact";
  viết lại ⑥ ⑦ theo mục B; thêm bảng model mục A; đổi luật "hỏi trước khi push" thành luật mới.
- STATE.md: phần "Đã xong" cũ chuyển sang `docs/workflow/DA-XONG.md`, STATE chỉ giữ 3 mục gần nhất; đánh số
  lại backlog; bỏ chữ "chưa push" (đã push hết).
- CLAUDE.md: sửa dòng mô tả (thẻ "vẽ trước", lời của takeiteasy), thêm 2 lệnh mới vào bảng.
- Đổi session: cỡ S làm một session từ đầu tới cuối; cỡ M/L chỉ đổi một lần sau khi plan được duyệt.

## Ngoài phạm vi

- GitHub Actions / CI chạy trên máy chủ (Minh không cần).
- Tự quay về bản cũ khi prod hỏng (Minh chọn: báo rồi chờ).
- Xoá 22 nhánh cũ đã merge — hỏi Minh riêng lúc nghiệm thu.
- Skill `bien-tap`: giữ nguyên, chưa đổi khi chưa chạy thẻ thật nào.
- Đo chính xác số token tiết kiệm được (không có công cụ đo trong session).

## Chi phí & rủi ro

- **Tra nghĩa thật trong smoke:** khoảng $0.0002 mỗi lượt gọi AI, lần sau cùng một chữ thì trúng cache. Mỗi task
  2 lần smoke (Preview + prod), nằm trong trần $9/tháng và giới hạn 30 lượt/giờ sẵn có.
- **Bản Preview có thể bị Vercel khoá đăng nhập.** URL bản Production hiện mở công khai; bản Preview chưa có cái
  nào để thử. Lần push nhánh đầu tiên (chính task này) sẽ biết. Nếu bị khoá: Minh tắt khoá Preview trong Vercel,
  hoặc tạo mã bỏ qua cho automation để vào `.env.local`.
- **GitHub giới hạn 60 lượt hỏi/giờ khi không đăng nhập.** Mỗi lần chờ tối đa 20 lượt, mỗi task 2 lần chờ → đủ
  cho 1 task/giờ. Làm dồn nhiều task thì cài `gh` hoặc thêm token.
- **Sonnet viết code có thể phải sửa nhiều vòng hơn** nếu plan mơ hồ → plan ở ④ phải ghi rõ file, hành vi và
  test cho từng task con; luật "kẹt 2 vòng thì lên model" chặn việc lặp vô ích.

## Quyết định đã chốt

- Minh (2026-12-04): Claude tự push sau khi Minh "ok" ở ⑦; **luôn** qua Preview trước prod; prod hỏng thì báo
  ngay và chờ Minh.
- Claude tự chọn (Minh đổi được khi duyệt spec): bảng model mục A; cỡ S không giao implementer; smoke là bộ nhỏ
  riêng chứ không chạy cả 268 test; tự xoá nhánh task sau khi prod xanh; bảng model nằm trong skill và ghi rõ
  khi giao việc (không tạo file `.claude/agents/` riêng — bớt một chỗ phải giữ đồng bộ).

## Tiêu chí nghiệm thu

Phần code (mỗi dòng → một test):

1. Khi chạy `deploy:wait` với commit mà GitHub báo `success` thì in ra URL và thoát mã 0. _(unit, GitHub giả)_
2. Khi GitHub báo `failure` / `error` thì thoát mã khác 0 và nêu trạng thái. _(unit)_
3. Khi quá thời gian chờ mà chưa có kết quả thì thoát mã khác 0 và nói rõ là quá giờ. _(unit)_
4. Khi chạy `npm run smoke -- <URL>` thì mọi request đi tới URL đó và không có dev server nào được bật. _(chạy thật)_
5. Khi chạy `npm run smoke` vào bản Production hiện tại thì toàn bộ kịch bản xanh, gồm một lượt tra nghĩa thật.
6. Khi code có lỗi build thì `npm run verify` đỏ.
7. Khi mở session mới thì phần "Đang làm" + "Backlog" của STATE có sẵn trong context mà không cần ai đọc file.
8. Khi Claude thử `git push --force` hoặc `git add -A` thì bị chặn.

Phần quy trình (nghiệm thu bằng chạy thật, như đã làm với skill `bien-tap`):

9. Khi một session mới nhận task cỡ S thật từ backlog và chỉ được nghe "tiếp" / "ok" thì nó tự đi hết đường:
   ghi STATE → làm → verify → push nhánh → smoke Preview → gửi link → (Minh ok) → merge + push → smoke prod →
   ghi "Đã xong". Không bước nào Minh phải nhắc.
10. Khi session đó giao sub-agent thì lần giao nào cũng ghi model đúng bảng mục A.
11. Khi smoke prod bị làm cho hỏng (thử bằng URL sai) thì Claude dừng và báo, không tự revert hay sửa.
