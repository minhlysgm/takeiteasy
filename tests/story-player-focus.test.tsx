import { StrictMode } from "react";
import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StoryPlayer } from "@/components/story/StoryPlayer";
import { story03 } from "@/content/topics/thue/story-03";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

const topic = { id: "thue", title: "Thuế" };
const player = (
  <StrictMode>
    <StoryPlayer topic={topic} story={story03} level={2} title="Bài thử" />
  </StrictMode>
);

describe("StoryPlayer — focus đổi màn", () => {
  it("vừa mở bài (StrictMode chạy effect hai lần): focus không bị cướp, vẫn ở body", () => {
    render(player);
    expect(document.activeElement).toBe(document.body);
  });

  it("sang màn khác khi focus đã rơi về body → đưa focus về lớp chạm của màn mới", () => {
    render(player);
    const tap = screen.getByRole("button", { name: "câu tiếp theo" });
    act(() => tap.click()); // chạm đầu: hiện đủ (chưa đổi màn)
    act(() => screen.getByRole("button", { name: "tiếp →" }).click());
    expect(screen.getByTestId("story").getAttribute("data-screen")).not.toBe(story03.start);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "câu tiếp theo" }));
  });
});
