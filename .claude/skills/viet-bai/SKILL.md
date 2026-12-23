---
name: viet-bai
description: Quy trình viết một bài (thẻ chạm hoặc bài tình huống) của takeiteasy, từ ý của Minh tới lúc bài lên web. Dùng MỖI KHI Minh nói "bài mới", "viết bài", "viết bài 5 cho Thuế", "viết tiếp", "bài đang viết tới đâu", "biên tập", "sửa bài thue-03", "ok"/"ổn"/"duyệt"/"chốt" khi câu hỏi gần nhất là của skill này (vừa hỏi hoặc vừa gửi link, bài đang chờ Minh ở ②–⑥), hoặc góp ý câu chữ / ý / hình của một bài. Chỉ "tiếp" trơn (không nói tới bài) thì vẫn là skill `workflow`.
---

# Viết bài

Một bài = một lần ngồi học 1–3 phút: **thẻ chạm** (`Card`) hoặc **bài tình huống** (`Story`). Minh đưa ý, Claude dựng
dàn ý, tra luật, nháp thẳng lên bản Preview thật, Minh sửa chữ, rồi lên web. Làm **đúng thứ tự trạm**, không dựa trí
nhớ: bài nào đang ở đâu thì đọc trong sổ bài.

## Nơi lưu

| Ở đâu | Là gì |
|---|---|
| `docs/content/<chủ đề>/SO-BAI.md` | Sổ bài của chủ đề: bảng bài + trạng thái, bài đang làm, chữ Minh — đừng sửa, luật đã tra, ý cho bài sau |
| `docs/content/<chủ đề>/<id bài>-luat-goc.md` | Luật của một bài: văn bản gốc đã đọc, điều/khoản, câu trích nguyên văn, ngày tra |
| `content/topics/<chủ đề>/` | File bài (`card-NN.ts` / `story-NN.ts`), kiểu dữ liệu ở `content/topics/types.ts` |
| `content/topics/index.ts` | Đăng ký bài vào `levels[n].lessons` của chủ đề — chưa đăng ký thì bài không hiện, test không thấy |
| nhánh `bai/<id bài>` | Mỗi bài một nhánh, tách khỏi nhánh `task/<slug>` của việc code |

`id` bài = `<id chủ đề>-<2 số>`, ví dụ `thue-05`. Chủ đề Thuế có sẵn sổ ở `docs/content/thue/SO-BAI.md`; chủ đề chưa
có sổ thì tạo sổ mới theo đúng khung đó. Tiến độ bài ghi vào sổ bài, không ghi vào `docs/workflow/STATE.md`
(STATE chỉ lo việc code). Trạm ①–③ chỉ sửa sổ và file luật gốc, chưa commit; tới ④ tạo nhánh thì các thay đổi
đó đi theo sang nhánh `bai/<id bài>`. Từ ④ trở đi, trên nhánh bài, ghi sổ xong là **commit sổ ngay**
(`chore: sổ bài — <id bài> …`), push cùng lần push kế: sổ không bao giờ dơ khi sang trạm khác.
Một lúc chỉ một bài ở ④–⑥: hai nhánh `bai/*` cùng sửa bảng bài thì tới ⑦ sẽ đụng nhau.

## Bước 0 — luôn làm trước

1. Đọc sổ bài của chủ đề Minh nhắc. Minh không nói chủ đề → xem các sổ trong `docs/content/` tìm bài đang dở.
   Bài ở ④–⑥ chỉ ghi trên nhánh của nó, nên chạy thêm `git branch --list 'bai/*'` và
   `git branch -r --list 'origin/bai/*'`; mỗi nhánh có thì đọc sổ trên nhánh đó:
   `git show bai/<id bài>:docs/content/<chủ đề>/SO-BAI.md` (chỉ có trên GitHub thì `origin/bai/<id bài>:…`).
2. Có bài đang dở (trạng thái ①–⑥) → **làm tiếp từ trạm ghi trong sổ**, không làm lại trạm trước trừ khi Minh bảo.
   Bài ở ④–⑥ thì chuyển sang nhánh `bai/<id bài>` của nó (đang có thay đổi chưa commit ở nhánh khác → hỏi Minh trước).
3. Báo Minh 1–2 dòng: bài nào, đang ở trạm nào, mình sắp làm gì. Minh chỉ hỏi tiến độ ("bài đang viết tới đâu")
   → báo xong là dừng, không bắt tay làm.

## Bảy trạm (mỗi lần qua trạm: sửa trạng thái trong bảng bài + một dòng nhật ký ở "Bài đang làm")

**① Nhận ý** — Đọc sổ bài (bảng bài + "Ý cho bài sau"). Xác định chủ đề; bậc (1 Nó là gì · 2 Nó đụng tới mình thế nào ·
3 Mình tự xử lý được); kiểu bài (thẻ chạm / tình huống); ý có trùng bài cũ không (trùng → nói rõ trùng bài
nào, đề xuất góc khác). Bài cần kiểu màn hay trò chơi mà `content/topics/types.ts` chưa có → đó là việc code: nói
Minh, đưa vào backlog theo skill `workflow`, bài chờ. `id` bài = số lớn nhất trong sổ trên `main` **và** trong các
nhánh `bai/*` (Bước 0), cộng 1. Ghi sổ: dòng mới `① nhận ý` + mục bài trong "Bài đang làm".

**② Dàn ý** _(cổng: Minh chốt)_ — Viết vào sổ rồi gửi Minh trong chat:
- câu hỏi gốc của người đọc (thành tên bài);
- mạch màn, mỗi màn một dòng (tình huống thì vẽ cả chỗ rẽ nhánh và chỗ chụm lại);
- khái niệm mới, mỗi cái trả lời đủ: là gì, có bắt buộc không, tiền đi đâu;
- con số và mốc thời gian cần tra luật;
- trò cuối áp vào đời người đọc (thẻ chạm) hoặc lời kể kết (tình huống).

Chưa có lời Minh chốt → **không sang ③**. Minh chốt → nhật ký "② Minh chốt dàn ý".

**③ Tra luật** — Mỗi con số, mỗi mốc trong dàn ý: đọc **văn bản gốc** (Công báo congbao.chinhphu.vn,
datafiles.chinhphu.vn, vanban.chinhphu.vn…). Bài báo, trang tư vấn chỉ dùng để tìm ra văn bản, không lấy số từ đó.
Bản scan thì OCR rồi nhìn lại ảnh trang. Ghi vào `docs/content/<chủ đề>/<id bài>-luat-goc.md`: bảng văn bản (số,
ngày ban hành, hiệu lực, link), mỗi con số một mục (điều/khoản + câu trích nguyên văn + khớp/lệch), văn bản chưa đọc,
dòng cho tấm "nguồn". Mẫu: `docs/superpowers/specs/2026-12-23-thue-dot-2-luat-goc.md`.
Số lệch dàn ý, hoặc luật sắp đổi → báo Minh kèm đề xuất, Minh chọn rồi mới đi tiếp. Mốc phải tra lại → ghi vào
"Luật đã tra" của sổ. Bài không có số luật nào → ghi một dòng vào sổ rồi đi tiếp.

**④ Nháp trên Preview** —
1. Đang có bài khác ở ④–⑥ → dừng ở ③, báo Minh, chờ bài kia lên web. `git status`: chỉ được dơ sổ bài + file luật
   gốc; có file khác → hỏi Minh. Rồi `git checkout main && git pull --ff-only && git checkout -b bai/<id bài>`.
2. Viết file bài + hình trong `content/topics/<chủ đề>/` theo bài cũ cùng kiểu; `sources` + `checkedOn` lấy từ file
   luật gốc. Đăng ký vào `levels[n].lessons` trong `content/topics/index.ts` (`title`, `minutes`, `keywords` có cả
   từ người ta hay gõ); khái niệm mới thêm vào `terms` của chủ đề.
3. Test nội dung xanh: `npx vitest run tests/topics.test.ts tests/story.test.ts` và
   `npx playwright test e2e/card-figures.spec.ts` (chạy trên mọi bài đã đăng ký: số tiếng mỗi màn, chữ chạm nét…).
4. Ghi sổ `④ nháp` + nhánh. Commit `git add <file>…` (file bài, `content/topics/index.ts`, sổ bài, file luật gốc),
   `feat: bài <id bài> — nháp`.
5. `git push -u origin bai/<id bài>` → `npm run deploy:wait -- --env preview` → gửi Minh link bài:
   `<URL Preview>/chu-de/<id chủ đề>/<thứ tự bài trong chủ đề, đếm từ 1>`. Ghi link vào sổ, commit sổ ngay.
   Số trong link là thứ tự trên cả ba bậc, không phải số trong id: chèn bài vào bậc giữa thì link các bài sau bị
   đẩy số lên (bài đã học giữ theo id nên không mất) — khi đó báo Minh.

**⑤ Minh sửa** — Minh viết lại câu nào → dùng **đúng chữ Minh**, chép câu đó vào "Chữ Minh — đừng sửa" của sổ.
Minh chỉ nói chỗ chưa ổn ("màn này khó hiểu") → đề xuất 1–2 cách viết, Minh chọn. Mỗi vòng: sửa → test nội dung →
commit → push → `npm run deploy:wait -- --env preview` → link mới + một dòng nhật ký vào sổ, commit sổ ngay.
Minh nói ổn → sang ⑥.

**⑥ Soát** _(cổng: Minh duyệt)_ —
1. Đọc lại từng màn như người đọc lần đầu: ở đây họ sẽ hỏi gì? Câu hỏi nào còn treo thì trả lời ngay màn đó hoặc màn kế.
2. `npm run verify`, dán kết quả thật. Bước 1–2 có sửa gì → commit, push, `npm run deploy:wait -- --env preview` lại
   để có Preview của commit mới nhất. Rồi mới `npm run smoke -- <URL Preview>`.
3. Ghi sổ `⑥ soát`, commit sổ ngay. Gửi Minh một tin: link bài, kết quả verify + smoke, câu nào Claude tự viết mà
   Minh chưa đọc kỹ, chỗ còn băn khoăn.
4. Chờ Minh "duyệt" / "ok".

**⑦ Lên web** — Minh "ok" một lần → trước hết `git status` phải sạch: sổ còn dơ → commit
`chore: sổ bài — <id bài> …` rồi push nhánh. Sau đó làm như trạm ⑦ của skill `workflow`, thay `task/<slug>` bằng `bai/<id bài>`:
merge `--no-ff` vào `main`, push, `npm run deploy:wait -- --env production`, `npm run smoke -- https://takeiteasy-navy.vercel.app`.
Xanh → trên `main` ghi sổ `⑦ trên web` + ngày + commit merge, chuyển mục bài khỏi "Bài đang làm", commit
`chore: sổ bài — <id bài> đã trên web`, push `main`, xoá nhánh (GitHub trước, rồi máy). Không sửa STATE.

**Push, Preview, merge, smoke** dùng đúng lệnh và cách xử lý lỗi của skill `workflow` (trạm ⑥–⑦, đọc
`.claude/skills/workflow/SKILL.md`): lệnh nào báo lỗi thì dừng, báo Minh nguyên lời nhắn, không chạy lặp.

## Sửa bài đã trên web

Tạo nhánh `bai/<id bài>` mới từ `main`, đổi trạng thái trong bảng bài sang `⑤ Minh sửa` và thêm bài vào "Bài đang làm"
(việc cần sửa + nhật ký), rồi vào thẳng ⑤. Ngày lên web và commit cũ trong bảng giữ nguyên, tới ⑦ mới ghi đè bằng
ngày + commit mới. Sửa đụng tới con số luật → tra lại con số đó như ③ trước, cập nhật file luật gốc và `checkedOn`.
Sau đó đi ⑥ → ⑦ như thường.

## Luật cứng

- Theo đủ 7 quy tắc nội dung thẻ chạm trong `CLAUDE.md` (mục "Thẻ chạm"), không chép lại ở đây.
- Con số luật chỉ lấy từ văn bản gốc, có điều/khoản và câu trích trong file luật gốc.
- Chữ Minh đã viết thì giữ nguyên; muốn đổi phải hỏi Minh trước.
- Không nhảy trạm, không tự chốt thay Minh ở ② và ⑥.
- Câu trên web là giọng nói chuyện: xưng Minh, không câu khẩu hiệu cụt đối nhau, không ẩn dụ phải giải thích; từ mới
  gọi là "khái niệm"; số chẵn, cộng trừ nhẩm được; tên quán, tên món, giá thật; hỏi trước, chạm rồi mới trả lời.
- Trước mỗi lần gửi Minh, đọc lại từng màn và tự hỏi: "tại sao?", "tiền đó đi đâu?", "vậy phải làm gì?".
- Thử trên bản Preview thật, không làm mockup artifact cho từng bài.

| Dấu hiệu sai | Làm đúng |
|---|---|
| Minh đưa ý mà mình viết luôn file bài | Đi ② dàn ý, chờ Minh chốt |
| Lấy con số từ bài báo, trang tư vấn hay trí nhớ | Mở văn bản gốc, trích điều/khoản vào file luật gốc |
| Sửa câu Minh đã viết cho "hay hơn" | Đề xuất trong chat, Minh đồng ý mới sửa |
| Dựng mockup hay gửi ảnh chụp để Minh duyệt chữ | Push nhánh `bai/<id bài>`, gửi link Preview |
| Màn đưa ra con số, mốc hay kết quả mà không nói vì sao | Giải thích ngay ở màn đó hoặc màn kế, không dồn về cuối |
| Viết "Ai cũng nghe. Ít người hiểu." | Nối thành một câu nói chuyện: Ai cũng "biết", nhưng ít người "hiểu" |
| Ghi tiến độ bài vào STATE | Ghi vào sổ bài của chủ đề |
| Bài cần kiểu màn mới nên tự sửa code trình chiếu | Nói Minh, đưa vào backlog theo skill `workflow` |
