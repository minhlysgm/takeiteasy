# "Người thú vị": thư viện + chủ đề ba bậc — spec

- Ngày: 2026-12-22 · Cỡ: L · UI · Nhánh (sau khi duyệt): `task/nguoi-thu-vi-thu-vien`
- Mockup Minh đã chọn: https://claude.ai/artifact/J4PLJhwUHtzWE9ww8CDo8c#play-ThuVien, khung
  **"E · Thư viện + chủ đề Thuế"** (file trong artifact: `project/ThuVien.dc.html`, bài nhúng từ
  `project/TinhHuongThue.dc.html`).
- Các khung A, B, B2 (tờ phiếu lương), C (thế giới), D (điện thoại): **Minh bỏ hẳn** (2026-12-22). Không dựng.
- Spec này thay cho bản nháp `2026-12-22-nguoi-thu-vi-trang-chu-design.md` (hướng B2, đã xoá).

## Mục tiêu & lý do

Minh định hướng sản phẩm thành **Người thú vị**: nơi người ta **chủ động vào tìm hiểu** những khái niệm ai cũng
"biết" nhưng ít người "hiểu" (Thuế, BHXH, Lương hưu… rồi đời sống, sức khoẻ, kiến thức). Web có nhiều chủ đề,
**tìm kiếm được**, và mỗi chủ đề đi **từ dễ tới khó** để học tăng dần. Không chạy theo chuyện "giữ chân".

Thành công là: một người lạ mở trang trên điện thoại, gõ điều họ đang thắc mắc (hoặc chọn một chủ đề), vào được
đúng bài trong hai lần chạm, và học xong thì biết mình đang ở bậc nào của chủ đề đó.

Hỏng dù chạy được: tìm "hoàn thuế" không ra gì; người đọc bị chặn không cho vào bậc mình cần; con số luật sai;
thêm chủ đề thứ hai mà phải sửa lại bố cục.

## Làm hai đợt, mỗi đợt lên web thật một lần

Cả khối là cỡ L. Claude đề nghị chia hai để có bản lên web sớm và mỗi lần soát ít thứ hơn:

- **Đợt 1 — cái khung**: tên mới, thư viện có ô tìm, trang chủ đề có ba bậc. Bài duy nhất mở được là thẻ
  "Tháng này bạn có đóng thuế không?" đang có trên web; ba bài còn lại của Thuế hiện "đang viết".
- **Đợt 2 — ba bài tình huống của Thuế**: trình chơi truyện rẽ nhánh và nội dung bản 3 Minh đã ưng, cắt làm ba bài.
  Đợt này phải đọc văn bản luật gốc trước khi đưa số lên.

Mỗi đợt một nhánh, đi đủ trạm ④ → ⑦. Spec này duyệt một lần cho cả hai; plan viết riêng từng đợt.

## Từ ngữ

| Trên web | Nghĩa | Trong code |
|---|---|---|
| nhóm | "Tiền & công việc" | `Group` |
| chủ đề | Thuế, BHXH… | `Topic` |
| bậc | 1, 2, 3 trong một chủ đề | `Level` |
| bài | một lần ngồi học 1–3 phút | `Lesson` = thẻ chạm (`Card`) hoặc tình huống (`Story`) |
| khái niệm | từ mới gặp trong bài (khấu trừ thuế, quyết toán thuế…) | `terms` |

Ba bậc của mọi chủ đề mang cùng một nghĩa: **1 · Nó là gì** → **2 · Nó đụng tới mình thế nào** →
**3 · Mình tự xử lý được**.

## Đợt 1 — phạm vi

### A. Dữ liệu (`content/topics/`)

- Thêm `Group` (`id`, `title`, danh sách chủ đề theo **thứ tự lộ trình gợi ý**). Bản này một nhóm: Tiền & công việc.
- `Topic` thêm `hook` (câu hỏi chọc), `keywords` (từ để tìm), `terms` (khái niệm sẽ gặp), `levels` (đúng ba bậc);
  **bỏ `nextNote`**. Chủ đề không có bài nào = **đang viết**.
- Mỗi bậc có `lessons`. Mỗi bài có `id`, `title`, `minutes`, `keywords`, và hoặc là nội dung (thẻ chạm / tình huống),
  hoặc cờ "đang viết".
- Năm chủ đề, theo thứ tự lộ trình:

  | id | Tên | Câu hỏi chọc | Trạng thái |
  |---|---|---|---|
  | `thue` | Thuế | Làm thêm 10 triệu, sao về có 9? | có bài |
  | `bhxh` | BHXH | Lương 7 triệu, sao về tài khoản ít hơn? | đang viết |
  | `bhyt` | BHYT | Đi khám, thẻ bảo hiểm trả cho mình bao nhiêu? | đang viết |
  | `luong-huu` | Lương hưu | **30 năm sau bạn nhận được gì?** (chữ Minh) | đang viết |
  | `gross-net` | Gross / Net | Deal lương 20 triệu, là 20 triệu nào? | đang viết |

- Bốn bài của Thuế (số bài cũng là số trong đường dẫn):

  | Bậc | Bài | Tên bài | Đợt 1 |
  |---|---|---|---|
  | 1 | 1 | Tháng này bạn có đóng thuế không? (thẻ ly trà sữa đang có, id `thue-01`) | mở được |
  | 1 | 2 | Thuế là gì, sao tui phải đóng? | đang viết |
  | 2 | 3 | Làm thêm 10 triệu, sao về có 9? | đang viết |
  | 3 | 4 | Cuối năm: uỷ quyền hay tự quyết toán? | đang viết |

### B. Trang chủ = thư viện (`/`)

Một cột, tối đa 440px, như hiện tại. Từ trên xuống (chữ **in đậm** là chữ Minh, giữ nguyên văn):

1. Thanh trên: "Người thú vị", nút đổi nền.
2. Dòng nhỏ: **Ai cũng "biết", nhưng ít người "hiểu"**
3. Tiêu đề (h1): "Hôm nay bạn muốn hiểu chuyện gì?"
4. **Ô tìm**, chữ mờ "gõ: thuế, sao lương bị trừ…", có nút ✕ xoá khi đang có chữ.
5. Hàng "thử gõ:" với ba gợi ý bấm được. Gợi ý nào cũng phải ra ít nhất một bài mở được.
6. Hộp **"Mới vào? Đi theo thứ tự này cho dễ"**: 1 Thuế → 2 BHXH → 3 BHYT → 4 Lương hưu → 5 Gross/Net, và một dòng
   giải thích trong mỗi chủ đề cũng đi từ bậc 1 tới bậc 3, không bắt buộc.
7. Danh sách chủ đề. Mỗi dòng: hình nhỏ, tên nhóm, tên chủ đề, câu hỏi chọc (chữ tay).
   - Chủ đề có bài: viền liền, bấm được → trang chủ đề; có ba ô bậc (ô nào xong thì tô đặc) và "3 bậc · đã hiểu x/3".
   - Chủ đề đang viết: viền đứt, nhãn "đang viết", **không bấm được**.

**Tìm kiếm**

- Tìm ngay trong lúc gõ, chạy trên máy người đọc, không gọi máy chủ.
- Không phân biệt hoa thường; **gõ không dấu cũng ra** ("hoan thue" = "hoàn thuế"); bỏ qua chữ đệm (sao, là, gì,
  thì, có, không, của, tui…). Mọi chữ còn lại đều phải có trong tên + câu hỏi + từ khoá của chủ đề hoặc bài.
- Kết quả gồm **cả chủ đề lẫn từng bài**. Dòng bài ghi "Thuế · bậc 3 · mình tự xử lý được" và bấm là **vào thẳng
  bài**. Bài đang viết vẫn hiện trong kết quả, nhãn "đang viết", không bấm được.
- Khi đang tìm: ẩn hộp "Mới vào?", hiện "N kết quả cho “…”".
- Không ra gì: "Chưa có bài nào khớp." và một dòng gợi ý thử chữ ngắn hơn. (Mockup ghi "Minh ghi câu này lại để viết
  sau nhé" nhưng web chưa có chỗ ghi lại, nên không hứa.)
- Chữ đang tìm nằm trên địa chỉ (`/?q=…`), nhờ vậy vào bài rồi bấm quay lại vẫn còn nguyên kết quả.

### C. Trang chủ đề (`/chu-de/<id>`, mới)

1. Thanh trên: nút ‹ về thư viện, "Người thú vị", nút đổi nền.
2. Dòng nhỏ "Tiền & công việc · chủ đề 1/5", tên chủ đề (h1), câu hỏi chọc (chữ tay).
3. "đã hiểu x/3 bậc".
4. Ba bậc xếp thành thang, nối bằng một vạch đứt. Mỗi bậc: số trong vòng tròn (xong thì thành ✓ nền xanh), nhãn
   "Bậc 1 · Nó là gì", rồi các bài của bậc đó. Mỗi bài: tên, "7 màn · chừng 1 phút", nút **"bắt đầu →"**
   (đã xong: "đọc lại"). Bài đang viết: chữ "đang viết", không có nút.
5. **Không khoá bậc nào.** Bậc chưa xong bậc trước chỉ có dòng nhắc "nên xong bậc 1 trước, nhưng vào luôn cũng được".
6. "Khái niệm sẽ gặp trong chủ đề này": danh sách chữ, không bấm được.
7. "Học tiếp:" chủ đề kế trong lộ trình (kèm "đang viết" nếu chưa có bài).

Chủ đề đang viết không có trang: `/chu-de/bhxh` đưa về `/`.

### D. Bài (`/chu-de/<id>/<số bài>`, đường dẫn giữ nguyên)

- `/chu-de/thue/1` vẫn là thẻ ly trà sữa, nên link cũ và bộ smoke không gãy.
- Thanh trên của bài: "Thuế · bậc 1" (thay "Thuế · thẻ 1"). ✕ và "xong" về **trang chủ đề** (hiện đang về trang chủ).
- Số bài chưa có nội dung (2, 3, 4 ở đợt 1) hoặc không tồn tại → về trang chủ đề.

### E. Tiến độ

- Vẫn dùng `tie:cards-done` (danh sách id bài đã xem tới màn cuối). Người đã xem thẻ 1 trước đây vẫn còn dấu ✓.
- Một **bậc xong** khi mọi bài **đã đăng** của bậc đó đều xong. Bậc chưa có bài nào đăng thì chưa xong.
- `localStorage` bị chặn hoặc hỏng → coi như chưa xem gì, không lỗi.

### F. Đổi tên hiển thị

- Thanh trên trang chủ và trang chủ đề: "takeiteasy" → **"Người thú vị"**.
- Tên tab trang chủ: **"Người thú vị — ai cũng biết, ít người hiểu"**; trang chủ đề: "Thuế — Người thú vị"; bài:
  "<tên bài> — Người thú vị". Mô tả trang: "Những khái niệm ai cũng nghe mà ít người hiểu, giải thích bằng hình vẽ
  và con số thật."
- **Không đổi**: địa chỉ web, tên repo và package, khoá `tie:*`, kệ sách cũ `/sach` và phần đọc tiếng Anh.
- `CLAUDE.md`: thêm tên mới, bảng từ ngữ, cách thêm chủ đề / bậc / bài.

### Giao diện, bàn phím (cả hai đợt)

Chỉ dùng token trong `lib/theme.css`, chạy cả nền sáng và tối; chữ tay dùng font `hand`; hiệu ứng có `motion-reduce`;
không tràn ngang ở 320px; mọi thứ bấm được cao ít nhất 44px (riêng các nút gợi ý nhỏ 36px). Ô tìm có nhãn cho trình
đọc màn hình; dòng đang viết không nhận focus; Tab đi theo đúng thứ tự nhìn thấy.

## Đợt 2 — phạm vi

### G. Trình chơi tình huống (`components/story/`)

Một bài tình huống là một **đồ thị các màn**, không phải dãy thẳng như thẻ chạm:

- **Màn kể**: một hình (vẽ dần) + lời (hiện dần theo nét vẽ), chạm hoặc "tiếp →" sang màn kế. Chạm lúc đang vẽ thì
  hiện đủ ngay; chạm lần nữa mới sang.
- **Màn chọn**: một câu hỏi + 2–3 phương án; mỗi phương án dẫn tới một màn riêng. Không có đáp án "sai bị phạt":
  chọn gì cũng được kể tiếp, chỉ khác lời đáp.
- **Màn trò cuối** (chỉ bài 4): "còn bạn thì sao?" với bốn mức lương 10 / 20 / 40 / 60 triệu.
- "← trước" lùi theo **đúng đường đã đi**. Màn đang xem không nằm trong địa chỉ, không lưu; tới màn cuối thì ghi đã
  xong (như thẻ chạm).
- Có nút "nguồn" mở tấm nguồn (dùng lại `SourceSheet`).
- Hình dùng lại kiểu dữ liệu `Figure` đang có (nét, mảng tô, chữ), thêm đúng những gì 20 hình của mockup cần.

### H. Nội dung ba bài

Lấy **nguyên văn bản 3** trong mockup (chữ Minh đã sửa thì không đụng), cắt như khung E:

| Bài | Đoạn trong bản 3 | Số màn đi qua |
|---|---|---|
| 2 · Thuế là gì, sao tui phải đóng? | từ “Khoan đã. Thuế là gì?” tới "…gọi là thuế thu nhập cá nhân." | 6 |
| 3 · Làm thêm 10 triệu, sao về có 9? | từ "Đây là Minh." tới "Nó giống tiền đặt cọc…", bỏ đoạn "thuế là gì" | 9 |
| 4 · Cuối năm: uỷ quyền hay tự quyết toán? | từ "Hết năm." tới trò cuối | 7–10 tuỳ lối |

Cắt ra thì hở ba chỗ. Claude đề nghị vá như sau, **chờ Minh duyệt từng câu**:

1. **Bài 3, màn "khấu trừ"** đang mở bằng "Vì bắt buộc nên…" (dựa vào màn trước đó, nay nằm ở bài 2). Đề nghị:
   "Thuế là khoản bắt buộc, nên bên trả tiền giữ lại 10%, nộp cho nhà nước trước khi tiền tới tay Minh. Cái này gọi
   là khấu trừ thuế."
2. **Bài 4 mở đầu** cho người vào thẳng từ ô tìm (chưa biết Minh là ai). Thêm một màn trước "Hết năm.":
   "Nhắc lại chút: năm rồi Minh làm thêm một job 10 triệu, khách giữ lại 1 triệu để tạm nộp thuế thay Minh."
3. **Bài 2 và bài 3 không có trò cuối.** Màn cuối là lời kể + nút "xong". Quy tắc "màn cuối là một trò" đổi thành:
   mỗi **chủ đề** có ít nhất một trò áp vào đời người đọc (Thuế có hai: trò ly trà sữa ở bài 1, trò mức lương ở bài 4).

**Minh đã duyệt (2026-12-23):** cả ba câu vá trên, và thêm một chỗ:

4. **Bài 2 mở bằng "Thuế là gì? Sao tui phải đóng?"** — bỏ hai chữ "Khoan đã." (nó nối từ chuyện 9 triệu, nay ở bài 3).
   Claude tự chọn kèm theo: hình của màn này chỉ giữ Minh + dấu "?", bỏ mũi tên "1.000.000đ đi nộp thuế" (cùng lý do).

Quy tắc số 5 trong CLAUDE.md đổi theo câu vá 3. Bài 4 vì có màn nhắc lại nên đi qua 8–11 màn tuỳ lối.

Quy tắc nội dung cho tình huống: mỗi màn một hình, **tối đa 35 tiếng** (bản 3 đã đạt: 27 màn, không màn nào vượt);
được vài câu ngắn trong một màn; tên và giá thật, số chẵn; con số luật nào cũng có nguồn trong tấm nguồn.

### I. Đọc luật gốc trước khi đưa số lên web

Số trong mockup mới tra qua bài tư vấn, **chưa đọc văn bản**. Phải đọc, ghi điều + luật + ngày kiểm vào tấm nguồn.
Chỗ nào lệch thì **báo Minh trước khi sửa câu chữ**:

- Giảm trừ cho bản thân 15,5 triệu/tháng và kỳ tính thuế bắt đầu áp dụng.
- Khấu trừ 10% khi trả tiền cho người không ký hợp đồng lao động (ngưỡng mỗi lần trả).
- Hạn quyết toán: công ty trước hết tháng 3, cá nhân tự làm muộn hơn một tháng.
- Uỷ quyền quyết toán: công ty chỉ tính phần lương; khoản ngoài đã khấu trừ 10% muốn lấy lại phải tự quyết toán.
- Tự quyết toán trên eTax Mobile: có cần tờ chứng từ khấu trừ thuế không, tiền hoàn về tài khoản thế nào.
- Biểu thuế theo bậc, để soát bốn kết quả của trò cuối (10 triệu: hoàn cả 1 triệu · 20: hoàn 500.000đ ·
  40: vừa đủ · 60: nộp thêm 1 triệu).

**Kết quả đọc luật gốc (2026-12-23)** — chi tiết, trích nguyên văn, đường dẫn: `docs/superpowers/specs/2026-12-23-thue-dot-2-luat-goc.md`.
Mọi con số trong bản 3 **khớp** văn bản gốc, không phải sửa câu chữ:

- Giảm trừ bản thân 15,5 triệu/tháng (186 triệu/năm), áp từ kỳ tính thuế 2026 — Luật 109/2025/QH15 Điều 10.1.a, NQ 110/2025/UBTVQH15.
- Khấu trừ 10% khi trả từ 5 triệu/lần cho người không ký HĐLĐ (≥ 3 tháng) — NĐ 253/2026/NĐ-CP Điều 50.2; khoản 10 triệu
  tháng 8/2026 có bị khấu trừ.
- Hạn quyết toán: tổ chức cuối tháng 3, cá nhân tự làm cuối tháng 4 (rơi ngày nghỉ thì lùi) — NĐ 252/2026/NĐ-CP Điều 10.5.
- Uỷ quyền: Minh được uỷ quyền (NĐ 253 Điều 51.2.b); phần đã khấu trừ 10% ở nơi khác "không phải quyết toán" (51.1.b,
  ngưỡng nay là bình quân ≤ 15 triệu/tháng, không còn 10) → muốn hoàn thì tự quyết toán. Câu "công ty chỉ tính lại phần
  lương" là cách nói của truyện, không đặt trong ngoặc như lời luật.
- eTax Mobile điền sẵn số liệu, có mục đính kèm chứng từ, điền tài khoản nhận hoàn (hướng dẫn của ngành Thuế, không phải
  điều luật); hồ sơ chuẩn có bản sao chứng từ khấu trừ (TT 89/2026/TT-BTC Phụ lục I 7.1.c.2) → màn "ba việc" giữ "xin chứng từ".
- Biểu thuế 5 bậc 5/10/20/30/35% (mốc 10/30/60/100 triệu/tháng) — Luật 109 Điều 9.2, áp cả năm 2026 (Điều 29.2).
  Bốn kết quả trò cuối khớp; tính thêm bảo hiểm bắt buộc thì bốn kết quả vẫn y nguyên.
- Claude tự chọn: tấm nguồn của bài 4 ghi rõ trò cuối "chưa tính bảo hiểm, không có người phụ thuộc".

## Ngoài phạm vi (ghi backlog)

- Nút **"♡ lưu"** ở trang chủ đề (mockup có): chưa có trang xem lại thứ đã lưu, bấm vào không dẫn tới đâu.
- **Ghi lại câu tìm không ra** để biết nên viết gì tiếp (cần máy chủ).
- Nhóm thứ hai ("Nhà cửa", chủ đề Tiền cọc) và **nút lọc theo nhóm**: nút lọc tự hiện khi có từ hai nhóm.
- Viết bài cho BHXH, BHYT, Lương hưu, Gross/Net; thẻ 2–5 cũ của Thuế (xem lại có còn cần không).
- Tên miền mới; gỡ phần tiếng Anh; tài khoản người dùng, đồng bộ tiến độ giữa các máy.

## Quyết định Minh đã chốt

- Web là nơi chủ động vào tìm hiểu: nhiều chủ đề, tìm kiếm được, đi từ dễ tới khó (2026-12-22).
- Giữ concept E; bỏ hẳn tờ phiếu lương (B2) và điện thoại (D) (2026-12-22).
- Bước đầu một nhóm, năm chủ đề; chủ đề chưa viết hiện "đang viết", tối đa 5.
- Đổi tên hiển thị sang "Người thú vị", địa chỉ web tính sau.
- Nội dung tình huống Thuế bản 3; nhân vật Minh, lương 7 triệu, job 10 triệu của một chuỗi quán nhậu.

## Claude tự chọn (Minh xem lại khi duyệt)

1. **Chia hai đợt** lên web (khung trước, ba bài tình huống sau).
2. **Thẻ ly trà sữa đang có thành bài 1 của bậc 1**; bậc 1 của Thuế vì vậy có hai bài.
3. Bỏ ba thứ so với mockup E: nút "lưu", câu "Minh ghi câu này lại…", nhóm "Nhà cửa" + nút lọc (lý do ở mục Ngoài
   phạm vi).
4. Level = ba bậc trong mỗi chủ đề + một lộ trình gợi ý giữa các chủ đề, **không khoá**.
5. Bài đang viết vẫn hiện trong kết quả tìm (để người đọc biết sắp có), nhưng không bấm được.
6. Chữ đang tìm nằm trên địa chỉ trang.
7. "Bậc xong" chỉ tính bài đã đăng. Hệ quả: ở đợt 1 xem thẻ ly trà sữa là bậc 1 đã ✓; đợt 2 đăng thêm bài 2 thì
   bậc 1 của người đó quay về chưa xong cho tới khi họ xem bài 2.
8. Câu chữ của Claude: h1 thư viện, tên ba bậc, tên bốn bài, câu hỏi chọc của Thuế / BHXH / BHYT / Gross-Net, hộp
   "Mới vào?", dòng nhắc "nên xong bậc 1 trước…", mô tả trang, ba câu vá ở mục H.

## Tiêu chí nghiệm thu — đợt 1

Mỗi tiêu chí một test (e2e trong `e2e/home*.spec.ts`, `e2e/topic*.spec.ts`; dữ liệu và tìm kiếm trong `tests/`).

1. Khi mở `/` thì tab tên "Người thú vị — ai cũng biết, ít người hiểu", thanh trên ghi "Người thú vị", thấy đúng
   nguyên văn dòng nhỏ và h1, và có năm chủ đề theo thứ tự Thuế, BHXH, BHYT, Lương hưu, Gross / Net.
2. Khi mới vào thì dòng Thuế là link tới `/chu-de/thue` và ghi "3 bậc · đã hiểu 0/3"; bốn dòng còn lại có nhãn
   "đang viết", không phải link, không nhận focus.
3. Khi gõ "thuế" vào ô tìm thì thấy "N kết quả", có dòng chủ đề Thuế và các dòng bài của Thuế; hộp "Mới vào?" ẩn đi.
4. Khi gõ "thue" (không dấu) hoặc "THUẾ" thì ra đúng các kết quả như gõ "thuế".
5. Khi gõ "sao lương bị trừ" thì ra BHXH và Gross / Net (nhãn "đang viết", không bấm được).
6. Khi bấm một kết quả là bài mở được thì vào thẳng `/chu-de/thue/1`; bấm quay lại của trình duyệt thì ô tìm còn
   nguyên chữ và kết quả.
7. Khi gõ một câu không khớp gì thì thấy "Chưa có bài nào khớp."; bấm ✕ thì ô tìm trống, danh sách và hộp
   "Mới vào?" hiện lại, focus nằm trong ô tìm.
8. Khi bấm từng gợi ý ở hàng "thử gõ" thì ô tìm nhận đúng chữ đó và có ít nhất một kết quả.
9. Khi mở `/chu-de/thue` thì thấy "Tiền & công việc · chủ đề 1/5", h1 "Thuế", "đã hiểu 0/3 bậc", ba bậc đúng nhãn;
   bài 1 có nút "bắt đầu →" tới `/chu-de/thue/1`; ba bài kia ghi "đang viết", không có nút.
10. Khi xem thẻ 1 tới màn cuối rồi bấm "xong" thì về `/chu-de/thue`; bài 1 ghi "đọc lại", số bậc 1 thành ✓, trang
    ghi "đã hiểu 1/3 bậc"; về thư viện thì dòng Thuế ghi "đã hiểu 1/3" và có một ô tô đặc.
11. Dữ liệu (unit): một bậc xong khi mọi bài **đã đăng** của bậc đó nằm trong `tie:cards-done`; bài đang viết không
    tính; bậc chưa có bài nào đăng thì chưa xong.
12. Khi bậc 2 chưa xong bậc 1 thì có dòng nhắc "nên xong bậc 1 trước, nhưng vào luôn cũng được" và nút của bậc 2
    (nếu có bài) vẫn bấm được.
13. Khi mở `/chu-de/bhxh`, `/chu-de/khong-co` thì về `/`; mở `/chu-de/thue/2` (đang viết), `/chu-de/thue/9` thì về
    `/chu-de/thue`.
14. Khi `localStorage` bị chặn hoặc chứa giá trị hỏng thì cả hai trang vẫn hiện đủ, ghi 0/3, không lỗi console.
15. Khi xem ở rộng 320px thì cả hai trang không có thanh cuộn ngang, không chữ nào bị cắt.
16. Dữ liệu (unit): mỗi chủ đề có đúng ba bậc; id chủ đề, id bài không trùng; số chủ đề đang viết ≤ 5; mọi gợi ý
    "thử gõ" ra ít nhất một bài mở được; hàm tìm bỏ dấu, bỏ chữ đệm đúng như mục B.
17. Bộ smoke chạy xanh theo đường mới: trang chủ → Thuế → bài 1 → màn cuối → "xong" → thấy ✓ ở trang chủ đề.

## Tiêu chí nghiệm thu — đợt 2

18. Khi mở `/chu-de/thue/2`, `/3`, `/4` thì vào đúng bài, màn đầu đúng nguyên văn bản 3 đã vá (bài 2: "Thuế là gì?
    Sao tui phải đóng?"; bài 4: màn nhắc lại).
19. Khi chạm lúc hình đang vẽ thì hình và lời hiện đủ ngay và **chưa** sang màn; chạm lần nữa mới sang.
20. Khi tới màn chọn thì không có nút "tiếp"; bấm một phương án thì sang đúng màn của phương án đó.
21. Khi bấm "← trước" sau một màn chọn thì về lại màn chọn; ở màn đầu thì nút "← trước" không bấm được.
22. Bài 4: đi lối "uỷ quyền" kết ở "…Minh phải tự quyết toán."; lối "tự làm" kết ở "+1.000.000đ"; lối "Tự làm có
    khó không chị?" quay lại câu hỏi với hai phương án. Cả ba lối đều tới trò cuối.
23. Trò cuối: bấm từng mức lương 10 / 20 / 40 / 60 thì kết quả đổi đúng theo bảng ở mục I.
24. Khi xong cả bốn bài thì trang chủ đề ghi "đã hiểu 3/3 bậc", cả ba số bậc thành ✓, thư viện tô đặc ba ô.
25. Khi bấm "nguồn" trong bài tình huống thì tấm nguồn mở, có dòng nguồn và ngày kiểm lại; Esc đóng, focus về nút.
26. Dữ liệu (unit): mọi màn ≤ 35 tiếng; mọi phương án và mọi "màn kế" trỏ tới màn có thật; từ màn đầu đi lối nào
    cũng tới được màn cuối; không có màn mồ côi; mọi chữ trong hình cỡ ≥ 20 và không chạm nét; mỗi bài có ≥ 1 nguồn
    và ngày kiểm lại.
27. Khi bật "giảm chuyển động" thì hình và lời hiện đủ ngay, không vẽ dần.
28. Bộ smoke có thêm một lượt đi hết bài 4 theo lối "tự làm".

Ngoài test: `npm run ui:snap` chụp thư viện, trang chủ đề, một màn kể, một màn chọn, trò cuối × điện thoại/máy tính
× sáng/tối để soi ở trạm ⑥.
