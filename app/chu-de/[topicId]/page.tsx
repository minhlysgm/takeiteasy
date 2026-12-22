import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TopicPage } from "@/components/topic/TopicPage";
import { getTopic, groupOf, isOpen } from "@/lib/topics";

interface Props {
  params: Promise<{ topicId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topicId } = await params;
  const topic = getTopic(topicId);
  return topic && isOpen(topic) ? { title: `${topic.title} — Người thú vị` } : {};
}

/** Trang một chủ đề; chủ đề không có hoặc còn đang viết → về thư viện. */
export default async function TopicRoute({ params }: Props) {
  const { topicId } = await params;
  const topic = getTopic(topicId);
  const group = groupOf(topicId);
  if (!topic || !group || !isOpen(topic)) redirect("/");
  return <TopicPage topic={topic} group={group} />;
}
