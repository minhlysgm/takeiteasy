import type { Story } from "../types";
import { figChat, figChatNoti, figCoc, figJob, figMinh, figSplit, figTalk2, figTam } from "./story-figures";

// Nguyên văn "bản 3" của docs/superpowers/specs/2026-12-22-tinh-huong-thue-mockup.dc.html (đồ thị N, kết quả KQ),
// chỉ khác bốn chỗ Minh duyệt 2026-12-23; không sửa câu chữ khi chưa có duyệt.
export const story03: Story = {
  id: "thue-03",
  start: "s0",
  screens: [
    {
      kind: "say",
      id: "s0",
      figure: figMinh,
      lines: [
        { at: 0.2, text: "Đây là Minh." },
        { at: 1.3, text: "Minh là Lập trình viên (dân trong ngành gọi là Dev) ở công ty F,", step: 0.1 },
        { at: 3.3, text: "với mức lương mà người người “ao ước”..", step: 0.09 },
        { at: 4.7, text: "7 TRIỆU 1 THÁNG!", big: true, step: 0.12 },
      ],
      duration: 5.5,
      next: "s1",
    },
    {
      kind: "say",
      id: "s1",
      figure: figJob,
      lines: [
        { at: 0.2, text: "Do lương thấp quá, Minh tìm thêm job ngoài" },
        { at: 1.8, text: "và được trả 10 triệu" },
        { at: 2.8, text: "cho phần mềm gọi món của 1 chuỗi quán nhậu." },
      ],
      duration: 4.7,
      next: "s2",
    },
    {
      kind: "say",
      id: "s2",
      figure: figChat,
      lines: [
        { at: 0.2, text: "Làm xong phần mềm, sau khi bàn giao," },
        { at: 2.2, text: "khách báo đã chuyển khoản." },
      ],
      duration: 3.4,
      next: "s3",
    },
    {
      kind: "say",
      id: "s3",
      figure: figChatNoti,
      lines: [
        { at: 1, text: "“Ủa jztr, sao có 9 triệu dẫy?”" },
      ],
      duration: 2,
      next: "c1",
    },
    {
      kind: "choice",
      id: "c1",
      question: "“1 triệu của tui đâu?”",
      prompt: "Minh nên làm gì?",
      options: [
        { label: "Nhắn đòi: “Chị ơi, bên chị chuyển thiếu 1 triệu”", to: "r1a" },
        { label: "Thôi kệ, chắc là phí gì đó.", to: "r1b" },
        { label: "Hỏi: “Chị ơi, 1 triệu kia đi đâu ạ?”", to: "r1c" },
      ],
    },
    {
      kind: "say",
      id: "r1a",
      figure: figTalk2("Chị ơi, bên chị", "chuyển thiếu 1 triệu", "không thiếu đâu em", "Minh: Chị ơi, bên chị chuyển thiếu 1 triệu. Khách hàng: không thiếu đâu em"),
      lines: [
        { at: 2.4, text: "Khách hàng trả lời: “Không thiếu đâu em. 1 triệu đó bên chị nộp thuế thay em rồi.”" },
      ],
      duration: 3.6,
      next: "k1",
    },
    {
      kind: "say",
      id: "r1b",
      figure: figTalk2("thôi kệ,", "chắc là phí gì đó", "chị nộp thuế thay em rồi", "Minh: thôi kệ, chắc là phí gì đó. Khách hàng: chị nộp thuế thay em rồi"),
      lines: [
        { at: 0.6, text: "Một triệu không phải là phí." },
        { at: 2.4, text: "May mà khách hàng nhắn trước: “1 triệu đó bên chị nộp thuế thay em rồi nhé.”" },
      ],
      duration: 3.6,
      next: "k1",
    },
    {
      kind: "say",
      id: "r1c",
      figure: figTalk2("Chị ơi, 1 triệu kia", "đi đâu ạ?", "luật bắt vậy đó em", "Minh: Chị ơi, 1 triệu kia đi đâu ạ. Khách hàng: luật bắt vậy đó em"),
      lines: [
        { at: 2.4, text: "Khách hàng trả lời: “Bên chị nộp thuế thay em rồi. Luật bắt bên trả tiền phải làm vậy.”" },
      ],
      duration: 3.6,
      next: "k1",
    },
    {
      kind: "say",
      id: "k1",
      figure: figSplit,
      lines: [
        { at: 0.4, text: "Thuế là khoản bắt buộc, nên bên trả tiền giữ lại 10%," },
        { at: 1.6, text: "nộp cho nhà nước trước khi tiền tới tay Minh." },
        { at: 2.8, text: "Cái này gọi là khấu trừ thuế." },
      ],
      duration: 3.6,
      next: "k2",
    },
    {
      kind: "say",
      id: "k2",
      figure: figTam,
      lines: [
        { at: 0.4, text: "Nhưng 10% này chỉ là tạm tính." },
        { at: 1.3, text: "Chưa hết năm thì chưa biết cả năm Minh kiếm bao nhiêu, nên chưa tính được thuế thật." },
        { at: 3, text: "Vậy 1 triệu kia giờ nằm ở đâu?" },
      ],
      duration: 3.6,
      next: "k3",
    },
    {
      kind: "say",
      id: "k3",
      figure: figCoc,
      lines: [
        { at: 0.3, text: "1 triệu đó khách không giữ." },
        { at: 1, text: "Khách đã nộp cho cơ quan thuế, ghi dưới tên Minh." },
        { at: 2.6, text: "Nó giống tiền đặt cọc: hết năm tính lại, dư thì trả, thiếu thì nộp thêm." },
      ],
      duration: 3.8,
    },
  ],
  sourceTitle: "Số và luật lấy ở đâu?",
  sources: [
    "Điều 50 khoản 2, Nghị định số 253/2026/NĐ-CP ngày 30/06/2026 (khấu trừ 10% khi trả từ 5 triệu đồng/lần cho người không có hợp đồng lao động hoặc hợp đồng dưới 3 tháng)",
    "Điều 24 khoản 1 và khoản 3, Nghị định số 254/2026/NĐ-CP ngày 30/06/2026 (người khấu trừ lập chứng từ khấu trừ thuế cho người bị khấu trừ)",
    "Điều 68 khoản 2 điểm a, Nghị định số 253/2026/NĐ-CP (hoàn thuế khi thuế đã nộp lớn hơn thuế phải nộp)",
  ],
  checkedOn: "2026-12-23",
};
