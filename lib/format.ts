// Hàm thuần, không nhập nội dung: component phía trình duyệt nhập từ đây (không nhập `lib/topics`).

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
