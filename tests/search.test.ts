import { describe, expect, it } from "vitest";
import { suggestions } from "@/content/topics";
import { fold, queryTerms, search, type SearchHit } from "@/lib/search";
import { summarizeGroups } from "@/lib/topics";

const groups = summarizeGroups();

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
  it("'thuế' ra chủ đề Thuế, bảy bài của nó, rồi bài kiểm phiếu lương (gross-net-03 có thuế bị trừ)", () =>
    expect(show(search("thuế", groups))).toEqual(["thue", "thue/1", "thue/2", "thue/3", "thue/4", "thue/5", "thue/6", "thue/7", "gross-net/3"]));
  it("không dấu và chữ hoa cho cùng kết quả", () => {
    expect(show(search("thue", groups))).toEqual(show(search("thuế", groups)));
    expect(show(search("THUẾ", groups))).toEqual(show(search("thuế", groups)));
  });
  it("'sao lương bị trừ' ra bài thưởng Tết bị trừ thuế, BHXH, Gross / Net và bài 'Lương về rồi, sao biết bị trừ đúng?'", () =>
    expect(show(search("sao lương bị trừ", groups))).toEqual(["thue/5", "bhxh", "gross-net", "gross-net/3"]));
  it("'hoàn thuế' ra bài 5 (thưởng Tết, nộp dư) và bài 6 (quyết toán); 'trà sữa' ra bài 1", () => {
    expect(show(search("hoàn thuế", groups))).toEqual(["thue/5", "thue/6"]);
    expect(show(search("trà sữa", groups))).toEqual(["thue/1"]);
  });
  it("khớp theo chữ: 'quỹ chung' không dính bài 6 (uỷ quyền, chứng từ)", () =>
    expect(show(search("quỹ chung", groups))).toEqual(["thue/1", "thue/2"]));
  it("chữ cuối đang gõ dở vẫn ra", () => {
    expect(show(search("thu", groups))).toContain("thue");
    expect(show(search("hoàn th", groups))).toEqual(["thue/5", "thue/6"]);
    expect(show(search("hoà thuế", groups))).toEqual([]);
  });
  it("không khớp, rỗng, toàn khoảng trắng → []", () => {
    for (const q of ["bitcoin", "", "   "]) expect(search(q, groups)).toEqual([]);
  });
  it("ký tự lạ không làm lỗi", () => {
    for (const q of ["10%", "(", "?", "a".repeat(500)]) expect(() => search(q, groups)).not.toThrow();
    expect(search("(", groups)).toEqual([]);
    expect(show(search("10%", groups))).toEqual(["thue/3", "thue/4"]);
    expect(show(search("hoàn thuế?", groups))).toEqual(["thue/5", "thue/6"]);
  });
  it("mỗi gợi ý 'thử gõ' ra ít nhất một bài mở được", () => {
    expect(suggestions).toEqual(["thuế là gì", "trà sữa", "quỹ chung"]);
    for (const s of suggestions)
      expect(search(s, groups).some((h) => h.kind === "lesson" && h.lesson.published), s).toBe(true);
  });
});
