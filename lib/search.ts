import type { GroupSummary, LessonSummary, TopicSummary } from "@/content/topics/types";
import { lessonsOf, type LevelNo } from "@/lib/levels";

/** Viết thường, bỏ dấu, đ → d. */
export function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d");
}

/** fold rồi tách tại mọi ký tự không thuộc [a-z0-9%]. */
export function words(s: string): string[] {
  return fold(s)
    .split(/[^a-z0-9%]+/)
    .filter(Boolean);
}

const FILLER = new Set("sao la gi thi co khong cua tui toi the nao vay ma".split(" "));

/** Chữ trong câu hỏi, bỏ chữ đệm; nếu bỏ hết thì giữ đủ. */
export function queryTerms(q: string): string[] {
  const all = words(q);
  const kept = all.filter((w) => !FILLER.has(w));
  return kept.length > 0 ? kept : all;
}

export type SearchHit =
  | { kind: "topic"; topic: TopicSummary; group: GroupSummary }
  | { kind: "lesson"; topic: TopicSummary; lesson: LessonSummary; level: LevelNo; number: number };

/** Mọi chữ trừ chữ cuối khớp đúng; chữ cuối chỉ cần là phần đầu (đang gõ dở). */
function matches(terms: string[], haystack: string[]): boolean {
  const set = new Set(haystack);
  const last = terms.length - 1;
  return terms.every((t, i) => (i < last ? set.has(t) : haystack.some((w) => w.startsWith(t))));
}

export function search(q: string, groups: GroupSummary[]): SearchHit[] {
  const terms = queryTerms(q);
  if (terms.length === 0) return [];
  const hits: SearchHit[] = [];
  for (const group of groups) {
    for (const topic of group.topics) {
      if (matches(terms, words(`${topic.title} ${topic.hook} ${topic.keywords}`))) {
        hits.push({ kind: "topic", topic, group });
      }
      for (const { lesson, level, number } of lessonsOf(topic)) {
        if (matches(terms, words(`${lesson.title} ${lesson.keywords}`))) {
          hits.push({ kind: "lesson", topic, lesson, level, number });
        }
      }
    }
  }
  return hits;
}
