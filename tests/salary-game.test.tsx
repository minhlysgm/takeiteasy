import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SalaryGame } from "@/components/story/SalaryGame";
import type { StoryGame } from "@/content/topics/types";
import { story04 } from "@/content/topics/thue/story-04";

const game = story04.screens.find((s): s is StoryGame => s.kind === "salary-game")!;
const renderGame = (g: StoryGame) => render(<SalaryGame screen={g} settling={false} titleRef={null} onAgain={() => {}} />);

describe("SalaryGame", () => {
  it("defaultIndex vượt số mức lương → không ném lỗi, nút cuối được chọn", () => {
    expect(() => renderGame({ ...game, defaultIndex: 9 })).not.toThrow();
    const buttons = screen.getAllByTestId("salary-option");
    expect(buttons.at(-1)?.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
  });

  it("defaultIndex âm → nút đầu được chọn", () => {
    renderGame({ ...game, defaultIndex: -3 });
    expect(screen.getAllByTestId("salary-option")[0].getAttribute("aria-pressed")).toBe("true");
  });

  it("vùng đọc salary-live có mặt ngay từ đầu, đủ kết quả và tóm tắt", () => {
    renderGame(game);
    const live = screen.getByTestId("salary-live");
    expect(live.getAttribute("aria-live")).toBe("polite");
    expect(live.querySelector('[data-testid="salary-self"]')).not.toBeNull();
    expect(live.querySelector('[data-testid="salary-summary"]')).not.toBeNull();
  });

  it("không có mức lương nào → vùng salary-live vẫn gắn (rỗng), không ném lỗi", () => {
    renderGame({ ...game, options: [], defaultIndex: 0 });
    const live = screen.getByTestId("salary-live");
    expect(live.getAttribute("aria-live")).toBe("polite");
    expect(live.textContent).toBe("");
  });
});
