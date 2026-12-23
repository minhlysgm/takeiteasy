import { card01 } from "./thue/card-01";
import { card05 } from "./thue/card-05";
import { card06 } from "./thue/card-06";
import { card07 } from "./thue/card-07";
import { story02 } from "./thue/story-02";
import { story03 } from "./thue/story-03";
import { story04 } from "./thue/story-04";
import { story01 as grossNet01 } from "./gross-net/story-01";
import { story02 as grossNet02 } from "./gross-net/story-02";
import { card03 as grossNet03 } from "./gross-net/card-03";
import type { Group, Level, Topic } from "./types";

const writing = (): [Level, Level, Level] => [{ lessons: [] }, { lessons: [] }, { lessons: [] }];

const thue: Topic = {
  id: "thue",
  title: "Thuế",
  hook: "Làm thêm 10 triệu, sao về có 9?",
  keywords: "thuế thu nhập cá nhân tncn đóng thuế",
  terms: ["quỹ chung", "thuế thu nhập cá nhân", "khấu trừ thuế", "tạm tính", "quyết toán thuế", "hoàn thuế", "biểu thuế lũy tiến từng phần", "thu nhập tính thuế", "người phụ thuộc"],
  icon: "M9 10 H31 M12 10 V27 Q12 33 18 33 H22 Q28 33 28 27 V10 M17 26 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0",
  levels: [
    {
      lessons: [
        {
          id: "thue-01",
          title: card01.question,
          minutes: 1,
          keywords:
            "thuế giá trị gia tăng vat trà sữa mua đồ có thuế không quỹ chung trường công lập học phí",
          card: card01,
        },
        {
          id: "thue-02",
          title: "Thuế là gì, sao tui phải đóng?",
          minutes: 2,
          keywords: "thuế là gì sao phải đóng quỹ chung tiền thuế đi đâu bắt buộc xây trường bệnh viện",
          story: story02,
        },
      ],
    },
    {
      lessons: [
        {
          id: "thue-03",
          title: "Làm thêm 10 triệu, sao về có 9?",
          minutes: 3,
          keywords:
            "làm thêm job ngoài freelance bị trừ 10% khấu trừ thuế tạm tính 9 triệu chuyển thiếu tiền đặt cọc",
          story: story03,
        },
        {
          id: "thue-05",
          title: card05.question,
          minutes: 2,
          keywords:
            "thuế lũy tiến từng phần luỹ tiến bậc thuế nhảy bậc thuế tăng lương bị lỗ thuế suất 5% 10% 20% 30% 35% thu nhập tính thuế phần tính thuế cách tính thuế thu nhập cá nhân tncn từ lương",
          card: card05,
        },
        {
          id: "thue-07",
          title: card07.question,
          minutes: 2,
          keywords:
            "thưởng tết thưởng tháng 13 lương tháng 13 tiền thưởng bị trừ thuế thuế thưởng thưởng cuối năm khấu trừ thuế tháng có thưởng quyết toán hoàn thuế nộp dư",
          card: card07,
        },
      ],
    },
    {
      lessons: [
        {
          id: "thue-04",
          title: "Cuối năm: uỷ quyền hay tự quyết toán?",
          minutes: 3,
          keywords:
            "quyết toán thuế uỷ quyền ủy quyền tự làm hoàn thuế lấy lại tiền etax mobile chứng từ khấu trừ",
          story: story04,
        },
        {
          id: "thue-06",
          title: card06.question,
          minutes: 2,
          keywords:
            "người phụ thuộc giảm trừ gia cảnh đăng ký người phụ thuộc nuôi bố mẹ nuôi mẹ nuôi con bớt thuế giảm thuế 6,2 triệu giấy ủy quyền uỷ quyền đăng ký thuế mẫu 41 căn cước giấy khai sinh hạn 31/12 quyết toán trừ bù",
          card: card06,
        },
      ],
    },
  ],
};

const bhxh: Topic = {
  id: "bhxh",
  title: "BHXH",
  hook: "Lương 7 triệu, sao về tài khoản ít hơn?",
  keywords: "bảo hiểm xã hội lương bị trừ đóng bảo hiểm",
  terms: [],
  icon: "M6 20 Q20 2 34 20 Z M20 20 V32 Q20 35 17 35",
  levels: writing(),
};

const bhyt: Topic = {
  id: "bhyt",
  title: "BHYT",
  hook: "Đi khám, thẻ bảo hiểm trả cho mình bao nhiêu?",
  keywords: "bảo hiểm y tế thẻ đi khám viện phí bệnh viện",
  terms: [],
  icon: "M15 6 H25 V15 H34 V25 H25 V34 H15 V25 H6 V15 H15 Z",
  levels: writing(),
};

const luongHuu: Topic = {
  id: "luong-huu",
  title: "Lương hưu",
  hook: "30 năm sau bạn nhận được gì?",
  keywords: "lương hưu nghỉ hưu về già rút bảo hiểm một lần",
  terms: [],
  icon: "M11 6 H29 M11 34 H29 M13 6 Q13 16 20 20 Q27 24 27 34 M27 6 Q27 16 20 20 Q13 24 13 34",
  levels: writing(),
};

const grossNet: Topic = {
  id: "gross-net",
  title: "Gross / Net",
  hook: "Deal lương 20 triệu, là 20 triệu nào?",
  keywords: "gross net lương bị trừ thực nhận deal lương",
  terms: [
    "lương gross",
    "lương net",
    "bảo hiểm bắt buộc",
    "giảm trừ bản thân",
    "lương đóng bảo hiểm",
    "phụ cấp",
    "trợ cấp thất nghiệp",
    "phiếu lương",
    "chứng từ khấu trừ thuế",
  ],
  icon: "M6 16 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M19 26 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0",
  levels: [
    {
      lessons: [
        {
          id: "gross-net-01",
          title: "Deal lương 20 triệu, là 20 triệu nào?",
          minutes: 3,
          keywords:
            "gross net lương gross lương net là gì deal lương phỏng vấn hr hỏi gross hay net thực nhận về tay bảo hiểm bắt buộc giảm trừ bản thân 20 triệu",
          story: grossNet01,
        },
      ],
    },
    {
      lessons: [
        {
          id: "gross-net-02",
          title: "Ghi lương bảo hiểm 6 triệu, mình mất gì?",
          minutes: 3,
          keywords:
            "lương đóng bảo hiểm thấp ghi lương bảo hiểm 6 triệu phụ cấp đóng bảo hiểm trên lương nào trốn đóng bảo hiểm trợ cấp thất nghiệp lương hưu hr đề nghị",
          story: grossNet02,
        },
      ],
    },
    {
      lessons: [
        {
          id: "gross-net-03",
          title: grossNet03.question,
          minutes: 3,
          keywords:
            "phiếu lương bảng kê lương kiểm tra lương bị trừ đúng không tiền bảo hiểm trừ bao nhiêu 10,5% vssid tra cứu quá trình đóng bảo hiểm công ty có đóng bảo hiểm không etax mobile chứng từ khấu trừ thuế ủy quyền quyết toán tổng đài bhxh 1900 9068 tính lương net",
          card: grossNet03,
        },
      ],
    },
  ],
};

export const groups: Group[] = [
  { id: "tien", title: "Tiền & công việc", topics: [thue, bhxh, bhyt, luongHuu, grossNet] },
];

export const suggestions: string[] = ["thuế là gì", "trà sữa", "quỹ chung"];
