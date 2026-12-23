import type { Story } from "../types";
import { figMinh } from "../thue/story-figures";
import {
  figBangLuong,
  figCanBang,
  figCanHoi,
  figGiamTru,
  figGrossNet,
  figHaiTo,
  figHopDong20,
  figHopDong22,
  figKinhLup,
  figPhepTru,
  figPhoneGross,
  figPhoneNet,
  figTalkHR,
} from "./story-figures";

// Câu chữ theo dàn ý Minh chốt 2026-12-23 (docs/content/gross-net/SO-BAI.md); không sửa chữ khi chưa có duyệt.
// Số: docs/content/gross-net/gross-net-01-luat-goc.md (kiểm 2026-12-23).
export const story01: Story = {
  id: "gross-net-01",
  start: "s0",
  screens: [
    {
      kind: "say",
      id: "s0",
      figure: figMinh,
      lines: [
        { at: 0.2, text: "Vẫn là Minh, dev lương 7 triệu ở công ty F.", step: 0.09 },
        { at: 2.6, text: "Chán quá, Minh đi phỏng vấn chỗ mới.", step: 0.09 },
      ],
      duration: 5.5,
      next: "s1",
    },
    {
      kind: "say",
      id: "s1",
      figure: figTalkHR({
        alt: "Minh và chị HR nói chuyện. Chị HR hỏi: lương mong muốn? Minh đáp: 20 triệu ạ",
        hr: { text: "lương mong muốn?", at: 1.2 },
        minh: { lines: ["20 triệu ạ"], at: 2.6 },
      }),
      lines: [
        { at: 0.2, text: "Phỏng vấn xong, chị HR hỏi:" },
        { at: 1.3, text: "“Em mong muốn mức lương bao nhiêu?”" },
        { at: 2.7, text: "“Dạ, 20 triệu ạ.”" },
      ],
      duration: 3.8,
      next: "s2",
    },
    {
      kind: "say",
      id: "s2",
      figure: figTalkHR({
        alt: "Chị HR hỏi Minh: gross hay net em?",
        hr: { text: "gross hay net em?", at: 1.2 },
      }),
      lines: [
        { at: 0.2, text: "Chị HR gật đầu, hỏi tiếp:" },
        { at: 1.3, text: "“20 triệu gross hay net em?”", step: 0.09 },
      ],
      duration: 2.4,
      next: "c1",
    },
    {
      kind: "choice",
      id: "c1",
      question: "“20 triệu gross hay net em?”",
      prompt: "Minh trả lời sao?",
      options: [
        { label: "Gross", to: "g1" },
        { label: "Net", to: "n1" },
        { label: "“Gross là gì vậy chị?”", to: "a1" },
      ],
    },
    {
      kind: "say",
      id: "a1",
      figure: figHopDong20,
      lines: [
        { at: 0.2, text: "Gross là lương ghi trên hợp đồng," },
        { at: 1.5, text: "chưa trừ đồng nào." },
      ],
      duration: 2.6,
      next: "a2",
    },
    {
      kind: "say",
      id: "a2",
      figure: figGrossNet,
      lines: [
        { at: 0.2, text: "Net là tiền về tới tài khoản," },
        { at: 1.5, text: "sau khi đã trừ bảo hiểm và thuế." },
        { at: 3, text: "Vậy Minh chọn cái nào?" },
      ],
      duration: 3.6,
      next: "c1",
    },
    {
      kind: "say",
      id: "g1",
      figure: figPhoneGross,
      lines: [
        { at: 0.2, text: "Minh chốt 20 triệu gross." },
        { at: 1.2, text: "Cuối tháng đầu, tài khoản báo +17.780.000." },
        { at: 2.6, text: "“Ủa jztr, sao không phải 20 triệu?”" },
      ],
      duration: 3.6,
      next: "g2",
    },
    {
      kind: "say",
      id: "g2",
      figure: figBangLuong,
      lines: [
        { at: 0.2, text: "Mở bảng lương ra:" },
        { at: 1.2, text: "trừ 10,5% bảo hiểm bắt buộc là 2,1 triệu." },
        { at: 2.6, text: "Tiền này đóng vào quỹ BHXH, BHYT, thất nghiệp cho Minh." },
      ],
      duration: 3.8,
      next: "g3",
    },
    {
      kind: "say",
      id: "g3",
      figure: figGiamTru,
      lines: [
        { at: 0.2, text: "Còn 17,9 triệu, trừ tiếp 15,5 triệu giảm trừ bản thân:" },
        { at: 1.8, text: "phần ai cũng được trừ, không tính thuế." },
        { at: 3, text: "2,4 triệu còn lại chịu thuế 5%: 120.000đ." },
      ],
      duration: 4.4,
      next: "g4",
    },
    {
      kind: "say",
      id: "g4",
      figure: figPhepTru,
      lines: [
        { at: 0.2, text: "20 − 2,1 − 0,12 = 17,78 triệu.", step: 0.22 },
        { at: 2.4, text: "Đó là lương net của 20 triệu gross." },
      ],
      duration: 3.4,
      next: "m1",
    },
    {
      kind: "say",
      id: "n1",
      figure: figPhoneNet,
      lines: [
        { at: 0.2, text: "Minh chốt 20 triệu net." },
        { at: 1.2, text: "Cuối tháng đầu, tài khoản báo đúng +20.000.000." },
      ],
      duration: 3.1,
      next: "n2",
    },
    {
      kind: "say",
      id: "n2",
      figure: figHopDong22,
      lines: [
        { at: 0.2, text: "Nhưng hợp đồng ghi lương gross 22.611.000." },
        { at: 1.8, text: "Công ty trừ bảo hiểm và thuế từ số đó, còn đúng 20 triệu." },
      ],
      duration: 3.4,
      next: "n3",
    },
    {
      kind: "say",
      id: "n3",
      figure: figHaiTo,
      lines: [
        { at: 0.2, text: "Cùng là “20 triệu”," },
        { at: 1.4, text: "nhưng nói net thì lương trên hợp đồng cao hơn 2,6 triệu." },
      ],
      duration: 3.4,
      next: "m1",
    },
    {
      kind: "say",
      id: "m1",
      figure: figCanHoi,
      lines: [{ at: 0.6, text: "Vậy gross hay net, cái nào lời hơn?", step: 0.09 }],
      duration: 2.4,
      next: "m2",
    },
    {
      kind: "say",
      id: "m2",
      figure: figCanBang,
      lines: [
        { at: 0.2, text: "Không cái nào lời hơn cả." },
        { at: 1.4, text: "Miễn là hai bên hiểu cùng một con số." },
      ],
      duration: 3.2,
      next: "m3",
    },
    {
      kind: "say",
      id: "m3",
      figure: figTalkHR({
        alt: "Minh nói với chị HR: net, tức gross 22,6 triệu?",
        minh: { lines: ["net, tức gross", "22,6 triệu?"], at: 1.3 },
      }),
      lines: [
        { at: 0.2, text: "Mẹo khi deal: nói rõ cả hai số." },
        { at: 1.4, text: "“20 triệu net, tức gross khoảng 22,6 triệu, đúng không chị?”" },
      ],
      duration: 2.8,
      next: "e1",
    },
    {
      kind: "say",
      id: "e1",
      figure: figKinhLup,
      lines: [
        { at: 0.2, text: "Trước khi ký, Minh tìm chữ gross hay net cạnh con số lương." },
        { at: 2.4, text: "Lần này Minh biết mình đang deal 20 triệu nào." },
      ],
      duration: 3.4,
    },
  ],
  sourceTitle: "Số và luật lấy ở đâu?",
  sources: [
    "Điều 33 khoản 1 điểm a, Luật Bảo hiểm xã hội số 41/2024/QH15 (người lao động đóng 8% vào quỹ hưu trí và tử tuất)",
    "Điều 13 khoản 1 điểm a, Luật Bảo hiểm y tế (sửa đổi bởi Luật số 51/2024/QH15) (người lao động đóng một phần ba, công ty hai phần ba)",
    "Điều 6 khoản 1 điểm a, Nghị định số 188/2025/NĐ-CP ngày 01/07/2025 (mức đóng BHYT 4,5% tiền lương tháng)",
    "Điều 33 khoản 1 điểm a, Luật Việc làm số 74/2025/QH15 (người lao động đóng BHTN tối đa 1%)",
    "Điều 4 khoản 1, Nghị định số 374/2025/NĐ-CP ngày 31/12/2025 (người lao động đóng BHTN 1%)",
    "Điều 8 khoản 2, Luật Thuế thu nhập cá nhân số 109/2025/QH15 (trừ tiền bảo hiểm bắt buộc trước khi tính thuế)",
    "Điều 10 khoản 1 điểm a, Luật Thuế thu nhập cá nhân số 109/2025/QH15 (giảm trừ bản thân 15,5 triệu/tháng)",
    "Điều 9 khoản 2, Luật Thuế thu nhập cá nhân số 109/2025/QH15 (bậc 1: tới 10 triệu/tháng, thuế suất 5%)",
    "Điều 50 khoản 2, Nghị định số 253/2026/NĐ-CP ngày 30/06/2026 (HĐLĐ từ 3 tháng: công ty khấu trừ thuế hằng tháng theo biểu lũy tiến)",
    "Giả định: không người phụ thuộc; lương đóng bảo hiểm bằng lương gross; HĐLĐ từ 3 tháng; làm đủ tháng.",
  ],
  checkedOn: "2026-12-23",
};
