import { describe, expect, it } from "vitest";
import type { LessonSummary, TopicSummary } from "@/content/topics/types";
import { LEVEL_NAMES, lessonsOf, levelHints, levelsDone, nextTopic } from "@/lib/levels";
import { getTopic, summarizeGroups, summarizeTopic } from "@/lib/topics";

const thue = () => summarizeTopic(getTopic("thue")!);
/** Bài giả dạng gọn; published = false là bài đang viết. */
const L = (id: string, published = true): LessonSummary => ({
  id,
  title: id,
  minutes: 1,
  keywords: "",
  published,
  screens: published ? "1 màn" : null,
});
const fake = (levels: LessonSummary[][]): TopicSummary => ({
  ...thue(),
  levels: levels.map((lessons) => ({ lessons })) as TopicSummary["levels"],
});

describe("summarizeTopic / summarizeGroups", () => {
  it("Thuế: số màn mỗi bài lấy từ thẻ hoặc tình huống", () => {
    const t = thue();
    expect(t.levels[0].lessons.map((l) => l.screens)).toEqual(["7 màn", "6 màn"]);
    expect(t.levels[1].lessons.map((l) => l.screens)).toEqual(["9 màn", "8 màn", "8 màn"]);
    expect(t.levels[2].lessons.map((l) => l.screens)).toEqual(["8–11 màn", "9 màn"]);
    expect(lessonsOf(t).every((r) => r.lesson.published)).toBe(true);
    expect(t.open).toBe(true);
  });
  it("giữ nguyên chữ của chủ đề và bài, không mang thẻ hay truyện", () => {
    const t = thue();
    expect([t.id, t.title, t.hook, t.terms.length]).toEqual(["thue", "Thuế", "Làm thêm 10 triệu, sao về có 9?", 9]);
    expect(lessonsOf(t).map((r) => [r.number, r.level, r.lesson.id, r.lesson.minutes])).toEqual([
      [1, 1, "thue-01", 1],
      [2, 1, "thue-02", 2],
      [3, 2, "thue-03", 3],
      [4, 2, "thue-05", 2],
      [5, 2, "thue-07", 2],
      [6, 3, "thue-04", 3],
      [7, 3, "thue-06", 2],
    ]);
    const json = JSON.stringify(summarizeGroups());
    expect(json).not.toContain("Nhắc lại chút");
    expect(json).not.toContain("Đây là Minh.");
    expect(Object.keys(t.levels[0].lessons[0]).sort()).toEqual(
      ["id", "keywords", "minutes", "published", "screens", "title"].sort(),
    );
  });
  it("chủ đề đang viết: open false, bậc rỗng", () => {
    const bhxh = summarizeTopic(getTopic("bhxh")!);
    expect(bhxh.open).toBe(false);
    expect(bhxh.levels.map((l) => l.lessons.length)).toEqual([0, 0, 0]);
    expect(summarizeGroups().flatMap((g) => g.topics.map((x) => [x.id, x.open]))).toEqual([
      ["thue", true],
      ["bhxh", false],
      ["bhyt", false],
      ["luong-huu", false],
      ["gross-net", true],
    ]);
  });
  it("bài đang viết: published false, screens null", () => {
    const draft = { id: "x", title: "x", minutes: 1, keywords: "" };
    const t = summarizeTopic({ ...getTopic("bhxh")!, levels: [{ lessons: [draft] }, { lessons: [] }, { lessons: [] }] });
    expect(t.levels[0].lessons[0]).toMatchObject({ published: false, screens: null });
    expect(t.open).toBe(false);
  });
});

describe("nextTopic theo nhóm", () => {
  it("đi theo lộ trình, hết thì undefined", () => {
    const [tien] = summarizeGroups();
    expect(nextTopic(tien, "thue")?.id).toBe("bhxh");
    expect(nextTopic(tien, "gross-net")).toBeUndefined();
    expect(nextTopic(tien, "khong-co")).toBeUndefined();
  });
});

describe("bậc xong và dòng nhắc", () => {
  it("tên ba bậc", () => expect(LEVEL_NAMES).toEqual(["Nó là gì", "Nó đụng tới mình thế nào", "Mình tự xử lý được"]));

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
  it("dữ liệu thật: xem thẻ 1 thôi thì bậc 1 của Thuế chưa xong (còn bài 2); xem đủ bảy bài thì ba bậc xong", () => {
    expect(levelsDone(thue(), ["thue-01"])).toEqual([false, false, false]);
    expect(levelsDone(thue(), ["thue-01", "thue-02"])).toEqual([true, false, false]);
    expect(levelsDone(thue(), ["thue-01", "thue-02", "thue-03", "thue-04"])).toEqual([true, false, false]);
    expect(levelsDone(thue(), ["thue-01", "thue-02", "thue-03", "thue-05", "thue-04"])).toEqual([true, false, false]);
    expect(levelsDone(thue(), ["thue-01", "thue-02", "thue-03", "thue-05", "thue-07", "thue-04", "thue-06"])).toEqual([true, true, true]);
  });
  it("dòng nhắc: chỉ ở bậc có bài mở được, chưa xong, và bậc trước chưa xong", () => {
    const t = fake([[L("a")], [L("c")], [L("e", false)]]);
    expect(levelHints(t, [])).toEqual([null, "nên xong bậc 1 trước, nhưng vào luôn cũng được", null]);
    expect(levelHints(t, ["a"])).toEqual([null, null, null]);
    const u = fake([[L("a")], [L("c")], [L("e")]]);
    expect(levelHints(u, ["a"])).toEqual([null, null, "nên xong bậc 2 trước, nhưng vào luôn cũng được"]);
    expect(levelHints(thue(), [])).toEqual([
      null,
      "nên xong bậc 1 trước, nhưng vào luôn cũng được",
      "nên xong bậc 2 trước, nhưng vào luôn cũng được",
    ]);
  });
  it("bài tình huống là bài đã đăng: bậc 1 có thẻ đã xong + tình huống chưa xong → bậc 1 chưa xong (đợt 2 lên)", () => {
    // Bản gọn của ca cũ: "b" là bài có story (published), "a" là thẻ chạm.
    const t = fake([[L("a"), L("b")], [L("c", false)], [L("e", false)]]);
    expect(levelsDone(t, ["a"])).toEqual([false, false, false]);
    expect(levelsDone(t, ["a", "b"])).toEqual([true, false, false]);
  });
  it("dòng nhắc không nhắc xong bậc trước khi bậc trước không có bài đăng", () => {
    const t = fake([[L("a", false)], [L("c")], [L("e")]]);
    expect(levelHints(t, [])).toEqual([null, null, "nên xong bậc 2 trước, nhưng vào luôn cũng được"]);
    const t2 = fake([[L("a", false)], [L("c", false)], [L("e")]]);
    expect(levelHints(t2, [])).toEqual([null, null, null]);
  });
});
