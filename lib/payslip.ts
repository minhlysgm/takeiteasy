// Tính phiếu lương (gross → net) cho trò phiếu lương: hàm thuần, không nhập gì từ `content/`
// để component phía trình duyệt nhập được. Luật áp dụng từ 01/01/2027, kiểm lại ngày PAYSLIP_CHECKED_ON.

export interface PayslipInput {
  /** Lương gross một tháng (đồng). */
  gross: number;
  /** Lương làm căn cứ đóng bảo hiểm (đồng). */
  base: number;
  /** Số người phụ thuộc đã đăng ký. */
  dependents: number;
}

export interface Payslip {
  bhxh: number;
  bhyt: number;
  bhtn: number;
  /** bhxh + bhyt + bhtn */
  insurance: number;
  /** Giảm trừ gia cảnh: bản thân + người phụ thuộc. */
  deduction: number;
  /** Thu nhập tính thuế, không âm. */
  taxable: number;
  tax: number;
  net: number;
  /** 0 khi không chịu thuế, còn lại là thuế suất của bậc cao nhất đã chạm: 5 | 10 | 20 | 30 | 35. */
  topRate: number;
  /** Lương đóng bảo hiểm vượt trần BHXH/BHYT. */
  capped: boolean;
  /** Lương đóng bảo hiểm cao hơn gross (nhập vô lý, để trò nhắc). */
  baseAboveGross: boolean;
}

/** Giảm trừ bản thân/tháng. Luật TNCN 109/2025/QH15 Điều 10 khoản 1 điểm a. */
const SELF_DEDUCTION = 15_500_000;
/** Giảm trừ mỗi người phụ thuộc/tháng. Luật 109/2025 Điều 10 khoản 1 điểm b; NQ 110/2025/UBTVQH15. */
const DEPENDENT_DEDUCTION = 6_200_000;
/**
 * Trần lương đóng BHXH, BHYT = 20 × mức tham chiếu = 20 × lương cơ sở 2.530.000.
 * Luật BHXH 41/2024 Điều 31 khoản 1 điểm đ, Điều 141 khoản 13; Luật BHYT Điều 14 khoản 5 (sửa đổi bởi Luật 51/2024/QH15); NĐ 161/2026.
 */
const BHXH_CAP = 50_600_000;
/** Trần lương đóng BHTN = 20 × lương tối thiểu vùng I 5.700.000. Luật Việc làm 74/2025 Điều 34 khoản 2; NĐ 399/2026. */
const BHTN_CAP = 114_000_000;
/** Người lao động đóng BHXH 8%. Luật BHXH 41/2024 Điều 33 khoản 1 điểm a. (phần trăm × 10 để dùng số nguyên) */
const BHXH_PER_MILLE = 80;
/** BHYT 1,5% (4,5% × 1/3). NĐ 188/2025 Điều 6 khoản 1 điểm a; Luật BHYT Điều 13 khoản 1 điểm a (sửa đổi bởi Luật 51/2024/QH15). */
const BHYT_PER_MILLE = 15;
/** BHTN 1%. NĐ 374/2025 Điều 4 khoản 1. */
const BHTN_PER_MILLE = 10;

/** Biểu thuế lũy tiến từng phần theo tháng. Luật 109/2025 Điều 9 khoản 2. `upTo` = cận trên của bậc (đồng). */
const BRACKETS: readonly { upTo: number; rate: number }[] = [
  { upTo: 10_000_000, rate: 5 },
  { upTo: 30_000_000, rate: 10 },
  { upTo: 60_000_000, rate: 20 },
  { upTo: 100_000_000, rate: 30 },
  { upTo: Infinity, rate: 35 },
];

export const PAYSLIP_CHECKED_ON = "2026-12-23";

export const PAYSLIP_SOURCES: readonly string[] = [
  "Điều 33 khoản 1 điểm a, Luật Bảo hiểm xã hội số 41/2024/QH15 (người lao động đóng 8% vào quỹ hưu trí và tử tuất)",
  "Điều 6 khoản 1 điểm a, Nghị định số 188/2025/NĐ-CP, và Điều 13 khoản 1 điểm a, Luật Bảo hiểm y tế (sửa đổi bởi Luật số 51/2024/QH15) (BHYT 4,5%, người lao động đóng một phần ba = 1,5%)",
  "Điều 4 khoản 1, Nghị định số 374/2025/NĐ-CP (người lao động đóng BHTN 1%)",
  "Điều 31 khoản 1 điểm đ và Điều 141 khoản 13, Luật Bảo hiểm xã hội số 41/2024/QH15, và Điều 3 khoản 2, Nghị định số 161/2026/NĐ-CP (lương đóng BHXH tối đa 20 lần mức tham chiếu; mức tham chiếu bằng lương cơ sở 2,53 triệu → 50,6 triệu)",
  "Điều 14 khoản 5, Luật Bảo hiểm y tế (sửa đổi bởi Luật số 51/2024/QH15) (lương đóng BHYT tối đa 20 lần mức tham chiếu, cũng là 50,6 triệu)",
  "Điều 34 khoản 2, Luật Việc làm số 74/2025/QH15 và Điều 3, Nghị định số 399/2026/NĐ-CP (lương đóng BHTN tối đa 20 lần lương tối thiểu vùng; vùng I = 114 triệu)",
  "Điều 10 khoản 1 điểm a và b, Luật Thuế thu nhập cá nhân số 109/2025/QH15, và Điều 1, Nghị quyết số 110/2025/UBTVQH15 (giảm trừ bản thân 15,5 triệu, mỗi người phụ thuộc 6,2 triệu/tháng)",
  "Điều 9 khoản 2, Luật Thuế thu nhập cá nhân số 109/2025/QH15 (biểu thuế lũy tiến từng phần: 5%, 10%, 20%, 30%, 35%)",
  "Điều 8 khoản 2, Luật Thuế thu nhập cá nhân số 109/2025/QH15 (trừ tiền bảo hiểm bắt buộc trước khi tính thuế)",
];

const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function computePayslip({ gross, base, dependents }: PayslipInput): Payslip {
  const g = clean(gross);
  const b = clean(base);
  const deps = Math.floor(clean(dependents));

  const bhxh = Math.round((Math.min(b, BHXH_CAP) * BHXH_PER_MILLE) / 1000);
  const bhyt = Math.round((Math.min(b, BHXH_CAP) * BHYT_PER_MILLE) / 1000);
  const bhtn = Math.round((Math.min(b, BHTN_CAP) * BHTN_PER_MILLE) / 1000);
  const insurance = bhxh + bhyt + bhtn;

  const deduction = SELF_DEDUCTION + DEPENDENT_DEDUCTION * deps;
  const taxable = Math.max(0, g - insurance - deduction);

  let tax = 0;
  let topRate = 0;
  let from = 0;
  for (const { upTo, rate } of BRACKETS) {
    if (taxable <= from) break;
    tax += ((Math.min(taxable, upTo) - from) * rate) / 100;
    topRate = rate;
    from = upTo;
  }
  tax = Math.round(tax);

  return {
    bhxh,
    bhyt,
    bhtn,
    insurance,
    deduction,
    taxable,
    tax,
    net: g - insurance - tax,
    topRate,
    capped: b > BHXH_CAP,
    baseAboveGross: b > g,
  };
}

/** Giữ lại chữ số của ô nhập, tối đa 10 chữ số; rỗng = 0. */
export function digitsOnly(text: string): number {
  const digits = text.replace(/\D/g, "").slice(0, 10);
  return digits === "" ? 0 : Number(digits);
}
