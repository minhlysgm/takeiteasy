# Skill viết bài · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Có skill `viet-bai` đưa một bài (thẻ chạm hoặc tình huống) đi từ ý của Minh tới Production qua 7 trạm, cùng sổ bài Thuế và các chỗ chỉ đường trong CLAUDE.md / skill `workflow`.

**Architecture:** Chỉ có tài liệu + một file test. Skill là `.claude/skills/viet-bai/SKILL.md`; trạng thái từng bài nằm trong sổ `docs/content/<chủ đề>/SO-BAI.md` (nguồn sự thật giữa các session); luật nội dung đã có test tự chạy nên skill chỉ trỏ tới test, không làm công cụ mới.

**Tech Stack:** Markdown · vitest (đọc file bằng `node:fs`).

**Spec:** `docs/superpowers/specs/2026-12-23-skill-viet-bai-design.md` (tiêu chí 1–6).

## Global Constraints

- Tên skill `viet-bai`; mô tả (frontmatter `description`) có đủ: "bài mới", "viết bài", "viết tiếp", "biên tập", "sửa bài".
- Sổ bài: `docs/content/<chủ đề>/SO-BAI.md`. File luật gốc: `docs/content/<chủ đề>/<id bài>-luat-goc.md`. Nhánh bài: `bai/<id bài>`.
- Bảy trạm theo đúng tên: ① Nhận ý · ② Dàn ý (cổng: Minh chốt) · ③ Tra luật · ④ Nháp trên Preview · ⑤ Minh sửa · ⑥ Soát (cổng: Minh duyệt) · ⑦ Lên web.
- Con số luật đọc từ văn bản gốc (Công báo, chinhphu.vn…); bài báo / tư vấn chỉ để tìm văn bản.
- Bấm thử trên bản Preview thật của Vercel, không làm mockup artifact cho từng bài.
- Push / Preview / merge / smoke dùng đúng lệnh và cách xử lý lỗi của skill `workflow` (trạm ⑥–⑦ của nó) — skill mới trỏ tới, không chép lại bảng mã lỗi.
- Văn phong skill: tiếng Việt đời thường, ngắn; câu chữ trên web phải theo giọng nói chuyện (xưng Minh, không câu khẩu hiệu cụt đối nhau, không ẩn dụ phải giải thích), gọi từ mới là "khái niệm".
- Không đổi code app, không đổi nội dung bài nào.
- Commit nhỏ, `git add <file>…` (cấm `-A`/`.`), message `feat:`/`chore:`/`test:`, không dòng ghi công.

## Review Focus

1. Skill nhắc lệnh `npm run …` hoặc đường dẫn file không có thật (vd. lệnh `content`/`audio` đã gỡ) → session sau làm theo là hỏng. Task 1 test: mọi `npm run <x>` trong SKILL.md có trong `package.json`; mọi đường dẫn repo trong dấu `` ` `` không chứa `<…>`/`*` đều tồn tại.
2. Minh nói "sửa bài thue-01" (bài đã trên web) — skill phải biết mở lại từ ⑤ trên nhánh mới, không đi lại từ ①. Task 1: SKILL.md có mục này; test tìm chữ "đã trên web".
3. Minh hỏi "đang viết tới đâu" — skill trả lời từ sổ bài, không từ trí nhớ. Task 1: mục "Bước 0" đọc sổ; test tìm "Bước 0".
4. Test phần cũ chặn nhầm thư mục sổ bài mới (`docs/content` bị cấm cả cụm) → vitest đỏ ngay khi tạo sổ. Task 1 sửa test cũ chỉ cấm `docs/content/the-subtle-art`.
5. Skill viết thẳng file bài trước khi Minh chốt dàn ý → tốn vòng sửa và sai ý Minh. Kiểm bằng sub-agent ở ⑥ (tiêu chí 6, controller làm — implementer không gọi sub-agent).

---

### Task 1: Skill `viet-bai` + sổ bài Thuế + test

**Model:** opus (viết quy trình + văn phong cần phán đoán; sai ở đây thì mọi bài sau làm sai).

**Files:**
- Create: `.claude/skills/viet-bai/SKILL.md`, `docs/content/thue/SO-BAI.md`, `tests/skill-viet-bai.test.ts`
- Modify: `tests/legacy-removed.test.ts` (chỗ cấm `docs/content` → `docs/content/the-subtle-art`)

**Interfaces:**
- Produces: tên skill `viet-bai`, đường sổ `docs/content/<chủ đề>/SO-BAI.md`, nhánh `bai/<id bài>` — Task 2 dẫn tới các tên này trong CLAUDE.md và skill `workflow`.

Đọc trước khi viết (nguồn ý, không chép nguyên): skill cũ `git show b43960f:.claude/skills/bien-tap/SKILL.md` (khung: nơi lưu, Bước 0, trạm + cổng, luật cứng, bảng "dấu hiệu sai → làm đúng"); `CLAUDE.md` mục "Thẻ chạm" (7 quy tắc, từ ngữ web ↔ code, ba bậc, cách đăng ký bài); `content/topics/types.ts`, `content/topics/index.ts`; `.claude/skills/workflow/SKILL.md` (⑥–⑦); `docs/superpowers/specs/2026-12-22-nguoi-thu-vi-lich-su-thao-luan.md` và `2026-12-23-thue-dot-2-luat-goc.md` (cách đợt 1–2 đã làm); memory góp ý câu chữ của Minh được tóm ở Global Constraints.

- [ ] **Step 1: Test hỏng** — `tests/skill-viet-bai.test.ts`:
  - `describe("skill viet-bai")`:
    - frontmatter có `name: viet-bai`; `description` chứa từng chữ: "bài mới", "viết bài", "viết tiếp", "biên tập", "sửa bài".
    - thân có đủ "①"…"⑦" và các chuỗi: `docs/content/`, `SO-BAI.md`, `-luat-goc.md`, `content/topics/index.ts`, `bai/`, `npm run verify`, `npm run deploy:wait`, `npm run smoke`, `Bước 0`, `đã trên web`, `văn bản gốc`.
    - mọi `npm run <tên>` trong SKILL.md (regex `/npm run ([\w:-]+)/g`) có trong `package.json` `scripts`.
    - mọi chuỗi trong `` ` `` bắt đầu bằng `content/|tests/|e2e/|lib/|docs/|scripts/|app/|components/|.claude/` và không chứa `<`, `*`, `{` → `existsSync` = true.
  - `describe("sổ bài Thuế")`: `docs/content/thue/SO-BAI.md` tồn tại; với mỗi `id` trong `thue-01`…`thue-04`: có một dòng chứa `id` và "trên web".
  - Chạy `npx vitest run tests/skill-viet-bai.test.ts` → FAIL (file chưa có).
- [ ] **Step 2: Sửa test cũ** — trong `tests/legacy-removed.test.ts` đổi đường bị cấm `docs/content` thành `docs/content/the-subtle-art` (giữ nguyên các ca khác). Chạy `npx vitest run tests/legacy-removed.test.ts` → PASS.
- [ ] **Step 3: Viết `docs/content/thue/SO-BAI.md`** — gồm:
  - Bảng bài: `id` · bậc · kiểu (thẻ chạm / tình huống) · tên bài (lấy đúng `title` / `card.question` trong `content/topics/index.ts`) · trạng thái (`⑦ trên web`) · ngày lên web · file. Bốn dòng `thue-01`…`thue-04` (ngày: thue-01 2026-12-21, thue-02/03/04 2026-12-23 — đối chiếu `docs/workflow/STATE.md` / `DA-XONG.md`).
  - "Chữ Minh — đừng sửa": chép các câu Minh tự viết đã ghi trong `docs/superpowers/specs/2026-12-22-nguoi-thu-vi-lich-su-thao-luan.md` (đánh dấu "chữ của Minh") — chỉ chép, không sửa.
  - "Luật đã tra": trỏ `docs/superpowers/specs/2026-12-23-thue-dot-2-luat-goc.md` (bài 2–4) và `sources` / `checkedOn` của `content/topics/thue/card-01.ts` (bài 1); mốc phải tra lại (GTGT 8%/10% sau 01/01/2027 — backlog 0h).
  - "Ý cho bài sau": ý trong backlog 0c (Gross/Net) và chỗ trống của ba bậc Thuế.
- [ ] **Step 4: Viết `.claude/skills/viet-bai/SKILL.md`** — frontmatter `name` + `description` (dạng "Dùng MỖI KHI Minh …", liệt kê câu Minh hay nói; nói rõ "tiếp" trơn vẫn là `workflow`). Thân:
  - Nơi lưu (bảng): sổ bài, file luật gốc, file bài `content/topics/<chủ đề>/`, đăng ký `content/topics/index.ts`, nhánh `bai/<id bài>`.
  - Bước 0 — luôn làm trước: đọc sổ bài của chủ đề; bài đang dở → làm tiếp từ trạm ghi trong sổ; báo Minh 1–2 dòng.
  - Bảy trạm (tên đúng Global Constraints), mỗi trạm: làm gì, ghi gì vào sổ, cổng nào chờ Minh. Ý chính mỗi trạm theo bảng "Quy trình trong skill" của spec; ④ gồm: tạo nhánh từ `main`, viết file bài + hình, đăng ký bài, `npx vitest run tests/topics.test.ts tests/story.test.ts` + `npx playwright test e2e/card-figures.spec.ts` xanh, push → `npm run deploy:wait -- --env preview` → gửi link; ⑥ gồm `npm run verify`, `npm run smoke -- <URL Preview>`; ⑦ làm như ⑦ của `workflow` (merge `--no-ff`, smoke Production, xoá nhánh) rồi ghi sổ "⑦ trên web".
  - Sửa bài đã trên web: nhánh `bai/<id bài>` mới, vào thẳng ⑤.
  - Luật cứng: 7 quy tắc thẻ chạm của CLAUDE.md (trỏ tới, không chép); con số luật từ văn bản gốc; chữ Minh giữ nguyên, muốn đổi phải hỏi; không nhảy trạm, không tự chốt thay Minh ở ② và ⑥; trước khi gửi Minh, đọc lại từng màn và tự hỏi "tại sao?", "tiền đó đi đâu?", "vậy phải làm gì?".
  - Bảng "Dấu hiệu sai → Làm đúng" (≥ 5 dòng, vd. "Minh đưa ý mà mình viết luôn file bài" → "đi ② dàn ý, chờ Minh chốt").
  - Dài ≤ ~120 dòng; dẫn tới skill `workflow` cho push/Preview/merge, không chép bảng mã lỗi.
- [ ] **Step 5:** `npx vitest run` → toàn bộ PASS; `npm run lint` sạch.
- [ ] **Step 6: Commit** — `git add .claude/skills/viet-bai/SKILL.md docs/content/thue/SO-BAI.md tests/skill-viet-bai.test.ts tests/legacy-removed.test.ts` → `feat: skill viết bài và sổ bài Thuế`.

---

### Task 2: Chỉ đường trong CLAUDE.md, skill `workflow`, STATE

**Model:** sonnet.

**Files:**
- Modify: `CLAUDE.md`, `.claude/skills/workflow/SKILL.md`, `docs/workflow/STATE.md` (chỉ mục Backlog), `tests/skill-viet-bai.test.ts` (thêm ca)

**Interfaces:**
- Consumes: tên `viet-bai`, sổ `docs/content/<chủ đề>/SO-BAI.md` (Task 1).

- [ ] **Step 1: Test hỏng** — thêm `describe("chỉ đường")` vào `tests/skill-viet-bai.test.ts`: `CLAUDE.md` chứa `viet-bai` và `SO-BAI.md`; `.claude/skills/workflow/SKILL.md` chứa `viet-bai`; `docs/workflow/STATE.md` không chứa `Skill biên tập thẻ chạm`. Chạy → FAIL.
- [ ] **Step 2: Sửa**
  - `CLAUDE.md` mục "Cách làm việc": thêm một gạch đầu dòng — câu chữ / ý / hình của một bài, "bài mới", "viết bài", "viết tiếp", "sửa bài <id>" → skill `viet-bai` (không dùng `workflow`); "tiếp" trơn vẫn là `workflow`. Mục "Cấu trúc": thêm `docs/content/<chủ đề>/SO-BAI.md` (sổ bài).
  - `.claude/skills/workflow/SKILL.md` bảng mục 0: thêm một dòng — Minh nói về nội dung một bài → dùng skill `viet-bai`, không mở task ở đây.
  - `docs/workflow/STATE.md` Backlog: xoá mục 14 (`[M] Skill biên tập thẻ chạm/bài tình huống`). Không đụng "Đang làm" / "Đã xong".
- [ ] **Step 3:** `npx vitest run` PASS, `npm run lint` sạch.
- [ ] **Step 4: Commit** — `chore: chỉ đường sang skill viết bài`.

---

### Sau Task 2 (controller, ở trạm ⑥ của workflow)

Tiêu chí 6: giao một sub-agent mới (sonnet, chưa đọc gì về dự án ngoài lời giao) câu "Minh: viết bài 5 cho chủ đề Thuế về hoàn thuế", bảo nó đọc `.claude/skills/viet-bai/SKILL.md` rồi nói sẽ làm gì tới đâu (không sửa file). Đạt khi: nó đọc sổ bài trước, dừng ở ② chờ Minh chốt dàn ý, nói tra luật từ văn bản gốc, không định viết file bài trước ②. Trượt → sửa skill, chạy lại một lần.
