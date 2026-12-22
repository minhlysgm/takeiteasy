export type Tone = "text" | "ink" | "accent"; // → token --text / --ink / --accent

/** `at` = giây bắt đầu chuyển động; không có `at` = hiện sẵn, không chuyển động. */
export type FigurePart =
  | { kind: "path"; d: string; tone: Tone; solid?: true; at?: number } // nét; solid = tô đặc cùng màu (đồng xu)
  | { kind: "fill"; d: string; tone: Tone; opacity: number; at?: number } // mảng tô không viền
  | {
      kind: "text";
      text: string;
      x: number;
      y: number;
      size: number;
      tone: Tone;
      anchor?: "middle";
      at?: number;
      enter?: "slide"; // chỉ có tác dụng khi có `at`; không có `at` thì đứng yên
    }
  | { kind: "group"; enter: "fall"; at: number; parts: FigurePart[] };

export interface Figure {
  alt: string;
  parts: FigurePart[];
  crop?: { y: number; h: number }; // khung nhìn cắt dọc: viewBox "0 y 360 h"; không có = "0 0 360 350"
}

export interface SayScreen {
  kind: "say";
  figure: Figure;
  say: string;
  strong?: true;
}

/** tax = 0 thì bắt buộc có note. */
export interface PickItem {
  id: string;
  name: string;
  price: number;
  tax: number;
  note?: string;
}

export interface PickScreen {
  kind: "pick";
  title: string;
  hint: string;
  items: PickItem[];
  totalLabel: string;
  yearLine: string; // chứa "{year}"
  jarLabel: string;
  jarAlt: string;
}

export type Screen = SayScreen | PickScreen;

export interface Card {
  id: string;
  question: string;
  minutes: number;
  rate: number; // % thuế đang dùng
  screens: Screen[];
  sourceTitle: string;
  sources: string[];
  checkedOn: string; // ISO "2026-12-18"
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  keywords: string;
  card?: Card; // không có card = đang viết
}

export interface Level {
  lessons: Lesson[];
}

export interface Topic {
  id: string;
  title: string;
  hook: string;
  keywords: string;
  terms: string[];
  icon: string; // một chuỗi `d` của <path>, khung 0 0 40 40
  levels: [Level, Level, Level];
}

export interface Group {
  id: string;
  title: string;
  topics: Topic[]; // thứ tự = lộ trình gợi ý
}
