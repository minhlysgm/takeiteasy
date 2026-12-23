import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TopicPage } from "@/components/topic/TopicPage";
import { getTopic, groupOf, isOpen, summarizeTopic } from "@/lib/topics";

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
  // Chỉ gửi bản gọn: màn thẻ và lời tình huống không xuống trình duyệt.
  const slim = { id: group.id, title: group.title, topics: group.topics.map(summarizeTopic) };
  return <TopicPage topic={summarizeTopic(topic)} group={slim} />;
}
