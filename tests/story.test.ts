import { describe, expect, it } from "vitest";
import type { Figure, Story, StoryScreen } from "@/content/topics/types";
import { drawEndMs, isEnd, nextIds, screenById, storyLengths, storyProblems } from "@/lib/story";
import { story03 } from "@/content/topics/thue/story-03";

const fig = (size = 24): Figure => ({
  alt: "hình mẫu",
  crop: { y: 0, h: 300 },
  parts: [
    { kind: "path", d: "M 10 10 L 50 50", tone: "ink" },
    { kind: "group", enter: "fall", at: 1, parts: [{ kind: "text", text: "nhãn", x: 100, y: 100, size, tone: "text" }] },
  ],
});

const say = (id: string, next?: string): StoryScreen => ({
  kind: "say",
  id,
  figure: fig(),
  lines: [{ at: 0.5, text: "Một câu ngắn thôi." }],
  duration: 2,
  ...(next ? { next } : {}),
});

/** s0 → c (a | b) ; a → a2 → end ; b → g (trò cuối, again → c). */
function sample(): Story {
  return {
    id: "mau-01",
    start: "s0",
    screens: [
      say("s0", "c"),
      { kind: "choice", id: "c", question: "Chọn gì?", prompt: "chọn đi", options: [{ label: "A", to: "a" }, { label: "B", to: "b" }] },
      say("a", "a2"),
      say("a2", "end"),
      say("end"),
      say("b", "g"),
      {
        kind: "salary-game",
        id: "g",
        title: "Trò",
        intro: "vào",
        options: [{ label: "10 triệu", self: "x", summary: "y" }],
        defaultIndex: 0,
        selfLabel: "tự",
        delegateLabel: "uỷ quyền",
        delegateResult: "kết quả",
        note: "ghi chú",
        again: { label: "chọn nhánh kia", to: "c" },
      },
    ],
    sourceTitle: "Số lấy ở đâu?",
    sources: ["Điều 1, Luật mẫu."],
    checkedOn: "2026-12-23",
  };
}

const mutate = (f: (s: Story) => void) => {
  const s = sample();
  f(s);
  return storyProblems(s);
};
const get = (s: Story, id: string) => s.screens.find((x) => x.id === id)!;

describe("storyProblems", () => {
  it("story mẫu hợp lệ", () => expect(storyProblems(sample())).toEqual([]));

  it("again.to trỏ màn không có → đúng một lỗi", () => {
    expect(mutate((s) => ((get(s, "g") as Extract<StoryScreen, { kind: "salary-game" }>).again.to = "zz"))).toEqual([
      "mau-01 màn g: again.to trỏ tới màn \"zz\" không có",
    ]);
  });
  it("next trỏ màn không có → báo lỗi chỉ đích danh", () => {
    const p = mutate((s) => ((get(s, "a") as Extract<StoryScreen, { kind: "say" }>).next = "zz"));
    expect(p).toContain("mau-01 màn a: next trỏ tới màn \"zz\" không có");
  });
  it("start trỏ màn không có", () => {
    expect(mutate((s) => (s.start = "zz"))).toContain("mau-01 màn zz: start trỏ tới màn không có");
  });
  it("màn mồ côi", () => {
    expect(mutate((s) => s.screens.push(say("o", "end")))).toEqual(["mau-01 màn o: không nối từ màn đầu"]);
  });
  it("id trùng", () => {
    expect(mutate((s) => s.screens.push(say("a", "end")))).toContain("mau-01 màn a: id trùng");
  });
  it("màn kể 36 tiếng", () => {
    const p = mutate((s) => {
      (get(s, "s0") as Extract<StoryScreen, { kind: "say" }>).lines = [
        { at: 0, text: Array(20).fill("tiếng").join(" ") },
        { at: 2, text: Array(16).fill("chữ").join(" ") },
      ];
    });
    expect(p).toEqual(["mau-01 màn s0: kể 36 tiếng > 35"]);
  });
  it("màn kể đúng 35 tiếng thì được", () => {
    expect(
      mutate((s) => {
        (get(s, "s0") as Extract<StoryScreen, { kind: "say" }>).lines = [{ at: 0, text: Array(35).fill("tiếng").join(" ") }];
      }),
    ).toEqual([]);
  });
  it("chữ trong hình size 19 (kể cả trong group)", () => {
    expect(mutate((s) => ((get(s, "a") as Extract<StoryScreen, { kind: "say" }>).figure = fig(19)))).toEqual([
      "mau-01 màn a: chữ \"nhãn\" cỡ 19 < 20",
    ]);
  });
  it("hình không có crop", () => {
    expect(mutate((s) => delete (get(s, "a") as Extract<StoryScreen, { kind: "say" }>).figure.crop)).toEqual([
      "mau-01 màn a: hình không có crop",
    ]);
  });
  it("sources rỗng", () => {
    expect(mutate((s) => (s.sources = []))).toEqual(["mau-01: không có dòng nguồn"]);
  });
  it("checkedOn sai dạng", () => {
    expect(mutate((s) => (s.checkedOn = "23/12/2026"))).toEqual(["mau-01: checkedOn không phải YYYY-MM-DD"]);
  });
  it("choice có 1 hoặc 4 phương án", () => {
    const c = (s: Story) => get(s, "c") as Extract<StoryScreen, { kind: "choice" }>;
    expect(mutate((s) => (c(s).options = [{ label: "A", to: "a" }]))).toContain(
      "mau-01 màn c: có 1 phương án, cần 2–3",
    );
    expect(
      mutate((s) => c(s).options.push({ label: "C", to: "a" }, { label: "D", to: "b" })),
    ).toEqual(["mau-01 màn c: có 4 phương án, cần 2–3"]);
  });
  it("vòng lặp không có lối ra → không tới được màn cuối", () => {
    const p = mutate((s) => {
      (get(s, "a") as Extract<StoryScreen, { kind: "say" }>).next = "c";
      (get(s, "b") as Extract<StoryScreen, { kind: "say" }>).next = "c";
    });
    expect(p).toContain("mau-01 màn a: không tới được màn cuối");
    expect(p).toContain("mau-01 màn c: không tới được màn cuối");
  });
  it("vòng lặp a → c → a không có lối ra: một nhánh vẫn có lối thì c không bị báo", () => {
    const p = mutate((s) => ((get(s, "a2") as Extract<StoryScreen, { kind: "say" }>).next = "c"));
    // a, a2 quay về c, nhưng c còn lối qua b → g
    expect(p.filter((x) => x.includes("không tới được màn cuối"))).toEqual([]);
    expect(p).toContain("mau-01 màn end: không nối từ màn đầu");
  });
});

describe("tiện ích đồ thị", () => {
  const s = sample();
  it("screenById", () => {
    expect(screenById(s, "a")?.id).toBe("a");
    expect(screenById(s, "zz")).toBeUndefined();
  });
  it("nextIds", () => {
    expect(nextIds(get(s, "s0"))).toEqual(["c"]);
    expect(nextIds(get(s, "end"))).toEqual([]);
    expect(nextIds(get(s, "c"))).toEqual(["a", "b"]);
    expect(nextIds(get(s, "g"))).toEqual(["c"]);
  });
  it("isEnd", () => {
    expect(isEnd(get(s, "end"))).toBe(true);
    expect(isEnd(get(s, "g"))).toBe(true);
    expect(isEnd(get(s, "s0"))).toBe(false);
    expect(isEnd(get(s, "c"))).toBe(false);
  });
  it("storyLengths: nhánh a dài 5 màn, nhánh b dài 4 (không tính cạnh again)", () => {
    expect(storyLengths(s)).toEqual({ min: 4, max: 5 });
  });
});

describe("drawEndMs", () => {
  const sayOf = (duration: number, lines: { at: number; text: string; step?: number }[]): StoryScreen =>
    ({ kind: "say", id: "x", figure: fig(), lines, duration }) as StoryScreen;
  const asSay = (x: StoryScreen) => {
    if (x.kind !== "say") throw new Error("say");
    return x;
  };

  it("dòng cuối còn đang hiện chữ sau `duration` → tính tới chữ cuối + 0,24 giây", () => {
    // 5 tiếng, at 0.9, step 0.07 → chữ cuối hiện ở 0.9 + 4*0.07 = 1.18s, + 0.24s = 1420ms
    expect(drawEndMs(asSay(sayOf(1, [{ at: 0.9, text: "một hai ba bốn năm" }])))).toBeCloseTo(1420, 5);
  });
  it("dòng ngắn xong sớm → giữ `duration`", () => {
    expect(drawEndMs(asSay(sayOf(3, [{ at: 0.5, text: "Một câu ngắn thôi." }])))).toBe(3000);
  });
  it("dùng `step` của từng dòng và lấy dòng muộn nhất", () => {
    const s = asSay(sayOf(1, [{ at: 0.2, text: "a b" }, { at: 0.5, step: 0.5, text: "a b c" }]));
    expect(drawEndMs(s)).toBeCloseTo((0.5 + 2 * 0.5) * 1000 + 240, 5);
  });
  it("có màn thật của bài 3 chạy lố `duration` (để e2e tiêu chí 11 có chỗ thử)", () => {
    const over = story03.screens.filter((x) => x.kind === "say" && drawEndMs(x) > x.duration * 1000);
    expect(over.length).toBeGreaterThan(0);
  });
});
