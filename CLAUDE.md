# takeiteasy

Tên hiển thị trên web: **Người thú vị**. Kiến thức đời sống bằng tiếng Việt, học qua **thẻ chạm** (chuỗi màn "hình + một câu") và
**bài tình huống** rẽ nhánh; hình do takeiteasy vẽ, câu chữ do takeiteasy viết. Next.js 16 (App Router) · React 19 · Tailwind 3 · TypeScript.

## Cách làm việc — QUAN TRỌNG

- Chủ dự án là **Minh**: nói tiếng Việt, xưng "tui". Trả lời tiếng Việt, ngắn gọn, đời thường.
- Minh **không nhớ cú pháp**. Khi Minh nói "tiếp", "task tiếp theo", "làm tiếp", "ok/duyệt",
  "đang tới đâu rồi", hoặc mô tả task mới → **đọc `docs/workflow/STATE.md` rồi dùng skill `workflow`**.
- Minh nói về **nội dung một bài** (câu chữ, ý, hình): "bài mới", "viết bài", "viết tiếp", "sửa bài <id>" → dùng skill `viet-bai`,
  **không** dùng `workflow`. Chỉ "tiếp" trơn (không nói tới bài) thì vẫn là `workflow`.
  "ok/duyệt/chốt/ổn" thuộc về **câu hỏi gần nhất** trong cuộc trò chuyện: `viet-bai` vừa hỏi hoặc vừa gửi link (bài ở ②–⑥) → `viet-bai`;
  `workflow` vừa hỏi → `workflow`. Session mới chưa hỏi gì: chỉ một bên đang chờ (`docs/workflow/STATE.md`, hoặc `SO-BAI.md`
  kể cả trên nhánh `bai/*`) thì theo bên đó; cả hai cùng chờ → hỏi Minh "ok cho cái nào?".
- Quy trình 7 trạm: ① Nhận task → ② Làm rõ → ③ Chốt spec → ④ Plan → ⑤ Build → ⑥ Kiểm thử & soi UI → ⑦ Nghiệm thu.
  Push = Vercel deploy: ⑥ push nhánh → smoke bản Preview → gửi link cho Minh; ⑦ Minh "ok" → merge, push `main`
  → smoke Production. Chi tiết (kèm bảng model cho sub-agent) trong `.claude/skills/workflow/SKILL.md`.
- Minh thích phản biện kiểu Product Owner, duyệt từng phần, và **xem mockup trước khi chốt UI**.

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm run dev` | Dev server ở http://localhost:3000 |
| `npm test` | Unit test (vitest, `tests/`) |
| `npm run e2e` | E2E (Playwright, `e2e/`) — tự bật dev server nếu chưa chạy |
| `npm run lint` | ESLint (flat config `eslint.config.mjs`), cảnh báo cũng tính là hỏng |
| `npm run verify` | type-check + lint + unit + build + e2e — **bắt buộc xanh trước khi báo "xong"** |
| `npm run deploy:wait` | Chờ Vercel deploy xong commit hiện tại, in URL — `-- --env preview\|production` |
| `npm run smoke -- <URL>` | Kiểm nhanh bản đã deploy — 6 kịch bản: thư viện → chủ đề → bài (thẻ chạm + tình huống), tìm kiếm, không lỗi console, bài 1 ở 390px, link cũ chuyển về trang chủ (Production: `https://takeiteasy-navy.vercel.app`) |
| `npm run ui:snap` | Chụp màn hình desktop/mobile × sáng/tối vào `.ui-snaps/` |

## Cấu trúc

- `app/` — route: `/` (thư viện: nhóm → chủ đề + ô tìm, `components/home/Library.tsx`), `/chu-de/[topicId]` (trang chủ đề ba bậc, `components/topic/`), `/chu-de/[topicId]/[cardIndex]` (một bài: thẻ chạm hoặc tình huống)
- `components/card/` — Figure, PickGame, TapCard, SourceSheet, TopBar · `components/story/` — StoryPlayer, SalaryGame (bài tình huống rẽ nhánh) · `lib/story.ts` · `components/home/` — Library · `lib/search.ts` (tìm chủ đề/bài, gõ không dấu cũng ra) · `content/topics/<chủ đề>/` — dữ liệu bài (thẻ chạm, tình huống) · `lib/topics.ts` (chỉ phía máy chủ: nhập cả nội dung, `summarizeGroups`/`summarizeTopic` làm bản gọn gửi xuống trang chủ, trang chủ đề), `lib/cardsDone.ts` (`tie:cards-done`)
- `lib/format.ts`, `lib/levels.ts` — hàm thuần (định dạng tiền/ngày, đếm tiếng; bậc xong, dòng nhắc, chủ đề kế), không nhập nội dung: component phía trình duyệt nhập từ đây, **không nhập `lib/topics`** (kẻo kéo lời mọi bài vào JS)
- `lib/` còn lại: `useTheme` (sáng/tối), `useMediaQuery`, `breakpoints`, `useSheetBehavior` (tấm trượt), localStorage khoá `tie:*`
- `next.config.mjs` — `redirects()`: link cũ của phần đọc sách tiếng Anh (đã gỡ: kệ sách và màn đọc) chuyển về `/`
- `scripts/deploy/` — `deploy:wait`, `smoke` · `e2e/smoke/*.smoke.ts` — bộ smoke (config riêng `playwright.smoke.config.ts`, `npm run e2e` không nhặt)
- `docs/content/<chủ đề>/SO-BAI.md` — sổ bài: mỗi bài đang ở đâu (ý, dàn ý, đã trên web chưa), skill `viet-bai` đọc và ghi vào đây
- `docs/superpowers/specs|plans/` — spec & plan đã duyệt · `docs/workflow/STATE.md` — trạng thái + backlog (cũ: `DA-XONG.md`)

## Thẻ chạm (kiến thức đời sống)

Hướng mới từ 2026-12-17: kiến thức đời sống bằng tiếng Việt (chủ đề đầu là Thuế), mỗi thẻ là chuỗi màn "hình + một câu", chạm là sang màn kế, màn cuối là một trò chơi nhỏ.

Quy tắc nội dung thẻ chạm:

1. Mỗi màn một hình + một câu, tối đa 35 tiếng. Một màn một ý.
   Màn kể của bài tình huống có thể gồm vài câu ngắn, vẫn tối đa 35 tiếng một màn.
2. Ví dụ có tên quán/tên món/giá thật; số chẵn để cộng trừ nhẩm được.
3. Khái niệm mới phải trả lời: là gì, có bắt buộc không, tiền đi đâu.
4. Câu hỏi đặt ở cuối màn trước, chạm rồi mới có câu trả lời.
5. Mỗi chủ đề có ít nhất một trò áp vào đời người đọc (không phải câu hỏi bốn đáp án); bài tình huống được kết bằng lời kể.
6. Con số luật nào cũng có dòng nguồn (điều, luật) và ngày kiểm lại; nguồn nằm trong tấm "nguồn", không nằm trong câu chính.
7. Tên thương hiệu chỉ dùng để gọi tên món và giá công khai; không dùng logo, không vẽ nhái nhận diện.

Thêm bài = thêm file nội dung trong `content/topics/<chủ đề>/` **và đăng ký vào `levels[n].lessons` của chủ đề trong `content/topics/index.ts`** (chưa đăng ký thì bài không hiện, test cũng không thấy). Bài có `card` **hoặc** `story`; bài chưa có nội dung thì bỏ trống cả hai, web hiện "đang viết". Test `tests/topics.test.ts` và `e2e/card-figures.spec.ts` tự chạy trên bài đã đăng ký.

Thêm chủ đề = thêm một `Topic` có đúng 3 bậc (`levels`) vào `groups[n].topics` của `content/topics/index.ts`; chủ đề đang viết tối đa 5; bài không có `card` lẫn `story` hiện "đang viết".

Từ ngữ (trên web ↔ code):

| Trên web | Nghĩa | Trong code |
|---|---|---|
| nhóm | "Tiền & công việc" | `Group` |
| chủ đề | Thuế, BHXH… | `Topic` |
| bậc | 1, 2, 3 trong một chủ đề | `Level` |
| bài | một lần ngồi học 1–3 phút | `Lesson` = thẻ chạm (`Card`) hoặc tình huống (`Story`) |
| khái niệm | từ mới gặp trong bài (khấu trừ thuế, quyết toán thuế…) | `terms` |

Ba bậc của mọi chủ đề: **1 · Nó là gì** → **2 · Nó đụng tới mình thế nào** → **3 · Mình tự xử lý được**.

## Quy ước

- Chữ trong hình không bao giờ chạm nét vẽ (cách ≥ 6 đơn vị).
- Màu chỉ dùng token trong `lib/theme.css`; hỗ trợ cả theme sáng/tối; animation có `motion-reduce`.
- Test trước, code sau. Tiêu chí nghiệm thu trong spec ↔ test trong `e2e/`.
- Mỗi task một nhánh `task/<slug>`; commit nhỏ, message dạng `feat:` / `fix:` / `chore:`.
