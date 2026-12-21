import { TopicHome } from "@/components/home/TopicHome";
import { topics } from "@/lib/topics";

export default function HomePage() {
  return <TopicHome topics={topics} />;
}
