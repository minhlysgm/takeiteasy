import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TapCard } from "@/components/card/TapCard";
import { getCardsDone } from "@/lib/cardsDone";
import { card01 } from "@/content/topics/thue/card-01";
import { getTopic } from "@/lib/topics";
import type { Card, SayScreen } from "@/content/topics/types";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const topic = getTopic("thue")!;
const card = card01;
const says = card.screens.filter((s): s is SayScreen => s.kind === "say").map((s) => s.say);

const root = () => screen.getByTestId("tap-card");
const at = () => root().getAttribute("data-screen");
const tap = () => fireEvent.click(screen.getByRole("button", { name: "câu tiếp theo" }));
const next = () => fireEvent.click(screen.getByRole("button", { name: /^(tiếp →|xong)$/ }));
const back = () => fireEvent.click(screen.getByRole("button", { name: "← trước" }));
/** Dựng lại thẻ với đồng hồ giả (khoảng lờ cú bấm 700ms ở màn cuối). */
const freshWithFakeTimers = () => {
  cleanup();
  vi.useFakeTimers();
  render(<TapCard topic={topic} card={card} level={1} />);
};
const settle = () => act(() => vi.advanceTimersByTime(700));
const key = (k: string, extra: Partial<KeyboardEventInit> = {}) => fireEvent.keyDown(window, { key: k, ...extra });

describe("TapCard (thẻ 1)", () => {
  beforeEach(() => {
    localStorage.clear();
    push.mockReset();
    render(<TapCard topic={topic} card={card} level={1} />);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("màn 1: câu 1, 7 vạch với 1 vạch bật, câu hỏi chưa mờ", () => {
    expect(at()).toBe("1");
    expect(screen.getByTestId("card-say").textContent).toBe(says[0]);
    const bars = screen.getByTestId("card-progress").children;
    expect(bars).toHaveLength(7);
    expect(screen.getByTestId("card-progress").querySelectorAll('[data-on="true"]')).toHaveLength(1);
    expect(screen.getByTestId("card-question").hasAttribute("data-dim")).toBe(false);
  });

  it("chạm lớp 'câu tiếp theo' → màn 2, câu hỏi mờ", () => {
    tap();
    expect(at()).toBe("2");
    expect(screen.getByTestId("card-say").textContent).toBe(says[1]);
    expect(screen.getByTestId("card-question").getAttribute("data-dim")).toBe("true");
  });

  it("phím: → tới, giữ phím / Ctrl thì bỏ qua, ← lùi", () => {
    key("ArrowRight");
    expect(at()).toBe("2");
    key("ArrowRight", { repeat: true });
    expect(at()).toBe("2");
    key("ArrowRight", { ctrlKey: true });
    expect(at()).toBe("2");
    key("ArrowLeft");
    expect(at()).toBe("1");
  });

  it("trình đọc màn hình: một vùng live đứng yên đọc 'màn n/7: câu'; phần nhìn thấy không còn là vùng live", () => {
    const live = screen.getByTestId("card-live");
    expect(live.getAttribute("aria-live")).toBe("polite");
    expect(live.textContent).toBe(`màn 1/7: ${says[0]}`);
    expect(screen.getByTestId("card-say").closest("[aria-live]")).toBeNull();
    tap();
    expect(screen.getByTestId("card-live")).toBe(live);
    expect(live.textContent).toContain("màn 2/7");
    expect(live.textContent).toContain(says[1]);
    for (let i = 0; i < 5; i++) next();
    expect(at()).toBe("7");
    expect(screen.getByTestId("card-live")).toBe(live);
    expect(live.textContent).toBe("màn 7/7: Hôm nay bạn mua gì?");
  });

  it("lớp chạm: con trỏ tay, chạm nhanh không chờ double-tap, viền focus vẽ vào trong; nút thanh dưới chạm nhanh", () => {
    const layer = screen.getByRole("button", { name: "câu tiếp theo" });
    for (const c of ["cursor-pointer", "touch-manipulation", "focus-visible:outline-offset-[-4px]"]) {
      expect(layer.className).toContain(c);
    }
    for (const name of ["← trước", "nguồn", "tiếp →"]) {
      expect(screen.getByRole("button", { name }).className).toContain("touch-manipulation");
    }
  });

  it("chữ không mồ côi: câu hỏi cân dòng, câu chính 'pretty'", () => {
    expect(screen.getByTestId("card-question").className).toContain("[text-wrap:balance]");
    expect(screen.getByTestId("card-say").className).toContain("[text-wrap:pretty]");
  });

  it("vào màn trò chơi khi focus đang ở body → focus tiêu đề trò chơi (h1, tabIndex -1)", () => {
    for (let i = 0; i < 5; i++) next();
    (document.activeElement as HTMLElement | null)?.blur();
    tap();
    expect(at()).toBe("7");
    const title = screen.getByRole("heading", { level: 1, name: "Hôm nay bạn mua gì?" });
    expect(title.getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(title);
  });

  it("vào màn trò chơi khi focus đang ở nút 'tiếp →' → focus giữ nguyên ở nút", () => {
    for (let i = 0; i < 5; i++) next();
    const btn = screen.getByRole("button", { name: "tiếp →" });
    btn.focus();
    fireEvent.click(btn);
    expect(at()).toBe("7");
    expect(document.activeElement).toBe(btn);
  });

  it("'← trước' ở màn 1 → về trang chủ đề", () => {
    back();
    expect(push).toHaveBeenCalledWith("/chu-de/thue");
  });

  it("tới màn cuối mới ghi đã xem; màn 7 là trò chơi, nút phải ghi 'xong'", () => {
    for (let i = 0; i < 5; i++) next();
    expect(at()).toBe("6");
    expect(getCardsDone()).toEqual([]);
    next();
    expect(at()).toBe("7");
    expect(getCardsDone()).toEqual(["thue-01"]);
    expect(screen.queryByTestId("card-question")).toBeNull();
    expect(screen.queryByRole("button", { name: "câu tiếp theo" })).toBeNull();
    expect(screen.getByRole("button", { name: "xong" })).toBeTruthy();
    key("ArrowRight");
    expect(at()).toBe("7");
    expect(push).not.toHaveBeenCalled();
  });

  it("màn 7: 'xong' và ô món lờ cú bấm trong 700ms đầu, sau đó mới nhận", () => {
    freshWithFakeTimers();
    for (let i = 0; i < 6; i++) next();
    expect(at()).toBe("7");
    expect(root().getAttribute("data-settling")).toBe("true");
    const xong = screen.getByRole("button", { name: "xong" });
    expect(xong.hasAttribute("disabled")).toBe(false); // không trông như bị khoá — chỉ lờ đi
    fireEvent.click(xong);
    expect(push).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Ly cà phê/ }));
    expect(screen.getByRole("button", { name: /Ly cà phê/ }).getAttribute("aria-pressed")).toBe("false");

    settle();
    expect(root().hasAttribute("data-settling")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /Ly cà phê/ }));
    expect(screen.getByRole("button", { name: /Ly cà phê/ }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(xong);
    expect(push).toHaveBeenCalledWith("/chu-de/thue");
  });

  it("lùi khỏi màn 7 rồi tới lại → lại lờ cú bấm 700ms đầu", () => {
    freshWithFakeTimers();
    for (let i = 0; i < 6; i++) next();
    settle();
    back();
    next();
    expect(root().getAttribute("data-settling")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "xong" }));
    expect(push).not.toHaveBeenCalled();
  });

  it("giữ Enter (keydown lặp) trên 'tiếp →' / lớp chạm: chặn, không bấm lại", () => {
    const btn = screen.getByRole("button", { name: "tiếp →" });
    expect(fireEvent.keyDown(btn, { key: "Enter", repeat: true })).toBe(false);
    expect(fireEvent.keyDown(btn, { key: "Enter" })).toBe(true);
    const layer = screen.getByRole("button", { name: "câu tiếp theo" });
    expect(fireEvent.keyDown(layer, { key: "Enter", repeat: true })).toBe(false);
  });

  it("rời màn 7 rồi quay lại → các món về chưa chọn", () => {
    freshWithFakeTimers();
    for (let i = 0; i < 6; i++) next();
    settle();
    fireEvent.click(screen.getByRole("button", { name: /Ly cà phê/ }));
    expect(screen.getByRole("button", { name: /Ly cà phê/ }).getAttribute("aria-pressed")).toBe("true");
    back();
    expect(at()).toBe("6");
    next();
    expect(at()).toBe("7");
    const items = document.querySelectorAll("[aria-pressed]");
    expect(items).toHaveLength(4);
    items.forEach((b) => expect(b.getAttribute("aria-pressed")).toBe("false"));
  });

  it("bấm 'nguồn' → hiện tấm; → không đổi màn; Escape đóng và focus về nút 'nguồn'", () => {
    const btn = screen.getByRole("button", { name: "nguồn" });
    fireEvent.click(btn);
    const dialog = screen.getByRole("dialog", { name: "Số và luật lấy ở đâu?" });
    expect(screen.getByText("// nguồn").getAttribute("aria-hidden")).toBe("true");
    expect(dialog.contains(document.activeElement)).toBe(true);
    key("ArrowRight");
    key("ArrowLeft");
    expect(at()).toBe("1");
    expect(push).not.toHaveBeenCalled();
    key("Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(btn);
    expect(at()).toBe("1");
  });
});

describe("TapCard với màn payslip (trò phiếu lương)", () => {
  const payslipCard: Card = {
    ...card01,
    id: "thu-payslip",
    screens: [
      card01.screens[0],
      { kind: "payslip", title: "Phiếu lương của bạn", hint: "Gõ lương của bạn vào." },
    ],
  };
  const gross = () => screen.getByLabelText("Lương gross (trên hợp đồng), đồng/tháng") as HTMLInputElement;

  beforeEach(() => {
    localStorage.clear();
    push.mockReset();
    vi.useFakeTimers();
    render(<TapCard topic={topic} card={payslipCard} level={3} />);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("vào màn trò khi focus ở body → focus tiêu đề; vùng live đọc 'màn 2/2: <tiêu đề>'", () => {
    (document.activeElement as HTMLElement | null)?.blur();
    tap();
    expect(at()).toBe("2");
    const title = screen.getByRole("heading", { level: 1, name: "Phiếu lương của bạn" });
    expect(title.getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(title);
    expect(screen.getByTestId("card-live").textContent).toBe("màn 2/2: Phiếu lương của bạn");
  });

  it("lờ thao tác trong 700ms đầu, sau đó mới nhận", () => {
    next();
    expect(root().getAttribute("data-settling")).toBe("true");
    fireEvent.change(gross(), { target: { value: "30.000.0001" } });
    expect(gross().value).toBe("20.000.000");
    fireEvent.click(screen.getByRole("button", { name: "thêm một người phụ thuộc" }));
    expect(screen.getByLabelText("Người phụ thuộc (con, cha mẹ… đã đăng ký)").textContent).toBe("0");

    settle();
    fireEvent.change(gross(), { target: { value: "30000000" } });
    expect(gross().value).toBe("30.000.000");
    fireEvent.click(screen.getByRole("button", { name: "thêm một người phụ thuộc" }));
    expect(screen.getByLabelText("Người phụ thuộc (con, cha mẹ… đã đăng ký)").textContent).toBe("1");
    expect(screen.getByTestId("slip-net").textContent).toBe("26.592.500");
  });

  it("phím ← khi đang gõ trong ô số: chỉ dời con trỏ, không lùi màn", () => {
    next();
    settle();
    gross().focus();
    fireEvent.keyDown(gross(), { key: "ArrowLeft" });
    expect(at()).toBe("2");
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(at()).toBe("1");
  });
});
