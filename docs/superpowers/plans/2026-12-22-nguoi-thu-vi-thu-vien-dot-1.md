# Người thú vị đợt 1: thư viện + trang chủ đề ba bậc — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trang chủ thành thư viện có ô tìm, thêm trang chủ đề `/chu-de/<id>` với ba bậc, đổi tên hiển thị sang "Người thú vị"; bài mở được duy nhất vẫn là thẻ ly trà sữa (`/chu-de/thue/1`).

**Architecture:** Dữ liệu đổi từ `Topic.cards` sang `Group → Topic → 3 Level → Lesson` (bài có `card` là mở được, không có là "đang viết"). Mọi phép tính (số bài, bậc xong, tìm kiếm) là hàm thuần trong `lib/` để unit test; trang chủ và trang chủ đề là client component mỏng đọc `tie:cards-done` sau khi mount. Tìm kiếm chạy trên máy người đọc, chữ đang tìm nằm ở `?q=`.

**Tech Stack:** Next.js 16 App Router · React 19 · Tailwind 3 · TypeScript · vitest · Playwright.

**Spec:** `docs/superpowers/specs/2026-12-22-nguoi-thu-vi-thu-vien-design.md` (mục "Đợt 1", tiêu chí 1–17).
**Mockup để lấy bố cục, cỡ chữ, khoảng cách:** `docs/superpowers/specs/2026-12-22-thu-vien-mockup.dc.html` (CSS `.tv-*` và style nội dòng; màu trong đó trùng token `lib/theme.css`, khi code **dùng class Tailwind theo token**, không chép mã hex).

**Model:** mọi task giao implementer `sonnet`, review từng task `sonnet`; review cả nhánh ở ⑥ `opus`.

## Global Constraints

- Màu chỉ dùng token trong `lib/theme.css` (class `text-bright`, `bg-surface`, `border-accent`, `text-ink`…); chạy cả nền sáng và tối.
- Chữ tay dùng `font-hand`; hiệu ứng có `motion-reduce:`; không tràn ngang ở 320px; thứ bấm được cao ≥ 44px (nút gợi ý "thử gõ" 36px).
- Chữ Minh, giữ nguyên văn: `Ai cũng “biết”, nhưng ít người “hiểu”` (ngoặc cong) · `30 năm sau bạn nhận được gì?`.
- Tên hiển thị: `Người thú vị`. Tên tab trang chủ: `Người thú vị — ai cũng biết, ít người hiểu`.
- Không đổi: khoá `tie:*`, đường dẫn `/chu-de/thue/1`, id `thue-01`, nội dung `content/topics/thue/card-01.ts`, `/sach`, `/read/...`.
- Test trước, code sau. Mỗi task một commit; `git add <file>…` (cấm `git add -A`, `git add .`).
- Trước khi commit mỗi task: `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx vitest run` xanh, và file e2e của task xanh.
- Không thêm thư viện mới.

## Review Focus

Mỗi dòng có test ở task ghi trong ngoặc.

1. Ô tìm chỉ có chữ đệm ("là gì", "sao") → không được ra danh sách rỗng vì bỏ hết chữ; lúc đó tìm bằng chính các chữ ấy (Task 2).
2. Ô tìm chỉ có khoảng trắng → coi như chưa tìm: hiện thư viện bình thường, không hiện "0 kết quả" (Task 2, Task 4).
3. Chữ gõ bằng bộ gõ ra dạng tổ hợp (NFD), chữ hoa "Đ", ký tự lạ như `10%`, `(`, `?` → không lỗi, vẫn tìm đúng (Task 2).
4. Mở thẳng `/?q=tr%C3%A0%20s%E1%BB%AFa` (link người khác gửi) → ô tìm có sẵn chữ và kết quả (Task 4).
5. `tie:cards-done` chứa id không còn tồn tại hoặc id của bài đang viết → bỏ qua, không làm bậc thành ✓ (Task 1).

---

### Task 1: Dữ liệu nhóm → chủ đề → bậc → bài và các hàm tính

**Files:**
- Modify: `content/topics/types.ts`, `content/topics/index.ts`, `lib/topics.ts`
- Modify (cho khỏi gãy, chưa đổi giao diện): `app/page.tsx`, `components/home/TopicHome.tsx`, `app/chu-de/[topicId]/[cardIndex]/page.tsx`, `e2e/home.spec.ts`, `e2e/card-figures.spec.ts`, và mọi file khác đang đọc `topic.cards` / `getCard` (`grep -rn "\.cards\|getCard\|nextNote" app components lib e2e tests`)
- Test: `tests/topics.test.ts`

**Interfaces:**
- Produces (`content/topics/types.ts`; bỏ `Topic.cards`, `Topic.nextNote`):

```ts
export interface Lesson { id: string; title: string; minutes: number; keywords: string; card?: Card } // không có card = đang viết
export interface Level { lessons: Lesson[] }
export interface Topic {
  id: string; title: string; hook: string; keywords: string; terms: string[];
  icon: string; // một chuỗi `d` của <path>, khung 0 0 40 40
  levels: [Level, Level, Level];
}
export interface Group { id: string; title: string; topics: Topic[] } // thứ tự = lộ trình gợi ý
```

- Produces (`content/topics/index.ts`): `export const groups: Group[]`, `export const suggestions: string[]`.
- Produces (`lib/topics.ts`; giữ `formatVnd`, `formatDate`, `countSyllables`, `taxIncluded`; bỏ `getCard`):

```ts
export const LEVEL_NAMES = ["Nó là gì", "Nó đụng tới mình thế nào", "Mình tự xử lý được"] as const;
export type LevelNo = 1 | 2 | 3;
export interface LessonRef { lesson: Lesson; level: LevelNo; number: number } // number đếm từ 1, xuyên ba bậc
export const groups: Group[];
export const topics: Topic[];                                   // phẳng, theo thứ tự lộ trình
export function getTopic(id: string): Topic | undefined;
export function groupOf(topicId: string): Group | undefined;
export function lessonsOf(topic: Topic): LessonRef[];
export function isOpen(topic: Topic): boolean;                  // có ít nhất một bài có card
export function getLesson(topicId: string, index: string): ({ topic: Topic } & LessonRef) | undefined; // index phải khớp /^[1-9]\d*$/; trả cả bài đang viết
export function allCards(): { topic: Topic; card: Card; number: number }[];
export function levelsDone(topic: Topic, done: string[]): [boolean, boolean, boolean];
export function levelHints(topic: Topic, done: string[]): [null, string | null, string | null];
export function nextTopic(topicId: string): Topic | undefined;  // chủ đề kế trong cùng nhóm
```

- [ ] **Step 1: Viết test đỏ trong `tests/topics.test.ts`**

Sửa các test cũ: `const card = topics[0].cards[0]` → `import { card01 } from "@/content/topics/thue/card-01"; const card = card01;`; bỏ dòng kiểm `nextNote`; các vòng `for (const c of t.cards)` → `for (const { card: c } of allCards())`; test `getCard` → `getLesson`. Thêm:

```ts
describe("nhóm, chủ đề, bậc, bài", () => {
  it("một nhóm, năm chủ đề theo đúng lộ trình", () => {
    expect(groups.map((g) => [g.id, g.title])).toEqual([["tien", "Tiền & công việc"]]);
    expect(topics.map((t) => [t.id, t.title, t.hook])).toEqual([
      ["thue", "Thuế", "Làm thêm 10 triệu, sao về có 9?"],
      ["bhxh", "BHXH", "Lương 7 triệu, sao về tài khoản ít hơn?"],
      ["bhyt", "BHYT", "Đi khám, thẻ bảo hiểm trả cho mình bao nhiêu?"],
      ["luong-huu", "Lương hưu", "30 năm sau bạn nhận được gì?"],
      ["gross-net", "Gross / Net", "Deal lương 20 triệu, là 20 triệu nào?"],
    ]);
  });
  it("mỗi chủ đề đúng ba bậc; id chủ đề, id bài không trùng; chủ đề đang viết ≤ 5", () => {
    for (const t of topics) expect(t.levels).toHaveLength(3);
    const ids = topics.flatMap((t) => lessonsOf(t).map((r) => r.lesson.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
    expect(topics.filter((t) => !isOpen(t)).length).toBeLessThanOrEqual(5);
  });
  it("Thuế: bốn bài, bậc và số bài đúng; chỉ bài 1 mở được", () => {
    const thue = getTopic("thue")!;
    expect(lessonsOf(thue).map((r) => [r.number, r.level, r.lesson.id, r.lesson.title, !!r.lesson.card])).toEqual([
      [1, 1, "thue-01", "Tháng này bạn có đóng thuế không?", true],
      [2, 1, "thue-02", "Thuế là gì, sao tui phải đóng?", false],
      [3, 2, "thue-03", "Làm thêm 10 triệu, sao về có 9?", false],
      [4, 3, "thue-04", "Cuối năm: uỷ quyền hay tự quyết toán?", false],
    ]);
    expect(thue.terms).toEqual(["quỹ chung", "thuế thu nhập cá nhân", "khấu trừ thuế", "tạm tính", "quyết toán thuế", "hoàn thuế"]);
    expect(isOpen(thue)).toBe(true);
    expect(topics.filter(isOpen).map((t) => t.id)).toEqual(["thue"]);
  });
  it("getLesson: nhận số bài hợp lệ, kể cả bài đang viết", () => {
    expect(getLesson("thue", "1")?.lesson.card?.id).toBe("thue-01");
    expect(getLesson("thue", "2")).toMatchObject({ number: 2, level: 1 });
    for (const bad of ["0", "5", "01", "1.0", "x", ""]) expect(getLesson("thue", bad)).toBeUndefined();
    expect(getLesson("abc", "1")).toBeUndefined();
    expect(getLesson("bhxh", "1")).toBeUndefined();
  });
  it("allCards chỉ gồm bài đã đăng", () => {
    expect(allCards().map((x) => [x.topic.id, x.card.id, x.number])).toEqual([["thue", "thue-01", 1]]);
  });
  it("nextTopic đi theo lộ trình, hết thì undefined", () => {
    expect(nextTopic("thue")?.id).toBe("bhxh");
    expect(nextTopic("gross-net")).toBeUndefined();
  });
});

describe("bậc xong và dòng nhắc", () => {
  const L = (id: string, open = true): Lesson => ({ id, title: id, minutes: 1, keywords: "", ...(open ? { card: card01 } : {}) });
  const fake = (levels: Lesson[][]): Topic => ({ ...getTopic("thue")!, levels: levels.map((lessons) => ({ lessons })) as Topic["levels"] });

  it("bậc xong khi mọi bài đã đăng của bậc đều xong; bài đang viết không tính; bậc chưa có bài đăng thì chưa xong", () => {
    const t = fake([[L("a"), L("b", false)], [L("c"), L("d")], [L("e", false)]]);
    expect(levelsDone(t, [])).toEqual([false, false, false]);
    expect(levelsDone(t, ["a"])).toEqual([true, false, false]);
    expect(levelsDone(t, ["a", "c"])).toEqual([true, false, false]);
    expect(levelsDone(t, ["a", "c", "d"])).toEqual([true, true, false]);
  });
  it("id lạ và id bài đang viết trong danh sách đã xem bị bỏ qua", () => {
    const t = fake([[L("a")], [L("c", false)], [L("e", false)]]);
    expect(levelsDone(t, ["khong-co", "c", "e"])).toEqual([false, false, false]);
  });
  it("dữ liệu thật: xem thẻ 1 thì bậc 1 của Thuế xong", () => {
    expect(levelsDone(getTopic("thue")!, ["thue-01"])).toEqual([true, false, false]);
  });
  it("dòng nhắc: chỉ ở bậc có bài mở được, chưa xong, và bậc trước chưa xong", () => {
    const t = fake([[L("a")], [L("c")], [L("e", false)]]);
    expect(levelHints(t, [])).toEqual([null, "nên xong bậc 1 trước, nhưng vào luôn cũng được", null]);
    expect(levelHints(t, ["a"])).toEqual([null, null, null]);
    const u = fake([[L("a")], [L("c")], [L("e")]]);
    expect(levelHints(u, ["a"])).toEqual([null, null, "nên xong bậc 2 trước, nhưng vào luôn cũng được"]);
    expect(levelHints(getTopic("thue")!, [])).toEqual([null, null, null]);
  });
});
```

- [ ] **Step 2: Chạy `npx vitest run tests/topics.test.ts`** — FAIL (chưa có `groups`, `lessonsOf`…).

- [ ] **Step 3: Sửa `types.ts`, `content/topics/index.ts`, `lib/topics.ts`** theo Interfaces. Dữ liệu chép đúng bảng dưới (chuỗi `icon` và `keywords` lấy nguyên từ mảng `CD`, `BAI` trong file mockup, trường `hinh` và `khoa`):

| Chủ đề | `keywords` | `terms` |
|---|---|---|
| `thue` | `thuế thu nhập cá nhân tncn đóng thuế` | sáu mục như test |
| `bhxh` | `bảo hiểm xã hội lương bị trừ đóng bảo hiểm` | `[]` |
| `bhyt` | `bảo hiểm y tế thẻ đi khám viện phí bệnh viện` | `[]` |
| `luong-huu` (mockup: `huu`) | `lương hưu nghỉ hưu về già rút bảo hiểm một lần` | `[]` |
| `gross-net` (mockup: `gross`) | `gross net lương bị trừ thực nhận deal lương` | `[]` |

| Bài | `minutes` | `keywords` |
|---|---|---|
| `thue-01` (`card: card01`) | 1 | `thuế giá trị gia tăng vat trà sữa mua đồ có thuế không quỹ chung trường công lập học phí` |
| `thue-02` | 2 | `khoa` của bậc 1 trong mockup |
| `thue-03` | 3 | `khoa` của bậc 2 trong mockup |
| `thue-04` | 3 | `khoa` của bậc 3 trong mockup |

Bốn chủ đề đang viết: ba bậc, mỗi bậc `lessons: []`. `suggestions = ["thuế là gì", "trà sữa", "quỹ chung"]`.

- [ ] **Step 4: Sửa các nơi đang dùng cho khỏi gãy, chưa đổi giao diện.** `TopicHome` nhận `topics` như cũ và liệt kê bài mở được qua `lessonsOf(topic).filter((r) => r.lesson.card)` (link vẫn `/chu-de/<id>/<number>`); dòng `nextNote` bỏ. Trang thẻ dùng `getLesson` và chỉ hiện khi bài có `card`, còn lại `redirect("/")` như cũ. `e2e/home.spec.ts` và `e2e/card-figures.spec.ts` lấy thẻ qua `allCards()`. Sửa `tests/topic-home.test.tsx` cho khớp.

- [ ] **Step 5: Chạy lại** `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx vitest run` — PASS; `npx playwright test e2e/home.spec.ts e2e/card-figures.spec.ts e2e/tap-card.spec.ts` — PASS (giao diện chưa đổi).

- [ ] **Step 6: Commit** — `feat: dữ liệu nhóm, chủ đề, ba bậc, bài`

---

### Task 2: Tìm kiếm (`lib/search.ts`)

**Files:**
- Create: `lib/search.ts`
- Test: `tests/search.test.ts`

**Interfaces:**
- Consumes: `Group`, `Topic`, `Lesson` (types), `lessonsOf`, `LevelNo` (Task 1).
- Produces:

```ts
export function fold(s: string): string;        // viết thường, bỏ dấu (NFD rồi bỏ \u0300-\u036f), đ → d
export function words(s: string): string[];      // fold rồi tách tại mọi ký tự không thuộc [a-z0-9%]; bỏ chuỗi rỗng
export function queryTerms(q: string): string[]; // words(q) bỏ chữ đệm; nếu bỏ hết thì trả lại đủ các chữ
export type SearchHit =
  | { kind: "topic"; topic: Topic; group: Group }
  | { kind: "lesson"; topic: Topic; lesson: Lesson; level: LevelNo; number: number };
export function search(q: string, groups: Group[]): SearchHit[]; // q rỗng / toàn khoảng trắng → []
```

Chữ đệm (đã bỏ dấu): `sao la gi thi co khong cua tui toi the nao vay ma`.
Khớp theo **chữ**, không theo chuỗi con (để "quỹ chung" không dính "uỷ **quy**ền … **chứng** từ"): lấy `words(...)` của chủ đề = `title + hook + keywords`, của bài = `title + keywords`. Mọi chữ của `queryTerms(q)` **trừ chữ cuối** phải bằng đúng một chữ trong đó; **chữ cuối** chỉ cần là phần đầu của một chữ (người đọc đang gõ dở: "thu" vẫn ra "thuế").
Thứ tự kết quả: theo lộ trình; mỗi chủ đề (nếu khớp) đứng trước các bài khớp của nó.

- [ ] **Step 1: Viết test đỏ `tests/search.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { groups, suggestions } from "@/content/topics";
import { fold, queryTerms, search, type SearchHit } from "@/lib/search";

const show = (hits: SearchHit[]) => hits.map((h) => (h.kind === "topic" ? h.topic.id : `${h.topic.id}/${h.number}`));

describe("fold", () => {
  it("bỏ dấu, viết thường, đ → d; nhận cả chữ dạng tổ hợp", () => {
    expect(fold("Hoàn THUẾ")).toBe("hoan thue");
    expect(fold("Đặt cọc")).toBe("dat coc");
    expect(fold("thuê\u0301".normalize("NFD"))).toBe("thue");
  });
});

describe("queryTerms", () => {
  it("bỏ chữ đệm và dấu câu", () => expect(queryTerms("Sao lương bị trừ?")).toEqual(["luong", "bi", "tru"]));
  it("chỉ có chữ đệm thì giữ lại hết", () => expect(queryTerms("là gì")).toEqual(["la", "gi"]));
  it("rỗng hoặc toàn khoảng trắng → []", () => {
    expect(queryTerms("")).toEqual([]);
    expect(queryTerms("   ")).toEqual([]);
  });
});

describe("search trên dữ liệu thật", () => {
  it("'thuế' ra chủ đề Thuế rồi bốn bài của nó", () =>
    expect(show(search("thuế", groups))).toEqual(["thue", "thue/1", "thue/2", "thue/3", "thue/4"]));
  it("không dấu và chữ hoa cho cùng kết quả", () => {
    expect(show(search("thue", groups))).toEqual(show(search("thuế", groups)));
    expect(show(search("THUẾ", groups))).toEqual(show(search("thuế", groups)));
  });
  it("'sao lương bị trừ' ra BHXH và Gross / Net", () =>
    expect(show(search("sao lương bị trừ", groups))).toEqual(["bhxh", "gross-net"]));
  it("'hoàn thuế' ra bài 4; 'trà sữa' ra bài 1", () => {
    expect(show(search("hoàn thuế", groups))).toEqual(["thue/4"]);
    expect(show(search("trà sữa", groups))).toEqual(["thue/1"]);
  });
  it("khớp theo chữ: 'quỹ chung' không dính bài 4 (uỷ quyền, chứng từ)", () =>
    expect(show(search("quỹ chung", groups))).toEqual(["thue/1", "thue/2"]));
  it("chữ cuối đang gõ dở vẫn ra", () => {
    expect(show(search("thu", groups))).toContain("thue");
    expect(show(search("hoàn th", groups))).toEqual(["thue/4"]);
    expect(show(search("hoà thuế", groups))).toEqual([]);
  });
  it("không khớp, rỗng, toàn khoảng trắng → []", () => {
    for (const q of ["bitcoin", "", "   "]) expect(search(q, groups)).toEqual([]);
  });
  it("ký tự lạ không làm lỗi", () => {
    for (const q of ["10%", "(", "?", "a".repeat(500)]) expect(() => search(q, groups)).not.toThrow();
    expect(search("(", groups)).toEqual([]);
    expect(show(search("10%", groups))).toEqual(["thue/3"]);
    expect(show(search("hoàn thuế?", groups))).toEqual(["thue/4"]);
  });
  it("mỗi gợi ý 'thử gõ' ra ít nhất một bài mở được", () => {
    expect(suggestions).toEqual(["thuế là gì", "trà sữa", "quỹ chung"]);
    for (const s of suggestions)
      expect(search(s, groups).some((h) => h.kind === "lesson" && !!h.lesson.card), s).toBe(true);
  });
});
```

- [ ] **Step 2: Chạy `npx vitest run tests/search.test.ts`** — FAIL (chưa có `lib/search.ts`).
- [ ] **Step 3: Viết `lib/search.ts`** theo Interfaces. Nếu test "'thuế' ra … bốn bài" đỏ vì `keywords` thiếu chữ, **không sửa test**: báo lại, vì `keywords` chép từ mockup đã chứa "thuế" ở cả bốn bài (bài 2 nằm ở tên bài).
- [ ] **Step 4: Chạy lại** — PASS; `npx tsc --noEmit && npx eslint . --max-warnings=0` sạch.
- [ ] **Step 5: Commit** — `feat: tìm kiếm chủ đề và bài, gõ không dấu cũng ra`

---

### Task 3: Trang chủ đề `/chu-de/<id>` và đường về từ bài

**Files:**
- Create: `app/chu-de/[topicId]/page.tsx`, `components/topic/TopicPage.tsx`, `components/topic/TopicRow.tsx`
- Modify: `components/card/TopBar.tsx`, `components/card/TapCard.tsx`, `app/chu-de/[topicId]/[cardIndex]/page.tsx`
- Modify test: `e2e/tap-card.spec.ts`, `e2e/home.spec.ts` (xoá hai test "TC3 đã xem…", Task 4 viết lại cả file), `e2e/smoke/card.smoke.ts` để nguyên tới Task 5; `tests/tap-card.test.tsx` cho khớp props mới; mọi chỗ dùng tên link `về trang chủ` (`grep -rn "về trang chủ" e2e tests`)
- Test: `e2e/topic.spec.ts`, `e2e/topic.mobile.spec.ts`

**Interfaces:**
- Consumes: mọi thứ `lib/topics.ts` của Task 1; `getCardsDone` (`lib/cardsDone.ts`).
- Produces:

```ts
// components/card/TopBar.tsx
export function TopBar(props: { title: string; nav?: { href: string; label: string; icon: "close" | "back" } }): JSX.Element;
// components/card/TapCard.tsx — bỏ prop `number`
export function TapCard(props: { topic: Topic; card: Card; level: LevelNo }): JSX.Element;
// components/topic/TopicRow.tsx — dòng một chủ đề, dùng ở "Học tiếp" và ở thư viện (Task 4)
export function TopicRow(props: { topic: Topic; label: string; done?: [boolean, boolean, boolean] }): JSX.Element;
// components/topic/TopicPage.tsx ("use client")
export function TopicPage(props: { topic: Topic; group: Group }): JSX.Element;
```

Quy ước giao diện (bố cục theo khối `laChuDe` trong mockup):

- `TopBar`: `icon: "close"` vẽ ✕, `"back"` vẽ mũi tên ‹ như mockup; `aria-label` = `label`.
- `TopicRow`: gốc có `data-testid="topic-row"`, `data-topic=<id>`, `data-state="open" | "draft"`. Chủ đề mở được (`isOpen`): `<Link href="/chu-de/<id>">`, viền liền, mũi tên →, và nếu có `done` thì ba ô vuông (`data-testid="level-dot"`, `data-on`) + chữ `3 bậc · đã hiểu x/3`. Chủ đề đang viết: `<div>` viền đứt, nhãn `đang viết` ở góc phải dòng trên, không nhận focus. `label` là dòng nhỏ phía trên tên (vd. `Tiền & công việc`, `chủ đề 2/5`).
- `TopicPage`: `TopBar` với `nav = { href: "/", label: "về thư viện", icon: "back" }`, tiêu đề `Người thú vị`. Dòng nhỏ `<tên nhóm> · chủ đề <thứ tự>/<số chủ đề của nhóm>`; `<h1>` tên chủ đề; câu hỏi chọc bằng chữ tay; `data-testid="topic-progress"` ghi `đã hiểu x/3 bậc`.
  Mỗi bậc: `data-testid="level"`, `data-level="1|2|3"`, `data-done`; vòng tròn số (xong thì `✓`, nền `accent`); nhãn `Bậc 1 · Nó là gì`; dòng nhắc từ `levelHints` (chữ tay, có thì mới hiện); rồi từng bài (`data-testid="lesson"`, `data-lesson=<id>`): tên bài, và
  - bài mở được: dòng `7 màn · chừng 1 phút` (`card.screens.length`, `lesson.minutes`) + link `bắt đầu →` tới `/chu-de/<id>/<number>`; đã xem thì link ghi `đọc lại` (kiểu nút phụ, viền `muted`);
  - bài đang viết: chữ `đang viết`, không có link.
  Dưới cùng: `Khái niệm sẽ gặp trong chủ đề này` + `terms` nối bằng ` · ` (bỏ cả khối nếu `terms` rỗng); `Học tiếp` + `TopicRow` của `nextTopic` với `label = "chủ đề <n>/<tổng>"` (bỏ cả khối nếu không có).
  **Không có nút "lưu"** (ngoài phạm vi).
- `app/chu-de/[topicId]/page.tsx`: chủ đề không có hoặc `!isOpen` → `redirect("/")`. `generateMetadata`: `Thuế — Người thú vị`.
- `[cardIndex]/page.tsx`: chủ đề không có hoặc `!isOpen` → `redirect("/")`; bài không có hoặc không có `card` → `redirect("/chu-de/<id>")`. Tên tab: `<lesson.title> — Người thú vị`.
- `TapCard`: thanh trên `Thuế · bậc 1`, `nav = { href: "/chu-de/<id>", label: "đóng bài", icon: "close" }`; "xong", "← trước" ở màn 1 và phím ← ở màn 1 đều về `/chu-de/<id>`.

- [ ] **Step 1: Viết test đỏ `e2e/topic.spec.ts`** (dùng `openCard`, `goToScreen` của `e2e/tap-helpers.ts`)

```ts
import { test, expect } from "@playwright/test";
import { goToScreen, openCard } from "./tap-helpers";

const TOPIC = /\/chu-de\/thue$/;
const HOME = /:3000\/$/;
const level = (page, n: number) => page.locator(`[data-testid="level"][data-level="${n}"]`);

test("TC9 trang chủ đề Thuế: tên, bậc, bài", async ({ page }) => {
  await page.goto("/chu-de/thue");
  await expect(page).toHaveTitle("Thuế — Người thú vị");
  await expect(page.getByText("Tiền & công việc · chủ đề 1/5")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Thuế" })).toBeVisible();
  await expect(page.getByText("Làm thêm 10 triệu, sao về có 9?").first()).toBeVisible();
  await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 0/3 bậc");
  await expect(level(page, 1)).toContainText("Bậc 1 · Nó là gì");
  await expect(level(page, 2)).toContainText("Bậc 2 · Nó đụng tới mình thế nào");
  await expect(level(page, 3)).toContainText("Bậc 3 · Mình tự xử lý được");
  const l1 = page.locator('[data-lesson="thue-01"]');
  await expect(l1).toContainText("Tháng này bạn có đóng thuế không?");
  await expect(l1).toContainText("7 màn · chừng 1 phút");
  await expect(l1.getByRole("link", { name: "bắt đầu →" })).toHaveAttribute("href", "/chu-de/thue/1");
  for (const id of ["thue-02", "thue-03", "thue-04"]) {
    await expect(page.locator(`[data-lesson="${id}"]`)).toContainText("đang viết");
    await expect(page.locator(`[data-lesson="${id}"]`).getByRole("link")).toHaveCount(0);
  }
  await expect(page.getByText("quỹ chung · thuế thu nhập cá nhân · khấu trừ thuế · tạm tính · quyết toán thuế · hoàn thuế")).toBeVisible();
  const next = page.locator('[data-testid="topic-row"][data-topic="bhxh"]');
  await expect(next).toHaveAttribute("data-state", "draft");
  await expect(next).toContainText("chủ đề 2/5");
  await expect(page.getByRole("button", { name: /lưu/ })).toHaveCount(0);
});

test("TC10 xem xong thẻ 1: 'xong' về trang chủ đề, bậc 1 thành ✓, còn nguyên sau reload", async ({ page }) => {
  await page.goto("/chu-de/thue");
  await page.getByRole("link", { name: "bắt đầu →" }).click();
  await expect(page).toHaveURL(/\/chu-de\/thue\/1$/);
  await expect(page.locator("header")).toContainText("Thuế · bậc 1");
  await expect(page.locator('[data-testid="tap-card"][data-ready="true"]')).toBeVisible();
  await goToScreen(page, 7);
  await page.getByRole("button", { name: "xong" }).click();
  await expect(page).toHaveURL(TOPIC);
  for (let i = 0; i < 2; i++) {
    await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 1/3 bậc");
    await expect(level(page, 1)).toHaveAttribute("data-done", "true");
    await expect(level(page, 2)).toHaveAttribute("data-done", "false");
    await expect(page.locator('[data-lesson="thue-01"]').getByRole("link", { name: "đọc lại" })).toBeVisible();
    await page.reload();
  }
});

test("✕ ở màn 6 về trang chủ đề và chưa tính là xong; ← ở màn 1 cũng về trang chủ đề", async ({ page }) => {
  await openCard(page);
  await goToScreen(page, 6);
  await page.getByRole("link", { name: "đóng bài" }).click();
  await expect(page).toHaveURL(TOPIC);
  await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 0/3 bậc");
  await openCard(page);
  await page.getByRole("button", { name: "← trước" }).click();
  await expect(page).toHaveURL(TOPIC);
});

test("nút ‹ ở trang chủ đề về thư viện", async ({ page }) => {
  await page.goto("/chu-de/thue");
  await page.getByRole("link", { name: "về thư viện" }).click();
  await expect(page).toHaveURL(HOME);
});

for (const [path, to] of [
  ["/chu-de/bhxh", HOME], ["/chu-de/khong-co", HOME], ["/chu-de/abc/1", HOME], ["/chu-de/bhxh/1", HOME],
  ["/chu-de/thue/2", TOPIC], ["/chu-de/thue/9", TOPIC], ["/chu-de/thue/x", TOPIC],
  ["/chu-de/thue/01", TOPIC], ["/chu-de/thue/0", TOPIC], ["/chu-de/thue/1.0", TOPIC],
] as const) {
  test(`TC13 đường dẫn ${path} được đưa về đúng chỗ`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(to);
  });
}

test("TC14 localStorage hỏng hoặc bị chặn: trang vẫn hiện, ghi 0/3, không lỗi console", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("tie:cards-done", "{hỏng"));
  await page.goto("/chu-de/thue");
  await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 0/3 bậc");
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error("chặn"); };
    Storage.prototype.setItem = () => { throw new Error("chặn"); };
  });
  await page.reload();
  await expect(page.getByTestId("topic-progress")).toHaveText("đã hiểu 0/3 bậc");
  expect(errors).toEqual([]);
});
```

`e2e/topic.mobile.spec.ts`: ở 320×640 và 390×844, `/chu-de/thue` có `scrollWidth ≤ clientWidth`; link "bắt đầu →" cao ≥ 44px; link "về thư viện" rộng và cao ≥ 44px (mẫu: `e2e/home.mobile.spec.ts` hiện có).

- [ ] **Step 2: Chạy `npx playwright test e2e/topic.spec.ts e2e/topic.mobile.spec.ts`** — FAIL (chưa có trang).
- [ ] **Step 3: Viết `TopBar` mới, `TopicRow`, `TopicPage`, route trang chủ đề; sửa `TapCard` và route bài** theo "Quy ước giao diện".
  Nếu TC14 đỏ vì một chỗ có sẵn (vd. `lib/useTheme`) ném lỗi khi `localStorage` bị chặn thì bọc `try/catch` ngay chỗ đó; đó là một phần của tiêu chí 14.
- [ ] **Step 4: Sửa test cũ cho khớp hành vi mới.** `e2e/tap-card.spec.ts`: TC8, TC9, dòng 222 và mọi chỗ chờ `HOME` sau khi rời thẻ → chờ `/chu-de/thue`; tên link `về trang chủ` → `đóng bài`; header `Thuế · thẻ 1` → `Thuế · bậc 1`; vòng TC14 xoá (đã thay bằng TC13 ở trên). `e2e/home.spec.ts`: xoá hai test "TC3 đã xem…". `tests/tap-card.test.tsx`: props mới.
- [ ] **Step 5: Chạy** `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx vitest run && npx playwright test e2e/topic.spec.ts e2e/topic.mobile.spec.ts e2e/tap-card.spec.ts e2e/tap-card.mobile.spec.ts e2e/tap-card-source.spec.ts e2e/home.spec.ts` — PASS.
- [ ] **Step 6: Commit** — `feat: trang chủ đề ba bậc, bài xong thì về trang chủ đề`

---

### Task 4: Thư viện ở `/` và tên "Người thú vị"

**Files:**
- Create: `components/home/Library.tsx`
- Delete: `components/home/TopicHome.tsx`, `tests/topic-home.test.tsx`
- Modify: `app/page.tsx`, `app/layout.tsx` (metadata)
- Test: viết lại `e2e/home.spec.ts`, `e2e/home.mobile.spec.ts`

**Interfaces:**
- Consumes: `groups`, `suggestions`, `levelsDone`, `LEVEL_NAMES`, `isOpen` (Task 1); `search`, `SearchHit` (Task 2); `TopBar`, `TopicRow` (Task 3); `getCardsDone`.
- Produces: `export function Library(props: { groups: Group[]; suggestions: string[] }): JSX.Element` ("use client"); `app/page.tsx` render `<Library groups={groups} suggestions={suggestions} />`.

Quy ước giao diện (bố cục theo khối `laThuVien` trong mockup; cột tối đa 440px, giữa màn hình):

- `app/layout.tsx`: `title: "Người thú vị — ai cũng biết, ít người hiểu"`, `description: "Những khái niệm ai cũng nghe mà ít người hiểu, giải thích bằng hình vẽ và con số thật."`.
- `TopBar title="Người thú vị"`, không có `nav`.
- Dòng nhỏ `Ai cũng “biết”, nhưng ít người “hiểu”`; `<h1>` `Hôm nay bạn muốn hiểu chuyện gì?`.
- Ô tìm: `<input type="search" aria-label="tìm chủ đề hoặc câu hỏi" placeholder="gõ: thuế, sao lương bị trừ…">`; nút `aria-label="xoá ô tìm"` chỉ hiện khi ô có chữ, bấm thì xoá và đưa focus về ô.
- Chữ đang tìm: state `q`. Sau khi mount đọc `new URLSearchParams(location.search).get("q")`. Mỗi lần `q` đổi: `history.replaceState(null, "", q.trim() ? "/?q=" + encodeURIComponent(q) : "/")`. Không dùng `useSearchParams` (khỏi cần Suspense).
- **Chưa tìm** (`q.trim() === ""`): hàng `thử gõ:` (chữ tay, màu `ink`) + mỗi gợi ý một `<button>` (bấm thì `q` = gợi ý); hộp viền đứt `data-testid="route-box"`: tiêu đề chữ tay `Mới vào? Đi theo thứ tự này cho dễ`, dòng lộ trình dựng từ dữ liệu (`1 Thuế → 2 BHXH → 3 BHYT → 4 Lương hưu → 5 Gross / Net`), dòng mờ `Trong mỗi chủ đề cũng đi từ dễ tới khó: bậc 1, bậc 2, bậc 3. Không bắt buộc, thích cái nào vào cái đó.`; rồi mỗi chủ đề một `TopicRow` với `label` = tên nhóm, `done = levelsDone(topic, done)` cho chủ đề mở được.
- **Đang tìm**: ẩn hàng gợi ý và hộp lộ trình. Có kết quả: `data-testid="search-count"` ghi `N kết quả cho “<q đã trim>”`, rồi các dòng theo thứ tự của `search()`:
  - `kind: "topic"` → `TopicRow` như trên;
  - `kind: "lesson"` → `data-testid="lesson-hit"`, `data-lesson=<id>`, `data-state="open" | "draft"`: hình của chủ đề, dòng nhỏ `Thuế · bậc 3 · mình tự xử lý được` (tên bậc viết thường), tên bài; bài mở được là `<Link href="/chu-de/<id>/<number>">` có →; bài đang viết là `<div>` viền đứt có nhãn `đang viết`.
  Không có kết quả: hộp viền đứt `data-testid="search-empty"`: `Chưa có bài nào khớp.` + dòng chữ tay `Thử gõ ngắn hơn, ví dụ “thuế”.`
- Không có nút lọc nhóm (ngoài phạm vi).

- [ ] **Step 1: Viết lại `e2e/home.spec.ts` (đỏ)**

```ts
import { test, expect, type Page } from "@playwright/test";
import { goToScreen } from "./tap-helpers";

const row = (page: Page, id: string) => page.locator(`[data-testid="topic-row"][data-topic="${id}"]`);
const box = (page: Page) => page.getByRole("searchbox", { name: "tìm chủ đề hoặc câu hỏi" });
const hits = (page: Page) => page.locator('[data-testid="topic-row"], [data-testid="lesson-hit"]');
const ids = (page: Page) => hits(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-topic") ?? e.getAttribute("data-lesson")));

test("TC1 thư viện: tên, câu chữ, năm chủ đề theo lộ trình", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Người thú vị — ai cũng biết, ít người hiểu");
  await expect(page.locator("header")).toContainText("Người thú vị");
  await expect(page.getByText("Ai cũng “biết”, nhưng ít người “hiểu”")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Hôm nay bạn muốn hiểu chuyện gì?" })).toBeVisible();
  expect(await ids(page)).toEqual(["thue", "bhxh", "bhyt", "luong-huu", "gross-net"]);
  await expect(page.getByTestId("route-box")).toContainText("1 Thuế → 2 BHXH → 3 BHYT → 4 Lương hưu → 5 Gross / Net");
  await expect(page.getByText("takeiteasy")).toHaveCount(0);
});

test("TC2 Thuế là link có tiến độ; bốn chủ đề kia 'đang viết', không phải link, không nhận focus", async ({ page }) => {
  await page.goto("/");
  await expect(row(page, "thue")).toHaveAttribute("href", "/chu-de/thue");
  await expect(row(page, "thue")).toContainText("3 bậc · đã hiểu 0/3");
  await expect(row(page, "thue").locator('[data-testid="level-dot"][data-on="true"]')).toHaveCount(0);
  for (const id of ["bhxh", "bhyt", "luong-huu", "gross-net"]) {
    await expect(row(page, id)).toHaveAttribute("data-state", "draft");
    await expect(row(page, id)).toContainText("đang viết");
    expect(await row(page, id).evaluate((e) => e.tagName === "A" || e.querySelector("a,button") !== null || e.tabIndex >= 0)).toBe(false);
  }
  await expect(row(page, "luong-huu")).toContainText("30 năm sau bạn nhận được gì?");
});

test("TC3+TC4 gõ 'thuế' / 'thue' / 'THUẾ': cùng kết quả, hộp 'Mới vào?' ẩn", async ({ page }) => {
  await page.goto("/");
  for (const q of ["thuế", "thue", "THUẾ"]) {
    await box(page).fill(q);
    await expect(page.getByTestId("search-count")).toHaveText(`5 kết quả cho “${q}”`);
    expect(await ids(page)).toEqual(["thue", "thue-01", "thue-02", "thue-03", "thue-04"]);
    await expect(page.getByTestId("route-box")).toHaveCount(0);
  }
  await expect(page.locator('[data-lesson="thue-04"]')).toContainText("Thuế · bậc 3 · mình tự xử lý được");
  await expect(page.locator('[data-lesson="thue-04"]')).toHaveAttribute("data-state", "draft");
});

test("TC5 'sao lương bị trừ' ra BHXH và Gross / Net, đều đang viết", async ({ page }) => {
  await page.goto("/");
  await box(page).fill("sao lương bị trừ");
  expect(await ids(page)).toEqual(["bhxh", "gross-net"]);
  await expect(page.getByRole("main").getByRole("link")).toHaveCount(0);
});

test("TC6 bấm kết quả là bài mở được → vào thẳng bài; quay lại thì ô tìm còn nguyên", async ({ page }) => {
  await page.goto("/");
  await box(page).fill("trà sữa");
  await expect(page).toHaveURL(/\?q=tr%C3%A0%20s%E1%BB%AFa$/);
  await page.locator('[data-lesson="thue-01"]').click();
  await expect(page).toHaveURL(/\/chu-de\/thue\/1$/);
  await page.goBack();
  await expect(box(page)).toHaveValue("trà sữa");
  expect(await ids(page)).toEqual(["thue-01"]);
});

test("RF4 mở thẳng link có ?q= thì ô tìm có sẵn chữ và kết quả", async ({ page }) => {
  await page.goto("/?q=" + encodeURIComponent("trà sữa"));
  await expect(box(page)).toHaveValue("trà sữa");
  expect(await ids(page)).toEqual(["thue-01"]);
});

test("TC7 không khớp → 'Chưa có bài nào khớp.'; ✕ thì về như cũ, focus trong ô tìm", async ({ page }) => {
  await page.goto("/");
  await box(page).fill("bitcoin");
  await expect(page.getByTestId("search-empty")).toContainText("Chưa có bài nào khớp.");
  await expect(page.getByTestId("search-count")).toHaveCount(0);
  await page.getByRole("button", { name: "xoá ô tìm" }).click();
  await expect(box(page)).toHaveValue("");
  await expect(box(page)).toBeFocused();
  await expect(page.getByTestId("route-box")).toBeVisible();
  expect(await ids(page)).toHaveLength(5);
  await expect(page).toHaveURL(/:3000\/$/);
  await expect(page.getByRole("button", { name: "xoá ô tìm" })).toHaveCount(0);
});

test("RF2 ô tìm toàn khoảng trắng coi như chưa tìm", async ({ page }) => {
  await page.goto("/");
  await box(page).fill("   ");
  await expect(page.getByTestId("route-box")).toBeVisible();
  await expect(page.getByTestId("search-count")).toHaveCount(0);
  await expect(page.getByTestId("search-empty")).toHaveCount(0);
});

test("TC8 mỗi gợi ý 'thử gõ' điền đúng chữ và ra kết quả có bài mở được", async ({ page }) => {
  for (const s of ["thuế là gì", "trà sữa", "quỹ chung"]) {
    await page.goto("/");
    await page.getByRole("button", { name: s, exact: true }).click();
    await expect(box(page)).toHaveValue(s);
    await expect(page.locator('[data-testid="lesson-hit"][data-state="open"]').first()).toBeVisible();
  }
});

test("TC10 xem xong thẻ 1 rồi về thư viện: 'đã hiểu 1/3', một ô tô đặc", async ({ page }) => {
  await page.goto("/chu-de/thue/1");
  await expect(page.locator('[data-testid="tap-card"][data-ready="true"]')).toBeVisible();
  await goToScreen(page, 7);
  await page.getByRole("button", { name: "xong" }).click();
  await page.getByRole("link", { name: "về thư viện" }).click();
  await expect(row(page, "thue")).toContainText("3 bậc · đã hiểu 1/3");
  await expect(row(page, "thue").locator('[data-testid="level-dot"][data-on="true"]')).toHaveCount(1);
});

test("TC14 localStorage hỏng: thư viện vẫn hiện đủ, ghi 0/3, không lỗi console", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("tie:cards-done", "{hỏng"));
  await page.goto("/");
  await expect(row(page, "thue")).toContainText("3 bậc · đã hiểu 0/3");
  expect(errors).toEqual([]);
});

test("nút đổi nền ở thư viện đổi data-theme", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.getByRole("button", { name: "đổi nền sáng tối" }).click();
  await expect(html).not.toHaveAttribute("data-theme", before ?? "");
});
```

`e2e/home.mobile.spec.ts` (TC15): ở 320×640 và 390×844, cả lúc chưa tìm lẫn lúc ô tìm có "thuế": `scrollWidth ≤ clientWidth`; dòng Thuế cao ≥ 44px; ô tìm cao ≥ 44px; mỗi nút gợi ý cao ≥ 36px; nút "xoá ô tìm" ≥ 44×44.

- [ ] **Step 2: Chạy `npx playwright test e2e/home.spec.ts e2e/home.mobile.spec.ts`** — FAIL.
- [ ] **Step 3: Viết `Library.tsx`, sửa `app/page.tsx`, `app/layout.tsx`; xoá `TopicHome.tsx` và `tests/topic-home.test.tsx`.**
- [ ] **Step 4: Tìm chỗ còn sót tên cũ ở phần thẻ chạm:** `grep -rn "takeiteasy" app components e2e tests --include=*.ts --include=*.tsx`. Chỉ sửa chỗ thuộc trang chủ, trang chủ đề, thẻ chạm (tên tab, thanh trên). Chỗ thuộc `/sach`, `/read`, dòng ghi công "Hình và lời: takeiteasy" để nguyên; test nào của `/sach`, `/read` đang chờ tên tab cũ thì báo lại, không tự đổi.
- [ ] **Step 5: Chạy** `npx tsc --noEmit && npx eslint . --max-warnings=0 && npx vitest run && npx playwright test e2e/home.spec.ts e2e/home.mobile.spec.ts e2e/topic.spec.ts e2e/sach.spec.ts` — PASS.
- [ ] **Step 6: Commit** — `feat: trang chủ thành thư viện có ô tìm, đổi tên hiển thị Người thú vị`

---

### Task 5: Smoke, ảnh chụp, tài liệu

**Files:**
- Modify: `e2e/smoke/card.smoke.ts`, `scripts/ui-snap.mjs`, `CLAUDE.md`

- [ ] **Step 1: Sửa `e2e/smoke/card.smoke.ts`** theo đường mới (tiêu chí 17), giữ số test và giữ phần "không có lỗi đỏ":
  `/` → bấm `[data-testid="topic-row"][data-topic="thue"]` → URL `/chu-de/thue` → bấm "bắt đầu →" → URL `/chu-de/thue/1` → tới màn 7, chọn ba món → "xong" → URL `/chu-de/thue`, `[data-testid="level"][data-level="1"]` có `data-done="true"`, `topic-progress` ghi `đã hiểu 1/3 bậc`. Thêm một test: `/` → gõ `trà sữa` vào ô tìm → bấm `[data-lesson="thue-01"]` → URL `/chu-de/thue/1`.
- [ ] **Step 2: Chạy smoke với bản dev đang chạy:** `npm run dev` (nền) rồi `npm run smoke -- http://localhost:3000` — xanh (lượt tra nghĩa có thể skipped). Nếu script smoke không nhận URL localhost thì chạy `npx playwright test -c playwright.smoke.config.ts e2e/smoke/card.smoke.ts` với biến môi trường mà config đó đọc (xem đầu file config) và ghi lại lệnh đã dùng.
- [ ] **Step 3: `scripts/ui-snap.mjs`:** thêm `"/chu-de/thue"` và `"/?q=thuế"` vào `routes` mặc định (sau `"/"`). Chạy `npm run ui:snap -- / "/?q=thuế" /chu-de/thue` và xác nhận có đủ 12 ảnh (3 trang × 2 cỡ × 2 nền) trong `.ui-snaps/`.
- [ ] **Step 4: `CLAUDE.md`:** dòng mở đầu thêm tên hiển thị "Người thú vị"; mục Cấu trúc: `/` là thư viện (`components/home/Library.tsx`), `/chu-de/[topicId]` là trang chủ đề (`components/topic/`), `/chu-de/[topicId]/[cardIndex]` là bài, `lib/search.ts`; mục "Thẻ chạm": thay câu "Thêm thẻ = …" bằng: thêm bài = thêm file nội dung **và đăng ký vào `levels[n].lessons` của chủ đề trong `content/topics/index.ts`** (bài chưa có nội dung thì bỏ trống `card`, web hiện "đang viết"); thêm bảng từ ngữ nhóm / chủ đề / bậc / bài / khái niệm của spec.
- [ ] **Step 5: `npm run verify`** — xanh toàn bộ; dán kết quả vào báo cáo.
- [ ] **Step 6: Commit** — `chore: smoke và ảnh chụp theo đường thư viện → chủ đề → bài, cập nhật CLAUDE.md`

---

## Đối chiếu tiêu chí nghiệm thu đợt 1

| Tiêu chí spec | Test |
|---|---|
| 1, 2 | `e2e/home.spec.ts` TC1, TC2 |
| 3, 4, 5 | `e2e/home.spec.ts` TC3+TC4, TC5; `tests/search.test.ts` |
| 6, 7, 8 | `e2e/home.spec.ts` TC6, TC7, TC8 |
| 9 | `e2e/topic.spec.ts` TC9 |
| 10 | `e2e/topic.spec.ts` TC10; `e2e/home.spec.ts` TC10 |
| 11, 12 | `tests/topics.test.ts` "bậc xong và dòng nhắc" (dòng nhắc chỉ hiện ở bậc có bài mở được, nên đợt 1 kiểm bằng dữ liệu giả) |
| 13 | `e2e/topic.spec.ts` TC13 |
| 14 | `e2e/topic.spec.ts` TC14; `e2e/home.spec.ts` TC14 |
| 15 | `e2e/home.mobile.spec.ts`, `e2e/topic.mobile.spec.ts` |
| 16 | `tests/topics.test.ts`, `tests/search.test.ts` |
| 17 | `e2e/smoke/card.smoke.ts` |

## Chỗ plan cụ thể hoá thêm so với spec (báo Minh ở ⑦)

1. Ba gợi ý "thử gõ" của đợt 1 là `thuế là gì` · `trà sữa` · `quỹ chung` (mockup: `sao lương bị trừ` · `hoàn thuế` · `quyết toán`), vì spec yêu cầu gợi ý nào cũng ra bài mở được mà đợt 1 mới có thẻ ly trà sữa. Đợt 2 đổi lại.
2. Dòng nhắc "nên xong bậc trước…" chỉ hiện ở bậc **có bài mở được**; đợt 1 vì vậy chưa thấy trên web.
3. Câu khi tìm không ra: `Thử gõ ngắn hơn, ví dụ “thuế”.`
4. Tên link ✕ trong bài đổi từ "về trang chủ" thành "đóng bài" (cho trình đọc màn hình).
5. Tìm theo **chữ** chứ không theo chuỗi con (chữ cuối được gõ dở), để "quỹ chung" không ra nhầm bài "uỷ quyền… chứng từ". Mockup tìm theo chuỗi con.
6. Tên tab của `/sach` và màn đọc sách thừa hưởng tên mới từ layout gốc (trước giờ chúng không có tên riêng).
