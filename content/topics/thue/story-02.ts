import type { Story } from "../types";
import { figCua, figGop, figHoiTrong, figKhoa, figQuy } from "./story-figures";

// Nguyên văn "bản 3" của docs/superpowers/specs/2026-12-22-tinh-huong-thue-mockup.dc.html (đồ thị N, kết quả KQ),
// chỉ khác bốn chỗ Minh duyệt 2026-12-23; không sửa câu chữ khi chưa có duyệt.
export const story02: Story = {
  id: "thue-02",
  start: "t0",
  screens: [
    {
      kind: "say",
      id: "t0",
      figure: figHoiTrong,
      lines: [
        { at: 0.8, text: "“Thuế là gì? Sao tui phải đóng?”" },
      ],
      duration: 1.6,
      next: "t1",
    },
    {
      kind: "say",
      id: "t1",
      figure: figQuy,
      lines: [
        { at: 0.2, text: "Thuế là tiền mọi người góp vào “quỹ chung” của nhà nước." },
        { at: 1.8, text: "Quỹ đó dùng để xây trường công lập, bệnh viện, cầu đường.", step: 0.14 },
      ],
      duration: 4,
      next: "tq",
    },
    {
      kind: "say",
      id: "tq",
      figure: figCua,
      lines: [
        { at: 0.3, text: "Nhưng lạ nha. Xây trường, xây cầu tốn cả đống tiền," },
        { at: 2, text: "mà chưa ai tới gõ cửa nhà Minh thu đồng nào.", step: 0.09 },
      ],
      duration: 3.3,
      next: "cq",
    },
    {
      kind: "choice",
      id: "cq",
      question: "“Sao không ai tới nhà thu tiền?”",
      prompt: "Bạn đoán thử xem?",
      options: [
        { label: "Vì nhà nước có sẵn tiền rồi.", to: "g1" },
        { label: "Vì mọi người đã góp sẵn từ trước.", to: "g2" },
        { label: "Vì trường với cầu đâu phải xây cho riêng Minh.", to: "g3" },
      ],
    },
    {
      kind: "say",
      id: "g1",
      figure: figGop,
      lines: [
        { at: 0.3, text: "Có sẵn thật. Nhưng tiền đó không tự nhiên mà có:" },
        { at: 1.6, text: "là mọi người góp sẵn qua thuế," },
        { at: 2.8, text: "nên không ai phải đi gõ cửa từng nhà." },
      ],
      duration: 3.6,
      next: "t2",
    },
    {
      kind: "say",
      id: "g2",
      figure: figGop,
      lines: [
        { at: 0.3, text: "Chuẩn luôn." },
        { at: 1.1, text: "Mọi người đã góp sẵn qua thuế," },
        { at: 2.8, text: "nên không ai phải đi gõ cửa từng nhà nữa." },
      ],
      duration: 3.6,
      next: "t2",
    },
    {
      kind: "say",
      id: "g3",
      figure: figGop,
      lines: [
        { at: 0.3, text: "Đúng là xây cho tất cả." },
        { at: 1.1, text: "Nên tất cả cùng góp, góp sẵn qua thuế," },
        { at: 2.8, text: "khỏi ai phải đi gõ cửa từng nhà." },
      ],
      duration: 3.6,
      next: "t2",
    },
    {
      kind: "say",
      id: "t2",
      figure: figKhoa,
      lines: [
        { at: 0.3, text: "Thuế là khoản tiền bắt buộc phải đóng, không có chuyện “muốn” hay “không muốn”." },
        { at: 2.6, text: "Kiếm được tiền thì góp một phần, gọi là thuế thu nhập cá nhân." },
      ],
      duration: 4.4,
    },
  ],
  sourceTitle: "Số và luật lấy ở đâu?",
  sources: [
    "Điều 47, Hiến pháp nước Cộng hoà xã hội chủ nghĩa Việt Nam năm 2013 (mọi người có nghĩa vụ nộp thuế theo luật định)",
    "Điều 10 khoản 1 điểm a, Luật Thuế thu nhập cá nhân số 109/2025/QH15 (giảm trừ bản thân 15,5 triệu/tháng, 186 triệu/năm)",
  ],
  checkedOn: "2026-12-23",
};
