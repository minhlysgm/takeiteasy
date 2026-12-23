import { groups } from "@/content/topics";
import type { Card, Group, Lesson, Story, Topic } from "@/content/topics/types";

export { groups };

export const LEVEL_NAMES = ["Nó là gì", "Nó đụng tới mình thế nào", "Mình tự xử lý được"] as const;
export type LevelNo = 1 | 2 | 3;
/** number đếm từ 1, xuyên ba bậc. */
export interface LessonRef {
  lesson: Lesson;
  level: LevelNo;
  number: number;
}

/** Phẳng, theo thứ tự lộ trình. */
export const topics: Topic[] = groups.flatMap((g) => g.topics);

export function getTopic(id: string): Topic | undefined {
  return topics.find((t) => t.id === id);
}

export function groupOf(topicId: string): Group | undefined {
  return groups.find((g) => g.topics.some((t) => t.id === topicId));
}

export function lessonsOf(topic: Topic): LessonRef[] {
  let number = 0;
  return topic.levels.flatMap((level, i) =>
    level.lessons.map((lesson) => ({ lesson, level: (i + 1) as LevelNo, number: ++number })),
  );
}

/** Bài đã đăng = có thẻ chạm hoặc tình huống; không có cả hai thì còn "đang viết". */
export function isPublished(lesson: Lesson): boolean {
  return !!(lesson.card || lesson.story);
}

/** Có ít nhất một bài đã đăng. */
export function isOpen(topic: Topic): boolean {
  return lessonsOf(topic).some((r) => isPublished(r.lesson));
}

/** index là chuỗi lấy từ URL; chỉ nhận dạng /^[1-9]\d*$/; trả cả bài đang viết. */
export function getLesson(topicId: string, index: string): ({ topic: Topic } & LessonRef) | undefined {
  if (!/^[1-9]\d*$/.test(index)) return undefined;
  const topic = getTopic(topicId);
  if (!topic) return undefined;
  const ref = lessonsOf(topic)[Number(index) - 1];
  return ref ? { topic, ...ref } : undefined;
}

export function allCards(): { topic: Topic; card: Card; number: number }[] {
  return topics.flatMap((topic) =>
    lessonsOf(topic).flatMap((r) => (r.lesson.card ? [{ topic, card: r.lesson.card, number: r.number }] : [])),
  );
}

export function allStories(): { topic: Topic; story: Story; number: number }[] {
  return topics.flatMap((topic) =>
    lessonsOf(topic).flatMap((r) => (r.lesson.story ? [{ topic, story: r.lesson.story, number: r.number }] : [])),
  );
}

/** Bậc xong khi mọi bài đã đăng của bậc đều xong; bậc chưa có bài đăng thì chưa xong. */
export function levelsDone(topic: Topic, done: string[]): [boolean, boolean, boolean] {
  const f = (i: number) => {
    const open = topic.levels[i].lessons.filter(isPublished);
    return open.length > 0 && open.every((l) => done.includes(l.id));
  };
  return [f(0), f(1), f(2)];
}

/** Dòng nhắc ở bậc có bài mở được, chưa xong, khi bậc trước có bài đã đăng mà chưa xong. */
export function levelHints(topic: Topic, done: string[]): [null, string | null, string | null] {
  const d = levelsDone(topic, done);
  const hint = (i: 1 | 2) =>
    topic.levels[i].lessons.some(isPublished) &&
    !d[i] &&
    topic.levels[i - 1].lessons.some(isPublished) &&
    !d[i - 1]
      ? `nên xong bậc ${i} trước, nhưng vào luôn cũng được`
      : null;
  return [null, hint(1), hint(2)];
}

/** Chủ đề kế trong cùng nhóm. */
export function nextTopic(topicId: string): Topic | undefined {
  const list = groupOf(topicId)?.topics ?? [];
  const i = list.findIndex((t) => t.id === topicId);
  return i >= 0 ? list[i + 1] : undefined;
}

/** 12000 → "12.000đ" (tự chèn dấu chấm, không phụ thuộc locale). */
export function formatVnd(n: number): string {
  return `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}đ`;
}

/** "2026-12-18" → "18/12/2026". */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Đếm cụm cách nhau bởi khoảng trắng; dấu câu và ngoặc kép không tính, "5.000đ" là 1. */
export function countSyllables(s: string): number {
  return s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Tiền thuế nằm trong giá đã gồm thuế: price * rate / (100 + rate). */
export function taxIncluded(price: number, rate: number): number {
  return (price * rate) / (100 + rate);
}
