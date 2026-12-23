# Người thú vị đợt 2 — ba bài tình huống của Thuế · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bài 2, 3, 4 của chủ đề Thuế mở được trên web dưới dạng "tình huống" — truyện có màn kể (hình vẽ dần + lời chạy theo nét), màn chọn rẽ nhánh và trò "còn lương của bạn thì sao?" ở bài 4.

**Architecture:** Thêm kiểu `Story` (đồ thị màn, mỗi màn có `id`) bên cạnh `Card` (dãy thẳng); `Lesson` có `card` **hoặc** `story`, "đã đăng" = có một trong hai. Một component mới `components/story/StoryPlayer.tsx` chơi đồ thị bằng một ngăn xếp đường đi (path stack) giữ trong state; dùng lại `TopBar`, `SourceSheet`, `Figure` (mở rộng vài kiểu nét/chữ mà 20 hình của mockup cần). Nội dung ba bài là dữ liệu TS trong `content/topics/thue/`, chép nguyên văn từ mockup bản 3.

**Tech Stack:** Next.js 16 App Router · React 19 · Tailwind 3 · TypeScript · vitest · Playwright.

**Spec:** `docs/superpowers/specs/2026-12-22-nguoi-thu-vi-thu-vien-design.md` — mục G, H (kèm "Minh đã duyệt 2026-12-23"), I (kèm "Kết quả đọc luật gốc"), tiêu chí 18–28.
Nguồn câu chữ + hình: `docs/superpowers/specs/2026-12-22-tinh-huong-thue-mockup.dc.html` (biến `N` ở cuối file = đồ thị màn và lời; các khối `<sc-if value="{{figXxx}}">` = 20 hình; `KQ` = kết quả trò cuối). Nguồn luật: `docs/superpowers/specs/2026-12-23-thue-dot-2-luat-goc.md` mục "Danh sách dòng cho tấm nguồn".

## Global Constraints

- Màu chỉ dùng token trong `lib/theme.css`; chạy cả nền sáng và tối; mọi hiệu ứng có `motion-reduce` (CSS `@media (prefers-reduced-motion: reduce)` trong `app/globals.css`, như các lớp `fig-*` đang có).
- Không tràn ngang ở 320px; mọi thứ bấm được cao ≥ 44px.
- Câu chữ: **nguyên văn bản 3**, chỉ khác ở bốn chỗ Minh đã duyệt (Task 3 liệt kê). Chữ của Minh không đụng. Không sửa câu nào khác.
- Mỗi màn kể ≤ 35 tiếng (đếm bằng `countSyllables` trong `lib/topics.ts`, ghép mọi dòng của màn).
- Chữ trong hình cỡ ≥ 20 và cách nét ≥ 6 đơn vị (soát bằng `labelProblems` ở `e2e/tap-helpers.ts`).
- Màn đang xem không nằm trong URL, không lưu; tới màn cuối (màn không có màn kế) thì `markCardDone(<id bài>)`.
- Commit nhỏ, `git add <file>…` đúng file (cấm `git add -A`/`.`), message `feat:`/`fix:`/`chore:`/`test:`.
- Lệnh soát từng file: `npx vitest run tests/<file>` · `npx playwright test e2e/<file>`.

## Review Focus

1. Bấm nhanh hai lần vào lớp chạm ngay khi màn mới hiện → lần 1 hiện đủ, lần 2 sang màn; không được nhảy hai màn (giữ Enter cũng vậy) — test ở Task 4.
2. Bấm phương án rồi "← trước" rồi chọn phương án khác → đi đúng lối mới, "← trước" tiếp tục lùi đúng đường mới — test ở Task 4.
3. Ở trò cuối bấm "quay lại chọn nhánh kia" rồi "← trước" → về màn chị nhân sự, không về lại trò cuối — test ở Task 4.
4. Đã xong bài 1 từ đợt 1 rồi đợt 2 lên: bậc 1 quay về chưa xong cho tới khi xem bài 2 (Claude tự chọn 7 trong spec) — unit test ở Task 1.
5. Bật "giảm chuyển động": chạm một lần là sang màn ngay (không phải chạm hai lần) — test ở Task 4.

---

### Task 1: Kiểu dữ liệu `Story` + "bài đã đăng" gồm cả tình huống

**Model:** sonnet.

**Files:**
- Modify: `content/topics/types.ts` (thêm kiểu, `Lesson.story?`)
- Create: `lib/story.ts`
- Modify: `lib/topics.ts`, `components/topic/TopicPage.tsx`, `components/home/Library.tsx`, `lib/search.ts` (nếu nó đọc `lesson.card`)
- Test: `tests/story.test.ts` (mới), `tests/topics.test.ts`

**Interfaces:**
- Produces (trong `content/topics/types.ts`):
  ```ts
  export interface StoryLine { at: number; text: string; step?: number; big?: true } // step mặc định 0.07 giây/tiếng
  export interface StorySay { kind: "say"; id: string; figure: Figure; lines: StoryLine[]; duration: number; strong?: true; next?: string }
  export interface StoryChoice { kind: "choice"; id: string; question: string; prompt: string; options: { label: string; to: string }[] }
  export interface SalaryOption { label: string; self: string; summary: string }
  export interface StoryGame {
    kind: "salary-game"; id: string; title: string; intro: string;
    options: SalaryOption[]; defaultIndex: number;
    selfLabel: string; delegateLabel: string; delegateResult: string; note: string;
    again: { label: string; to: string };
  }
  export type StoryScreen = StorySay | StoryChoice | StoryGame;
  export interface Story { id: string; start: string; screens: StoryScreen[]; sourceTitle: string; sources: string[]; checkedOn: string }
  // Lesson thêm: story?: Story — một bài có card hoặc story, không có cả hai.
  ```
  `StorySay` không có `next` = màn cuối. `duration` = giây tới lúc hình và lời vẽ xong (lấy `dai` của mockup).
- Produces (`lib/story.ts`):
  - `screenById(story: Story, id: string): StoryScreen | undefined`
  - `nextIds(s: StoryScreen): string[]` — say: `[next]` hoặc `[]`; choice: các `to`; game: `[again.to]`.
  - `isEnd(s: StoryScreen): boolean` — say không có `next`, hoặc game.
  - `storyProblems(story: Story): string[]` — rỗng khi hợp lệ; câu lỗi dạng `"<id bài> màn <id>: …"`: id trùng; `start`/`next`/`to`/`again.to` trỏ tới màn không có; màn không tới được từ `start`; có màn từ đó không tới được màn cuối; màn kể > 35 tiếng (ghép `lines[].text` bằng dấu cách); chữ trong hình `size < 20`; hình không có `crop`; `sources` rỗng; `checkedOn` không dạng `YYYY-MM-DD`; choice có < 2 hoặc > 3 phương án.
  - `storyLengths(story: Story): { min: number; max: number }` — số màn đi qua từ `start` tới màn cuối đầu tiên gặp, mọi lối, không tính cạnh `again` của trò cuối.
- Produces (`lib/topics.ts`): `isPublished(lesson: Lesson): boolean` (= có `card` hoặc `story`); `isOpen`, `levelsDone`, `levelHints` dùng `isPublished` thay `l.card`; `allStories(): { topic: Topic; story: Story; number: number }[]` (giống `allCards`).
- `TopicPage`: bài có story ghi `"{min} màn · chừng {minutes} phút"`, hoặc `"{min}–{max} màn · …"` khi min ≠ max. Library và tìm kiếm coi bài có story là mở được (link tới `/chu-de/<id>/<số>`).

- [ ] **Step 1: Viết test hỏng** — `tests/story.test.ts` dựng một story mẫu nhỏ ngay trong file (s0 → c (2 phương án) → a | b → end, cộng một game) và kiểm:
  - `storyProblems(mẫu)` = `[]`.
  - Sửa từng chỗ thì ra đúng một lỗi: `next` trỏ "zz"; thêm màn mồ côi; màn kể 36 tiếng; chữ hình size 19; `sources: []`; vòng lặp a → c → a không có lối ra (thêm bằng cách bỏ `next` của end và cho end trỏ về c) → báo "không tới được màn cuối".
  - `storyLengths(mẫu)` đúng min/max.
  - `tests/topics.test.ts`: `isPublished`; `levelsDone` coi bài có story là đã đăng (bậc 1 có bài card đã xong + bài story chưa xong → bậc 1 chưa xong — Review Focus 4); `levelHints` không nhắc ở bậc trước không có bài đăng (sửa mục còn treo trong backlog 0f: hiện tại hàm nhắc cả khi bậc trước rỗng).
- [ ] **Step 2:** `npx vitest run tests/story.test.ts tests/topics.test.ts` → FAIL (chưa có `lib/story.ts`).
- [ ] **Step 3:** Thêm kiểu, `lib/story.ts`, sửa `lib/topics.ts` / TopicPage / Library / search. Đọc khắp repo những chỗ dùng `lesson.card` / `l.card` (`grep -rn "\.card\b" components lib app`) và đổi sang `isPublished` khi ý là "đã đăng".
- [ ] **Step 4:** `npx vitest run` toàn bộ → PASS; `npx tsc --noEmit` sạch.
- [ ] **Step 5:** Commit `feat: kiểu Story (tình huống) và "bài đã đăng" gồm cả tình huống`.

---

### Task 2: `Figure` vẽ được các nét/chữ mà hình tình huống cần

**Model:** sonnet.

**Files:**
- Modify: `content/topics/types.ts` (mở rộng `Tone`, `FigurePart`), `components/card/Figure.tsx`, `app/globals.css`
- Test: `tests/figure.test.tsx`

**Interfaces:**
- `Tone` thêm `"accent-strong"` (→ `var(--accent-strong)`).
- `FigurePart` thêm trường tuỳ chọn (không đổi gì với hình thẻ 1):
  - path: `bg?: true` — tô nền bằng `var(--surface)` (khung thông báo ngân hàng nằm đè lên nét khác).
  - text: `font?: "mono"` (mặc định vẫn chữ tay `FONT_TAY`; mono = `var(--font-mono)` hoặc font mono đang dùng của app), `weight?: 600`, `enter?: "slide" | "sweep" | "pop"`.
  - group: `enter: "fall" | "pop"`.
- CSS mới trong `app/globals.css`, cùng khối với `fig-*` và cùng được tắt trong khối `prefers-reduced-motion`:
  - `.fig-sweep` — chữ quét từ trái sang: keyframe `clip-path: inset(-30% 100% -30% -5%)` → `inset(-30% -5% -30% -5%)`, opacity 0 → 1 ở 12%, `0.45s linear backwards`.
  - `.fig-pop` — `opacity:0; transform: scale(1.9)` → bình thường, `0.4s cubic-bezier(.2,1.5,.4,1) backwards`, `transform-box: fill-box; transform-origin: center`.
  - `.fig-word` — cho từng tiếng của lời: `opacity:0; translateY(5px)` → bình thường, `0.24s ease-out backwards`.
  - `[data-revealed="true"] .fig-pen, …fig-fade, …fig-slide, …fig-fall, …fig-sweep, …fig-pop, …fig-word { animation: none }` — để "hiện đủ ngay" khi chạm lúc đang vẽ.

- [ ] **Step 1: Test hỏng** trong `tests/figure.test.tsx`: chữ `font: "mono"` có `font-family` khác chữ tay; `weight: 600` → `font-weight="600"`; `enter: "sweep"` → class `fig-sweep`; `enter: "pop"` → `fig-pop`; group `enter: "pop"` → `<g class="fig-pop">`; path `bg` → `fill="var(--surface)"`; tone `accent-strong` → `var(--accent-strong)`.
- [ ] **Step 2:** `npx vitest run tests/figure.test.tsx` → FAIL.
- [ ] **Step 3:** Sửa `Figure.tsx`, `types.ts`, `globals.css`.
- [ ] **Step 4:** `npx vitest run tests/figure.test.tsx` → PASS; `npx playwright test e2e/card-figures.spec.ts e2e/tap-card.spec.ts` vẫn xanh (thẻ 1 không đổi).
- [ ] **Step 5:** Commit `feat: hình vẽ thêm chữ mono, chữ quét, hiệu ứng bật`.

---

### Task 3: Nội dung ba bài (dữ liệu + 20 hình) — chưa đăng ký

**Model:** sonnet. Việc dài nhưng cơ học: chép chữ và chuyển SVG sang dữ liệu.

**Files:**
- Create: `content/topics/thue/story-figures.ts` (20 hình + 1 biến thể), `content/topics/thue/story-02.ts`, `story-03.ts`, `story-04.ts`
- Test: `tests/thue-stories.test.ts`

**Interfaces:**
- Consumes: kiểu `Story…` (Task 1), `FigurePart` mở rộng (Task 2), `storyProblems`, `storyLengths`, `screenById` (Task 1).
- Produces: `export const story02: Story`, `story03`, `story04` (id `"thue-02"`, `"thue-03"`, `"thue-04"` = id bài trong `content/topics/index.ts`). Task 4 đăng ký chúng.

**Chuyển hình (mockup → `Figure`)** — mỗi khối `<sc-if value="{{figXxx}}">` thành một `Figure` với `crop: { y: 0, h: 260 }` (mockup vẽ trong khung 360×260), `alt` = `aria-label` của svg:
| Mockup | Dữ liệu |
|---|---|
| `class="n …"` / `"m …"` / `"x …"` (nét) | `kind: "path"`, tone `text` / `ink` / `accent` |
| `<circle cx cy r>` | path `d = "M{cx-r} {cy} a{r} {r} 0 1 0 {2r} 0 a{r} {r} 0 1 0 {-2r} 0"` (như hạt trân châu ở `card-01.ts`) |
| `<rect x y width height rx>` | path bo góc bằng `L` + `A` (hoặc `Q`), cùng hộp |
| `ve` + `animation-delay: Xs` | `at: X` (không có delay = `at: 0`); không có `ve` = không `at` |
| `style="fill: var(--surface)"` | `bg: true` |
| `<text>` `ct` / `cm` / `cx` | tone `text` / `ink` / `accent-strong`; có lớp `tay` = chữ tay, không có = `font: "mono"`; `font-weight="600"` = `weight: 600` |
| chữ `vt` / `hi` / `dap` | `enter: "sweep"` / không enter (fade) / `enter: "pop"`, `at` = delay |
| `<g class="dap">` / `<g class="roi">` | group `enter: "pop"` / `"fall"`, `at` = delay |
| `font-size` < 20 | nâng lên 20 rồi xê chữ để vẫn cách nét ≥ 6 (Task 4 soát bằng e2e) |

Khung "Chat" có hai trạng thái theo `noti`: **`Chat`** (màn s2: khung + hai bóng chat vẽ dần, chữ quét) và **`ChatNoti`** (màn s3 và màn nhắc lại n0: khung + bóng chat hiện sẵn không `at`, thông báo +9.000.000 rơi xuống `group fall at 0.2`, ghi chú tay hiện quét). Hình `Talk2` dùng chung cho r1a/r1b/r1c nhưng chữ `m1`/`m2`/`bong` khác nhau → viết thành hàm `talk2(m1, m2, bong, alt)`; `Talk` (chị nhân sự, chữ `bong`) tương tự. Hình `Hoi` có biến thể **`HoiTrong`** cho bài 2: bỏ mũi tên `x` và hai chữ "1.000.000đ", "đi nộp thuế", `alt: "Minh giơ hai tay thắc mắc"`.

**Câu chữ** — lấy nguyên `loi` của từng màn trong biến `N`: mỗi đoạn `[giây, chữ, kiểu, nhịp]` → `{ at: giây, text: chữ, big?: kiểu === "to", step?: nhịp }`; `dam: true` → `strong: true`; `dai` → `duration`. Màn chọn: `hoi` → `question`, `nhac` → `prompt`, `chon` → `options`. Bốn chỗ khác bản 3 (Minh duyệt 2026-12-23):
1. Bài 2 màn `t0`: lời `[[0.8, "“Thuế là gì? Sao tui phải đóng?”"]]` (bỏ "Khoan đã."), hình `HoiTrong`, `duration: 1.6`.
2. Bài 3 màn `k1`: `[[0.4, "Thuế là khoản bắt buộc, nên bên trả tiền giữ lại 10%,"], [1.6, "nộp cho nhà nước trước khi tiền tới tay Minh."], [2.8, "Cái này gọi là khấu trừ thuế."]]`.
3. Bài 4 thêm màn đầu `n0` (hình `ChatNoti`, `duration: 3.4`): `[[0.3, "Nhắc lại chút: năm rồi Minh làm thêm một job 10 triệu,"], [1.8, "khách giữ lại 1 triệu để tạm nộp thuế thay Minh."]]`, `next: "q0"`.
4. Trò cuối: `note` = `"Tính cho người chưa có người phụ thuộc."` (mockup ghi "…số tạm tính, chờ đối chiếu luật" — luật đã đối chiếu xong, khớp).

**Ba bài cắt từ đồ thị** (id màn giữ như mockup):
- `story02` (bậc 1): `start: "t0"`; t0 → t1 → tq → cq → g1 | g2 | g3 → t2 (hết, không `next`). `storyLengths` = 6/6.
- `story03` (bậc 2): `start: "s0"`; s0 → s1 → s2 → s3 → c1 → r1a | r1b | r1c → **k1** → k2 → k3 (hết). = 9/9.
- `story04` (bậc 3): `start: "n0"`; n0 → q0 → s4 → c2 → (r2a → whyA → endA | r2b → whyB → hB → endB | e1 → c2b → r2a | r2b) → `game`. = 8/11.
- Trò cuối `game`: `title: "Còn lương của bạn thì sao?"`, `intro`, bốn `options` 10/20/40/60 triệu với `self` = `KQ[x].tu`, `summary` = `KQ[x].tom`, `defaultIndex: 1` (20 triệu), `selfLabel: "Nếu tự quyết toán"`, `delegateLabel: "Nếu uỷ quyền cho công ty"`, `delegateResult: "1 triệu giữ nguyên"`, `again: { label: "quay lại chọn nhánh kia", to: "c2b" }` — chữ y như mockup.

**Nguồn** (`sourceTitle: "Số và luật lấy ở đâu?"` như thẻ 1, `checkedOn: "2026-12-23"`); chép **nguyên văn** dòng từ mục "Danh sách dòng cho tấm nguồn" của file luật, bỏ phần ngoặc giải thích cuối dòng nếu muốn ngắn:
- story02: "Điều 47, Hiến pháp nước Cộng hoà xã hội chủ nghĩa Việt Nam năm 2013 (mọi người có nghĩa vụ nộp thuế theo luật định)" + dòng 1 (Luật 109/2025/QH15).
- story03: dòng 5, 13, 8.
- story04: dòng 1, 2, 3, 4, 7, 8, 9, 12, 14, cộng một dòng cách tính trò cuối: "Trò cuối: lương mỗi tháng trừ 15,5 triệu rồi tính theo biểu 5 bậc; job ngoài 10 triệu đã khấu trừ 1 triệu. Có trừ bảo hiểm bắt buộc thì bốn kết quả vẫn như vậy."

- [ ] **Step 1: Test hỏng** `tests/thue-stories.test.ts`:
  - `storyProblems(story0X)` = `[]` cho cả ba.
  - `storyLengths`: 6/6, 9/9, 8/11.
  - Màn đầu: story02 `t0` lời = `“Thuế là gì? Sao tui phải đóng?”`; story03 `s0` dòng đầu `"Đây là Minh."`; story04 `n0` bắt đầu bằng `"Nhắc lại chút:"`.
  - Nguyên văn: lời các màn s0, s1, t2, r2b của mockup có mặt đúng từng chữ (copy chuỗi vào test) — giữ chữ của Minh.
  - story03 `k1` đúng câu vá 1; story03 không có màn nào id bắt đầu bằng `t` hay `g`.
  - story04 trò cuối: `options.map(o => o.self)` = `["được trả lại cả 1.000.000đ", "được trả lại 500.000đ", "không thêm, không bớt", "phải nộp thêm 1.000.000đ"]`.
  - Mọi `sources` của ba bài không chứa "126/2020" và không chứa "111/2013" (văn bản hết hiệu lực).
- [ ] **Step 2:** `npx vitest run tests/thue-stories.test.ts` → FAIL.
- [ ] **Step 3:** Viết `story-figures.ts`, `story-0X.ts`. Được viết script chuyển SVG tạm trong scratchpad, **không commit script**.
- [ ] **Step 4:** `npx vitest run tests/thue-stories.test.ts` → PASS.
- [ ] **Step 5:** Commit `feat: nội dung ba bài tình huống Thuế (chưa đăng)`.

---

### Task 4: Trình chơi tình huống + đăng ba bài

**Model:** opus — component có nhiều trạng thái (đang vẽ/hiện đủ, đường đi, màn chọn, trò cuối, tấm nguồn, bàn phím) và phải khớp cách TapCard xử lý chạm dồn.

**Files:**
- Create: `components/story/StoryPlayer.tsx`, `components/story/SalaryGame.tsx`
- Modify: `components/card/SourceSheet.tsx` (prop `card: Card` → `source: { sourceTitle: string; sources: string[]; checkedOn: string }`, TapCard truyền `card`), `app/chu-de/[topicId]/[cardIndex]/page.tsx` (bài có story → `<StoryPlayer topic story level title />`; metadata cho cả story), `content/topics/index.ts` (gán `story: story02/03/04` cho thue-02/03/04), `e2e/card-figures.spec.ts` (thêm vòng cho `allStories()`), e2e cũ còn ghi "đang viết" cho bài 2–4 (`e2e/topic*.spec.ts`, `e2e/home*.spec.ts`, `tests/topics.test.ts`, `tests/search.test.ts`)
- Test: `e2e/story.spec.ts`, `e2e/story.mobile.spec.ts` (mới)

**Interfaces:**
- Consumes: `Story…`, `screenById`, `isEnd`, `allStories` (Task 1); `Figure` (Task 2); `story02/03/04` (Task 3); `markCardDone`; `TopBar`; `SourceSheet`.
- `StoryPlayer({ topic, story, level, title }: { topic: Topic; story: Story; level: LevelNo; title: string })`.
- DOM cho test: gốc `data-testid="story"` có `data-screen="<id màn>"`, `data-revealed="true|false"`, `data-ready`; dòng đầu bài `data-testid="story-title"` (chữ nhỏ màu muted = `title`, như `phuDe` của mockup); lời `data-testid="story-say"`; lớp chạm là nút `aria-label="câu tiếp theo"` như TapCard; vùng `aria-live` sr-only đọc lời màn mới.

**Hành vi** (spec mục G + mockup):
- TopBar: `` `${topic.title} · bậc ${level}` ``, nút ✕ "đóng bài" về `/chu-de/<id>`.
- Màn kể: `Figure` + lời; mỗi tiếng là một `<span class="fig-word">` với `animation-delay = line.at + i * (line.step ?? 0.07)`; `big` = chữ 25px đậm màu `--ink` (như `.to` của mockup); `strong` = đậm. Chạm (lớp chạm, "tiếp →", phím →, Enter trên lớp chạm) khi `Date.now() - lúc vào màn < duration*1000` và chưa hiện đủ → `revealed = true` (đặt `data-revealed` → CSS Task 2 tắt animation), **không** sang màn; ngược lại → sang `next`. Giảm chuyển động (`matchMedia("(prefers-reduced-motion: reduce)")`) → coi như đã hiện đủ ngay khi vào màn. Bỏ qua phím lặp (`e.repeat`) như TapCard.
- Màn chọn: h1 `question`, dòng chữ tay `prompt` màu `--ink`, các nút phương án (cao ≥ 56px, viền `--text`, nền `--surface`, hover `--accent-soft`); **không** có "tiếp →" ở chân trang, phím → không làm gì. Bấm phương án → push `to`.
- Đường đi: state `path: string[]` bắt đầu `[story.start]`. "← trước" (nút chân trang, phím ←) = `path.slice(0, -1)`; ở màn đầu nút **disabled** và ← không làm gì. Đổi màn thì cuộn phần giữa về đầu và đưa focus về đầu màn khi focus rơi về body (như TapCard làm với trò chơi).
- Màn cuối (`isEnd`): nút phải chân trang là "xong" → `router.push("/chu-de/<id>")`; vừa tới màn cuối thì `markCardDone(story.id)`. Dùng lại khoảng lờ `SETTLE_MS` (export từ `TapCard.tsx`) cho nút "xong" để cú chạm dồn không bấm nhầm.
- Trò cuối (`SalaryGame`): bố cục như mockup (h1, intro, lưới 4 nút `aria-pressed`, khung hai dòng kết quả, `summary`, `note` chữ nhỏ muted, nút `again.label`). Bấm `again` → path cắt bỏ từ màn chọn cuối cùng trong path trở đi, rồi push `again.to` (bài 4: `[n0,q0,s4,c2,…,game]` → `[n0,q0,s4,c2b]`).
- "nguồn" ở giữa chân trang → `SourceSheet` với `source = story`; Esc đóng, focus về nút "nguồn"; tấm mở thì phím mũi tên không đổi màn.

- [ ] **Step 1: Test hỏng** `e2e/story.spec.ts` (dùng `test.use({ reducedMotion: "reduce" })` cho các test đi đường, trừ test 19):
  - **T18** mở `/chu-de/thue/2`, `/3`, `/4` → `data-screen` = `t0` / `s0` / `n0`, lời màn đầu đúng chuỗi ở Task 3; `story-title` = tên bài.
  - **T19** (không giảm chuyển động) mở `/chu-de/thue/3`, chạm lớp chạm ngay → `data-screen="s0"`, `data-revealed="true"`; chạm nữa → `s1`.
  - **T20** đi tới `c1` → không có nút "tiếp →"; bấm "Thôi kệ, chắc là phí gì đó." → `r1b`.
  - **T21** ở `r1b` bấm "← trước" → `c1`; ở `s0` nút "← trước" `toBeDisabled()`. Review Focus 2: `c1` → r1a → ← → chọn r1c → → → `k1` → ← → `r1c`.
  - **T22** bài 4 ba lối: uỷ quyền tới `endA` thấy "…Minh phải tự quyết toán." rồi `game`; tự làm tới `endB` thấy "+1.000.000đ" (chữ trong hình) rồi `game`; "Tự làm có khó không chị?" → `e1` → `c2b` có đúng 2 phương án.
  - **T23** ở `game` bấm 10/20/40/60 → khung "Nếu tự quyết toán" đổi đúng bốn chuỗi `self`; nút đang chọn `aria-pressed="true"`. Review Focus 3: bấm "quay lại chọn nhánh kia" → `c2b`; "← trước" → `s4`.
  - **T24** xem hết bài 1 (helper sẵn có), 2, 3, 4 tới màn cuối → `/chu-de/thue` ghi "đã hiểu 3/3 bậc", ba số bậc ✓; `/` có ba ô tô đặc ở dòng Thuế.
  - **T25** bấm "nguồn" → dialog có ít nhất một dòng nguồn và "23/12/2026"; Esc → đóng, focus ở nút "nguồn".
  - **T27** (giảm chuyển động) mở bài 3: chạm một lần → sang `s1` ngay (Review Focus 5); lời màn hiện đủ (mọi `.fig-word` có `animation-name: none`).
  - Review Focus 1: bài 3, không giảm chuyển động, `dblclick` lớp chạm ngay khi vào → vẫn ở `s0`… rồi chạm → `s1` (không nhảy tới `s2`).
  - `e2e/story.mobile.spec.ts`: 320px không thanh cuộn ngang ở màn kể, màn chọn, trò cuối; các nút phương án và bốn nút lương cao ≥ 44px.
  - `e2e/card-figures.spec.ts`: thêm vòng `for (const { topic, story, number } of allStories())` — đi BFS qua mọi màn kể (bấm phương án đầu tiên rồi lùi để thử các phương án còn lại, hoặc đi đủ các lối) và `labelProblems(figure)` = `[]` ở từng màn.
- [ ] **Step 2:** `npx playwright test e2e/story.spec.ts` → FAIL (bài 2 còn redirect).
- [ ] **Step 3:** Viết `StoryPlayer`, `SalaryGame`, sửa `SourceSheet`, page, đăng ký ba bài; sửa những test cũ đang chờ bài 2–4 "đang viết" (sau đợt 2 Thuế không còn bài nào đang viết; các chủ đề khác vẫn vậy).
- [ ] **Step 4:** `npx playwright test e2e/story.spec.ts e2e/story.mobile.spec.ts e2e/card-figures.spec.ts e2e/topic.spec.ts e2e/home.spec.ts e2e/tap-card.spec.ts e2e/tap-card-source.spec.ts` → PASS. Hình nào `labelProblems` báo lỗi thì xê chữ trong `story-figures.ts` (không đổi câu chữ). `npx vitest run` → PASS.
- [ ] **Step 5:** Commit `feat: trình chơi tình huống, đăng bài 2–4 của Thuế`.

---

### Task 5: Smoke, ảnh chụp, giấy tờ

**Model:** sonnet.

**Files:**
- Modify: `e2e/smoke/card.smoke.ts`, `scripts/ui-snap.mjs`, `CLAUDE.md`

**Interfaces:**
- Consumes: DOM `data-testid="story"`, `data-screen` (Task 4).

- [ ] **Step 1:** Thêm kịch bản smoke **T28**: `/chu-de/thue/4` → chạm qua n0, q0, s4 → chọn "“Dạ để em tự làm.”" → chạm qua r2b, whyB, hB, endB → thấy "Còn lương của bạn thì sao?" → bấm "40 triệu" → thấy "không thêm, không bớt" → "xong" → về `/chu-de/thue`. Dùng `toPass`/chờ `data-ready` như các smoke sẵn có. Chạy `npm run smoke -- http://localhost:3000` (dev server đang chạy) → kịch bản mới xanh; tổng thành 13 kịch bản.
- [ ] **Step 2:** `scripts/ui-snap.mjs`: route được thêm bước bấm sau khi tải, cú pháp `"<route>>>chữ nút 1>>chữ nút 2"` (bấm lần lượt theo tên nút, chờ 1,5 giây cho hình vẽ xong rồi chụp). Thêm vào danh sách mặc định: `/chu-de/thue/3` (màn kể s0), `/chu-de/thue/3>>câu tiếp theo>>câu tiếp theo>>câu tiếp theo>>câu tiếp theo` (màn chọn c1; bấm hai lần mỗi màn nếu cần để qua "hiện đủ" — chạy với giảm chuyển động), và một route tới trò cuối. Chạy `npm run ui:snap -- /chu-de/thue/3` → ra ảnh trong `.ui-snaps/`.
- [ ] **Step 3:** `CLAUDE.md`: quy tắc thẻ chạm số 5 đổi thành "Mỗi chủ đề có ít nhất một trò áp vào đời người đọc (không phải câu hỏi bốn đáp án); bài tình huống được kết bằng lời kể." Mục Cấu trúc thêm `components/story/` (StoryPlayer, SalaryGame) và `lib/story.ts`; dòng "Thêm bài" nói bài có `card` **hoặc** `story`; số kịch bản smoke 12 → 13.
- [ ] **Step 4:** `npm run verify` → xanh (dán kết quả cuối vào báo cáo).
- [ ] **Step 5:** Commit `chore: smoke bài 4, ui:snap bấm được nút, CLAUDE.md cho tình huống`.

---

## Claude cụ thể hoá thêm so với spec (báo Minh ở ⑦)

1. Thanh trên của bài tình huống ghi "Thuế · bậc N" như thẻ chạm (mockup ghi "Thuế · tình huống").
2. Bài tình huống không có vạch tiến độ ở đầu (đồ thị rẽ nhánh nên không đếm trước được số màn; mockup cũng không có).
3. Màn nhắc lại đầu bài 4 dùng lại hình khung chat + thông báo +9.000.000đ.
4. Chữ trong hình mockup cỡ 18–19 được nâng lên 20 theo quy tắc.
5. Trang chủ đề ghi số màn của bài tình huống theo khoảng, ví dụ "8–11 màn".
6. `levelHints` thôi nhắc "nên xong bậc trước" khi bậc trước không có bài đăng (mục treo ở backlog 0f).
