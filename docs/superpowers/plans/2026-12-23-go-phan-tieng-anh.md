# Gỡ phần tiếng Anh · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gỡ hẳn phần đọc sách tiếng Anh (kệ sách, màn đọc, tra nghĩa, giọng đọc): code, nội dung, file giọng, thư viện, test và giấy tờ. Link cũ chuyển về trang chủ, phần "Người thú vị" giữ nguyên từng điểm ảnh.

**Architecture:** Phần cũ (B) tách hẳn khỏi phần mới (A): không file nào của A nhập B, trừ `app/layout.tsx` (boot script `sketchSeen`). Task 1 xoá B một lượt (xoá dở là build gãy) + chuyển link cũ bằng `redirects()` của Next. Task 2 dọn CSS/cấu hình dùng chung còn sót và so ảnh với Production. Task 3 sửa giấy tờ.

**Tech Stack:** Next.js 16 App Router · React 19 · Tailwind 3.4 · TypeScript · vitest · Playwright.

**Spec:** `docs/superpowers/specs/2026-12-23-go-phan-tieng-anh-design.md` (tiêu chí 1–7).

## Global Constraints

- Phần A không đổi gì nhìn thấy, không đổi câu chữ nội dung nào.
- Link cũ `/sach` và `/read/:path*` chuyển về `/`, vĩnh viễn (`permanent: true` → 308).
- Gỡ đúng bảy thư viện: `@anthropic-ai/sdk`, `@upstash/redis`, `zod`, `rough-notation`, `roughjs`, `server-only`, `tsx` (bằng `npm uninstall`, `package-lock.json` đi theo).
- Giữ (A hoặc dùng chung): `lib/theme.css`, `lib/useTheme.ts`, `lib/useMediaQuery.ts`, `lib/useSheetBehavior.ts`, `lib/breakpoints.ts` (`MOBILE_QUERY`), `lib/format.ts`, `lib/levels.ts`, `lib/topics.ts`, `lib/story.ts`, `lib/search.ts`, `lib/cardsDone.ts`, `components/{card,story,home,topic}/`, `content/topics/`, `scripts/deploy/`, `e2e/tap-helpers.ts`, `e2e/story-helpers.ts`, `e2e/smoke/card.smoke.ts`, `docs/workflow/DA-XONG.md`, tài liệu "Ghép câu" (07/2026).
- Không viết lại lịch sử git. `.env.local` không đụng tới, không commit.
- Commit nhỏ, `git add <file>…` hoặc `git rm <file>…` (cấm `-A`/`.`), message `feat:`/`fix:`/`chore:`/`test:`, không dòng ghi công.
- Xong mỗi task: `npx tsc --noEmit` + `npm run lint` + `npx vitest run` + e2e liên quan.

## Review Focus

1. Còn sót chỗ nhập file đã xoá mà tsc không thấy (CSS `@import`, chuỗi đường dẫn trong script/config, `next.config.mjs`, `playwright*.config.ts`) → build hoặc smoke gãy lúc deploy. Task 1 chạy `npm run build` và cả `npx playwright test --config playwright.smoke.config.ts --list` (đủ file, không lỗi nhập).
2. Người cũ có `tie:*` của màn đọc trong localStorage (tiến độ đoạn, giọng, `sketchSeen`) — trang mới không được hỏng vì khoá lạ. Task 1: e2e đặt sẵn các khoá cũ rồi mở `/`, `/chu-de/thue/1` → không lỗi console.
3. Class CSS/keyframe bị xoá nhầm mà A còn dùng (`.fig-*`, `data-revealed`, `.fig-coin`, `.sheet-up`, focus-visible) → hình/tấm nguồn không chạy. Task 2 so ảnh với Production + e2e A xanh.
4. `/read` trơn (không có đuôi) và `/read/x` với đuôi lạ cũng phải chuyển về `/`, không ra 404. Task 1 test cả hai.
5. Token màu xoá nhầm mà A còn dùng qua `var(--…)` trong `globals.css`/component → màu rơi về mặc định. Task 2 chỉ xoá token không còn chuỗi `--tên` nào ngoài `lib/theme.css`.

---

### Task 1: Xoá phần cũ, chuyển link cũ về trang chủ, gỡ thư viện

**Model:** sonnet.

**Files:**
- Delete (dùng `git rm -r`):
  - `app/sach/`, `app/read/`, `app/api/lookup/` (cả `app/api/` nếu rỗng)
  - `components/reader/`, `components/shelf/`
  - `content/books/`, `content/types.ts`
  - `lib/annotate.ts`, `lib/content.ts`, `lib/hints.ts`, `lib/lookupClient.ts`, `lib/lookupTypes.ts`, `lib/motion.ts`, `lib/passageIndex.ts`, `lib/progress.ts`, `lib/readPassages.ts`, `lib/selection.ts`, `lib/speech.ts`, `lib/useCloseOnFocusOut.ts`, `lib/useHideOnScroll.ts`, `lib/useTextSelection.ts`, `lib/useTypingText.ts`, `lib/sketchSeen.ts`, `lib/audio/`, `lib/server/`, `lib/sketch/`
  - `public/audio/` (cả `public/` nếu rỗng)
  - `scripts/audio/`, `scripts/content/`
  - `tests/`: annotate, annotation-layer, audio-coverage, audio-path, audio-plan, audio-player, audio-retry, bookshelf, caption-text, chunk-drawer, chunk-ranges, claude-lookup, content, content-cards, handle-lookup, hide-on-scroll, hints, lookup-card, lookup-client, lookup-route, lookup-store, lookup-upstash-store, mobile-note-list, passage-jump-list, passage-sketch, passage-switch, passage-view, progress, read-passages, selection, selection-ui, sketch-paths, sketch-seen, sketch-timeline, smoke-lookup-span, speech, useTextSelection, useTypingText, voice-pref, motion-tokens (`.test.ts`/`.test.tsx`), `tests/stubs/server-only.ts`
  - `e2e/`: annotation-arrows, chunk-numbers.mobile, desktop-bars, dev-indicator, focus-ring, footer-sheet.mobile, header-autohide (+ .mobile), layout-desktop, lookup (+ .mobile), mobile, passage-jump (+ -polish, + .mobile), passage-persist (+ .mobile), reader, sach, selection (+ .mobile), shelf.mobile, sketch (+ -first, -first.mobile, -labels, -ssr), voice (+ -polish, + .mobile) (`.spec.ts`); helpers `audio-helpers.ts`, `card-helpers.ts`, `lookup-helpers.ts`, `persist-helpers.ts`, `selection-helpers.ts`; `e2e/smoke/reader.smoke.ts`, `e2e/smoke/services.smoke.ts`, `e2e/smoke/pickLookupSpan.ts`
  - Trước khi xoá, mở từng file trong danh sách `lib/`/`e2e` helpers và grep người nhập: file nào còn được A nhập thì **không xoá**, ghi vào report.
- Create: `e2e/legacy.spec.ts`, `tests/legacy-removed.test.ts`
- Modify: `next.config.mjs` (thêm `redirects()`, bỏ `headers()` cho `/audio`), `app/layout.tsx` (bỏ nhập + chèn `SKETCH_SEEN_BOOT_SCRIPT`, giữ script theme), `vitest.config.ts` (bỏ alias `server-only`), `package.json` + `package-lock.json` (`npm uninstall` bảy thư viện; bỏ script `audio`, `content`), `e2e/smoke/mobile.smoke.ts` (viết lại cho bài 1), `playwright.smoke.config.ts` (giữ hai project; project mobile vẫn nhặt `mobile.smoke.ts`), `e2e/topbar.spec.ts` (bỏ `"/sach"` khỏi vòng lặp ~:79), `tests/smoke-url.test.ts` (~:41 URL ví dụ → `/chu-de/thue/1`)

**Interfaces:**
- Produces: `next.config.mjs` có `async redirects() { return [{ source: "/sach", destination: "/", permanent: true }, { source: "/read/:path*", destination: "/", permanent: true }] }`.
- Produces: `tests/legacy-removed.test.ts` với hằng `REMOVED_PATHS: string[]` và `REMOVED_DEPS: string[]` — Task 3 thêm ca vào file này.

- [ ] **Step 1: Test hỏng.**
  - `e2e/legacy.spec.ts`:
    - tiêu chí 1 + Review Focus 4: với mỗi `p` trong `["/sach", "/read", "/read/the-subtle-art/ch01/1", "/read/x/y/z"]`: `request.get(p, { maxRedirects: 0 })` → `status()` = 308 và header `location` = `/`; `page.goto("/read/the-subtle-art/ch01/1")` → `new URL(page.url()).pathname` = `/` và thấy ô tìm của thư viện (cách `e2e/home.spec.ts` đang tìm).
    - tiêu chí 2: `request.post("/api/lookup", { data: {} })` → 404.
    - tiêu chí 3: `request.get("/audio/" + <một đường dẫn file thật lấy từ git ls-files public/audio trước khi xoá, ghi cứng vào test>)` → 404.
    - Review Focus 2: `page.addInitScript` đặt sẵn mọi khoá `tie:*` mà `lib/progress.ts`, `lib/audio/voicePref.ts`, `lib/sketchSeen.ts`, `lib/hints.ts` từng dùng (đọc tên khoá từ các file đó trước khi xoá, ghi cứng vào test) với giá trị hợp lệ; mở `/` rồi `/chu-de/thue/1` → không có `console` lỗi, thấy nội dung bình thường.
  - `tests/legacy-removed.test.ts` (tiêu chí 4): `REMOVED_PATHS` = các đường ở mục Delete (thư mục + file lẻ của `lib/`) → `existsSync` = false; `REMOVED_DEPS` = bảy thư viện → không có trong `dependencies`/`devDependencies` của `package.json`; `scripts.audio` và `scripts.content` là `undefined`.
- [ ] **Step 2:** `npx playwright test e2e/legacy.spec.ts` → FAIL (308 chưa có, audio 200); `npx vitest run tests/legacy-removed.test.ts` → FAIL.
- [ ] **Step 3:** Xoá + sửa theo Files. `e2e/smoke/mobile.smoke.ts` mới: test `"bài 1 ở 390px dùng được"` — vào `/chu-de/thue/1`, `scrollWidth <= 390`, chạm "tiếp →" → thấy màn 2 (dùng cách `e2e/smoke/card.smoke.ts` đang nhận màn), vẫn `scrollWidth <= 390`.
- [ ] **Step 4:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`, `npx playwright test`, `npx playwright test --config playwright.smoke.config.ts --list` (chạy với `SMOKE_URL=http://localhost:3000`, chỉ để thấy đủ file nhặt được, không lỗi nhập) → tất cả sạch. Grep `-rn "components/reader\|components/shelf\|content/books\|lib/sketch\|lib/audio\|lib/server\|/api/lookup\|sketchSeen" app components lib e2e tests scripts *.ts *.mjs` → không còn (trừ `tests/legacy-removed.test.ts`, `e2e/legacy.spec.ts`).
- [ ] **Step 5:** Commit `chore: gỡ phần đọc sách tiếng Anh, link cũ chuyển về trang chủ` (có thể tách: `test:` trước, `chore:` sau).

---

### Task 2: Dọn CSS và cấu hình dùng chung, so ảnh với Production

**Model:** sonnet.

**Files:**
- Modify:
  - `app/globals.css`: bỏ `.animate-blink`, `.arrow-draw` + `@keyframes draw`, `.reveal*`, `.animate-passage-in`, khối `[data-sketch-gate]`/`.gate-*`/`.sketch-art-idle`, và các dòng tương ứng trong khối `prefers-reduced-motion`. Mỗi class/keyframe chỉ xoá khi grep `app components lib` không còn ai dùng. Giữ focus-visible, `.fig-*`, `data-revealed`, `.fig-coin`, `.sheet-up`.
  - `tailwind.config.ts`: bỏ screen `"2col"`, animation/keyframe `fade-in`, `caption-in` (nếu không còn ai dùng).
  - `lib/breakpoints.ts`: bỏ `DOCK_QUERY`, giữ `MOBILE_QUERY`.
  - `lib/theme.css`: xoá token (cả hai theme) không còn chuỗi `--tên` nào ở `app components lib tailwind.config.ts tests` ngoài chính `lib/theme.css`; ứng viên `--sel`. Mỗi token xoá ghi vào report kèm lệnh grep.
  - `next.config.mjs`: viết lại chú thích `devIndicators` (không còn nhắc màn đọc).
  - `eslint.config.mjs`: chú thích đầu file bỏ chữ "speech" nếu nói về phần cũ.
  - `.gitignore`: bỏ khối "Biên tập thẻ" (`content-src/`, `.content-preview/`).
  - Delete: `.env.example`.
  - `scripts/ui-snap.mjs`: chú thích cách dùng bỏ `/sach` và `#explain`; danh sách route mặc định bỏ ba route `/sach`, `/read/…`, `/read/…#explain`.
- Test: `tests/legacy-removed.test.ts` (thêm ca), so ảnh bằng script tạm ở scratchpad (không commit)

- [ ] **Step 1: Test hỏng** — thêm vào `tests/legacy-removed.test.ts`: `app/globals.css` không chứa `animate-blink`, `arrow-draw`, `sketch-gate`, `animate-passage-in`; `tailwind.config.ts` không chứa `2col`, `caption-in`; `lib/breakpoints.ts` không chứa `DOCK_QUERY`; `.env.example` không tồn tại; `scripts/ui-snap.mjs` không chứa `/sach`, `/read/`; `.gitignore` không chứa `content-src`. Chạy → FAIL.
- [ ] **Step 2:** sửa theo Files → `npx vitest run` PASS; `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx playwright test` sạch.
- [ ] **Step 3: So ảnh (tiêu chí 5)** — script tạm `/private/tmp/claude-501/s/661646577367/scratchpad/compare-prod.mjs` dùng `chromium` của `@playwright/test`: với route `/`, `/chu-de/thue`, `/chu-de/thue/1`, `/chu-de/thue/3`, `/chu-de/thue/4` × viewport 1440×900 và 390×844 × theme sáng/tối (đặt theme bằng cách `scripts/ui-snap.mjs` đang làm), `reducedMotion: "reduce"`, chờ mạng yên + 1,5 giây, chụp cả trang ở `https://takeiteasy-navy.vercel.app` (Production = `main`) và ở `npm run dev` local; so từng điểm ảnh trong trình duyệt (vẽ hai ảnh lên `<canvas>`, đếm điểm khác) → in bảng route × viewport × theme × % điểm khác. Đạt: mọi ô ≤ 0,1% và kích thước ảnh bằng nhau. Ô nào vượt → mở hai ảnh xem, sửa nếu do task này, ghi report. Lưu ảnh lệch (nếu có) ở scratchpad, ghi đường dẫn vào report.
- [ ] **Step 4:** Commit `chore: dọn CSS và cấu hình còn của phần đọc sách`.

---

### Task 3: Giấy tờ — CLAUDE.md, skill, tài liệu cũ, backlog

**Model:** sonnet.

**Files:**
- Delete: `.claude/skills/bien-tap/`, `docs/content/`; trong `docs/superpowers/`: mọi file có tiền tố `2026-08-25-`, `2026-11-05-`, `2026-11-06-` (plans + specs, kể cả `.html`) và `specs/2026-11-07-sticky-mobile-header-mockup.html`. Không xoá `2026-07-21-ghep-cau*`, `2026-12-*`.
- Modify:
  - `CLAUDE.md`: câu giới thiệu đầu (bỏ "Học tiếng Anh qua sách…", tả đúng "kiến thức đời sống bằng thẻ chạm và bài tình huống"); bỏ gạch đầu dòng chỉ sang `bien-tap`; bảng Lệnh bỏ `content`, `audio`, sửa dòng `smoke` (đếm lại số kịch bản thật bằng `--list`, bỏ "tra nghĩa thật"); Cấu trúc bỏ `/sach`, `/read`, `components/reader/`, `components/shelf/`, `content/books/`, `docs/content/`, `scripts/content/cards.ts`, các `lib` đã xoá, thêm `next.config.mjs` (chuyển link cũ); mục Thẻ chạm bỏ câu "Phần đọc sách tiếng Anh vẫn giữ tới khi có task gỡ"; Quy ước bỏ ba gạch đầu dòng về chunk, chữ sách gốc/`content-src/`, "hình + lời… sách chỉ là nguồn ý" (giữ "Chữ trong hình không bao giờ chạm nét vẽ" nếu Figure còn đo).
  - `.claude/skills/workflow/SKILL.md`: đoạn smoke thoát 4 bỏ lưu ý "người ngoài cũng gọi được tra nghĩa…"; bỏ dòng "Smoke xanh nhưng tra nghĩa skipped…".
  - `.claude/skills/ui-review/SKILL.md`: ví dụ `ui:snap` dùng route mới (`/ /chu-de/thue/1`), chú thích route mặc định đúng với `scripts/ui-snap.mjs`.
  - `docs/workflow/STATE.md` (Backlog): xoá mục 1–12 (phần tiếng Anh); mục 0b chỉ còn "[L] Thẻ 2–5 chủ đề Thuế" (bỏ vế gỡ tiếng Anh, bỏ câu "các mục 1–12…"); thêm mục "**[M] Skill biên tập thẻ chạm/bài tình huống** — thay skill `bien-tap` đã gỡ; quy trình Minh gửi ý → câu chữ ≤ 35 tiếng/màn, nguồn luật + ngày kiểm, duyệt từng bài". Không đụng mục "Đang làm" và "Đã xong".
- Test: `tests/legacy-removed.test.ts` (thêm ca tiêu chí 7)

- [ ] **Step 1: Test hỏng** — thêm: `CLAUDE.md`, `.claude/skills/workflow/SKILL.md`, `.claude/skills/ui-review/SKILL.md` không chứa (không phân biệt hoa thường) `/sach`, `/read/`, `components/reader`, `bien-tap`, `tra nghĩa`, `npm run audio`, `npm run content`, `content/books`; `.claude/skills/bien-tap` và `docs/content` không tồn tại; không còn file nào trong `docs/superpowers` bắt đầu bằng `2026-08-25-`, `2026-11-05-`, `2026-11-06-`. Chạy → FAIL.
- [ ] **Step 2:** sửa theo Files → `npx vitest run` PASS, `npm run lint` sạch.
- [ ] **Step 3:** Commit `chore: giấy tờ sau khi gỡ phần tiếng Anh`.

## Claude cụ thể hoá thêm so với spec (báo Minh ở ⑦)

1. Chuyển cả `/read` trơn và mọi đuôi `/read/…` về `/`.
2. Kiểm người cũ còn khoá `tie:*` của màn đọc thì trang mới vẫn chạy (khoá cũ để nằm đó, không xoá hộ).
3. So ảnh với Production theo từng điểm ảnh (≤ 0,1%) thay vì nhìn bằng mắt.
