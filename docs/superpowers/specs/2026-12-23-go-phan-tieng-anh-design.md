# Gỡ phần tiếng Anh (kệ sách, màn đọc, tra nghĩa, giọng đọc)

Ngày: 2026-12-23 · Cỡ M · tách từ backlog 0b

## Mục tiêu

Từ 2026-12-17 web đi theo hướng kiến thức đời sống ("Người thú vị"). Phần đọc sách tiếng Anh không còn ai vào, nhưng
vẫn chiếm khoảng 15.000 dòng code + test, 4,7 MB file giọng, 7 thư viện, một API trả tiền (tra nghĩa) và 12 mục backlog.
Gỡ hẳn cho app gọn, build và test nhanh hơn, và hết lo phần cũ (ví dụ chưa chừa tai thỏ khi xoay ngang).

## Phạm vi

1. **Xoá** route `/sach`, `/read/…`, `/api/lookup`; `components/reader/`, `components/shelf/`; `content/books/`,
   `content/types.ts`; các file `lib/` chỉ phần cũ dùng (kể cả `lib/audio/`, `lib/server/`, `lib/sketch/`);
   `public/audio/`; script `audio`, `content` (`scripts/audio/`, `scripts/content/`); test unit + e2e + smoke của phần cũ;
   skill `bien-tap`; `docs/content/`; spec/plan/mockup của phần cũ trong `docs/superpowers/`. (Minh chọn 2026-12-23.)
2. **Link cũ chuyển về trang chủ**: `/sach` và mọi `/read/…` chuyển thẳng về `/`. (Minh chọn 2026-12-23.)
3. **Sửa phần dùng chung**: bỏ boot script `sketchSeen` trong `app/layout.tsx`; bỏ class/keyframe chỉ phần cũ dùng trong
   `app/globals.css` và `tailwind.config.ts` (`2col`, `fade-in`, `caption-in`); bỏ header `/audio` trong `next.config.mjs`;
   `lib/breakpoints.ts` chỉ giữ `MOBILE_QUERY`; bỏ alias `server-only` của vitest; `.gitignore` bỏ khối biên tập thẻ;
   xoá `.env.example`; `npm run ui:snap` mặc định chụp trang mới.
4. **Gỡ thư viện** không còn ai dùng: `@anthropic-ai/sdk`, `@upstash/redis`, `zod`, `rough-notation`, `roughjs`,
   `server-only`, `tsx`.
5. **Smoke**: bỏ kịch bản kệ sách, màn đọc, tra nghĩa thật, file giọng; thêm kịch bản 390px cho bài 1 (thay kịch bản
   màn đọc 390px).
6. **Giấy tờ**: CLAUDE.md, skill `workflow` / `ui-review`, STATE (bỏ backlog 1–12 của phần tiếng Anh, sửa 0b; thêm
   backlog "skill biên tập thẻ chạm").

## Ngoài phạm vi

- Viết lại lịch sử git cho nhẹ repo (file cũ vẫn nằm trong lịch sử).
- Làm skill biên tập thẻ chạm mới (ghi backlog).
- Tài liệu "Ghép câu" (07/2026) không thuộc phần đọc sách, để nguyên.

## Việc của Minh (ngoài code)

- Vercel → Settings → Environment Variables: xoá `ANTHROPIC_API_KEY`, `LOOKUP_BUDGET_USD`, `KV_REST_API_URL`,
  `KV_REST_API_TOKEN` (và `UPSTASH_REDIS_REST_*` nếu có).
- Xoá database Upstash dùng cho tra nghĩa; thu hồi khoá Anthropic dùng cho tra nghĩa.
- `.env.local` trên máy còn `ELEVENLABS_API_KEY`, `OPENAI_API_KEY` (code không dùng nữa) — tự xoá.

## Tiêu chí nghiệm thu

1. Khi mở `/sach` hoặc `/read/the-subtle-art/ch01/1` thì được chuyển về `/` và thấy thư viện.
2. Khi gọi `POST /api/lookup` thì nhận 404.
3. Khi mở `/audio/adam/…` (file giọng cũ) thì nhận 404.
4. Khi xem `package.json` thì không còn bảy thư viện ở mục 4 và hai lệnh `audio`, `content`; các thư mục ở mục 1 không
   còn trong repo (test unit kiểm).
5. Khi mở trang chủ, trang chủ đề, bài 1, bài 3, bài 4 thì giao diện như trước khi gỡ (ảnh `ui:snap` desktop/mobile ×
   sáng/tối không khác).
6. Khi chạy `npm run verify` thì xanh; khi chạy smoke trên bản deploy thì xanh, có kịch bản 390px cho bài 1 (không tràn ngang).
7. Khi đọc CLAUDE.md và các skill thì không còn chỗ nào chỉ tới phần đã gỡ.

## Quyết định tui tự chọn

- Chuyển link cũ bằng `redirects()` trong `next.config.mjs`, kiểu vĩnh viễn (308) — trang cũ không quay lại.
- Token màu trong `lib/theme.css` mà sau khi gỡ không còn ai dùng thì xoá luôn (kiểm bằng tìm chữ, có test tương phản).
- `docs/workflow/DA-XONG.md` giữ nguyên (là lịch sử).
- Không làm mockup: phần mới không đổi gì nhìn thấy.
