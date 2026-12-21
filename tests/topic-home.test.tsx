import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { TopicHome } from "@/components/home/TopicHome";
import { markCardDone } from "@/lib/cardsDone";
import { topics } from "@/lib/topics";

describe("TopicHome", () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it("hiện tiêu đề, link thẻ chưa xem và ghi chú thẻ tiếp theo", () => {
    render(<TopicHome topics={topics} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Những thứ ai cũng cần mà trường ít dạy" }),
    ).toBeTruthy();
    const link = screen.getByTestId("card-link");
    expect(link.getAttribute("href")).toBe("/chu-de/thue/1");
    expect(link.textContent).toContain("Tháng này bạn có đóng thuế không?");
    expect(link.textContent).toContain("7 lần chạm · khoảng 1 phút");
    expect(link.textContent).toContain("bắt đầu →");
    expect(screen.getByText("Thẻ tiếp theo của chủ đề Thuế đang viết.")).toBeTruthy();
    expect(screen.queryByText(/sắp viết/)).toBeNull();
  });

  it("thẻ đã xem: thêm 'đã xem ✓' và đổi thành 'xem lại →'", async () => {
    markCardDone("thue-01");
    render(<TopicHome topics={topics} />);
    expect(await screen.findByText(/đã xem ✓/)).toBeTruthy();
    expect(screen.getByText("xem lại →")).toBeTruthy();
    expect(screen.queryByText("bắt đầu →")).toBeNull();
  });
});
