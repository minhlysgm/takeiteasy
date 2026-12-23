import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { TapCard } from "@/components/card/TapCard";
import { StoryPlayer } from "@/components/story/StoryPlayer";
import { getLesson, getTopic, isOpen, isPublished } from "@/lib/topics";

// viewport-fit=cover: để iPhone cho vẽ tới sát đáy; chân trang bài (TapCard, StoryPlayer) và tấm "nguồn" chừa vạch home bằng safe-area-inset-bottom
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

interface Props {
  params: Promise<{ topicId: string; cardIndex: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topicId, cardIndex } = await params;
  const found = getLesson(topicId, cardIndex);
  return found && isPublished(found.lesson) ? { title: `${found.lesson.title} — Người thú vị` } : {};
}

/**
 * Bài `/chu-de/<chủ đề>/<số bài>`: thẻ chạm hoặc tình huống. Chủ đề không mở được → thư viện;
 * bài không có thật hoặc đang viết → trang chủ đề.
 */
export default async function CardPage({ params }: Props) {
  const { topicId, cardIndex } = await params;
  const topic = getTopic(topicId);
  if (!topic || !isOpen(topic)) redirect("/");
  const found = getLesson(topicId, cardIndex);
  if (!found) redirect(`/chu-de/${topicId}`);
  const { card, story, title } = found.lesson;
  const slim = { id: found.topic.id, title: found.topic.title }; // chỉ gửi xuống trình duyệt phần client cần
  if (card) return <TapCard topic={slim} card={card} level={found.level} />;
  if (story) return <StoryPlayer topic={slim} story={story} level={found.level} title={title} />;
  redirect(`/chu-de/${topicId}`);
}
