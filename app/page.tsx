import { Library } from "@/components/home/Library";
import { groups, suggestions } from "@/content/topics";

export default function HomePage() {
  return <Library groups={groups} suggestions={suggestions} />;
}
