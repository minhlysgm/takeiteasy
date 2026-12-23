import type { CSSProperties } from "react";
import type { Figure as FigureData, FigurePart, Tone } from "@/content/topics/types";

const mau = (tone: Tone) => `var(--${tone})`;
const tre = (at: number): CSSProperties => ({ animationDelay: `${at}s` });
const FONT_TAY = 'var(--font-hand), "Comic Sans MS", cursive';
const FONT_MONO = 'var(--font-mono), "SF Mono", Menlo, monospace';
const LOP_CHU = { slide: "fig-slide", sweep: "fig-sweep", pop: "fig-pop" } as const;

/** Vẽ một phần của hình; `at` = giây bắt đầu chuyển động, không có `at` = hiện sẵn. */
function Part({ part }: { part: FigurePart }) {
  switch (part.kind) {
    case "path":
      return (
        <path
          data-part="path"
          d={part.d}
          fill={part.solid ? mau(part.tone) : part.bg ? "var(--surface)" : "none"}
          stroke={mau(part.tone)}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          {...(part.at !== undefined && { className: "fig-pen", pathLength: 1, style: tre(part.at) })}
        />
      );
    case "fill":
      return (
        <path
          data-part="fill"
          d={part.d}
          fill={mau(part.tone)}
          stroke="none"
          opacity={part.opacity}
          {...(part.at !== undefined && { className: "fig-fade", style: tre(part.at) })}
        />
      );
    case "text":
      return (
        <text
          data-part="text"
          x={part.x}
          y={part.y}
          fill={mau(part.tone)}
          fontFamily={part.font === "mono" ? FONT_MONO : FONT_TAY}
          fontWeight={part.weight}
          fontSize={part.size}
          textAnchor={part.anchor}
          {...(part.at !== undefined && {
            className: part.enter ? LOP_CHU[part.enter] : "fig-fade",
            style: tre(part.at),
          })}
        >
          {part.text}
        </text>
      );
    case "group":
      return (
        <g className={part.enter === "pop" ? "fig-pop" : "fig-fall"} style={tre(part.at)}>
          {part.parts.map((p, i) => (
            <Part key={i} part={p} />
          ))}
        </g>
      );
  }
}

/**
 * Hình của một màn. Hộp hình là phần tử co giãn trong cột flex của khung thẻ: lấy phần cao còn lại sau chữ,
 * không cao hơn cỡ tự nhiên (bề rộng cột × h/360, `cqw` theo cột) và không thấp hơn 140px; hình căn giữa trong hộp.
 */
export function Figure({ figure }: { figure: FigureData }) {
  const { y, h } = figure.crop ?? { y: 0, h: 350 };
  return (
    <div className="relative min-h-[140px] flex-1" style={{ maxHeight: `calc(100cqw * ${h} / 360)` }}>
      <svg
        viewBox={`0 ${y} 360 ${h}`}
        role="img"
        aria-label={figure.alt}
        data-testid="figure"
        className="absolute inset-0 block h-full w-full"
      >
        {figure.parts.map((p, i) => (
          <Part key={i} part={p} />
        ))}
      </svg>
    </div>
  );
}
