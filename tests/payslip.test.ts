import { describe, expect, it } from "vitest";
import { PAYSLIP_CHECKED_ON, PAYSLIP_SOURCES, computePayslip, digitsOnly } from "@/lib/payslip";

const tr = (n: number) => n * 1_000_000;

describe("computePayslip", () => {
  it("gross 20 triệu, đóng bảo hiểm trên 20 triệu, không người phụ thuộc", () => {
    const p = computePayslip({ gross: tr(20), base: tr(20), dependents: 0 });
    expect(p.bhxh).toBe(1_600_000);
    expect(p.bhyt).toBe(300_000);
    expect(p.bhtn).toBe(200_000);
    expect(p.insurance).toBe(2_100_000);
    expect(p.deduction).toBe(15_500_000);
    expect(p.taxable).toBe(2_400_000);
    expect(p.tax).toBe(120_000);
    expect(p.net).toBe(17_780_000);
    expect(p.topRate).toBe(5);
    expect(p.capped).toBe(false);
    expect(p.baseAboveGross).toBe(false);
  });

  it("lương đóng bảo hiểm 6 triệu (gross 20 triệu)", () => {
    const p = computePayslip({ gross: tr(20), base: tr(6), dependents: 0 });
    expect(p.insurance).toBe(630_000);
    expect(p.tax).toBe(193_500);
    expect(p.net).toBe(19_176_500);
  });

  it("gross 30 triệu, 1 người phụ thuộc", () => {
    const p = computePayslip({ gross: tr(30), base: tr(30), dependents: 1 });
    expect(p.deduction).toBe(21_700_000);
    expect(p.tax).toBe(257_500);
    expect(p.net).toBe(26_592_500);
  });

  it("gross 60 triệu chạm trần BHXH/BHYT", () => {
    const p = computePayslip({ gross: tr(60), base: tr(60), dependents: 0 });
    expect(p.bhxh).toBe(4_048_000);
    expect(p.bhyt).toBe(759_000);
    expect(p.bhtn).toBe(600_000);
    expect(p.capped).toBe(true);
    expect(p.tax).toBe(4_318_600);
    expect(p.net).toBe(50_274_400);
    expect(p.topRate).toBe(20);
  });

  it("gross 15 triệu: không chịu thuế", () => {
    const p = computePayslip({ gross: tr(15), base: tr(15), dependents: 0 });
    expect(p.tax).toBe(0);
    expect(p.taxable).toBe(0);
    expect(p.topRate).toBe(0);
  });

  it("ranh giới các bậc thuế", () => {
    const at = (gross: number) => computePayslip({ gross, base: 0, dependents: 0 });
    const cases: [number, number, number, number][] = [
      [25_500_000, tr(10), 500_000, 5],
      [45_500_000, tr(30), 2_500_000, 10],
      [75_500_000, tr(60), 8_500_000, 20],
      [115_500_000, tr(100), 20_500_000, 30],
    ];
    for (const [gross, taxable, tax, topRate] of cases) {
      const p = at(gross);
      expect(p.taxable).toBe(taxable);
      expect(p.tax).toBe(tax);
      expect(p.topRate).toBe(topRate);
    }
    expect(at(115_500_001).topRate).toBe(35);
  });

  it("gross 120 triệu, lương đóng 120 triệu: BHTN chạm trần 114 triệu, BHXH/BHYT chạm trần 50,6 triệu", () => {
    const p = computePayslip({ gross: tr(120), base: tr(120), dependents: 0 });
    expect(p.bhtn).toBe(1_140_000);
    expect(p.bhxh).toBe(4_048_000);
    expect(p.bhyt).toBe(759_000);
    expect(p.capped).toBe(true);
  });

  it("lương đóng bảo hiểm lớn hơn gross", () => {
    const p = computePayslip({ gross: tr(20), base: tr(25), dependents: 0 });
    expect(p.baseAboveGross).toBe(true);
    expect(p.insurance).toBe(2_625_000);
    expect(p.net).toBe(tr(20) - 2_625_000 - p.tax);
  });

  it("gross 0: mọi số 0, không NaN", () => {
    const p = computePayslip({ gross: 0, base: 0, dependents: 0 });
    for (const v of [p.bhxh, p.bhyt, p.bhtn, p.insurance, p.taxable, p.tax, p.net, p.topRate]) {
      expect(v).toBe(0);
    }
    expect(p.deduction).toBe(15_500_000);
    expect(p.capped).toBe(false);
    expect(p.baseAboveGross).toBe(false);
  });
});

describe("digitsOnly", () => {
  it("bỏ ký tự không phải số", () => {
    expect(digitsOnly("20,000,000 đ")).toBe(20_000_000);
    expect(digitsOnly("25tr.000")).toBe(25_000);
  });
  it("rỗng = 0", () => {
    expect(digitsOnly("")).toBe(0);
  });
  it("tối đa 10 chữ số", () => {
    expect(digitsOnly("12345678901234")).toBe(1_234_567_890);
  });
});

describe("nguồn", () => {
  it("có ít nhất 6 dòng nguồn, mỗi dòng ghi Điều", () => {
    expect(PAYSLIP_SOURCES.length).toBeGreaterThanOrEqual(6);
    for (const s of PAYSLIP_SOURCES) expect(s).toContain("Điều");
  });
  it("trần BHXH/BHYT dẫn đủ điều luật: Điều 141 khoản 13 (mức tham chiếu), BHYT Điều 14 khoản 5, Luật 51/2024/QH15", () => {
    const all = PAYSLIP_SOURCES.join("\n");
    expect(all).toContain("Điều 141 khoản 13, Luật Bảo hiểm xã hội số 41/2024/QH15");
    expect(all).toContain("Điều 14 khoản 5, Luật Bảo hiểm y tế (sửa đổi bởi Luật số 51/2024/QH15)");
    expect(all).toContain("Điều 13 khoản 1 điểm a, Luật Bảo hiểm y tế (sửa đổi bởi Luật số 51/2024/QH15)");
  });
  it("ngày kiểm đúng dạng YYYY-MM-DD", () => {
    expect(PAYSLIP_CHECKED_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
