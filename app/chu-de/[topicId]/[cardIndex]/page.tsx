import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TapCard } from "@/components/card/TapCard";
import { getLesson, getTopic, isOpen } from "@/lib/topics";

interface Props {
  params: Promise<{ topicId: string; cardIndex: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topicId, cardIndex } = await params;
  const found = getLesson(topicId, cardIndex);
  return found?.lesson.card ? { title: `${found.lesson.title} — Người thú vị` } : {};
}

/** Bài `/chu-de/<chủ đề>/<số bài>`: chủ đề không mở được → thư viện; bài không có thật hoặc đang viết → trang chủ đề. */
export default async function CardPage({ params }: Props) {
  const { topicId, cardIndex } = await params;
  const topic = getTopic(topicId);
  if (!topic || !isOpen(topic)) redirect("/");
  const found = getLesson(topicId, cardIndex);
  const card = found?.lesson.card;
  if (!found || !card) redirect(`/chu-de/${topicId}`);
  return <TapCard topic={found.topic} card={card} level={found.level} />;
}
