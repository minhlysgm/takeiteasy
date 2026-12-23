// Chỉ dùng phía máy chủ (trang, test, script): nhập toàn bộ nội dung. Component phía trình duyệt
// nhập hàm thuần từ `lib/format`, `lib/levels` và nhận bản gọn (`summarizeGroups`) qua props.
import { groups } from "@/content/topics";
import type {
  Card,
  Group,
  GroupSummary,
  Lesson,
  LessonSummary,
  Story,
  Topic,
  TopicSummary,
} from "@/content/topics/types";
import { lessonsOf, type LevelNo } from "@/lib/levels";
import { storyLengths } from "@/lib/story";

export { groups };
export { LEVEL_NAMES, lessonsOf, type LevelNo } from "@/lib/levels";
export { countSyllables, formatDate, formatVnd, taxIncluded } from "@/lib/format";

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

/** Số màn hiện ở trang chủ đề: "7 màn" (thẻ), "8 màn" / "8–11 màn" (tình huống); đang viết = null. */
function screensOf(lesson: Lesson): string | null {
  if (lesson.card) return `${lesson.card.screens.length} màn`;
  if (lesson.story) {
    const { min, max } = storyLengths(lesson.story);
    return min === max ? `${min} màn` : `${min}–${max} màn`;
  }
  return null;
}

function summarizeLesson(lesson: Lesson): LessonSummary {
  const { id, title, minutes, keywords } = lesson;
  return { id, title, minutes, keywords, published: isPublished(lesson), screens: screensOf(lesson) };
}

/** Bản gọn của một chủ đề để gửi xuống trình duyệt: không có màn thẻ, không có lời tình huống. */
export function summarizeTopic(topic: Topic): TopicSummary {
  const { id, title, hook, keywords, terms, icon } = topic;
  const [a, b, c] = topic.levels;
  return {
    id,
    title,
    hook,
    keywords,
    terms,
    icon,
    open: isOpen(topic),
    levels: [
      { lessons: a.lessons.map(summarizeLesson) },
      { lessons: b.lessons.map(summarizeLesson) },
      { lessons: c.lessons.map(summarizeLesson) },
    ],
  };
}

export function summarizeGroups(): GroupSummary[] {
  return groups.map((g) => ({ id: g.id, title: g.title, topics: g.topics.map(summarizeTopic) }));
}
