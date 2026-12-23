import Link from "next/link";
import type { TopicSummary } from "@/content/topics/types";

export const FRAME = "flex w-full items-start gap-3 border-[1.5px] px-[14px] py-[14px]";

/** Dòng một chủ đề: "Học tiếp" ở trang chủ đề, và danh sách ở thư viện. `label` là dòng nhỏ phía trên tên. */
export function TopicRow({
  topic,
  label,
  done,
}: {
  topic: TopicSummary;
  label: string;
  /** undefined = không hiện tiến độ; null = chưa đọc localStorage (giữ chỗ, chưa hiện số). */
  done?: [boolean, boolean, boolean] | null;
}) {
  const open = topic.open;
  const icon = (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="h-10 w-10 flex-none fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
    >
      <path d={topic.icon} />
    </svg>
  );

  if (!open) {
    return (
      <div
        data-testid="topic-row"
        data-topic={topic.id}
        data-state="draft"
        className={`${FRAME} border-dashed border-muted text-muted`}
      >
        {icon}
        <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <span className="flex justify-between gap-2 text-[12px] text-muted">
            <span>{label}</span>
            <span className="flex-none">đang viết</span>
          </span>
          <span className="text-[18px] font-semibold leading-[1.35] text-text">{topic.title}</span>
          <span className="font-hand text-[19px] leading-[1.3] text-muted">{topic.hook}</span>
        </span>
      </div>
    );
  }

  const count = done ? done.filter(Boolean).length : 0;
  const loaded = done !== null;
  return (
    <Link
      href={`/chu-de/${topic.id}`}
      data-testid="topic-row"
      data-topic={topic.id}
      data-state="open"
      className={`group ${FRAME} border-text bg-surface text-text transition-colors duration-150 motion-reduce:transition-none hover:bg-hover active:bg-hover`}
    >
      {icon}
      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span className="text-[12px] text-muted group-hover:text-text">{label}</span>
        <span className="text-[18px] font-semibold leading-[1.35] text-bright">{topic.title}</span>
        <span className="font-hand text-[19px] leading-[1.3] text-ink group-hover:text-ink-strong">{topic.hook}</span>
        {done !== undefined && (
          // Chưa đọc localStorage: giữ nguyên cỡ nhưng ẩn, để không nháy "0/3" rồi mới nhảy sang số thật.
          <span
            aria-hidden={loaded ? undefined : true}
            className={`mt-1 flex flex-wrap items-center gap-[5px] text-[12px] text-muted group-hover:text-text ${
              loaded ? "" : "invisible"
            }`}
          >
            {(done ?? [false, false, false]).map((on, i) => (
              <span
                key={i}
                data-testid="level-dot"
                data-on={on}
                className={`inline-block h-[9px] w-[9px] border-[1.5px] ${on ? "border-accent bg-accent" : "border-muted"}`}
              />
            ))}
            <span className="ml-1">3 bậc · đã hiểu {loaded ? count : "–"}/3</span>
          </span>
        )}
      </span>
      <span aria-hidden="true" className="self-center text-[16px] text-accent-strong">
        →
      </span>
    </Link>
  );
}
