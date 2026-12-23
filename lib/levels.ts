// Hàm thuần về bậc và lộ trình, chạy trên bản gọn (TopicSummary); không nhập nội dung,
// nên component phía trình duyệt nhập từ đây (không nhập `lib/topics`).
import type { TopicSummary } from "@/content/topics/types";

export const LEVEL_NAMES = ["Nó là gì", "Nó đụng tới mình thế nào", "Mình tự xử lý được"] as const;
export type LevelNo = 1 | 2 | 3;

/** Phẳng, theo thứ tự lộ trình; number đếm từ 1, xuyên ba bậc. Chạy trên cả Topic lẫn TopicSummary. */
export function lessonsOf<L>(topic: { levels: readonly { lessons: readonly L[] }[] }): {
  lesson: L;
  level: LevelNo;
  number: number;
}[] {
  let number = 0;
  return topic.levels.flatMap((level, i) =>
    level.lessons.map((lesson) => ({ lesson, level: (i + 1) as LevelNo, number: ++number })),
  );
}

/** Bậc xong khi mọi bài đã đăng của bậc đều xong; bậc chưa có bài đăng thì chưa xong. */
export function levelsDone(topic: TopicSummary, done: string[]): [boolean, boolean, boolean] {
  const f = (i: number) => {
    const open = topic.levels[i].lessons.filter((l) => l.published);
    return open.length > 0 && open.every((l) => done.includes(l.id));
  };
  return [f(0), f(1), f(2)];
}

/** Dòng nhắc ở bậc có bài mở được, chưa xong, khi bậc trước có bài đã đăng mà chưa xong. */
export function levelHints(topic: TopicSummary, done: string[]): [null, string | null, string | null] {
  const d = levelsDone(topic, done);
  const published = (i: number) => topic.levels[i].lessons.some((l) => l.published);
  const hint = (i: 1 | 2) =>
    published(i) && !d[i] && published(i - 1) && !d[i - 1]
      ? `nên xong bậc ${i} trước, nhưng vào luôn cũng được`
      : null;
  return [null, hint(1), hint(2)];
}

/** Chủ đề kế trong cùng nhóm (thứ tự = lộ trình). */
export function nextTopic<T extends { id: string }>(group: { topics: readonly T[] }, topicId: string): T | undefined {
  const i = group.topics.findIndex((t) => t.id === topicId);
  return i >= 0 ? group.topics[i + 1] : undefined;
}
