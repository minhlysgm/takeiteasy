"use client";

import { useState, type Ref } from "react";
import type { PickScreen } from "@/content/topics/types";
import { formatVnd } from "@/lib/format";

// Chỗ ba đồng xu xanh trong hũ, theo thứ tự các món có thuế. Số chỗ = số món có thuế tối đa của một màn
// (tests/topics.test.ts kiểm mọi thẻ theo hằng số này).
export const COIN_SPOTS = [
  { cx: 46, cy: 76 },
  { cx: 72, cy: 77 },
  { cx: 98, cy: 76 },
];

const JAR_STROKES = [
  "M 15.0 14.0 L 15.0 92.0 C 15.0 106.0 21.0 110.0 33.0 110.0 L 117.0 110.0 C 129.0 110.0 135.0 106.0 135.0 92.0 L 135.0 14.0",
  "M 7.0 14.0 L 23.0 14.0",
  "M 127.0 14.0 L 143.0 14.0",
];

const GOLD_COINS = [
  "M22 96 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0",
  "M48 97 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0",
  "M74 96 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0",
  "M100 97 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0",
];

/**
 * `settling` = khung thẻ vừa tới màn này, đang lờ cú chạm (cú chạm dồn để sang màn không bật món).
 * `titleRef` = tiêu đề (h1, tabIndex -1) để khung thẻ đưa focus vào khi focus rơi về body.
 */
export function PickGame({
  screen,
  settling = false,
  titleRef,
}: {
  screen: PickScreen;
  settling?: boolean;
  titleRef?: Ref<HTMLHeadingElement>;
}) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());

  const toggle = (id: string) => {
    if (settling) return;
    setPicked((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };

  const total = screen.items.reduce((sum, it) => (picked.has(it.id) ? sum + it.tax : sum), 0);
  const taxedItems = screen.items.filter((it) => it.tax > 0);
  const notes = screen.items.filter((it) => picked.has(it.id) && it.note);

  return (
    <div className="flex flex-col gap-4">
      {/* màn trò chơi không có câu hỏi của thẻ → tiêu đề trò chơi là h1 của màn */}
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="text-[21px] font-semibold leading-[1.4] text-bright [text-wrap:balance] focus:outline-none"
      >
        {screen.title}
      </h1>
      <p className="text-[14px] leading-[1.65] text-text">{screen.hint}</p>

      <div className="grid grid-cols-2 gap-[10px]">
        {screen.items.map((it) => {
          const on = picked.has(it.id);
          const border = !on ? "border-line hover:border-muted" : it.tax > 0 ? "border-accent" : "border-ink";
          return (
            <button
              key={it.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(it.id)}
              className={`flex min-h-[96px] flex-col items-start gap-[3px] touch-manipulation border-[1.5px] bg-surface px-3 py-[10px] text-left transition-colors duration-150 motion-reduce:transition-none ${border}`}
            >
              <span className="text-[14.5px] leading-[1.4] text-bright">{it.name}</span>
              <span className="text-[13px] text-muted">{formatVnd(it.price)}</span>
              {/* Dòng thuế luôn giữ chỗ (ô không cao lên khi chọn); chưa chọn thì ẩn và trống chữ */}
              <span
                data-testid="pick-tax"
                aria-hidden={on ? undefined : "true"}
                className={`text-[13px] font-semibold ${it.tax > 0 ? "text-accent-strong" : "text-ink"} ${on ? "" : "invisible"}`}
              >
                {on ? `thuế ${formatVnd(it.tax)}` : "\u00a0"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Ô tổng dính đáy vùng cuộn: màn thấp chạm món xong vẫn thấy tổng */}
      <div
        data-testid="pick-total-box"
        className="sticky bottom-0 flex items-center gap-4 border border-line bg-surface px-[14px] py-3"
      >
        <div className="w-[124px] flex-none">
          <svg
            viewBox="0 0 150 148"
            role="img"
            aria-label={screen.jarAlt}
            data-testid="pick-jar"
            className="block h-auto w-full"
          >
            {[...JAR_STROKES.map((d) => [d, "var(--text)"]), ...GOLD_COINS.map((d) => [d, "var(--ink)"])].map(([d, c]) => (
              <path
                key={d}
                d={d}
                fill="none"
                stroke={c}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {taxedItems.slice(0, COIN_SPOTS.length).map((it, i) => {
              const on = picked.has(it.id);
              return (
                <circle
                  key={it.id}
                  cx={COIN_SPOTS[i].cx}
                  cy={COIN_SPOTS[i].cy}
                  r={11}
                  fill="var(--accent)"
                  className="fig-coin"
                  data-testid="pick-coin"
                  data-on={on ? "true" : "false"}
                  style={on ? { opacity: 1, transform: "none" } : { opacity: 0, transform: "translateY(-70px)" }}
                />
              );
            })}
            <text
              x={75}
              y={140}
              textAnchor="middle"
              fill="var(--ink)"
              fontSize={20}
              style={{ fontFamily: "var(--font-hand)" }}
            >
              {screen.jarLabel}
            </text>
          </svg>
        </div>
        {/* Vùng live có sẵn từ lúc mount: đổi tổng là trình đọc màn hình đọc lại cả câu */}
        <div className="min-w-0" aria-live="polite" aria-atomic="true">
          <p className="text-[13px] text-muted [text-wrap:balance]">{screen.totalLabel}</p>
          <p data-testid="pick-total" className="text-[30px] font-semibold tabular-nums text-accent-strong">
            {formatVnd(total)}
          </p>
          {total > 0 && (
            <p data-testid="pick-year" className="text-[13px] text-text">
              {screen.yearLine.replace("{year}", formatVnd(total * 365))}
            </p>
          )}
        </div>
      </div>

      {/* Ghi chú: vùng live luôn có mặt (ẩn bằng display:none thì trình đọc không đọc khi chữ hiện ra);
          -mt-4 bù khoảng gap của cột khi chưa có ghi chú nào */}
      <div aria-live="polite" className="-mt-4">
        {notes.map((it) => (
          <p key={it.id} data-testid="pick-note" className="mt-4 text-[14px] leading-[1.65] text-text">
            {it.note}
          </p>
        ))}
      </div>
    </div>
  );
}
