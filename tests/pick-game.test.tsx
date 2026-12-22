import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PickGame } from "@/components/card/PickGame";
import { card01 } from "@/content/topics/thue/card-01";
import type { PickScreen } from "@/content/topics/types";

const manh = card01.screens[6] as PickScreen;

const btn = (name: string) => screen.getByRole("button", { name: new RegExp(name) });
const total = () => screen.getByTestId("pick-total").textContent;
const coinsOn = () => document.querySelectorAll('[data-testid="pick-coin"][data-on="true"]').length;

describe("PickGame (màn 7 của thẻ 1)", () => {
  afterEach(cleanup);

  it("lúc đầu: bốn ô chưa chọn, tổng 0đ, chưa có dòng một năm", () => {
    render(<PickGame screen={manh} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);
    buttons.forEach((b) => expect(b.getAttribute("aria-pressed")).toBe("false"));
    expect(total()).toBe("0đ");
    expect(screen.queryByTestId("pick-year")).toBeNull();
    buttons.forEach((b) => expect(b.textContent).not.toMatch(/thuế/));
    expect(coinsOn()).toBe(0);
    // màn 7 không có câu hỏi (h1 của thẻ) → tiêu đề trò chơi là h1
    const title = screen.getByRole("heading", { level: 1, name: manh.title });
    expect(title.className).toContain("[text-wrap:balance]");
    buttons.forEach((b) => expect(b.className).toContain("touch-manipulation"));
  });

  it("chọn cà phê → xe → bữa trưa: 3.000đ → 7.000đ → 12.000đ", () => {
    render(<PickGame screen={manh} />);
    fireEvent.click(btn("Ly cà phê"));
    expect(total()).toBe("3.000đ");
    expect(btn("Ly cà phê").textContent).toContain("thuế 3.000đ");
    expect(btn("Ly cà phê").getAttribute("aria-pressed")).toBe("true");
    expect(coinsOn()).toBe(1);

    fireEvent.click(btn("Cuốc xe"));
    expect(total()).toBe("7.000đ");
    expect(btn("Cuốc xe").textContent).toContain("thuế 4.000đ");
    expect(coinsOn()).toBe(2);

    fireEvent.click(btn("Bữa trưa"));
    expect(total()).toBe("12.000đ");
    expect(btn("Bữa trưa").textContent).toContain("thuế 5.000đ");
    expect(coinsOn()).toBe(3);
    expect(screen.getByTestId("pick-year").textContent).toBe(
      "Ngày nào cũng vậy thì một năm là 4.380.000đ.",
    );
  });

  it("chọn bó rau: tổng không đổi, hiện thuế 0đ và ghi chú, không thêm xu", () => {
    render(<PickGame screen={manh} />);
    fireEvent.click(btn("Ly cà phê"));
    fireEvent.click(btn("Cuốc xe"));
    fireEvent.click(btn("Bữa trưa"));
    fireEvent.click(btn("Bó rau"));
    expect(total()).toBe("12.000đ");
    expect(btn("Bó rau").textContent).toContain("thuế 0đ");
    expect(screen.getByTestId("pick-note").textContent).toContain("Bó rau không có thuế");
    expect(coinsOn()).toBe(3);
  });

  it("bỏ chọn cà phê sau khi chọn đủ: còn 9.000đ, một năm 3.285.000đ", () => {
    render(<PickGame screen={manh} />);
    for (const n of ["Ly cà phê", "Cuốc xe", "Bữa trưa", "Bó rau"]) fireEvent.click(btn(n));
    fireEvent.click(btn("Ly cà phê"));
    expect(btn("Ly cà phê").getAttribute("aria-pressed")).toBe("false");
    expect(btn("Ly cà phê").textContent).not.toContain("thuế 3.000đ");
    expect(total()).toBe("9.000đ");
    expect(screen.getByTestId("pick-year").textContent).toContain("3.285.000đ");
    expect(coinsOn()).toBe(2);
  });

  it("bỏ chọn hết → mất dòng một năm, mất ghi chú", () => {
    render(<PickGame screen={manh} />);
    const names = ["Ly cà phê", "Cuốc xe", "Bữa trưa", "Bó rau"];
    for (const n of names) fireEvent.click(btn(n));
    for (const n of names) fireEvent.click(btn(n));
    expect(total()).toBe("0đ");
    expect(screen.queryByTestId("pick-year")).toBeNull();
    expect(screen.queryByTestId("pick-note")).toBeNull();
    expect(coinsOn()).toBe(0);
  });

  it("tổng tiền và ghi chú nằm trong vùng aria-live có sẵn từ lúc mount (đổi tổng là được đọc)", () => {
    render(<PickGame screen={manh} />);
    const before = [...document.querySelectorAll('[aria-live="polite"]')];
    const totalLive = screen.getByTestId("pick-total").closest('[aria-live="polite"]');
    expect(totalLive).not.toBeNull();
    expect(before).toContain(totalLive);
    fireEvent.click(btn("Ly cà phê"));
    expect(screen.getByTestId("pick-total").closest('[aria-live="polite"]')).toBe(totalLive);
    expect(totalLive!.textContent).toContain("3.000đ");
    fireEvent.click(btn("Bó rau"));
    const noteLive = screen.getByTestId("pick-note").closest('[aria-live="polite"]');
    expect(noteLive).not.toBeNull();
    expect(before).toContain(noteLive);
  });

  it("ô chưa chọn nền surface viền line, chừa sẵn dòng thuế (ẩn, aria-hidden); chọn rồi viền accent/ink", () => {
    render(<PickGame screen={manh} />);
    const cafe = btn("Ly cà phê");
    expect(cafe.className).toContain("bg-surface");
    expect(cafe.className).toContain("border-line");
    const slot = cafe.querySelector('[data-testid="pick-tax"]')!;
    expect(slot.getAttribute("aria-hidden")).toBe("true");
    expect(slot.className).toContain("invisible");
    fireEvent.click(cafe);
    expect(cafe.className).toContain("border-accent");
    expect(cafe.className).not.toContain("border-line");
    expect(slot.hasAttribute("aria-hidden")).toBe(false);
    expect(slot.className).not.toContain("invisible");
    fireEvent.click(btn("Bó rau"));
    expect(btn("Bó rau").className).toContain("border-ink");
  });

  it("ô tổng dính đáy vùng cuộn, nền surface; nhãn tổng cân dòng", () => {
    render(<PickGame screen={manh} />);
    const box = screen.getByTestId("pick-total-box");
    expect(box.className).toMatch(/\bsticky\b/);
    expect(box.className).toContain("bottom-0");
    expect(box.className).toContain("bg-surface");
    expect(screen.getByText(manh.totalLabel).className).toContain("[text-wrap:balance]");
  });

  it("hũ có nhãn và mô tả, rộng 124px", () => {
    render(<PickGame screen={manh} />);
    const jar = screen.getByTestId("pick-jar");
    expect(jar.getAttribute("aria-label")).toBe(manh.jarAlt);
    expect(jar.getAttribute("viewBox")).toBe("0 0 150 148");
    expect(jar.textContent).toContain(manh.jarLabel);
  });
});
