import type { Figure, FigurePart, Story, StoryScreen, StorySay } from "@/content/topics/types";
import { countSyllables } from "@/lib/format";

export function screenById(story: Story, id: string): StoryScreen | undefined {
  return story.screens.find((s) => s.id === id);
}

/** Các màn có thể đi tới từ màn này (trò cuối: chỉ cạnh "chơi lại"). */
export function nextIds(s: StoryScreen): string[] {
  if (s.kind === "say") return s.next ? [s.next] : [];
  if (s.kind === "choice") return s.options.map((o) => o.to);
  return [s.again.to];
}

/** Màn cuối: màn kể không có `next`, hoặc trò cuối. */
export function isEnd(s: StoryScreen): boolean {
  return s.kind === "salary-game" || (s.kind === "say" && !s.next);
}

/** Cạnh để đi tiếp trên đường tới màn cuối: màn cuối thì không đi tiếp (bỏ cạnh again). */
const forward = (s: StoryScreen): string[] => (isEnd(s) ? [] : nextIds(s));

/** Thời lượng hoạt hình của một chữ (`.fig-word` trong app/globals.css), tính bằng ms. */
const WORD_MS = 240;

/** Mỗi dòng hiện từng tiếng, cách nhau `step` giây (mặc định 0,07). */
export const DEFAULT_STEP = 0.07;

/** Tiếng của một dòng — tách đúng như trình chơi vẽ từng ô chữ. */
export const wordsOf = (text: string): string[] => text.split(" ");

/**
 * Mốc (ms, từ lúc vào màn) mà màn kể vẽ xong: muộn hơn `duration` nếu chữ cuối còn đang hiện
 * (giờ chữ cuối hiện + thời lượng hoạt hình của nó).
 */
export function drawEndMs(s: StorySay): number {
  const lastWord = Math.max(
    0,
    ...s.lines.map((l) => (l.at + (wordsOf(l.text).length - 1) * (l.step ?? DEFAULT_STEP)) * 1000 + WORD_MS),
  );
  return Math.max(s.duration * 1000, lastWord);
}

const textsOf = (parts: FigurePart[]): Extract<FigurePart, { kind: "text" }>[] =>
  parts.flatMap((p) => (p.kind === "group" ? textsOf(p.parts) : p.kind === "text" ? [p] : []));

const figureProblems = (f: Figure, at: string): string[] => {
  const out: string[] = [];
  if (!f.crop) out.push(`${at}: hình không có crop`);
  for (const t of textsOf(f.parts)) if (t.size < 20) out.push(`${at}: chữ "${t.text}" cỡ ${t.size} < 20`);
  return out;
};

/** Soát luật nội dung và đồ thị của một tình huống; rỗng = hợp lệ. */
export function storyProblems(story: Story): string[] {
  const out: string[] = [];
  const err = (screen: string, msg: string) => out.push(`${story.id} màn ${screen}: ${msg}`);
  const ids = new Set<string>();
  for (const s of story.screens) {
    if (ids.has(s.id)) err(s.id, "id trùng");
    ids.add(s.id);
  }

  // Cạnh trỏ tới màn không có
  const dangling = new Set<string>();
  if (!ids.has(story.start)) err(story.start, "start trỏ tới màn không có");
  for (const s of story.screens) {
    const label = s.kind === "say" ? "next" : s.kind === "choice" ? "to" : "again.to";
    for (const to of nextIds(s)) {
      if (!ids.has(to)) {
        err(s.id, `${label} trỏ tới màn "${to}" không có`);
        dangling.add(s.id);
      }
    }
  }

  // Tới được từ start
  const reach = new Set<string>();
  const stack = ids.has(story.start) ? [story.start] : [];
  while (stack.length) {
    const id = stack.pop()!;
    if (reach.has(id)) continue;
    reach.add(id);
    const s = screenById(story, id);
    if (s) for (const to of forward(s)) if (ids.has(to)) stack.push(to);
  }
  for (const s of story.screens) if (!reach.has(s.id) && ids.has(story.start)) err(s.id, "không nối từ màn đầu");

  // Từ đó tới được màn cuối (ngược từ các màn cuối)
  const canEnd = new Set<string>(story.screens.filter(isEnd).map((s) => s.id));
  for (let grew = true; grew; ) {
    grew = false;
    for (const s of story.screens) {
      if (!canEnd.has(s.id) && forward(s).some((to) => canEnd.has(to))) {
        canEnd.add(s.id);
        grew = true;
      }
    }
  }
  for (const s of story.screens) {
    if (reach.has(s.id) && !canEnd.has(s.id) && !dangling.has(s.id)) err(s.id, "không tới được màn cuối");
  }

  for (const s of story.screens) {
    if (s.kind === "say") {
      const n = countSyllables(s.lines.map((l) => l.text).join(" "));
      if (n > 35) err(s.id, `kể ${n} tiếng > 35`);
      for (const m of figureProblems(s.figure, `${story.id} màn ${s.id}`)) out.push(m);
    } else if (s.kind === "choice" && (s.options.length < 2 || s.options.length > 3)) {
      err(s.id, `có ${s.options.length} phương án, cần 2–3`);
    }
  }
  if (story.sources.length === 0) out.push(`${story.id}: không có dòng nguồn`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(story.checkedOn)) out.push(`${story.id}: checkedOn không phải YYYY-MM-DD`);
  return out;
}

/** Số màn đi qua từ start tới màn cuối đầu tiên gặp, ngắn nhất và dài nhất (không tính cạnh again). */
export function storyLengths(story: Story): { min: number; max: number } {
  const memo = new Map<string, { min: number; max: number } | null>();
  const walk = (id: string, path: Set<string>): { min: number; max: number } | null => {
    const s = screenById(story, id);
    if (!s || path.has(id)) return null;
    if (memo.has(id)) return memo.get(id)!;
    let res: { min: number; max: number } | null;
    if (isEnd(s)) res = { min: 1, max: 1 };
    else {
      const next = new Set(path).add(id);
      const subs = forward(s).flatMap((to) => walk(to, next) ?? []);
      res = subs.length
        ? { min: 1 + Math.min(...subs.map((x) => x.min)), max: 1 + Math.max(...subs.map((x) => x.max)) }
        : null;
    }
    memo.set(id, res);
    return res;
  };
  return walk(story.start, new Set()) ?? { min: 0, max: 0 };
}
