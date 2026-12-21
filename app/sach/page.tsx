import { BookShelf } from "@/components/shelf/BookShelf";
import { books } from "@/lib/content";

export default function ShelfPage() {
  return <BookShelf books={books} />;
}
