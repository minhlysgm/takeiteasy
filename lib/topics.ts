import { topics } from "@/content/topics";
import type { Card, Topic } from "@/content/topics/types";

export { topics };

export function getTopic(id: string): Topic | undefined {
  return topics.find((t) => t.id === id);
}

/** index là chuỗi lấy từ URL; chỉ nhận dạng /^[1-9]\d*$/ và phải có thẻ đó. */
export function getCard(
  topicId: string,
  index: string,
): { topic: Topic; card: Card; number: number } | undefined {
  if (!/^[1-9]\d*$/.test(index)) return undefined;
  const topic = getTopic(topicId);
  const number = Number(index);
  const card = topic?.cards[number - 1];
  return topic && card ? { topic, card, number } : undefined;
}

/** 12000 → "12.000đ" (tự chèn dấu chấm, không phụ thuộc locale). */
export function formatVnd(n: number): string {
  return `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}đ`;
}

/** "2026-12-18" → "18/12/2026". */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Đếm cụm cách nhau bởi khoảng trắng; dấu câu và ngoặc kép không tính, "5.000đ" là 1. */
export function countSyllables(s: string): number {
  return s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Tiền thuế nằm trong giá đã gồm thuế: price * rate / (100 + rate). */
export function taxIncluded(price: number, rate: number): number {
  return (price * rate) / (100 + rate);
}
