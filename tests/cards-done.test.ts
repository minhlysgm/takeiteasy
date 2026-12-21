import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCardsDone, markCardDone } from "@/lib/cardsDone";

const KEY = "tie:cards-done";

describe("cardsDone (tie:cards-done)", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("chưa có gì → []", () => {
    expect(getCardsDone()).toEqual([]);
  });

  it("đánh dấu hai lần vẫn chỉ ghi một lần", () => {
    markCardDone("thue-01");
    markCardDone("thue-01");
    expect(getCardsDone()).toEqual(["thue-01"]);
  });

  it("giá trị hỏng → []", () => {
    localStorage.setItem(KEY, "{rác");
    expect(getCardsDone()).toEqual([]);
  });

  it("không phải mảng chuỗi → []", () => {
    localStorage.setItem(KEY, '"abc"');
    expect(getCardsDone()).toEqual([]);
    localStorage.setItem(KEY, "[1,2]");
    expect(getCardsDone()).toEqual([]);
  });

  it("ghi lỗi → markCardDone không ném", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("x");
    });
    expect(() => markCardDone("thue-01")).not.toThrow();
  });

  it("đọc lỗi → getCardsDone trả []", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("x");
    });
    expect(getCardsDone()).toEqual([]);
  });
});
