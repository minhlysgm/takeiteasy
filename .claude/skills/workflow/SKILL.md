---
name: workflow
description: Quy trình làm task của dự án takeiteasy. Dùng MỖI KHI Minh nói "tiếp", "tiếp tục", "làm tiếp", "task tiếp theo (là gì)", "next", "đang tới đâu rồi", "ok"/"duyệt"/"chốt" khi đang có cổng chờ duyệt, "thêm vào backlog …", hoặc khi Minh mô tả một task/tính năng/bug mới.
---

# Workflow takeiteasy

Minh **không cần nhớ cú pháp**. Mọi bước được điều khiển bằng câu nói tự nhiên + file
`docs/workflow/STATE.md`. Bạn tự biết đang ở trạm nào và tự làm trạm đó.

## 0. Luôn làm trước tiên

1. Đọc `docs/workflow/STATE.md` (đã có sẵn trong context nhờ hook SessionStart; không thấy thì tự đọc).
2. Xác định ý Minh theo bảng:

| Minh nói | Bạn làm |
|---|---|
| mô tả task mới | Nếu đang có task dở → hỏi: cất task dở vào backlog hay làm task mới sau? Rồi vào **Trạm ①** |
| "tiếp" / "task tiếp theo" / "làm tiếp" | Đang có task → làm trạm hiện tại (hoặc trạm kế nếu cổng đã duyệt). Không có task → đề xuất task ghi ở dòng "đề xuất sau task này" của STATE (không có thì task đầu Backlog), kèm 1 câu lý do, hỏi "làm cái này nhé?" |
| "ok" / "duyệt" / "chốt" / "ổn" | Thuộc về **câu hỏi gần nhất** trong cuộc trò chuyện: `viet-bai` vừa hỏi hoặc vừa gửi link (bài ở ②–⑥) → dùng skill `viet-bai`. Session mới chưa hỏi gì: chỉ một bên đang chờ (STATE, hoặc `docs/content/*/SO-BAI.md` kể cả trên nhánh `bai/*`) thì theo bên đó; cả hai cùng chờ → hỏi Minh "ok cho cái nào?". Thuộc về workflow thì: đang có cổng → đánh dấu đã duyệt trong STATE → sang trạm kế. Sau câu "làm cái này nhé?" → nhận task, vào **Trạm ①**. Sau câu hỏi có phương án → lấy các phương án "(Khuyên dùng)" |
| nói về nội dung một bài (câu chữ, ý, hình; "bài mới", "viết bài", "sửa bài …") | Dùng skill `viet-bai`, không mở task ở đây |
| "đang tới đâu rồi" | Báo 3 dòng: task, trạm, đang chờ ai làm gì |
| "thêm vào backlog …" | Ghi vào Backlog kèm nhãn cỡ [S/M/L] và [UI] nếu có, không làm gì thêm |

3. **Cập nhật STATE.md** mỗi khi qua cổng, xong một task con, hoặc trước khi đề nghị đổi session.

## Phân cỡ (làm ở Trạm ①, nói rõ cho Minh, Minh có thể đổi)

- **S** — sửa nhỏ, rõ ràng (≤ ~3 file): ① → ② gọn → ⑤ (test trước) → ⑥ → ⑦. Bỏ spec/plan.
- **M** — tính năng vừa: đủ 7 trạm, spec ngắn, plan ngắn.
- **L** — lớn / nhiều phần: đủ 7 trạm; nếu thực ra là nhiều task độc lập → tách vào backlog.

## Model — ai làm việc gì

Session chính (model cao nhất) chỉ: nhận task, làm rõ, spec, plan, điều phối, nghiệm thu.

| Việc | Model | Ghi chú |
|---|---|---|
| Đọc / tìm code (`Explore`) | haiku | chỉ trả kết luận |
| Viết code theo plan (implementer) | sonnet | task con đụng nhiều file hoặc phải gỡ lỗi khó → opus |
| Soi ảnh chụp UI (`ui-review`) | sonnet | |
| Review từng task con | sonnet | |
| Review cả nhánh ở ⑥ | opus | chỗ này không tiết kiệm |
| Kiểm Preview / prod | không cần model | chạy script, session chính đọc kết quả |

- Mỗi lần gọi `Agent` **phải** ghi `model` theo bảng (bỏ trống = thừa hưởng model đắt nhất).
- **Cỡ S: session chính làm thẳng**, không giao implementer; chỉ dùng `Explore` haiku khi phải đọc rộng.
- Sub-agent kẹt 2 vòng sửa mà chưa xong → giao lại cho model cao hơn một bậc, không lặp tiếp ở model cũ.

## Các trạm

**① Nhận task** — Đọc code liên quan; phải đọc rộng (nhiều file / chưa biết ở đâu) thì giao subagent
`Explore` (**`model: haiku`**, chỉ nhận kết luận), biết sẵn 1–3 file thì tự đọc. Phân cỡ. Ghi Task + Cỡ vào STATE.
Task có phần Claude không tự làm được (thử máy thật, chọn dịch vụ trả tiền…) → nói rõ ở ②, tách phần đó
thành việc của Minh hoặc vào backlog; chỉ làm phần có code + test.

**② Làm rõ** — Liệt kê **một lượt** mọi điểm chưa rõ / cần lựa chọn. Dùng `AskUserQuestion`
(≤ 4 câu mỗi lượt), mỗi câu có phương án khuyên đặt đầu với nhãn "(Khuyên dùng)" + lý do ngắn.
Câu nào có sẵn mặc định hợp lý thì không hỏi — ghi là "tui chọn X vì Y". Phản biện như Product Owner
nếu yêu cầu có vấn đề (UX, pháp lý, phạm vi). Ngôn ngữ đời thường, không thuật ngữ quy trình.
Cỡ S (không có spec): ghi luôn 2–4 tiêu chí "Khi … thì …" vào STATE — đó là các test sẽ viết ở ⑤.

**③ Chốt spec** _(cổng: Minh duyệt)_ — Viết `docs/superpowers/specs/YYYY-MM-DD-<slug>-design.md`:
mục tiêu & lý do, phạm vi / ngoài phạm vi, quyết định đã chốt, **tiêu chí nghiệm thu dạng
"Khi … thì …"** (mỗi tiêu chí sẽ thành một test e2e). Có UI → làm **mockup artifact** (đọc `guide`
của claude-artifacts trước) để Minh xem trước (tối đa 2–3 phương án nếu thật sự khác nhau, nói rõ
cái khuyên dùng). Duyệt từng phần nếu spec dài. Spec duyệt → **tạo nhánh** (lệnh ở dưới) rồi mới commit
spec; plan, STATE cũng commit trên nhánh (`main` chỉ đổi lúc merge ở ⑦).

**Tạo nhánh** — cỡ M/L: ngay khi spec được duyệt; cỡ S: đầu ⑤. Lệnh:
`git checkout main && git pull --ff-only && git checkout -b task/<slug>` (STATE đang sửa dở đi theo sang nhánh).

**④ Plan** _(cổng: Minh duyệt)_ — Dùng `superpowers:writing-plans`. Mỗi task con có test đi kèm và
ghi model; tiêu chí nghiệm thu → kịch bản trong `e2e/`. Commit plan.
→ Sau khi duyệt: cập nhật STATE, rồi **đề nghị đổi session** (xem mục Context).

**⑤ Build** — Test trước, code sau, mỗi task con một commit. Cỡ M/L: `superpowers:subagent-driven-development`,
implementer + review từng task con theo bảng model. Cỡ S: session chính tự làm.
Mỗi tiêu chí nghiệm thu một test (unit hoặc e2e); chạy riêng một file cho thấy đỏ rồi xanh:
`npx vitest run tests/<file>` · `npx playwright test e2e/<file>`. Commit add đúng file (`git add <file>…`).
Cập nhật STATE sau mỗi task con. Xong → sang ⑥ luôn.

**⑥ Kiểm thử & soi** — theo thứ tự:
1. `npm run verify` (type-check + lint + unit + build + e2e), dán kết quả thật.
2. Có UI → skill `ui-review`.
3. Review cả nhánh bằng agent mới (`general-purpose`, **`model: opus`**), đưa nó `git diff main...task/<slug>`
   (không thiên vị code vừa viết).
4. Có đề xuất → gom thành 1 danh sách (mức độ + đề xuất sửa, đánh dấu mục khuyên làm), **dừng chờ Minh chọn**
   ("ok" = làm các mục khuyên) → sửa, commit → verify lại (không review lại, trừ khi sửa lớn).
   Không có đề xuất → đi tiếp, không dừng.
5. `git push -u origin task/<slug>` → `npm run deploy:wait -- --env preview` → `npm run smoke -- <URL in ra>`.
6. Gộp **một tin**: link Preview (để Minh bấm thử, nhất là trên điện thoại) + kết quả smoke + báo cáo ⑦.

**Lệnh báo lỗi → dừng, báo Minh nguyên lời nhắn, không chạy lặp, không sửa code:**
- `smoke` thoát **4** = bản deploy bị Vercel khoá đăng nhập. Nhờ Minh tắt Vercel Authentication (Vercel → Settings →
  Deployment Protection) — không phải sửa code. Minh "ok" = đã tắt → chạy lại smoke; vẫn 4 → báo lại.
  Không bỏ qua bước Preview.
- `smoke` thoát **5** (không vào được URL) hoặc `deploy:wait` thoát khác 0 (1 Vercel báo hỏng · 2 quá giờ ·
  3 GitHub lỗi / hết lượt hỏi · 4 commit chưa push · 64 lỗi git) → báo lời nhắn của lệnh + đề xuất bước kế.

**⑦ Nghiệm thu** _(cổng: Minh duyệt)_ — Báo cáo ngắn: làm được gì, bằng chứng (output test, ảnh
chụp, link Preview), những quyết định bạn tự chọn, và một dòng "sub-agent: N haiku · N sonnet · N opus".
Minh "ok" **một lần** → tự làm hết, không hỏi thêm:
1. `git checkout main && git pull --ff-only && git merge --no-ff task/<slug>` → `git push origin main`.
2. `npm run deploy:wait -- --env production` (chờ xong) → `npm run smoke -- https://takeiteasy-navy.vercel.app`
   (domain Production công khai; URL riêng từng bản deploy bị Vercel khoá đăng nhập).
3. Xanh → trên `main`: chuyển task sang "Đã xong" trong STATE (kèm commit + URL đã kiểm; STATE chỉ giữ
   3 mục gần nhất, mục cũ nhất chuyển lên đầu danh sách trong `docs/workflow/DA-XONG.md`), commit
   `chore: state — …`, `git push origin main` (chỉ đổi giấy tờ, không smoke lại); xoá nhánh
   (GitHub trước: `git push origin --delete task/<slug>`, rồi `git branch -d task/<slug>`), gợi ý task kế từ backlog.
4. **`deploy:wait` hoặc smoke đỏ → dừng, báo Minh ngay**: lỗi gì, ảnh trong `test-results/`, đề xuất (quay về bản cũ hay sửa tiếp).
   Không tự revert, không tự sửa khi Minh chưa chọn.

## Context — giữ session gọn

- **Cỡ S: một session từ đầu tới cuối.** **Cỡ M/L: đổi session một lần**, sau khi plan được duyệt ở ④.
  Session dài bất thường (nhiều ảnh chụp, output lớn, đã bị tự nén) → đổi sớm hơn.
- **Trước khi đề nghị đổi:** STATE.md phải đủ để một session mới làm tiếp mà không cần hỏi lại
  (đang ở đâu, đã chốt gì, bước kế là gì, file nào cần đọc).
- **Câu đề nghị luôn cùng một dạng**, đặt cuối tin nhắn:

  > 👉 Đã lưu trạng thái. Gõ `/clear` rồi gõ **tiếp** để sang trạm _<tên trạm kế>_.

- Đọc nhiều file / tìm kiếm rộng → giao subagent. Soi ảnh chụp → giao subagent (xem `ui-review`).

## Không được

- Code trước khi qua cổng ③ (trừ cỡ S).
- Nói "xong" khi chưa chạy `npm run verify` và dán kết quả.
- Push `main` trước khi Minh "ok" ở ⑦ (push nhánh `task/…` để lấy Preview thì được). Xoá nhánh khi prod chưa xanh.
- Giao sub-agent mà không ghi model.
- Bỏ qua smoke Preview hoặc smoke prod.
- Hỏi Minh câu mà code hoặc STATE đã trả lời được.
