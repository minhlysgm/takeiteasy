# AI workflow v2: phân tầng model + deploy tự kiểm — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sub-agent chạy đúng tầng model, và mỗi task đi hết đường push nhánh → Preview → smoke → Minh ok → main → smoke prod bằng hai lệnh `npm run deploy:wait` và `npm run smoke`.

**Architecture:** Hai công cụ độc lập trong `scripts/deploy/`: `wait` hỏi GitHub Deployments API (Vercel ghi trạng thái vào đó) và in URL; `smoke` chạy một bộ Playwright riêng (`e2e/smoke/*.smoke.ts`, config riêng, không dev server, không giả API) vào URL được đưa. Quy trình nằm ở skill `workflow` (bảng model + trạm ⑥ ⑦ mới); `.claude/settings.json` nạp STATE khi mở session và chặn các lệnh git nguy hiểm.

**Tech Stack:** Node 26 (chạy `.ts` trực tiếp, như `npm run content`) · TypeScript · vitest (`tests/`) · Playwright (`e2e/`) · GitHub REST API (không cần `gh`).

**Spec:** `docs/superpowers/specs/2026-12-04-ai-workflow-v2-design.md`

## Global Constraints

- Không thêm dependency mới. Không GitHub Actions.
- `deploy:wait`: hỏi mỗi **30 giây**, tối đa **10 phút**; khi đã thấy deployment thì mỗi vòng chỉ gọi **1** request (GitHub cho 60 request/giờ khi không đăng nhập).
- `smoke`: **không bao giờ** mặc định về `localhost`, không bật dev server, không `page.route` giả API. Cả bộ chạy dưới 1 phút.
- File smoke đặt đuôi `.smoke.ts` để `npm run e2e` (268 test hiện có) **không** nhặt phải — nếu nhặt, nó sẽ gọi AI thật bằng key trong `.env.local`.
- Lời nhắn / thông báo lỗi của script viết tiếng Việt, đời thường. Comment trong code tiếng Việt như phần còn lại của repo.
- Test trước, code sau. Mỗi task con một commit, message `feat:` / `fix:` / `chore:`, **không** `git add -A` — add đúng file của task.
- Model theo spec mục A: Task 1–2 giao implementer **sonnet** + review **sonnet**; Task 3–6 **session chính** làm (cấu hình và câu chữ Minh sẽ đọc).

## Review Focus

1. **Deployment chưa xuất hiện trên GitHub ngay sau khi push** (Vercel ghi chậm vài chục giây tới vài phút) → `wait` phải chờ tiếp, không báo lỗi "không tìm thấy". _(test ở Task 1)_
2. **GitHub trả 403 vì hết lượt** → `wait` dừng với lời nhắn nói rõ là hết lượt hỏi và cách có thêm (đặt `GITHUB_TOKEN`), không báo nhầm là "deploy hỏng". _(test ở Task 1)_
3. **Một commit có cả bản Preview và Production** (merge kiểu fast-forward) → `wait --env` chỉ nhận đúng môi trường được hỏi. _(test ở Task 1)_
4. **Tra nghĩa thật trả `limited`** (đã quá 30 lượt/giờ ở IP này) → smoke bỏ qua kịch bản đó kèm ghi chú, không đỏ cả bộ; `paused` / `error` / `invalid` thì đỏ. _(Task 2)_
5. **`next build` chạy lúc `npm run dev` đang bật** → `verify` vẫn xanh và dev server không hỏng. _(kiểm tay ở Task 3)_

Giới hạn đã biết (ghi vào báo cáo nghiệm thu, không sửa trong task này): tra nghĩa trúng cache thì chỉ kiểm được đường tới Upstash, không kiểm được key Anthropic — smoke đổi chữ tra theo ngày để giảm trúng cache.

---

### Task 1: `npm run deploy:wait` — chờ Vercel deploy xong, in URL

**Model:** sonnet

**Files:**
- Create: `scripts/deploy/deployStatus.ts` (logic thuần, không đụng mạng / đồng hồ thật)
- Create: `scripts/deploy/wait.ts` (CLI mỏng)
- Test: `tests/deploy-wait.test.ts`
- Modify: `package.json` (script `"deploy:wait": "node scripts/deploy/wait.ts"`)

**Interfaces:**
- Produces:

```ts
// scripts/deploy/deployStatus.ts
export type DeployEnv = "production" | "preview";
export type DeployOutcome =
  | { kind: "success"; url: string; environment: string }
  | { kind: "failed"; state: string }                 // GitHub state: "failure" | "error"
  | { kind: "timeout" }
  | { kind: "api-error"; status: number; rateLimited: boolean };
export interface WaitOptions {
  repo: string;                 // "owner/name"
  sha: string;
  env?: DeployEnv;              // bỏ trống = nhận môi trường nào cũng được
  token?: string;               // có thì gửi header Authorization: Bearer
  fetchFn: typeof fetch;
  sleep: (ms: number) => Promise<void>;
  intervalMs?: number;          // mặc định 30_000
  timeoutMs?: number;           // mặc định 600_000
}
export function repoFromRemote(remoteUrl: string): string | null; // nhận cả https://github.com/o/n(.git) và git@github.com:o/n.git
export async function waitForDeploy(opts: WaitOptions): Promise<DeployOutcome>;
```

- CLI: `npm run deploy:wait -- [sha] [--env production|preview]`. `sha` mặc định `git rev-parse HEAD`, repo lấy từ `git remote get-url origin`, token từ `process.env.GITHUB_TOKEN`. Khi `success`: **dòng stdout cuối cùng là URL trần** (để lệnh sau lấy bằng `tail -1`). Mã thoát: `0` success · `1` failed · `2` timeout · `3` api-error. Tiến độ ("chưa thấy deployment…", "đang build…") in ra stderr.

GitHub API dùng: `GET https://api.github.com/repos/{repo}/deployments?sha={sha}&per_page=10` → mảng `{ id, environment, statuses_url }` (Vercel đặt `environment` là `"Production"` / `"Preview"`, so khớp không phân biệt hoa thường). `GET {statuses_url}` → mảng mới nhất trước `{ state, environment_url }`; `success` → xong, `failure` | `error` → hỏng, còn lại → chờ. Thời gian tính bằng tổng `intervalMs` đã ngủ (không dùng `Date.now()`), để test chạy tức thì.

- [ ] **Step 1: Viết test đỏ** trong `tests/deploy-wait.test.ts`, dùng `fetchFn` giả trả theo kịch bản và `sleep` giả (đếm số lần gọi):

```ts
// @vitest-environment node
describe("repoFromRemote", () => {
  it("nhận https có và không có .git", …)   // "https://github.com/a/b.git" → "a/b"; "https://github.com/a/b" → "a/b"
  it("nhận dạng ssh", …)                    // "git@github.com:a/b.git" → "a/b"
  it("không phải GitHub → null", …)
});
describe("waitForDeploy", () => {
  it("status success → { kind: 'success', url } lấy từ environment_url", …)            // tiêu chí 1
  it("status failure → { kind: 'failed', state: 'failure' }", …)                        // tiêu chí 2
  it("status error → { kind: 'failed', state: 'error' }", …)
  it("mãi pending → { kind: 'timeout' } sau đúng timeoutMs / intervalMs lần ngủ", …)   // tiêu chí 3
  it("chưa có deployment nào → chờ tiếp, lần sau có thì trả success", …)               // Review Focus 1
  it("403 kèm header x-ratelimit-remaining: 0 → api-error, rateLimited: true", …)      // Review Focus 2
  it("404 → api-error, status 404, rateLimited: false", …)
  it("env: 'production' bỏ qua deployment Preview cùng sha", …)                         // Review Focus 3
  it("đã thấy deployment thì mỗi vòng chỉ gọi 1 request (chỉ statuses_url)", …)
  it("có token thì gửi header Authorization", …)
});
```

- [ ] **Step 2: Chạy cho thấy đỏ** — `npx vitest run tests/deploy-wait.test.ts` → FAIL (chưa có module).
- [ ] **Step 3: Viết `deployStatus.ts`** theo đúng chữ ký ở trên.
- [ ] **Step 4: Chạy lại** → PASS toàn bộ.
- [ ] **Step 5: Viết `wait.ts`** (CLI). Lời nhắn khi thoát khác 0: `failed` → "Vercel báo deploy hỏng (<state>). Xem log trên Vercel."; `timeout` → "Chờ 10 phút chưa thấy deploy xong."; `api-error` + `rateLimited` → "GitHub hết lượt hỏi (60/giờ khi không đăng nhập). Chờ một lúc hoặc đặt GITHUB_TOKEN."; `api-error` 404 → "Không đọc được repo — nếu repo đã chuyển private thì cần GITHUB_TOKEN.".
- [ ] **Step 6: Chạy thật** — `npm run deploy:wait -- 79615e2 --env production` → dòng cuối là `https://takeiteasy-….vercel.app`, mã thoát 0. (79615e2 là bản Production hiện tại.)
- [ ] **Step 7: `npx tsc --noEmit && npm run lint`** → sạch.
- [ ] **Step 8: Commit** — `git add scripts/deploy/deployStatus.ts scripts/deploy/wait.ts tests/deploy-wait.test.ts package.json` · `feat: npm run deploy:wait chờ Vercel deploy xong và in URL`

---

### Task 2: `npm run smoke -- <URL>` — bộ kiểm nhanh trên bản đã deploy

**Model:** sonnet

**Files:**
- Create: `playwright.smoke.config.ts`
- Create: `scripts/deploy/smoke.mjs` (nhận URL, kiểm, đặt `SMOKE_URL`, gọi Playwright)
- Create: `e2e/smoke/reader.smoke.ts`, `e2e/smoke/services.smoke.ts`, `e2e/smoke/mobile.smoke.ts`
- Test: `tests/smoke-url.test.ts`
- Modify: `package.json` (script `"smoke": "node scripts/deploy/smoke.mjs"`)

**Interfaces:**
- Consumes: không dùng gì từ Task 1 (URL do người gọi đưa vào).
- Produces: `npm run smoke -- <URL>` → mã thoát 0 khi mọi kịch bản xanh. `scripts/deploy/smoke.mjs` export `parseSmokeUrl(arg: string | undefined): string` — trả origin đã chuẩn hoá (bỏ `/` cuối); ném `Error` có lời nhắn tiếng Việt khi thiếu, không phải `http(s)://`, hoặc host là `localhost` / `127.0.0.1`. Phần chạy Playwright chỉ thực thi khi file được gọi trực tiếp (để test import được `parseSmokeUrl`).

`playwright.smoke.config.ts`: `testDir: "./e2e/smoke"`, `testMatch: /\.smoke\.ts$/`, `baseURL: process.env.SMOKE_URL` (thiếu → `throw` ngay khi nạp config), **không có** `webServer`, `retries: 1`, `timeout: 30_000`, `reporter: "list"`, hai project: `desktop` (Desktop Chrome 1440×900, bỏ `mobile.smoke.ts`) và `mobile` (Pixel 7 390×844, chỉ `mobile.smoke.ts`), `trace: "retain-on-failure"`, `screenshot: "only-on-failure"`.

Kịch bản (dùng lại selector của `e2e/reader.spec.ts`, `e2e/sketch-first.spec.ts`, `e2e/voice.spec.ts`; dùng `markCardsSeen` từ `e2e/card-helpers.ts` ở những kịch bản không kiểm luồng vẽ):

| File | Kịch bản | Khẳng định |
|---|---|---|
| reader | kệ sách mở được | `h1` chứa "The Subtle Art"; link chương bấm vào tới `/read/the-subtle-art/ch01/1` |
| reader | thẻ 1 vẽ xong thì đoạn văn hiện | **không** `markCardsSeen`; bấm "xem ngay ⏭" → `caption-col` hiện và có chữ |
| reader | mở giải thích một chunk | bật "giải thích", bấm chunk đầu → `dialog` hiện, có nghĩa tiếng Việt |
| reader | sang thẻ kế | bấm "tiếp →" → URL kết thúc `/ch01/2`, `caption-col` hiện |
| reader | đổi theme | bấm nút theme → `document.documentElement.dataset.theme` đổi giá trị |
| reader | không có lỗi đỏ | gom `console` type `error` + `pageerror` qua kệ sách → thẻ 1 → thẻ 2; mảng lỗi rỗng |
| services | file audio tải được | `request.get(audioPath(<giọng mặc định trong lib/audio/voices.ts>, <câu ví dụ đầu của chunk đầu thẻ 1>))` → 200, `content-type` chứa `audio`, body > 1 KB |
| services | tra nghĩa thật | `request.post("/api/lookup")` với một chữ trong `caption` thẻ 1 (xem dưới) → `status: "ok"`, `result.meaning` không rỗng |
| mobile | màn 390px dùng được | mở thẻ 1 → `caption-col` hiện, `document.documentElement.scrollWidth <= 390`, bấm "tiếp" sang thẻ 2 |

Tra nghĩa thật: lấy `caption` bằng `getPassage("the-subtle-art", "ch01", 1)` từ `@/lib/content`; danh sách chữ = các từ chỉ gồm chữ cái, dài ≥ 5, không trùng nhau; chọn chữ thứ `(số ngày kể từ epoch) % số chữ`; `start` = `caption.indexOf(chữ)`, `end` = `start + chữ.length`; body đúng kiểu `LookupRequest` trong `lib/lookupTypes.ts`. Trả `reason: "limited"` → `test.skip(true, "bị giới hạn 30 lượt/giờ — không kiểm được tra nghĩa lần này")`. Mọi `unavailable` khác → fail, lời nhắn nêu `reason`.

- [ ] **Step 1: Viết test đỏ** `tests/smoke-url.test.ts` (`// @vitest-environment node`):

```ts
it("nhận https và bỏ / cuối", …)            // "https://a.vercel.app/" → "https://a.vercel.app"
it("thiếu URL → ném lỗi có chữ 'URL'", …)
it("không có http(s) → ném lỗi", …)          // "a.vercel.app"
it("localhost / 127.0.0.1 → ném lỗi", …)     // smoke không bao giờ chạy vào máy mình
```

- [ ] **Step 2: Chạy** `npx vitest run tests/smoke-url.test.ts` → FAIL.
- [ ] **Step 3: Viết `scripts/deploy/smoke.mjs`** — `parseSmokeUrl` + phần chính: `spawn("npx", ["playwright", "test", "-c", "playwright.smoke.config.ts"], { stdio: "inherit", env: { ...process.env, SMOKE_URL } })`, thoát bằng mã của Playwright. URL sai → in lời nhắn, thoát 2.
- [ ] **Step 4: Chạy lại test** → PASS.
- [ ] **Step 5: Viết `playwright.smoke.config.ts` và ba file `.smoke.ts`** theo bảng.
- [ ] **Step 6: Bộ e2e cũ không nhặt smoke** — `npx playwright test --list | grep -c smoke` → `0`; tổng số test vẫn 268.
- [ ] **Step 7: Chạy vào bản Production hiện tại** — `npm run smoke -- "$(npm run -s deploy:wait -- 79615e2 --env production | tail -1)"` → mọi kịch bản xanh (hoặc tra nghĩa `skipped` kèm ghi chú), dưới 1 phút. Trong lúc chạy `lsof -ti:3000` không có gì mới bật. _(tiêu chí 4, 5)_
- [ ] **Step 8: `npm run smoke`** (không URL) → thoát 2, lời nhắn tiếng Việt; `npm run smoke -- http://localhost:3000` → thoát 2.
- [ ] **Step 9: `npx tsc --noEmit && npm run lint && npx vitest run`** → sạch.
- [ ] **Step 10: Commit** — add đúng các file ở mục Files · `feat: npm run smoke kiểm nhanh bản đã deploy (9 kịch bản, tra nghĩa thật)`

---

### Task 3: `verify` có `next build`

**Model:** session chính

**Files:**
- Modify: `package.json` — `"verify": "tsc --noEmit && eslint . --max-warnings=0 && vitest run && next build && playwright test"`

- [ ] **Step 1: Chứng minh build bắt được lỗi mà tsc/lint/unit không bắt** — tạm thêm `import "server-only";` vào đầu `components/shelf/BookShelf.tsx` (client component) → `npx tsc --noEmit` vẫn qua, `npx next build` → FAIL. Gỡ dòng đó (`git checkout components/shelf/BookShelf.tsx`). Nếu cách này không làm build đỏ thì thử `export const dynamic = 1 as never` trong `app/page.tsx`; ghi lại cách đã dùng vào commit message. _(tiêu chí 6)_
- [ ] **Step 2: Sửa script `verify`.**
- [ ] **Step 3: Chạy `npm run verify` khi `npm run dev` đang bật ở cổng 3000** → xanh hết; sau đó `curl -s -o /dev/null -w "%{http_code}" localhost:3000` → `200` (dev server còn sống). _(Review Focus 5)_ Nếu build làm hỏng dev server → đổi thứ tự thành build **sau** `playwright test` và ghi lý do.
- [ ] **Step 4: Commit** — `git add package.json` · `chore: verify chạy thêm next build`

---

### Task 4: `.claude/settings.json` — tự nạp STATE, quyền gọn, chặn lệnh nguy hiểm

**Model:** session chính (dùng skill `update-config` để viết đúng định dạng hook / quyền)

**Files:**
- Create: `.claude/settings.json` (commit)
- Modify: `.claude/settings.local.json` (file riêng máy Minh, không commit)

Nội dung chốt:

- **Hook `SessionStart`**: lệnh `cat "$CLAUDE_PROJECT_DIR/docs/workflow/STATE.md"`. (STATE sẽ ngắn lại ở Task 6, nên in cả file.)
- **`permissions.allow`**: `Bash(npm run *)`, `Bash(npm test*)`, `Bash(npx vitest *)`, `Bash(npx playwright *)`, `Bash(npx tsc *)`, `Bash(git status*)`, `Bash(git diff*)`, `Bash(git log*)`, `Bash(git show*)`, `Bash(git checkout *)`, `Bash(git switch *)`, `Bash(git commit *)`, `Bash(git merge *)`, `Bash(git push origin task/*)`, `Bash(git push -u origin task/*)`, `Bash(git push origin main)`, `Bash(git push origin --delete task/*)`, `Bash(git branch -d task/*)`.
- **`permissions.deny`**: `Bash(git push --force*)`, `Bash(git push -f*)`, `Bash(git push * --force*)`, `Bash(git push * -f*)`, `Bash(git add -A*)`, `Bash(git add --all*)`, `Bash(git add .)`, `Bash(git reset --hard*)`, `Bash(git branch -D*)`, `Bash(git clean *)`.
- `git add <file>` **không** nằm trong allow của file commit (để `settings.local.json` của từng máy quyết định).
- **`settings.local.json`**: xoá các dòng thời Ghép Câu và dòng gắn đường dẫn cũ — mọi dòng chứa `Ghép Câu`, `Composer`, `Board/Tile`, `sep-hoi-task`, `superpowers/6.1.1`, `db4a5cc9-`, `_verify`, `orig_vitest`, `current_vitest`, `ffe3942`, `PORT=3100`, `lsof -ti:3100`, `xargs kill -9`; và các dòng đã có trong file commit. Giữ `Bash(git add *)` (deny ở file commit vẫn thắng).

- [ ] **Step 1: Viết `.claude/settings.json`** theo trên (qua skill `update-config`).
- [ ] **Step 2: Kiểm JSON** — `node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8'))"` → không lỗi.
- [ ] **Step 3: Kiểm hook** — `claude -p "Không dùng công cụ nào. Mục 'Đang làm' trong STATE của dự án đang ghi task gì?"` → trả lời nhắc đúng "AI workflow". _(tiêu chí 7)_ Nếu `claude -p` không chạy hook SessionStart thì kiểm bằng session mới ở lần đổi session kế và ghi kết quả vào STATE.
- [ ] **Step 4: Kiểm chặn** — trong session thử chạy `git add -A --dry-run` và `git push --force --dry-run origin task/ai-workflow-v2` → cả hai bị từ chối trước khi chạy. _(tiêu chí 8)_ Lệnh nào không bị chặn → sửa mẫu deny cho tới khi chặn.
- [ ] **Step 5: Dọn `settings.local.json`**, kiểm JSON như Step 2.
- [ ] **Step 6: Commit** — `git add .claude/settings.json` · `chore: settings dự án — hook nạp STATE, quyền gọn, chặn force-push / add -A / reset --hard`

---

### Task 5: Skill `workflow` v2 + `ui-review`

**Model:** session chính

**Files:**
- Modify: `.claude/skills/workflow/SKILL.md`
- Modify: `.claude/skills/ui-review/SKILL.md:20` (dòng dispatch sub-agent)

Thay đổi chốt trong `workflow/SKILL.md` (giữ ≤ ~110 dòng, giọng và bố cục hiện có):

1. **Mục mới "Model — ai làm việc gì"** ngay sau "Phân cỡ": chép nguyên bảng mục A của spec + 3 luật: mỗi lần gọi `Agent` **phải** ghi `model`; cỡ S session chính làm thẳng (chỉ `Explore` haiku khi cần đọc rộng); sub-agent kẹt 2 vòng sửa → giao lại model cao hơn một bậc.
2. **Trạm ①**: `Explore` ghi rõ `model: haiku`.
3. **Trạm ③**: bỏ "load skill `artifact-design`" → "làm **mockup artifact** (đọc `guide` của claude-artifacts trước)".
4. **Trạm ⑤**: nhánh `task/<slug>` tạo **ngay sau khi spec được duyệt** (spec, plan, STATE commit trên nhánh — `main` chỉ đổi lúc merge). Cỡ M/L dùng `superpowers:subagent-driven-development`, implementer + review từng task con theo bảng model; cỡ S session chính làm.
5. **Trạm ⑥**: verify → `ui-review` (nếu UI) → review cả nhánh (**opus**) → Minh chọn mục sửa → verify lại → **push nhánh** (`git push -u origin task/<slug>`) → `npm run deploy:wait -- --env preview` → `npm run smoke -- <URL>` → gửi Minh **link Preview** + kết quả smoke.
6. **Trạm ⑦**: báo cáo (thêm dòng "sub-agent: N haiku · N sonnet · N opus") → Minh "ok" **một lần** → `git checkout main && git merge --no-ff task/<slug>` → `git push origin main` → `npm run deploy:wait -- --env production` → `npm run smoke -- <URL>` → xanh: ghi "Đã xong" (kèm commit + URL), xoá nhánh (`git branch -d`, `git push origin --delete`), gợi ý task kế. **Đỏ: dừng, báo Minh** lỗi + ảnh trong `test-results/` + đề xuất (quay về bản cũ / sửa tiếp); không revert, không sửa khi chưa được chọn.
7. **Preview bị khoá đăng nhập** (smoke nhận trang đăng nhập Vercel / 401): dừng ở ⑥, nói Minh hai cách (tắt khoá Preview trong Vercel, hoặc tạo mã bỏ qua cho automation) — không bỏ qua bước Preview.
8. **Context**: cỡ S một session từ đầu tới cuối; cỡ M/L đổi session **một lần** sau khi plan được duyệt (bỏ lần đổi sau ⑤); bỏ câu ngoặc "môi trường không có hook".
9. **"Không được"**: thay "Push / merge / xoá nhánh khi Minh chưa đồng ý" bằng: "Push `main` trước khi Minh 'ok' ở ⑦ (push nhánh `task/…` để lấy Preview thì được)"; thêm "Giao sub-agent mà không ghi model"; thêm "Bỏ qua smoke Preview hoặc smoke prod".
10. Dòng 14: "(đã có sẵn trong context nhờ hook SessionStart; không thấy thì tự đọc)".

`ui-review/SKILL.md`: "Dispatch 1 subagent (`general-purpose`, **`model: sonnet`**)".

- [ ] **Step 1: Sửa hai file skill** theo danh sách.
- [ ] **Step 2: Soát chéo với spec** — từng dòng mục A, B, C của spec chỉ ra được câu tương ứng trong skill; không còn chữ `artifact-design`, "hỏi trước khi push".
- [ ] **Step 3: Diễn tập bằng agent mới** — giao 1 sub-agent `general-purpose`, **`model: opus`**, chỉ đưa đường dẫn `CLAUDE.md`, `.claude/skills/workflow/SKILL.md`, `docs/workflow/STATE.md` và đề bài: "Giả sử 'Đang làm' trống và Minh gõ 'tiếp' rồi sau đó chỉ gõ 'ok'. Với task cỡ S đầu backlog, liệt kê theo thứ tự **từng lệnh và từng lần gọi Agent (kèm model)** bạn sẽ làm tới khi task nằm trong 'Đã xong'. Không chạy gì. Chỗ nào skill không nói rõ thì ghi 'KHÔNG RÕ: …'." Đạt khi: có push nhánh → `deploy:wait --env preview` → `smoke` → link cho Minh → chờ "ok" → merge → push main → `deploy:wait --env production` → `smoke`; mọi lần gọi Agent có model đúng bảng; không có dòng "KHÔNG RÕ". Có "KHÔNG RÕ" → sửa skill, diễn tập lại (tối đa 2 vòng). _(tiêu chí 10, một phần 9)_
- [ ] **Step 4: Commit** — `git add .claude/skills/workflow/SKILL.md .claude/skills/ui-review/SKILL.md` · `chore: skill workflow v2 — bảng model, Preview trước prod, smoke sau deploy`

---

### Task 6: Dọn STATE, CLAUDE.md

**Model:** session chính

**Files:**
- Create: `docs/workflow/DA-XONG.md`
- Modify: `docs/workflow/STATE.md`
- Modify: `CLAUDE.md`

- [ ] **Step 1: `DA-XONG.md`** — tiêu đề "# Đã xong (lưu trữ)" + một dòng nói file này chỉ đọc khi cần tra lại; chuyển sang đây **mọi** mục "Đã xong" trừ 3 mục gần nhất, giữ nguyên chữ, chỉ xoá cụm "Merge vào main (chưa push)" / "merge vào main (chưa push)" (đã push hết từ 2026-11-07).
- [ ] **Step 2: `STATE.md`** — 3 mục "Đã xong" còn lại cũng xoá cụm "(chưa push)" + thêm dòng "Cũ hơn: `docs/workflow/DA-XONG.md`"; Backlog đánh số lại 1…N theo thứ tự đang có (không đổi nội dung, không đổi thứ tự); dòng mô tả đầu file sửa "hook SessionStart" cho đúng thực tế mới.
- [ ] **Step 3: `CLAUDE.md`** — dòng mô tả đầu: "Học tiếng Anh qua sách bằng **thẻ 'vẽ trước'**: hình phác thảo tự vẽ, rồi đoạn mô tả tiếng Anh + bản dịch do takeiteasy viết; các 'chunk' đáng học được gạch chân, có ghi chú tay và drawer giải thích."; bảng Lệnh thêm `npm run deploy:wait` ("Chờ Vercel deploy xong commit hiện tại, in URL — `--env preview|production`") và `npm run smoke -- <URL>` ("Kiểm nhanh bản đã deploy — 9 kịch bản, có một lượt tra nghĩa thật"), sửa dòng `verify` thành "type-check + lint + unit + build + e2e"; mục "Cách làm việc" sửa câu 7 trạm cho khớp ⑥ ⑦ mới (push = deploy; Preview trước, prod sau khi Minh ok); mục Cấu trúc thêm `scripts/deploy/` và `e2e/smoke/`.
- [ ] **Step 4: Kiểm** — `wc -l docs/workflow/STATE.md` giảm rõ so với 50 dòng dài hiện tại; `grep -c "chưa push" docs/workflow/STATE.md docs/workflow/DA-XONG.md` → 0 và 0; `npm run lint` sạch.
- [ ] **Step 5: Commit** — `git add docs/workflow/STATE.md docs/workflow/DA-XONG.md CLAUDE.md` · `chore: dọn STATE (lưu trữ Đã xong, đánh số backlog), CLAUDE.md theo workflow v2`

---

## Sau Build — ⑥ ⑦ của chính task này chạy theo quy trình mới

Task này tự làm phép thử đầu tiên (không phải task con, session chính làm ở ⑥ ⑦):

1. `npm run verify` xanh → review cả nhánh (opus).
2. `git push -u origin task/ai-workflow-v2` → `npm run deploy:wait -- --env preview` → `npm run smoke -- <URL>`. **Đây là lúc biết Preview có bị khoá không.**
3. Thử đường hỏng: `npm run smoke -- https://example.com` → đỏ → xác nhận session dừng và báo, không tự sửa. _(tiêu chí 11)_
4. Gửi Minh link Preview + báo cáo → Minh "ok" → merge, push `main`, `deploy:wait --env production`, `smoke`.
5. Tiêu chí 9 (session mới, task S thật, chỉ nghe "tiếp" / "ok") **chỉ kiểm được ở task kế sau khi v2 đã lên `main`** — ghi vào STATE: "task kế là phép thử tiêu chí 9; vấp chỗ nào thì sửa skill ngay trong task đó".
