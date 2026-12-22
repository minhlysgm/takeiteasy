import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TapCard } from "@/components/card/TapCard";
import { getLesson } from "@/lib/topics";

interface Props {
  params: Promise<{ topicId: string; cardIndex: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topicId, cardIndex } = await params;
  const found = getLesson(topicId, cardIndex);
  const card = found?.lesson.card;
  return card ? { title: `${card.question} — takeiteasy` } : {};
}

/** Thẻ chạm `/chu-de/<chủ đề>/<số thẻ>`; đường dẫn không có thật → về trang chủ. */
export default async function CardPage({ params }: Props) {
  const { topicId, cardIndex } = await params;
  const found = getLesson(topicId, cardIndex);
  const card = found?.lesson.card;
  if (!found || !card) redirect("/");
  return <TapCard topic={found.topic} card={card} number={found.number} />;
}
