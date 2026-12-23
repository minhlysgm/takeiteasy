export type Tone = "text" | "ink" | "accent" | "accent-strong"; // → token --text / --ink / --accent / --accent-strong

/** `at` = giây bắt đầu chuyển động; không có `at` = hiện sẵn, không chuyển động. */
export type FigurePart =
  | { kind: "path"; d: string; tone: Tone; solid?: true; bg?: true; at?: number } // nét; solid = tô đặc cùng màu (đồng xu); bg = tô nền --surface (khung đè lên nét khác)
  | { kind: "fill"; d: string; tone: Tone; opacity: number; at?: number } // mảng tô không viền
  | {
      kind: "text";
      text: string;
      x: number;
      y: number;
      size: number;
      tone: Tone;
      anchor?: "middle";
      font?: "mono"; // mặc định chữ tay
      weight?: 600;
      at?: number;
      enter?: "slide" | "sweep" | "pop"; // chỉ có tác dụng khi có `at`; không có `at` thì đứng yên
    }
  | { kind: "group"; enter: "fall" | "pop"; at: number; parts: FigurePart[] };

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

/** Trò cuối: gõ lương gross (và lương đóng bảo hiểm, số người phụ thuộc), xem phiếu lương và tiền về tay. Số liệu tính ở `lib/payslip.ts`; nguồn luật là `PAYSLIP_SOURCES`. */
export interface PayslipScreen {
  kind: "payslip";
  title: string;
  hint: string;
}

export type Screen = SayScreen | PickScreen | PayslipScreen;

export interface Card {
  id: string;
  question: string;
  minutes: number;
  rate?: number; // % thuế đang dùng; bắt buộc khi thẻ có màn "pick"
  screens: Screen[];
  sourceTitle: string;
  sources: string[];
  checkedOn: string; // ISO "2026-12-18"
}

/** Một dòng kể: hiện ở giây `at`, gõ ra `step` giây mỗi tiếng (mặc định 0.07). */
export interface StoryLine {
  at: number;
  text: string;
  step?: number;
  big?: true;
  strong?: true; // in đậm riêng dòng này (từ kiểu 'dam' của đoạn lời trong mockup); `strong` của cả màn vẫn giữ nguyên
}

/** Màn kể: hình + lời. Không có `next` = màn cuối. `duration` = giây tới lúc hình và lời vẽ xong. */
export interface StorySay {
  kind: "say";
  id: string;
  figure: Figure;
  lines: StoryLine[];
  duration: number;
  strong?: true;
  next?: string;
}

/** Màn chọn nhánh: 2–3 phương án, mỗi phương án dẫn tới một màn. */
export interface StoryChoice {
  kind: "choice";
  id: string;
  question: string;
  prompt: string;
  options: { label: string; to: string }[];
}

export interface SalaryOption {
  label: string;
  self: string;
  summary: string;
}

/** Trò cuối của tình huống: chọn mức lương, so tự quyết toán với uỷ quyền. Luôn là màn cuối. */
export interface StoryGame {
  kind: "salary-game";
  id: string;
  title: string;
  intro: string;
  options: SalaryOption[];
  defaultIndex: number;
  selfLabel: string;
  delegateLabel: string;
  delegateResult: string;
  note: string;
  again: { label: string; to: string };
}

export type StoryScreen = StorySay | StoryChoice | StoryGame;

/** Tình huống rẽ nhánh: đồ thị các màn, đi từ `start` tới một màn cuối. */
export interface Story {
  id: string;
  start: string;
  screens: StoryScreen[];
  sourceTitle: string;
  sources: string[];
  checkedOn: string; // ISO "2026-12-23"
}

export interface LessonBase {
  id: string;
  title: string;
  minutes: number;
  keywords: string;
}

/** Một bài có card hoặc story, không có cả hai; không có cái nào = đang viết. */
export type Lesson = LessonBase &
  ({ card: Card; story?: never } | { story: Story; card?: never } | { card?: never; story?: never });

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

// Bản gọn máy chủ gửi xuống trang chủ và trang chủ đề: không có màn của thẻ hay lời của tình huống.

export interface LessonSummary {
  id: string;
  title: string;
  minutes: number;
  keywords: string;
  published: boolean;
  screens: string | null; // "7 màn" | "8–11 màn"; null khi chưa đăng
}

export interface TopicSummary {
  id: string;
  title: string;
  hook: string;
  keywords: string;
  terms: string[];
  icon: string;
  open: boolean; // có ít nhất một bài đã đăng
  levels: [{ lessons: LessonSummary[] }, { lessons: LessonSummary[] }, { lessons: LessonSummary[] }];
}

export interface GroupSummary {
  id: string;
  title: string;
  topics: TopicSummary[];
}
