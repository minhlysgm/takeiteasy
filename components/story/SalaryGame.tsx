"use client";
import { useState, type Ref } from "react";
import type { StoryGame } from "@/content/topics/types";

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
              className={`min-h-[52px] min-w-0 touch-manipulation px-1 text-[14px] leading-[1.3] text-bright transition-colors duration-150 motion-reduce:transition-none ${
                on ? "border-2 border-accent bg-accent-soft" : "border-[1.5px] border-muted bg-surface hover:bg-accent-soft"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>

      {option && (
        <>
          <div data-testid="salary-result" className="flex flex-col border-[1.5px] border-text bg-surface">
            <div className="flex flex-col gap-1 px-4 py-[14px]">
              <span className="text-[13px] text-muted">{screen.selfLabel}</span>
              <span data-testid="salary-self" aria-live="polite" className="text-[18px] font-semibold leading-[1.5] text-ink">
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
        </>
      )}
      <p className="text-[12.5px] leading-[1.7] text-muted">{screen.note}</p>

      <button
        type="button"
        onClick={() => {
          if (!settling) onAgain();
        }}
        className="mt-auto min-h-[48px] w-full touch-manipulation border-[1.5px] border-text bg-surface px-4 py-[10px] text-left text-[14.5px] leading-[1.6] text-bright transition-colors duration-150 motion-reduce:transition-none hover:bg-accent-soft"
      >
        {screen.again.label}
      </button>
    </div>
  );
}
