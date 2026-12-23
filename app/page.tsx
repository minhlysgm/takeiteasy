import { Library } from "@/components/home/Library";
import { suggestions } from "@/content/topics";
import { summarizeGroups } from "@/lib/topics";

/** Máy chủ chỉ gửi bản gọn (tên, số màn, đã đăng chưa); lời bài không xuống trình duyệt. */
export default function HomePage() {
  return <Library groups={summarizeGroups()} suggestions={suggestions} />;
}
