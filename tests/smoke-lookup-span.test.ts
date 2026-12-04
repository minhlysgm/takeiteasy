import { describe, expect, it } from "vitest";
import { pickLookupSpan, type SpanSource } from "../e2e/smoke/pickLookupSpan";
import { getBook, getPassages } from "@/lib/content";
import { canLookUp, MAX_LOOKUP_CHARS, normalizeSelectionText } from "@/lib/selection";

/** Bộ random có hạt giống (mulberry32) để test lặp lại được. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BOOK = "the-subtle-art";
const sources: SpanSource[] = getBook(BOOK)!.chapters.flatMap((c) =>
  getPassages(BOOK, c.id)!.map((p, i) => ({ chapterId: c.id, passageIndex: i + 1, caption: p.caption })),
);

describe("pickLookupSpan", () => {
  it("với nhiều hạt giống: span hợp lệ, cắt lại đúng chữ, 1–3 từ", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = pickLookupSpan(sources, seeded(seed));
      const src = sources.find((x) => x.chapterId === s.chapterId && x.passageIndex === s.passageIndex)!;
      expect(src).toBeDefined();
      expect(s.text.length).toBeLessThanOrEqual(MAX_LOOKUP_CHARS);
      expect(s.text).toBe(normalizeSelectionText(s.text));
      expect(s.text).not.toBe("");
      expect(canLookUp(s.text)).toBe(true);
      expect(s.start).toBeGreaterThanOrEqual(0);
      expect(s.end).toBeGreaterThan(s.start);
      expect(s.end).toBeLessThanOrEqual(src.caption.length);
      expect(normalizeSelectionText(src.caption.slice(s.start, s.end))).toBe(s.text);
      const words = s.text.split(" ").length;
      expect(words).toBeGreaterThanOrEqual(1);
      expect(words).toBeLessThanOrEqual(3);
    }
  });

  it("cùng hạt giống → cùng kết quả; khác hạt giống → không phải lúc nào cũng giống", () => {
    expect(pickLookupSpan(sources, seeded(7))).toEqual(pickLookupSpan(sources, seeded(7)));
    const texts = new Set(Array.from({ length: 50 }, (_, i) => pickLookupSpan(sources, seeded(i + 1)).text));
    expect(texts.size).toBeGreaterThan(20);
  });

  it("bỏ qua chỗ không tra được (chỉ dấu câu) và vẫn tìm ra span hợp lệ", () => {
    const odd: SpanSource[] = [{ chapterId: "c", passageIndex: 1, caption: "— — — hello world — —" }];
    for (let seed = 1; seed <= 50; seed++) {
      const s = pickLookupSpan(odd, seeded(seed));
      expect(/[\p{L}\p{N}]/u.test(s.text)).toBe(true);
    }
  });

  it("không có chữ nào để chọn → ném lỗi thay vì lặp mãi", () => {
    expect(() => pickLookupSpan([{ chapterId: "c", passageIndex: 1, caption: "— — —" }], seeded(1))).toThrow();
    expect(() => pickLookupSpan([], seeded(1))).toThrow();
  });
});
