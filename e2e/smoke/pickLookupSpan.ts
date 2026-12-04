import { canLookUp, MAX_LOOKUP_CHARS, normalizeSelectionText } from "@/lib/selection";

/**
 * Chọn ngẫu nhiên một cụm 1–3 từ liền nhau ở vị trí ngẫu nhiên trong một đoạn ngẫu nhiên, để smoke tra nghĩa
 * gần như không bao giờ trúng cache 30 ngày của server (cache theo cặp chữ + câu) — nhờ vậy khoá Anthropic
 * hết hạn / bị thu hồi sẽ lộ ra. Logic thuần: nguồn random truyền vào để test lặp lại được.
 */

export interface SpanSource {
  chapterId: string;
  passageIndex: number; // 1-based, như URL
  caption: string;
}

export interface LookupSpan {
  chapterId: string;
  passageIndex: number;
  text: string; // đã normalizeSelectionText — đúng như server so khớp
  start: number;
  end: number;
}

const MAX_TRIES = 200;

export function pickLookupSpan(sources: SpanSource[], rand: () => number = Math.random): LookupSpan {
  const pick = (n: number) => Math.min(n - 1, Math.floor(rand() * n));
  if (sources.length === 0) throw new Error("Không có đoạn nào để chọn chữ tra.");

  for (let i = 0; i < MAX_TRIES; i++) {
    const src = sources[pick(sources.length)];
    const words = [...src.caption.matchAll(/\S+/g)];
    if (words.length === 0) continue;
    const first = pick(words.length);
    const count = 1 + pick(3);
    const last = Math.min(words.length - 1, first + count - 1);
    const start = words[first].index;
    const end = words[last].index + words[last][0].length;
    const text = normalizeSelectionText(src.caption.slice(start, end));
    if (!text || text.length > MAX_LOOKUP_CHARS || !canLookUp(text)) continue;
    return { chapterId: src.chapterId, passageIndex: src.passageIndex, text, start, end };
  }
  throw new Error(`Không chọn được chữ để tra sau ${MAX_TRIES} lần thử.`);
}
