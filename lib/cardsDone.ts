// Danh sách thẻ đã xem tới màn cuối, lưu trên máy người đọc. localStorage bị chặn → mất dấu, không lỗi.
const KEY = "tie:cards-done";

/** Đọc lỗi, giá trị hỏng hoặc không phải mảng chuỗi → []. */
export function getCardsDone(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) && v.every((x) => typeof x === "string") ? v : [];
  } catch {
    return [];
  }
}

/** Thêm id thẻ vào danh sách (không ghi trùng); ghi lỗi thì bỏ qua. */
export function markCardDone(id: string): void {
  const done = getCardsDone();
  if (done.includes(id)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([...done, id]));
  } catch {
    /* bỏ qua */
  }
}
