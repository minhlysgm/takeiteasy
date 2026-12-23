"use client";
import { useRef } from "react";
import { formatDate } from "@/lib/format";
import { useSheetBehavior } from "@/lib/useSheetBehavior";

/** Phần nguồn của một bài (thẻ chạm `Card` hay tình huống `Story` đều có đủ ba trường này). */
export interface LessonSource {
  sourceTitle: string;
  sources: string[];
  checkedOn: string; // ISO "2026-12-18"
}

/**
 * Tấm "nguồn": số và luật mà bài dựa vào. Điện thoại: trượt từ đáy; từ 900px: dải 460px sát mép phải.
 * Đóng bằng nút ✕, bấm nền mờ (phím Escape do khung thẻ xử lý). Nền mờ phủ cả màn nên bấm vào đó không chạm xuống thẻ.
 */
export function SourceSheet({
  source,
  onClose,
  returnFocus,
}: {
  source: LessonSource;
  onClose: () => void;
  returnFocus: () => HTMLElement | null;
}) {
  const ref = useRef<HTMLElement>(null);
  const sheet = useSheetBehavior(ref, { restoreFocus: returnFocus });

  return (
    <>
      <div
        data-testid="source-scrim"
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-scrim"
      />
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={source.sourceTitle}
        tabIndex={-1}
        onKeyDown={sheet.onKeyDown}
        className="sheet-up fixed inset-x-0 bottom-0 z-50 flex max-h-[85%] flex-col gap-[18px] overflow-y-auto border-t border-line bg-surface px-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-2 outline-none min-[900px]:left-auto min-[900px]:top-0 min-[900px]:max-h-none min-[900px]:w-[460px] min-[900px]:border-l"
      >
        <div className="flex items-center justify-between">
          <span aria-hidden="true" className="text-[13px] text-muted">
            {"// nguồn"}
          </span>
          <button
            type="button"
            aria-label="đóng"
            onClick={onClose}
            className="-mr-3 inline-flex h-11 w-11 items-center justify-center bg-transparent text-[18px] text-text"
          >
            ✕
          </button>
        </div>
        <h2 className="text-[21px] font-semibold leading-snug text-ink-strong">{source.sourceTitle}</h2>
        <div className="flex flex-col gap-[18px]">
          {source.sources.map((line) => (
            <p key={line} data-testid="source-line" className="text-[14.5px] leading-[1.75] text-text">
              {line}
            </p>
          ))}
          <p data-testid="source-checked" className="text-[13px] text-muted">
            Kiểm lại: {formatDate(source.checkedOn)}
          </p>
        </div>
      </section>
    </>
  );
}
