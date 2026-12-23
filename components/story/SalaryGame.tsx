"use client";
import { useState, type Ref } from "react";
import type { StoryGame } from "@/content/topics/types";

/** Có hover thật (chuột) mới đổi nền — trên cảm ứng :hover dính sau cú chạm. */
const HOVER_BG = "[@media(hover:hover)]:hover:bg-accent-soft";

/**
 * Trò cuối của tình huống: chọn mức lương gần mình nhất, so "tự quyết toán" với "uỷ quyền".
 * `settling` = vừa tới màn (cú chạm dồn từ màn trước) → lờ mọi cú bấm trong trò.
 */
export function SalaryGame({
  screen,
  settling,
  titleRef,
  onAgain,
}: {
  screen: StoryGame;
  settling: boolean;
  titleRef: Ref<HTMLHeadingElement>;
  onAgain: () => void;
}) {
  const last = screen.options.length - 1;
  const [picked, setPicked] = useState(() => Math.min(Math.max(screen.defaultIndex, 0), Math.max(last, 0)));
  const option = screen.options[picked];

  return (
    <div className="flex flex-1 flex-col gap-[14px]">
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="text-[23px] font-semibold leading-[1.45] text-bright outline-none [text-wrap:balance]"
      >
        {screen.title}
      </h1>
      <p className="text-[14.5px] leading-[1.7] text-text">{screen.intro}</p>

      <div className="grid grid-cols-4 gap-2">
        {screen.options.map((o, i) => {
          const on = i === picked;
          return (
            <button
              key={o.label}
              type="button"
              data-testid="salary-option"
              aria-pressed={on}
              onClick={() => {
                if (!settling) setPicked(i);
              }}
              className={`min-h-[52px] min-w-0 touch-manipulation break-words border-[1.5px] px-1 text-[14px] leading-[1.3] transition-colors duration-150 motion-reduce:transition-none ${
                on
                  ? "border-accent bg-accent-soft text-bright ring-1 ring-inset ring-accent"
                  : `border-muted bg-surface text-text ${HOVER_BG}`
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>

      {option && (
        // Cả kết quả lẫn câu tóm tắt đổi theo mức lương → cùng một vùng aria-live
        <div data-testid="salary-live" aria-live="polite" className="flex flex-col gap-[14px]">
          <div data-testid="salary-result" className="flex flex-col border-[1.5px] border-text bg-surface">
            <div className="flex flex-col gap-1 px-4 py-[14px]">
              <span className="text-[13px] text-muted">{screen.selfLabel}</span>
              <span data-testid="salary-self" className="text-[18px] font-semibold leading-[1.5] text-ink">
                {option.self}
              </span>
            </div>
            <div className="flex flex-col gap-1 border-t border-muted px-4 py-[14px]">
              <span className="text-[13px] text-muted">{screen.delegateLabel}</span>
              <span className="text-[18px] font-semibold leading-[1.5] text-bright">{screen.delegateResult}</span>
            </div>
          </div>
          <p data-testid="salary-summary" className="text-[16.5px] leading-[1.7] text-bright [text-wrap:pretty]">
            {option.summary}
          </p>
        </div>
      )}
      <p className="text-[12.5px] leading-[1.7] text-muted">{screen.note}</p>

      {/* Việc phụ: nằm ngay dưới ghi chú, nhẹ hơn nút "xong" ở chân trang */}
      <button
        type="button"
        data-testid="salary-again"
        onClick={() => {
          if (!settling) onAgain();
        }}
        className={`mt-1 min-h-[48px] w-full touch-manipulation border border-line bg-transparent px-4 py-[10px] text-left text-[14.5px] leading-[1.6] text-text transition-colors duration-150 motion-reduce:transition-none ${HOVER_BG}`}
      >
        <span aria-hidden="true">↺ </span>
        {screen.again.label}
      </button>
    </div>
  );
}
