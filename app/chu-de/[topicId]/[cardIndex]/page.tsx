import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TapCard } from "@/components/card/TapCard";
import { getCard } from "@/lib/topics";

interface Props {
  params: Promise<{ topicId: string; cardIndex: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topicId, cardIndex } = await params;
  const found = getCard(topicId, cardIndex);
  return found ? { title: `${found.card.question} — takeiteasy` } : {};
}

/** Thẻ chạm `/chu-de/<chủ đề>/<số thẻ>`; đường dẫn không có thật → về trang chủ. */
export default async function CardPage({ params }: Props) {
  const { topicId, cardIndex } = await params;
  const found = getCard(topicId, cardIndex);
  if (!found) redirect("/");
  return <TapCard topic={found.topic} card={found.card} number={found.number} />;
}
