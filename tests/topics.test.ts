import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { COIN_SPOTS } from "@/components/card/PickGame";
import { card01 } from "@/content/topics/thue/card-01";
import type { Card, FigurePart, Lesson, PayslipScreen, PickScreen, SayScreen, Story, Topic } from "@/content/topics/types";
import { story02 } from "@/content/topics/thue/story-02";
import { story03 } from "@/content/topics/thue/story-03";
import { story04 } from "@/content/topics/thue/story-04";
import { story02 as grossNet02 } from "@/content/topics/gross-net/story-02";
import { PAYSLIP_SOURCES } from "@/lib/payslip";
import { storyProblems } from "@/lib/story";
import {
  allCards,
  allStories,
  countSyllables,
  formatDate,
  formatVnd,
  getLesson,
  getTopic,
  groups,
  isOpen,
  isPublished,
  lessonsOf,
  taxIncluded,
  topics,
} from "@/lib/topics";

const card = card01;
const says = card.screens.filter((s): s is SayScreen => s.kind === "say");
const labels = (s: SayScreen) => s.figure.parts.flatMap((p) => (p.kind === "text" ? [p.text] : []));
/** Đếm phần ở tầng ngoài: [path, fill, text, group]. */
const kinds = (s: SayScreen) => {
  const n = { path: 0, fill: 0, text: 0, group: 0 };
  for (const p of s.figure.parts) n[p.kind] += 1;
  return [n.path, n.fill, n.text, n.group];
};
/** Mọi phần, kể cả phần nằm trong group. */
const flat = (parts: FigurePart[]): FigurePart[] =>
  parts.flatMap((p) => (p.kind === "group" ? [p, ...flat(p.parts)] : [p]));

describe("dữ liệu thẻ 1 — chủ đề Thuế", () => {
  it("chủ đề và thẻ có đúng giá trị cố định", () => {
    const topic = getTopic("thue");
    expect(topic?.id).toBe("thue");
    expect(topic?.title).toBe("Thuế");
    expect(card.id).toBe("thue-01");
    expect(card.question).toBe("Tháng này bạn có đóng thuế không?");
    expect(card.minutes).toBe(1);
    expect(card.rate).toBe(10);
    expect(card.sourceTitle).toBe("Số và luật lấy ở đâu?");
    expect(card.checkedOn).toBe("2026-12-23");
  });

  it("có 7 màn: 6 màn hình + câu, màn cuối là trò chơi", () => {
    expect(card.screens).toHaveLength(7);
    expect(says).toHaveLength(6);
    expect(card.screens[6].kind).toBe("pick");
  });

  it("6 câu đúng nguyên văn", () => {
    expect(says.map((s) => s.say)).toEqual([
      "Chiều nay bạn vừa order 1 ly trà sữa trân châu hoàng kim ở KOI Thé, giá 55.000đ.",
      "Quán giữ 50.000đ. 5.000đ còn lại, quán đóng thuế cho nhà nước.",
      'Thuế là khoản bắt buộc theo luật. Hầu hết khi mua bất cứ thứ gì, bạn cũng đã "đóng thuế" rồi đó, chỉ là trước giờ chưa ai nói cho bạn biết thôi.',
      "Hồi tiểu học, bạn học trường công lập, ba mẹ không phải đóng học phí. Bạn có thắc mắc tại sao không?",
      'Vì đã có "quỹ chung" của nhà nước trả: xây trường, mua bàn ghế, lương thầy cô. Bạn nghĩ quỹ đó lấy tiền ở đâu ra?',
      'Phần lớn là từ thuế, trong đó có 5.000đ từ ly trà sữa của bạn. Bạn đã "âm thầm đóng thuế" từ lâu rồi đó.',
    ]);
  });

  it("chỉ màn 6 là chữ nhấn", () => {
    expect(says.map((s) => s.strong === true)).toEqual([false, false, false, false, false, true]);
  });

  it("mô tả hình (alt) đúng nguyên văn", () => {
    expect(says.map((s) => s.figure.alt)).toEqual([
      "Ly trà sữa trân châu hoàng kim size S giá 55.000 đồng",
      "Ly trà sữa tách làm hai phần: quán giữ 50.000 đồng, một lớp 5.000 đồng là thuế",
      "Hoá đơn: trà sữa 50.000 đồng, thuế 5.000 đồng có ổ khoá vì bắt buộc, bạn trả 55.000 đồng",
      "Bạn hồi nhỏ đeo cặp đi tới trường công lập, học phí 0 đồng",
      "Hũ quỹ chung chia tiền ra ba việc: xây trường, mua bàn ghế, trả lương thầy cô",
      "Ly trà sữa của bạn có 5.000 đồng thuế, tiền đó rơi vào quỹ chung rồi đi tới ngôi trường",
    ]);
  });

  it("chữ trong hình đúng theo từng màn", () => {
    expect(says.map(labels)).toEqual([
      ["size S", "55.000đ"],
      ["thuế", "5.000đ", "quán giữ", "50.000đ"],
      ["hoá đơn", "trà sữa", "50.000đ", "thuế", "5.000đ", "bạn trả", "55.000đ"],
      ["bạn", "trường công lập", "học phí: 0đ"],
      ["quỹ chung", "xây trường", "bàn ghế", "lương thầy cô"],
      ["5.000đ", "ly trà sữa", "quỹ chung", "trường"],
    ]);
  });

  it("số phần ở tầng ngoài [path, fill, text, group] khớp file mockup", () => {
    expect(says.map(kinds)).toEqual([
      [12, 1, 2, 0],
      [13, 2, 4, 0],
      [6, 1, 7, 0],
      [15, 0, 3, 0],
      [35, 0, 4, 0],
      [31, 3, 4, 1],
    ]);
  });

  it("màn 2: 12 nét của ly hiện sẵn (không có at); nhãn 5.000đ trượt ra", () => {
    const parts = says[1].figure.parts;
    const still = parts.filter((p) => p.kind === "path" && p.at === undefined);
    expect(still).toHaveLength(12);
    const label = parts.find((p) => p.kind === "text" && p.text === "5.000đ");
    expect(label && label.kind === "text" && label.enter).toBe("slide");
  });

  it("màn 6: group rơi at = 1, bên trong đúng 1 path solid tone accent", () => {
    const group = says[5].figure.parts.find((p) => p.kind === "group");
    expect(group).toBeDefined();
    if (!group || group.kind !== "group") return;
    expect(group.enter).toBe("fall");
    expect(group.at).toBe(1);
    expect(group.parts).toHaveLength(1);
    const coin = group.parts[0];
    expect(coin.kind).toBe("path");
    if (coin.kind === "path") {
      expect(coin.solid).toBe(true);
      expect(coin.tone).toBe("accent");
      expect(coin.at).toBeUndefined();
    }
  });

  it("mỗi hình có khung cắt dọc thấp hơn khung gốc 350 (chữ trong khung soát ở e2e/card-figures)", () => {
    for (const s of says) {
      expect(s.figure.crop, s.figure.alt).toBeDefined();
      expect(s.figure.crop!.h).toBeGreaterThan(0);
      expect(s.figure.crop!.h).toBeLessThan(350);
    }
  });

  it("mọi chữ trong hình có cỡ ≥ 20", () => {
    for (const s of says) {
      for (const p of flat(s.figure.parts)) {
        if (p.kind === "text") expect(p.size).toBeGreaterThanOrEqual(20);
      }
    }
  });

  it("mỗi câu ≤ 35 tiếng; màn 3 đúng 33 tiếng", () => {
    expect(says.every((s) => countSyllables(s.say) <= 35)).toBe(true);
    expect(countSyllables(says[2].say)).toBe(33);
  });
});

describe("trò chơi 'Hôm nay bạn mua gì?'", () => {
  const pick = card.screens[6] as PickScreen;

  it("chữ cố định đúng nguyên văn", () => {
    expect(pick.title).toBe("Hôm nay bạn mua gì?");
    expect(pick.hint).toBe("Chạm vào món bạn đã mua, coi bao nhiêu tiền thuế rơi vào quỹ chung.");
    expect(pick.totalLabel).toBe("hôm nay bạn đã âm thầm đóng");
    expect(pick.yearLine).toBe("Ngày nào cũng vậy thì một năm là {year}.");
    expect(pick.jarLabel).toBe("quỹ chung");
    expect(pick.jarAlt).toBe("Hũ quỹ chung, mỗi món có thuế thả vào một đồng xu xanh");
  });

  it("bốn món đúng id, tên, giá, thuế", () => {
    expect(pick.items.map((i) => i.id)).toEqual(["ca-phe", "xe", "bua-trua", "rau"]);
    expect(pick.items.map((i) => [i.name, i.price, i.tax])).toEqual([
      ["Ly cà phê ở chuỗi lớn", 33000, 3000],
      ["Cuốc xe công nghệ", 44000, 4000],
      ["Bữa trưa ở cửa hàng tiện lợi", 55000, 5000],
      ["Bó rau ngoài chợ", 20000, 0],
    ]);
  });

  it("thuế khớp công thức; món 0đ thì có note; hũ chỉ có 3 chỗ xu", () => {
    for (const i of pick.items) {
      if (i.tax > 0) expect(i.tax).toBe(taxIncluded(i.price, card.rate!));
      else expect(i.note).toBeTruthy();
    }
    expect(pick.items.filter((i) => i.tax > 0).length).toBeLessThanOrEqual(COIN_SPOTS.length);
    expect(pick.items[3].note).toBe(
      'Bó rau không có thuế, vì người trồng hay người bán nhỏ không phải nộp. Đó là lý do lúc nãy ghi "hầu hết".',
    );
    expect(taxIncluded(55000, 10)).toBe(5000);
  });
});

/** Luật nội dung (spec mục F) cho một thẻ; trả danh sách lỗi, [] = đạt. */
function cardProblems(c: Card): string[] {
  const out: string[] = [];
  c.screens.forEach((s, i) => {
    const at = `${c.id} màn ${i + 1}`;
    if (s.kind === "say") {
      const n = countSyllables(s.say);
      if (n > 35) out.push(`${at}: câu ${n} tiếng > 35`);
      return;
    }
    if (s.kind === "payslip") {
      if (!s.title.trim()) out.push(`${at}: payslip thiếu title`);
      if (!s.hint.trim()) out.push(`${at}: payslip thiếu hint`);
      for (const line of PAYSLIP_SOURCES) if (!c.sources.includes(line)) out.push(`${at}: thiếu nguồn: ${line}`);
      return;
    }
    if (c.rate === undefined) out.push(`${at}: pick cần rate`);
    for (const it of s.items) {
      if (it.tax > 0) {
        if (c.rate !== undefined && it.tax !== taxIncluded(it.price, c.rate)) out.push(`${at}: ${it.id} thuế ${it.tax} sai công thức`);
        if (it.tax % 1000 !== 0) out.push(`${at}: ${it.id} thuế ${it.tax} không tròn nghìn`);
      } else if (!it.note) out.push(`${at}: ${it.id} thuế 0đ mà không có ghi chú`);
    }
    const taxed = s.items.filter((it) => it.tax > 0).length;
    if (taxed > COIN_SPOTS.length) out.push(`${at}: ${taxed} món có thuế > ${COIN_SPOTS.length} chỗ xu trong hũ`);
    // PickGame thay "{year}" bằng String.replace (chỉ chỗ đầu tiên) → phải có đúng một chỗ
    if (s.yearLine.split("{year}").length !== 2) out.push(`${at}: yearLine phải chứa đúng một {year}`);
  });
  return out;
}

describe("luật nội dung chạy trên mọi chủ đề → mọi thẻ → mọi màn", () => {
  for (const { topic: t, card: c } of allCards()) {
    it(`${t.id} / ${c.id} đạt`, () => expect(cardProblems(c)).toEqual([]));
  }

  it("hàm kiểm bắt được thẻ sai (bản sao, không đụng dữ liệu thật)", () => {
    const bad: Card = structuredClone(card);
    (bad.screens[0] as SayScreen).say = Array(36).fill("tiếng").join(" ");
    const pick = bad.screens[6] as PickScreen;
    pick.items[0].tax = 3500;
    pick.items[3].note = undefined;
    pick.items.push({ id: "them", name: "Món thêm", price: 11000, tax: 1000 });
    pick.yearLine = "Một năm là bao nhiêu?";
    expect(cardProblems(bad)).toEqual([
      "thue-01 màn 1: câu 36 tiếng > 35",
      "thue-01 màn 7: ca-phe thuế 3500 sai công thức",
      "thue-01 màn 7: ca-phe thuế 3500 không tròn nghìn",
      "thue-01 màn 7: rau thuế 0đ mà không có ghi chú",
      "thue-01 màn 7: 4 món có thuế > 3 chỗ xu trong hũ",
      "thue-01 màn 7: yearLine phải chứa đúng một {year}",
    ]);
  });
});

describe("cardProblems với màn payslip", () => {
  const payslip: PayslipScreen = { kind: "payslip", title: "Phiếu lương của bạn", hint: "Gõ lương gross, xem tiền về tay." };
  const sample = (): Card => ({
    id: "mau-01",
    question: "Lương về còn bao nhiêu?",
    minutes: 1,
    screens: [{ ...payslip }],
    sourceTitle: "Số và luật lấy ở đâu?",
    sources: [...PAYSLIP_SOURCES],
    checkedOn: "2026-12-23",
  });

  it("thẻ có màn payslip và đủ nguồn thì đạt", () => {
    expect(cardProblems(sample())).toEqual([]);
  });

  it("bỏ một dòng nguồn → đúng một lỗi thiếu nguồn", () => {
    const c = sample();
    const gone = c.sources.splice(2, 1)[0];
    expect(cardProblems(c)).toEqual([`mau-01 màn 1: thiếu nguồn: ${gone}`]);
  });

  it("title rỗng → lỗi", () => {
    const c = sample();
    (c.screens[0] as PayslipScreen).title = "  ";
    expect(cardProblems(c)).toEqual(["mau-01 màn 1: payslip thiếu title"]);
  });

  it("hint rỗng → lỗi", () => {
    const c = sample();
    (c.screens[0] as PayslipScreen).hint = "  ";
    expect(cardProblems(c)).toEqual(["mau-01 màn 1: payslip thiếu hint"]);
  });

  it("thẻ có pick mà không có rate → lỗi pick cần rate", () => {
    const c: Card = structuredClone(card);
    delete c.rate;
    expect(cardProblems(c)).toEqual(["thue-01 màn 7: pick cần rate"]);
  });
});

describe("nguồn và kiểm tra chung mọi thẻ", () => {
  it("thẻ 1 có đúng 7 dòng nguồn", () => {
    expect(card.sources).toHaveLength(7);
    expect(card.sources[0]).toBe("55.000đ = 50.000đ tiền trà sữa + 5.000đ thuế 10%.");
    expect(card.sources[2]).toBe(
      "Thuế 10%: Điều 9, Luật Thuế giá trị gia tăng 48/2024/QH15. Mức giảm còn 8% (Nghị quyết 204/2025/QH15) áp dụng tới hết 31/12/2026. Tới 14/12/2026 chưa có văn bản nào gia hạn, nên từ 01/01/2027 trà sữa về lại thuế 10%.",
    );
    expect(card.sources[5]).toBe(
      "Màn cuối: cà phê, xe công nghệ, bữa trưa tính thuế 10%. Rau do người trồng tự bán, hoặc người bán có doanh thu từ 500 triệu một năm trở xuống, thì không chịu thuế này (Điều 5, Luật 48/2024/QH15).",
    );
    expect(card.sources[6]).toBe(
      "Tiểu học công lập không thu học phí: Điều 99, Luật Giáo dục 2019. Từ năm học 2025-2026 miễn cho cả mầm non tới lớp 12: Nghị quyết 217/2025/QH15.",
    );
  });

  it("mọi thẻ của mọi chủ đề có ≥ 1 nguồn và checkedOn dạng YYYY-MM-DD", () => {
    for (const { card: c } of allCards()) {
      expect(c.sources.length).toBeGreaterThanOrEqual(1);
      expect(c.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("file nội dung content/topics/**/*.ts không có mã màu hex", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const p = join(dir, name);
        return statSync(p).isDirectory() ? walk(p) : p.endsWith(".ts") ? [p] : [];
      });
    const files = walk(join(process.cwd(), "content", "topics"));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    }
  });
});

describe("hàm tiện ích", () => {
  it("formatVnd chèn dấu chấm", () => {
    expect([formatVnd(0), formatVnd(12000), formatVnd(4380000)]).toEqual(["0đ", "12.000đ", "4.380.000đ"]);
  });

  it("formatDate đổi ISO sang dd/mm/yyyy", () => {
    expect(formatDate("2026-12-18")).toBe("18/12/2026");
  });

  it("countSyllables bỏ dấu câu và ngoặc kép, '5.000đ' tính 1", () => {
    expect(countSyllables('Quán giữ 50.000đ. 5.000đ còn lại, "đóng thuế"!')).toBe(8);
    expect(countSyllables("")).toBe(0);
  });
});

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
  it("Thuế: bảy bài, bậc và số bài đúng; cả bảy đã đăng (bài 1, 4, 5, 7 thẻ chạm, bài 2, 3, 6 tình huống)", () => {
    const thue = getTopic("thue")!;
    expect(
      lessonsOf(thue).map((r) => [r.number, r.level, r.lesson.id, r.lesson.title, r.lesson.card?.id, r.lesson.story?.id]),
    ).toEqual([
      [1, 1, "thue-01", "Tháng này bạn có đóng thuế không?", "thue-01", undefined],
      [2, 1, "thue-02", "Thuế là gì, sao tui phải đóng?", undefined, "thue-02"],
      [3, 2, "thue-03", "Làm thêm 10 triệu, sao về có 9?", undefined, "thue-03"],
      [4, 2, "thue-05", "Tăng lương mà nhảy bậc thuế, có bị lỗ không?", "thue-05", undefined],
      [5, 2, "thue-07", "Thưởng Tết có bị trừ thuế không?", "thue-07", undefined],
      [6, 3, "thue-04", "Cuối năm: uỷ quyền hay tự quyết toán?", undefined, "thue-04"],
      [7, 3, "thue-06", "Nuôi mẹ ở quê, có được bớt thuế không?", "thue-06", undefined],
    ]);
    expect(lessonsOf(thue).every((r) => isPublished(r.lesson))).toBe(true);
    expect(thue.terms).toEqual(["quỹ chung", "thuế thu nhập cá nhân", "khấu trừ thuế", "tạm tính", "quyết toán thuế", "hoàn thuế", "biểu thuế lũy tiến từng phần", "thu nhập tính thuế", "người phụ thuộc"]);
    expect(isOpen(thue)).toBe(true);
    expect(topics.filter(isOpen).map((t) => t.id)).toEqual(["thue", "gross-net"]);
  });
  it("getLesson: nhận số bài hợp lệ, kể cả bài đang viết", () => {
    expect(getLesson("thue", "1")?.lesson.card?.id).toBe("thue-01");
    expect(getLesson("thue", "2")).toMatchObject({ number: 2, level: 1 });
    for (const bad of ["0", "8", "01", "1.0", "x", ""]) expect(getLesson("thue", bad)).toBeUndefined();
    expect(getLesson("abc", "1")).toBeUndefined();
    expect(getLesson("bhxh", "1")).toBeUndefined();
  });
  it("allCards chỉ gồm bài đã đăng", () => {
    expect(allCards().map((x) => [x.topic.id, x.card.id, x.number])).toEqual([
      ["thue", "thue-01", 1],
      ["thue", "thue-05", 4],
      ["thue", "thue-07", 5],
      ["thue", "thue-06", 7],
      ["gross-net", "gross-net-03", 3],
    ]);
  });
  it("index đăng đúng ba tình huống Thuế (thue-02/03/04 mang story02/03/04) và gross-net-01, gross-net-02", () => {
    const thue = getTopic("thue")!;
    const byId = new Map(lessonsOf(thue).map((r) => [r.lesson.id, r.lesson]));
    expect(byId.get("thue-02")?.story).toBe(story02);
    expect(byId.get("thue-03")?.story).toBe(story03);
    expect(byId.get("thue-04")?.story).toBe(story04);
    expect(allStories().map((x) => [x.topic.id, x.story.id, x.number])).toEqual([
      ["thue", "thue-02", 2],
      ["thue", "thue-03", 3],
      ["thue", "thue-04", 6],
      ["gross-net", "gross-net-01", 1],
      ["gross-net", "gross-net-02", 2],
    ]);
  });
  it("gross-net-02 ở bậc 2, gross-net-03 (thẻ chạm có trò phiếu lương) ở bậc 3 của Gross / Net", () => {
    const gn = getTopic("gross-net")!;
    expect(lessonsOf(gn).map((r) => [r.number, r.level, r.lesson.id])).toEqual([
      [1, 1, "gross-net-01"],
      [2, 2, "gross-net-02"],
      [3, 3, "gross-net-03"],
    ]);
    expect(getLesson("gross-net", "3")?.lesson.card?.screens.at(-1)?.kind).toBe("payslip");
    expect(getLesson("gross-net", "2")?.lesson.story).toBe(grossNet02);
    expect(gn.terms).toEqual([
      "lương gross",
      "lương net",
      "bảo hiểm bắt buộc",
      "giảm trừ bản thân",
      "lương đóng bảo hiểm",
      "phụ cấp",
      "trợ cấp thất nghiệp",
      "phiếu lương",
      "chứng từ khấu trừ thuế",
    ]);
  });
  it("mọi tình huống đã đăng hợp lệ theo storyProblems; bài có story thì không có card và id khớp", () => {
    for (const { story } of allStories()) expect(storyProblems(story), story.id).toEqual([]);
    for (const t of topics) {
      for (const r of lessonsOf(t)) {
        if (r.lesson.story) {
          expect(r.lesson.card, r.lesson.id).toBeUndefined();
          expect(r.lesson.story.id).toBe(r.lesson.id);
        }
      }
    }
  });
});

// levelsDone, levelHints, nextTopic: chuyển sang tests/levels.test.ts (chạy trên bản gọn TopicSummary).
describe("bài đã đăng và chủ đề mở", () => {
  const story = { id: "s", start: "a", screens: [], sourceTitle: "", sources: [], checkedOn: "" } as Story;
  const L = (id: string, open = true): Lesson =>
    open ? { id, title: id, minutes: 1, keywords: "", card: card01 } : { id, title: id, minutes: 1, keywords: "" };
  const S = (id: string): Lesson => ({ id, title: id, minutes: 1, keywords: "", story });
  const fake = (levels: Lesson[][]): Topic => ({ ...getTopic("thue")!, levels: levels.map((lessons) => ({ lessons })) as Topic["levels"] });

  it("isPublished: có card hoặc story; không có cả hai thì chưa đăng", () => {
    expect(isPublished(L("a"))).toBe(true);
    expect(isPublished(S("b"))).toBe(true);
    expect(isPublished(L("c", false))).toBe(false);
  });
  it("chủ đề chỉ có bài tình huống đã đăng vẫn mở (đợt 2 lên)", () => {
    expect(isOpen(fake([[L("a", false), S("b")], [], []]))).toBe(true);
    expect(isOpen(fake([[L("a", false)], [], []]))).toBe(false);
  });
  it("kiểu Lesson: có card thì không có story, và ngược lại", () => {
    const both = {
      id: "x",
      title: "x",
      minutes: 1,
      keywords: "",
      card: card01,
      story,
    };
    // @ts-expect-error một bài không được có cả card lẫn story
    const bad: Lesson = both;
    expect(bad.id).toBe("x");
  });
});
