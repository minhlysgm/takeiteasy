import { describe, expect, it } from "vitest";
import { story02 } from "@/content/topics/thue/story-02";
import { story03 } from "@/content/topics/thue/story-03";
import { story04 } from "@/content/topics/thue/story-04";
import type { Story, StoryScreen } from "@/content/topics/types";
import { screenById, storyLengths, storyProblems } from "@/lib/story";

const stories: [string, Story][] = [
  ["thue-02", story02],
  ["thue-03", story03],
  ["thue-04", story04],
];

const linesOf = (story: Story, id: string): string[] => {
  const s: StoryScreen | undefined = screenById(story, id);
  if (!s || s.kind !== "say") throw new Error(`màn ${id} không phải màn kể`);
  return s.lines.map((l) => l.text);
};

describe("ba bài tình huống Thuế (chưa đăng ký)", () => {
  it.each(stories)("%s hợp lệ theo storyProblems", (_id, story) => {
    expect(storyProblems(story)).toEqual([]);
  });

  it("id bài khớp id trong index", () => {
    expect(stories.map(([, s]) => s.id)).toEqual(stories.map(([id]) => id));
  });

  it("độ dài ngắn nhất / dài nhất", () => {
    expect(storyLengths(story02)).toEqual({ min: 6, max: 6 });
    expect(storyLengths(story03)).toEqual({ min: 9, max: 9 });
    expect(storyLengths(story04)).toEqual({ min: 8, max: 11 });
  });

  it("màn đầu", () => {
    expect(story02.start).toBe("t0");
    expect(linesOf(story02, "t0")).toEqual(["“Thuế là gì? Sao tui phải đóng?”"]);
    expect(story03.start).toBe("s0");
    expect(linesOf(story03, "s0")[0]).toBe("Đây là Minh.");
    expect(story04.start).toBe("n0");
    expect(linesOf(story04, "n0")[0].startsWith("Nhắc lại chút:")).toBe(true);
  });

  it("câu chữ nguyên văn bản 3 (chữ của Minh giữ nguyên)", () => {
    expect(linesOf(story03, "s0")).toEqual([
      "Đây là Minh.",
      "Minh là Lập trình viên (dân trong ngành gọi là Dev) ở công ty F,",
      "với mức lương mà người người “ao ước”..",
      "7 TRIỆU 1 THÁNG!",
    ]);
    expect(linesOf(story03, "s1")).toEqual([
      "Do lương thấp quá, Minh tìm thêm job ngoài",
      "và được trả 10 triệu",
      "cho phần mềm gọi món của 1 chuỗi quán nhậu.",
    ]);
    expect(linesOf(story02, "t2")).toEqual([
      "Thuế là khoản tiền bắt buộc phải đóng, không có chuyện “muốn” hay “không muốn”.",
      "Kiếm được tiền thì góp một phần, gọi là thuế thu nhập cá nhân.",
    ]);
    expect(linesOf(story04, "r2b")).toEqual([
      "Minh mở ứng dụng eTax Mobile, khai cả lương lẫn job ngoài.",
      "Tính lại thì thuế thật của Minh là… 0 đồng.",
      "“Ủa, sao lại 0?”",
    ]);
  });

  it("bốn chỗ khác bản 3 (Minh duyệt 2026-12-23)", () => {
    // 1. bài 2 màn t0 bỏ "Khoan đã."
    const t0 = screenById(story02, "t0");
    expect(t0?.kind === "say" && t0.duration).toBe(1.6);
    expect(t0?.kind === "say" && t0.lines).toEqual([{ at: 0.8, text: "“Thuế là gì? Sao tui phải đóng?”" }]);
    // 2. bài 3 màn k1 câu vá
    const k1 = screenById(story03, "k1");
    expect(k1?.kind === "say" && k1.lines).toEqual([
      { at: 0.4, text: "Thuế là khoản bắt buộc, nên bên trả tiền giữ lại 10%," },
      { at: 1.6, text: "nộp cho nhà nước trước khi tiền tới tay Minh." },
      { at: 2.8, text: "Cái này gọi là khấu trừ thuế." },
    ]);
    // 3. bài 4 thêm màn n0
    const n0 = screenById(story04, "n0");
    expect(n0?.kind === "say" && n0.duration).toBe(3.4);
    expect(n0?.kind === "say" && n0.next).toBe("q0");
    expect(n0?.kind === "say" && n0.lines).toEqual([
      { at: 0.3, text: "Nhắc lại chút: năm rồi Minh làm thêm một job 10 triệu," },
      { at: 1.8, text: "khách giữ lại 1 triệu để tạm nộp thuế thay Minh." },
    ]);
    // 4. trò cuối
    const game = screenById(story04, "game");
    expect(game?.kind === "salary-game" && game.note).toBe("Tính cho người chưa có người phụ thuộc.");
  });

  it("whyA: dòng cuối in đậm riêng", () => {
    const whyA = screenById(story04, "whyA");
    if (whyA?.kind !== "say") throw new Error("whyA không phải màn kể");
    expect(whyA.lines.at(-1)).toEqual({ at: 3.6, text: "Thuế thật: 0 đồng.", strong: true });
    expect(whyA.lines.slice(0, -1).some((l) => l.strong)).toBe(false);
    expect(whyA.strong).toBeUndefined();
  });

  it("bài 3 chỉ có màn s*, c1, r1*, k*", () => {
    for (const s of story03.screens) expect(s.id).not.toMatch(/^[tg]/);
  });

  it("đồ thị đúng như brief", () => {
    const ids = (s: Story) => s.screens.map((x) => x.id).sort();
    expect(ids(story02)).toEqual(["cq", "g1", "g2", "g3", "t0", "t1", "t2", "tq"]);
    expect(ids(story03)).toEqual(["c1", "k1", "k2", "k3", "r1a", "r1b", "r1c", "s0", "s1", "s2", "s3"]);
    expect(ids(story04)).toEqual(["c2", "c2b", "e1", "endA", "endB", "game", "hB", "n0", "q0", "r2a", "r2b", "s4", "whyA", "whyB"]);
    for (const id of ["r1a", "r1b", "r1c"]) {
      const s = screenById(story03, id);
      expect(s?.kind === "say" && s.next).toBe("k1");
    }
    const e1 = screenById(story04, "e1");
    expect(e1?.kind === "say" && e1.next).toBe("c2b");
  });

  it("trò cuối: bốn mức lương", () => {
    const game = screenById(story04, "game");
    if (game?.kind !== "salary-game") throw new Error("game không phải salary-game");
    expect(game.title).toBe("Còn lương của bạn thì sao?");
    expect(game.options.map((o) => o.label)).toEqual(["10 triệu", "20 triệu", "40 triệu", "60 triệu"]);
    expect(game.options.map((o) => o.self)).toEqual([
      "được trả lại cả 1.000.000đ",
      "được trả lại 500.000đ",
      "không thêm, không bớt",
      "phải nộp thêm 1.000.000đ",
    ]);
    expect(game.defaultIndex).toBe(1);
    expect(game.selfLabel).toBe("Nếu tự quyết toán");
    expect(game.delegateLabel).toBe("Nếu uỷ quyền cho công ty");
    expect(game.delegateResult).toBe("1 triệu giữ nguyên");
    expect(game.again).toEqual({ label: "quay lại chọn nhánh kia", to: "c2b" });
  });

  it("nguồn: đủ số dòng, không lọt ghi chú biên tập", () => {
    expect(stories.map(([, s]) => s.sources.length)).toEqual([2, 3, 10]);
    for (const [, story] of stories) {
      for (const line of story.sources) {
        expect(line).not.toContain("nếu truyện");
        expect(line).not.toContain(" — ");
      }
    }
  });

  it("nguồn: không trích văn bản hết hiệu lực", () => {
    for (const [, story] of stories) {
      expect(story.sourceTitle).toBe("Số và luật lấy ở đâu?");
      expect(story.checkedOn).toBe("2026-12-23");
      for (const line of story.sources) {
        expect(line).not.toContain("126/2020");
        expect(line).not.toContain("111/2013");
      }
    }
  });
});
