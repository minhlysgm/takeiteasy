# Thẻ chạm + thẻ 1 chủ đề Thuế — spec

- Ngày: 2026-12-18 · Cỡ: L · UI · Nhánh (sau khi duyệt): `task/the-cham-thue`
- Bản bấm thử Minh đã duyệt: https://claude.ai/artifact/6yDDdJWLa5WpCEcrbMph5J (hàng "Thẻ 1 đang chọn: trường công lập")
- Bảy màn đặt cạnh nhau, nguồn toạ độ hình, câu chữ và chuyển động: `2026-12-18-the-cham-thue-mockup.html` (cùng thư mục).
  Người dựng chỉ cần file này, không cần mở artifact.

## Mục tiêu & lý do

takeiteasy chuyển hướng: thôi dạy tiếng Anh qua sách, thành nơi học **kiến thức đời sống mà trường ít dạy**,
bằng tiếng Việt. Chủ đề đầu là **Thuế**. Người đọc phải **hiểu bản chất**, không phải đọc lý thuyết.

Bản nháp đầu nhiều chữ, Minh thấy "chán và ngán". Kiểu Minh chọn là **thẻ chạm**: mỗi lần chạm ra **một hình +
một câu ngắn**, ví dụ có tên quán, tên món, giá thật, số chẵn; cuối thẻ là một trò nhỏ để người đọc áp kiến thức
vào chính ngày hôm nay của họ.

Bản đầu lên web thật chỉ cần **khung thẻ chạm + thẻ 1** ("Tháng này bạn có đóng thuế không?"). Thành công là:
một người chưa từng nghĩ về thuế, bấm hết 7 màn trong khoảng một phút, tự nói lại được "mua gì cũng có thuế nằm
trong giá, tiền đó vào quỹ chung, quỹ chung trả cho trường công".

Hỏng dù chạy được: một màn có nhiều hơn một ý hoặc phải cuộn mới đọc hết; con số sai luật; thêm thẻ 2 mà phải
viết lại khung.

## Phạm vi

### A. Trang chủ mới (`/`)

Thay kệ sách bằng trang chủ đề. Một cột, tối đa ~440px, giữa màn hình.

- Thanh trên: chữ "takeiteasy", nút đổi nền sáng/tối.
- Tiêu đề: **Những thứ ai cũng cần mà trường ít dạy**. Dòng phụ: "Mỗi thẻ vài lần chạm, có hình vẽ, có con số thật."
- Chủ đề **Thuế**, bên trong là ô thẻ 1 (bấm cả ô): câu hỏi của thẻ "Tháng này bạn có đóng thuế không?",
  dòng nhỏ "7 lần chạm · khoảng 1 phút", nút "bắt đầu →". Đã xem hết thẻ thì dòng nhỏ thêm "đã xem ✓" và nút
  thành "xem lại →".
- Dưới ô: "Thẻ tiếp theo của chủ đề Thuế đang viết."
- **Không** liệt kê chủ đề chưa viết (xem mục Claude tự chọn).
- Tên trang (tab trình duyệt): "takeiteasy — những thứ trường ít dạy"; mô tả: "Kiến thức đời sống qua thẻ có
  hình vẽ, mỗi lần chạm một ý."

### B. Khung thẻ chạm (`/chu-de/<chủ đề>/<số thẻ>`, bản đầu chỉ có `/chu-de/thue/1`)

Bố cục từ trên xuống, cao đúng một màn hình (thanh trên và thanh dưới đứng yên, phần giữa cuộn nếu màn quá thấp):

1. **Thanh trên** (48px): nút ✕ "về trang chủ" · chữ "Thuế · thẻ 1" · nút "đổi nền sáng tối".
2. **Vạch tiến độ**: mỗi màn một vạch (thẻ 1 có 7); vạch của các màn đã tới thì tô màu nhấn.
3. **Câu hỏi của thẻ**: sáng ở màn 1, mờ đi từ màn 2, ẩn ở màn trò chơi.
4. **Một màn**: hình (khung 360×350, có mô tả cho trình đọc màn hình) rồi một câu chữ to (22px trên điện thoại).
5. **Thanh dưới** (64px): "← trước" · "nguồn" · "tiếp →".

Hành vi:

- **Chạm hoặc bấm bất kỳ đâu trong phần giữa** → sang màn kế. Nút "tiếp →" làm y vậy. Không bắt chờ hình vẽ xong.
- "← trước" → lùi một màn; ở màn 1 thì về trang chủ.
- Phím: `→` tiếp, `←` lùi, `Esc` đóng tấm nguồn. (Không gán Space/Enter riêng: lớp chạm đã là một nút.)
- Sang màn mới: phần giữa cuộn về đầu; trình đọc màn hình đọc câu mới (`aria-live="polite"`).
- **Màn trò chơi** (màn cuối): chạm là để chọn món nên **tắt** chạm-để-đi-tiếp và phím `→`; nút phải ghi "xong".
  Bấm "xong" → về trang chủ.
- **Hình hiện dần**, cả màn xong trong khoảng 2,5 giây. Bốn kiểu chuyển động, đúng như file mockup:
  - nét vẽ chạy từ đầu tới cuối nét (0,7 giây mỗi nét, các nét lệch nhau theo thứ tự vẽ);
  - chữ trong hình, mảng tô và câu bên dưới mờ dần vào (0,4 giây);
  - màn 2: nhãn "5.000đ" trượt ra từ phía ly (từ lệch trái 80, xuống 22 về chỗ của nó, 0,7 giây), lớp xanh trên
    ly thì hiện tại chỗ;
  - màn 6: đồng xu rơi thẳng từ trên xuống vào hũ (từ cao hơn 120 về chỗ, 0,7 giây). Màn 7: đồng xu rơi thẳng
    từ cao hơn 70 vào hũ trong 0,45 giây khi chọn món, bỏ chọn thì mờ đi.

  Ổ khoá màn 3 chỉ là nét vẽ thường, không có chuyển động riêng. Máy đặt "giảm chuyển động" thì mọi thứ hiện đủ
  ngay, đồng xu không rơi.
- **Tấm "nguồn"**: trượt lên từ đáy (từ 900px trở lên là tấm bên phải rộng 460px), nền sau mờ đi. Đóng bằng ✕,
  bấm nền mờ, hoặc `Esc`. Đang mở thì chạm không sang màn. Mở thì focus vào tấm, đóng thì trả focus về nút "nguồn".
- Màn đang xem **không** nằm trong đường dẫn: tải lại trang là về màn 1; nút lùi của trình duyệt là rời thẻ.
- Đường dẫn không có thật (`/chu-de/abc/1`, `/chu-de/thue/9`, `/chu-de/thue/x`) → chuyển về `/`.
- Màn rộng: vẫn một cột ~440px ở giữa, không chia hai cột.

Ghi nhớ trên máy người đọc: chỉ một thứ, danh sách thẻ đã xem hết (`tie:cards-done`), ghi **ngay khi tới màn
cuối** (rời thẻ bằng "xong", ✕ hay "← trước" đều đã tính là xem).
Không nhớ màn đang xem dở, không nhớ món đã chọn trong trò chơi. `localStorage` bị chặn thì mọi thứ vẫn chạy,
chỉ mất dấu "đã xem".

### C. Thẻ 1: "Tháng này bạn có đóng thuế không?"

Câu chữ dưới đây là **nguyên văn đã duyệt**, không sửa khi dựng. Hình lấy đúng toạ độ trong file mockup.

| Màn | Hình | Câu |
|---|---|---|
| 1 | Ly trà sữa, nhãn "size S", "55.000đ" | Chiều nay bạn vừa order 1 ly trà sữa trân châu hoàng kim ở KOI Thé, giá 55.000đ. |
| 2 | Cùng ly đó, một lớp xanh ở miệng ly (đúng tỷ lệ 5/55) có nhãn "thuế 5.000đ" trượt ra; "quán giữ 50.000đ" | Quán giữ 50.000đ. 5.000đ còn lại, quán đóng thuế cho nhà nước. |
| 3 | Tờ hoá đơn: trà sữa 50.000đ · thuế 5.000đ (dòng tô xanh, bên cạnh có ổ khoá) · bạn trả 55.000đ | Thuế là khoản bắt buộc theo luật. Hầu hết khi mua bất cứ thứ gì, bạn cũng đã "đóng thuế" rồi đó, chỉ là trước giờ chưa ai nói cho bạn biết thôi. |
| 4 | "bạn" hồi nhỏ đeo cặp đi tới "trường công lập"; "học phí: 0đ" | Hồi tiểu học, bạn học trường công lập, ba mẹ không phải đóng học phí. Bạn có thắc mắc tại sao không? |
| 5 | Hũ "quỹ chung" chia ba mũi tên: "xây trường", "bàn ghế", "lương thầy cô" | Vì đã có "quỹ chung" của nhà nước trả: xây trường, mua bàn ghế, lương thầy cô. Bạn nghĩ quỹ đó lấy tiền ở đâu ra? |
| 6 | "ly trà sữa" → "5.000đ" → đồng xu rơi vào "quỹ chung" → "trường" (có một viên gạch xanh) | Phần lớn là từ thuế, trong đó có 5.000đ từ ly trà sữa của bạn. Bạn đã "âm thầm đóng thuế" từ lâu rồi đó. *(chữ màu nhấn, đậm)* |
| 7 | Trò "Hôm nay bạn mua gì?" | xem dưới |

**Màn 7, trò "Hôm nay bạn mua gì?"**

- Tiêu đề "Hôm nay bạn mua gì?"; dòng dẫn "Chạm vào món bạn đã mua, coi bao nhiêu tiền thuế rơi vào quỹ chung."
- Bốn ô, lưới 2×2, mỗi ô là nút bật/tắt (`aria-pressed`):

  | Món | Giá | Thuế trong giá |
  |---|---|---|
  | Ly cà phê ở chuỗi lớn | 33.000đ | 3.000đ |
  | Cuốc xe công nghệ | 44.000đ | 4.000đ |
  | Bữa trưa ở cửa hàng tiện lợi | 55.000đ | 5.000đ |
  | Bó rau ngoài chợ | 20.000đ | 0đ |

- Chọn một ô: ô đổi viền (xanh nếu có thuế, vàng nếu 0đ), hiện "thuế 3.000đ" trong ô; món có thuế thì một đồng
  xu xanh rơi vào hũ "quỹ chung". Bỏ chọn thì mọi thứ lùi lại. (Viền "vàng" = token `--ink`.)
- Ô tổng cạnh hũ: "hôm nay bạn đã âm thầm đóng" + số to (lúc đầu "0đ"). Tổng > 0 thì thêm dòng
  "Ngày nào cũng vậy thì một năm là {tổng × 365}." (đủ ba món có thuế: 12.000đ → 4.380.000đ.)
- Đang chọn bó rau thì hiện: "Bó rau không có thuế, vì người trồng hay người bán nhỏ không phải nộp. Đó là lý
  do lúc nãy ghi "hầu hết"."

**Tấm "nguồn"**, tiêu đề "Số và luật lấy ở đâu?", các dòng:

1. 55.000đ = 50.000đ tiền trà sữa + 5.000đ thuế 10%.
2. Giá: KOI Thé, size S, theo bảng giá trên trang AEON MALL Tân Phú Celadon. Mỗi quán có thể khác.
3. Thuế 10%: Điều 9, Luật Thuế giá trị gia tăng 48/2024/QH15. Tới hết 31/12/2026 đang được giảm còn 8% (Nghị quyết 204/2025/QH15).
4. Thuế là khoản bắt buộc: Điều 4, Luật Quản lý thuế 108/2025/QH15.
5. Vài thứ không có thuế này: rau, cá do người nuôi trồng tự bán; khám chữa bệnh; học phí (Điều 5, Luật 48/2024/QH15).
6. Màn cuối: cà phê, xe công nghệ, bữa trưa tính thuế 10%. Rau do người trồng tự bán, hoặc người bán có doanh
   thu từ 500 triệu một năm trở xuống, thì không chịu thuế này (Điều 5, Luật 48/2024/QH15).
7. Tiểu học công lập không thu học phí: Điều 99, Luật Giáo dục 2019. Từ năm học 2025-2026 miễn cho cả mầm non
   tới lớp 12: Nghị quyết 217/2025/QH15.
8. Kiểm lại: 18/12/2026.

Đây là bộ dòng nguồn dùng để dựng và chạy trên Preview. Dòng 3 và dòng 8 có thể đổi ở "Cổng nội dung" trước khi
lên Production; vì vậy test tấm nguồn so với **dữ liệu của thẻ** (đủ số dòng, đúng từng dòng, có dòng "Kiểm
lại"), không gõ cứng câu chữ trong test.

### D. Dữ liệu & code

- **Thẻ là dữ liệu, không phải code giao diện.** Mỗi thẻ một file trong `content/topics/<chủ đề>/`, khai báo:
  câu hỏi, danh sách màn, mức thuế đang dùng (`10`), các dòng nguồn, ngày kiểm lại. Hai kiểu màn:
  - màn **"hình + câu"**: mô tả hình (alt) + danh sách nét/mảng tô/chữ + câu + cờ "nhấn" (màn 6); mỗi phần
    của hình có thời điểm xuất hiện và một trong các kiểu chuyển động ở mục B;
  - màn **"chọn món"**: tiêu đề, dòng dẫn, danh sách món (tên, giá, thuế, lời giải thích nếu thuế = 0), mẫu câu tổng.
- Hình: khung cố định `0 0 360 350`; mỗi phần chỉ được chọn một trong ba màu **nét thường / nhấn / thuế** (ứng
  với token `--text`, `--ink`, `--accent`; `--ink` là vàng ở nền tối, cam nâu ở nền sáng); chữ trong hình dùng
  font tay `--font-hand`. Không có mã màu trong file nội dung.
- File mockup gõ cứng mã màu của bản bấm thử, lệch nhẹ so với `lib/theme.css` (ví dụ màu chữ mờ, màu đường kẻ).
  Khi dựng, **token trong `lib/theme.css` thắng**; không thêm, không sửa token.
- Một bộ vẽ chung đọc dữ liệu đó (`components/card/`), một khung thẻ chung, một màn chọn món chung. Thêm thẻ 2
  = thêm một file dữ liệu, không sửa khung.
- Trang chủ đọc danh sách chủ đề/thẻ từ cùng nguồn dữ liệu (`lib/topics.ts`).
- Màu chỉ dùng token trong `lib/theme.css`; chạy ở cả nền sáng và tối; mọi chuyển động có `motion-reduce`.
- Vùng bấm tối thiểu 44×44px.

### E. Phần đọc sách tiếng Anh: dời chỗ, chưa gỡ

- Kệ sách chuyển từ `/` sang **`/sach`**, giữ nguyên giao diện và hành vi. Trang chủ mới **không** dẫn tới đó.
- Màn đọc `/read/...` giữ nguyên; chỗ nào đang chuyển về `/` khi sách/chương sai thì chuyển về `/sach`.
- Test đang đi qua `/` để vào kệ sách (5 file trong `e2e/`: `shelf.mobile`, `reader`, `focus-ring`, `sketch-ssr`,
  `dev-indicator`; 2 kịch bản trong `e2e/smoke/reader.smoke.ts`: "kệ sách mở được" và "không có lỗi đỏ qua kệ
  sách…") đổi sang `/sach`. Không đổi gì khác trong các test đó.
- `npm run ui:snap` chụp thêm trang chủ mới, thẻ 1 (màn 1, màn 6, màn 7 đã chọn đủ món) và `/sach`. Màn không có
  đường dẫn riêng nên script phải được thêm bước bấm để tới màn cần chụp.

### F. Kiểm tự động cho nội dung thẻ (chạy trên **mọi** thẻ có trong dữ liệu)

- Chữ trong hình cách mọi nét ≥ 6 đơn vị, nằm trong khung, không đè chữ khác (đo trong trình duyệt thật, như
  công cụ soát thẻ sách đang làm).
- Mỗi câu của màn "hình + câu" ≤ 35 tiếng (màn dài nhất hiện nay: 33).
- Số học: món có thuế thì `thuế = giá × mức / (100 + mức)` ra số nguyên chẵn nghìn; món 0đ phải có lời giải thích.
- Thẻ nào cũng có ít nhất một dòng nguồn và ngày kiểm lại.

### G. Giấy tờ

- `CLAUDE.md`: thêm mục ngắn "Thẻ chạm" (đường dẫn, chỗ để nội dung, quy tắc nội dung dưới đây), sửa dòng mô
  tả `/`, sửa số kịch bản smoke. Phần mô tả đọc sách giữ tới khi gỡ.
- **Quy tắc nội dung thẻ chạm** (ghi vào `CLAUDE.md`):
  1. Mỗi màn một hình + một câu, tối đa 35 tiếng. Một màn một ý.
  2. Ví dụ có tên quán/tên món/giá thật; số chẵn để cộng trừ nhẩm được.
  3. Khái niệm mới phải trả lời: là gì, có bắt buộc không, tiền đi đâu.
  4. Câu hỏi đặt ở cuối màn trước, chạm rồi mới có câu trả lời.
  5. Màn cuối là một trò áp vào đời người đọc, không phải câu hỏi bốn đáp án.
  6. Con số luật nào cũng có dòng nguồn (điều, luật) và ngày kiểm lại; nguồn nằm trong tấm "nguồn", không nằm
     trong câu chính.
  7. Tên thương hiệu chỉ dùng để gọi tên món và giá công khai; không dùng logo, không vẽ nhái nhận diện.
- Smoke thêm 2 kịch bản: (1) trang chủ → thẻ 1 → chạm tới màn 7 → chọn ba món có thuế thấy "12.000đ" → "xong" →
  trang chủ ghi "đã xem"; (2) cả lượt đó không có lỗi đỏ trong console. Tổng 11.

## Ngoài phạm vi

- Thẻ 2–5 của chủ đề Thuế (bản nháp trong artifact còn kiểu nhiều chữ, chưa đối chiếu luật) và mọi chủ đề khác.
- Gỡ phần đọc sách tiếng Anh (màn đọc, tra nghĩa, giọng đọc, skill `bien-tap`, công cụ sổ thẻ): task riêng sau.
- Các kiểu ôn khác (xếp lại đường đi của đồng tiền, điền câu "kể lại cho đứa em").
- Chia sẻ, tài khoản, thống kê người xem, bình luận.
- Nhớ màn đang xem dở; đường dẫn riêng cho từng màn.
- Công cụ biên tập/soát thẻ kiểu `npm run content` cho thẻ chạm (bản đầu dùng test ở mục F).

## Các cách đã cân nhắc

**1. Viết thẳng từng màn thành code giao diện** (chép SVG từ bản bấm thử vào component). Nhanh nhất cho thẻ 1.
Nhưng thẻ nào về sau cũng là một lần viết code; màu và khoảng cách chữ/nét không kiểm chung được; câu chữ nằm lẫn
trong code nên Minh góp ý câu nào cũng phải sửa component.

**2. Dùng lại bộ hình "vẽ trước" của màn đọc sách** (`Sketch` + `PassageSketch`: bút chì chạy, nét rung). Có sẵn
công cụ soát. Nhưng bộ đó thiết kế cho "chờ vẽ xong rồi mới hiện chữ" (5–10 giây mỗi hình), trái với nhịp "chạm
là ra"; thiếu mảng tô, đồng xu rơi, lớp thuế trượt ra; khung 520×340 khác khung đã duyệt; và sẽ buộc thẻ mới vào
đoạn code sắp gỡ.

**3. Thẻ là dữ liệu + một bộ vẽ nhẹ viết mới** (đã chọn). Tốn hơn cách 1 lúc đầu (phải định dạng dữ liệu, bộ
vẽ), đổi lại: thẻ 2 trở đi chỉ thêm file nội dung; kiểm chữ/nét, số tiếng, số học thuế chạy chung cho mọi thẻ;
câu chữ nằm một chỗ dễ sửa; không dính gì tới phần sắp gỡ.

Minh giao phần "làm thế nào" cho Claude; Claude chọn cách 3.

## Quyết định đã chốt

**Minh chốt** (2026-12-17 → 18):

- Bỏ dạy tiếng Anh; nội dung tiếng Việt; chủ đề đầu là Thuế; bản đầu chỉ cần thẻ 1.
- Kiểu thẻ chạm: mỗi chạm một hình + một câu ngắn.
- Ví dụ có tên quán, tên món, giá; số chẵn: 55.000đ = 50.000đ + 5.000đ.
- Câu màn 1 ("Chiều nay bạn vừa order 1 ly…") và màn 3 ("Thuế là khoản bắt buộc theo luật. Hầu hết khi mua bất
  cứ thứ gì…") theo đúng chữ Minh.
- Ví dụ trường công lập cho màn 4–6, theo lối hỏi rồi trả lời; chấp nhận nội dung có thể gây tranh luận.
- Màn cuối là trò "Hôm nay bạn mua gì?" ("đủ wow").

**Claude tự chọn, Minh soát khi duyệt:**

1. Trang chủ mới thay kệ sách; kệ sách dời sang `/sach`, không có lối vào từ trang chủ. *Vì: đã bỏ tiếng Anh,
   nhưng gỡ hẳn là việc lớn nên để task sau; dời chỗ thì test cũ gần như không đổi.*
2. Trang chủ **không** hiện ba chủ đề "sắp viết" (Bảo hiểm xã hội, Nợ thẻ tín dụng, Hợp đồng thuê nhà) như trong
   bản bấm thử. *Vì: ba cái đó Claude tự nghĩ, Minh chưa chọn; không hứa thứ chưa quyết.* Chỉ ghi "Thẻ tiếp
   theo của chủ đề Thuế đang viết."
3. Tên chủ đề trên trang chủ là "Thuế" (bản bấm thử ghi "Thuế trên lương của bạn", không khớp thẻ 1).
4. Nút cuối thẻ ghi "xong" và về trang chủ (bản bấm thử ghi "thẻ 2 →" vì có thẻ 2 nháp).
5. Đường dẫn `/chu-de/thue/1`; màn đang xem không nằm trong đường dẫn; không nhớ màn dở. *Vì: thẻ chỉ 7 chạm.*
6. Màn rộng vẫn một cột hẹp ở giữa.
7. Bỏ chữ "(mẫu)" ở dòng "Kiểm lại", ghi ngày kiểm thật.
8. Giới hạn 35 tiếng mỗi màn (đặt theo màn dài nhất Minh đã duyệt).
9. Thêm quy tắc về tên thương hiệu (mục G, số 7).

## Cổng nội dung & rủi ro

- **Mức thuế 8% hay 10%.** Thẻ tính 10% (mức trong luật). Tới hết 31/12/2026 trà sữa, cà phê… đang được giảm
  còn 8% (Nghị quyết 204/2025/QH15); tới lần tra 14/12/2026 chưa có văn bản gia hạn. Nghĩa là **nếu lên
  Production trước 01/01/2027, ly 55.000đ thật ra chỉ có khoảng 4.074đ thuế**, không phải 5.000đ.
  Trước khi merge ở trạm ⑦, Claude tra lại văn bản và báo Minh một trong ba trường hợp:
  - đã sang 2027, không gia hạn → lên như đã duyệt, bỏ câu "Tới hết 31/12/2026 đang được giảm còn 8%…" khỏi
    dòng nguồn 3;
  - còn trong 2026 → Minh chọn: chờ tới 01/01/2027, hoặc lên ngay và giữ nguyên dòng nguồn 3;
  - 8% được gia hạn → đổi bộ số trước khi lên (ví dụ đã có sẵn: trà sữa mật ong size S 54.000đ = 50.000đ +
    4.000đ; các món màn 7 chọn lại cho chẵn). Đây là đổi **câu chữ đã duyệt** nên Minh duyệt lại.
  Lần tra nào cũng cập nhật ngày ở dòng "Kiểm lại". Nhờ thẻ là dữ liệu và có test số học (mục F), đổi bộ số
  không đụng code.
- **Giá KOI Thé** lấy từ một trang trung tâm thương mại, có thể đổi; dòng nguồn đã ghi "mỗi quán có thể khác".
  Chưa ai nhìn hoá đơn KOI thật để chắc giá niêm yết đã gồm thuế (bán lẻ ở Việt Nam thường là vậy).
- **Nêu tên thương hiệu thật** trong ví dụ: chỉ nói giá công khai và điều luật áp cho mọi doanh nghiệp, không
  nhận xét về quán.
- **Câu "Phần lớn là từ thuế"**: đúng với ngân sách nói chung; không khẳng định từng trường. Minh đã chấp nhận
  nội dung có thể gây tranh luận.
- **Chưa thử trên điện thoại thật**; bản bấm thử mới kiểm trong trình duyệt máy tính ở khổ 390×844. Minh bấm thử
  bản Preview trên điện thoại ở trạm ⑥.

## Tiêu chí nghiệm thu (mỗi dòng → một test)

Trang chủ
1. Khi mở `/` thì thấy tiêu đề "Những thứ ai cũng cần mà trường ít dạy", chủ đề "Thuế" và ô thẻ "Tháng này bạn có
   đóng thuế không?" với nút "bắt đầu →"; không thấy kệ sách, không thấy chữ "sắp viết".
2. Khi bấm ô thẻ thì sang `/chu-de/thue/1`, thấy màn 1.
3. Khi đã tới màn cuối rồi về `/` (bằng "xong" hoặc ✕) thì ô thẻ ghi "đã xem ✓" và nút "xem lại →"; tải lại trang
   vẫn vậy. Khi mới xem tới màn 6 rồi thoát thì ô thẻ vẫn ghi "bắt đầu →".
4. Khi mở `/` ở khổ 320px thì không tràn ngang.

Khung thẻ
5. Khi mở `/chu-de/thue/1` thì thấy câu màn 1, hình có mô tả "Ly trà sữa…", 7 vạch tiến độ với 1 vạch tô.
6. Khi chạm vào phần giữa 5 lần thì lần lượt thấy đúng nguyên văn câu màn 2 → 6, số vạch tô tăng theo.
7. Khi bấm "tiếp →" thì kết quả như chạm; khi nhấn phím `→` / `←` thì tới / lùi một màn.
8. Khi bấm "← trước" ở màn 3 thì về màn 2; ở màn 1 thì về `/`.
9. Khi bấm ✕ thì về `/`.
10. Khi ở màn 2 trở đi thì câu hỏi của thẻ mờ đi; ở màn 7 thì không còn.
11. Khi bấm nút đổi nền thì nền đổi, tải lại trang vẫn giữ; mọi màn đọc được ở cả hai nền.
12. Khi máy đặt "giảm chuyển động" thì hình và câu hiện đủ ngay, không có gì chạy.
13. Khi mở từng màn ở khổ 390×844 thì không màn nào phải cuộn dọc, không tràn ngang; ở khổ 320px không tràn ngang.
    (Bản bấm thử vừa ở khổ này, màn 3 chật nhất: kiểm trong trình duyệt thật ngay từ đầu; nếu tràn thì co
    khoảng trống hoặc hình, không cắt chữ, không giảm cỡ câu dưới 20px.)
14. Khi mở `/chu-de/abc/1`, `/chu-de/thue/9`, `/chu-de/thue/x` thì được chuyển về `/`.

Màn trò chơi
15. Khi tới màn 7 thì thấy "Hôm nay bạn mua gì?", bốn ô chưa chọn, tổng "0đ", nút phải ghi "xong"; chạm vào
    chỗ trống không rời màn.
16. Khi chọn lần lượt cà phê, xe, bữa trưa thì tổng là 3.000đ → 7.000đ → 12.000đ, mỗi ô hiện "thuế …",
    hũ có thêm một đồng xu mỗi lần, và hiện "Ngày nào cũng vậy thì một năm là 4.380.000đ."
17. Khi chọn bó rau thì tổng không đổi, ô hiện "thuế 0đ", hiện câu "Bó rau không có thuế…", hũ không thêm xu.
18. Khi bỏ chọn cà phê thì tổng còn 9.000đ, dòng một năm thành 3.285.000đ, ô có `aria-pressed="false"`.
19. Khi bấm "← trước" ở màn 7 thì về màn 6; khi quay lại màn 7 thì các ô về trạng thái chưa chọn.

Nguồn
20. Khi bấm "nguồn" thì hiện tấm "Số và luật lấy ở đâu?" với đủ các dòng nguồn trong dữ liệu của thẻ và dòng
    "Kiểm lại: …"; chạm lúc này không sang màn.
21. Khi bấm ✕, bấm nền mờ, hoặc nhấn `Esc` thì tấm đóng và focus về nút "nguồn".

Nội dung (mọi thẻ)
22. Khi đo từng hình thì mọi chữ cách nét ≥ 6 đơn vị, nằm trong khung, không đè nhau.
23. Khi đếm thì không câu nào quá 35 tiếng; mọi món có thuế thoả `thuế = giá × mức / (100 + mức)`.

Phần cũ
24. Khi mở `/sach` thì thấy kệ sách như trước; các test màn đọc cũ vẫn xanh.
25. Khi mở `/read/khong-co/ch01/1` thì được chuyển về `/sach`.

Chung
26. `npm run verify` xanh; smoke Preview và Production xanh với 11 kịch bản.

## Để lại cho người dựng

- Hình dạng chính xác của kiểu dữ liệu thẻ/hình, tên file, tên component.
- Thời điểm xuất hiện của từng nét (miễn đúng thứ tự vẽ và cả màn xong trong ~2,5 giây).
- Cách đo "chữ cách nét" (dùng lại hay viết mới theo `labelClashes` trong `scripts/content/cards.ts`).
- Kiểu chuyển giữa hai màn (bản bấm thử: màn mới hiện thẳng, không trượt).
- Chia task con và thứ tự làm.
