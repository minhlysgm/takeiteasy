"use client";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { TopBar } from "@/components/card/TopBar";
import { FRAME, TopicRow } from "@/components/topic/TopicRow";
import type { GroupSummary, TopicSummary } from "@/content/topics/types";
import { getCardsDone } from "@/lib/cardsDone";
import { search, type SearchHit } from "@/lib/search";
import { LEVEL_NAMES, levelsDone } from "@/lib/levels";

const DASHED_BOX = "flex flex-col gap-[6px] border-[1.5px] border-dashed px-[14px]";

/** Dòng một bài trong kết quả tìm: hình chủ đề, "Thuế · bậc 3 · …", tên bài. */
function LessonHit({ hit }: { hit: Extract<SearchHit, { kind: "lesson" }> }) {
  const { topic, lesson, level, number } = hit;
  const label = `${topic.title} · bậc ${level} · ${LEVEL_NAMES[level - 1].toLowerCase()}`;
  const icon = (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="h-10 w-10 flex-none fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
    >
      <path d={topic.icon} />
    </svg>
  );

  if (!lesson.published) {
    return (
      <div
        data-testid="lesson-hit"
        data-lesson={lesson.id}
        data-state="draft"
        className={`${FRAME} border-dashed border-muted text-muted`}
      >
        {icon}
        <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <span className="text-[12px] text-muted">{label}</span>
          <span className="flex items-start justify-between gap-2">
            <span className="min-w-0 text-[16.5px] font-semibold leading-[1.45] text-text [overflow-wrap:anywhere]">
              {lesson.title}
            </span>
            <span className="flex-none whitespace-nowrap pt-[3px] text-[12px] text-muted">đang viết</span>
          </span>
        </span>
      </div>
    );
  }
  return (
    <Link
      href={`/chu-de/${topic.id}/${number}`}
      data-testid="lesson-hit"
      data-lesson={lesson.id}
      data-state="open"
      className={`group ${FRAME} border-text bg-surface text-text transition-colors duration-150 motion-reduce:transition-none hover:bg-hover active:bg-hover`}
    >
      {icon}
      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span className="text-[12px] text-muted group-hover:text-text">{label}</span>
        <span className="text-[16.5px] font-semibold leading-[1.45] text-bright [overflow-wrap:anywhere]">
          {lesson.title}
        </span>
      </span>
      <span aria-hidden="true" className="self-center text-[16px] text-accent-strong">
        →
      </span>
    </Link>
  );
}

/** Trang chủ: thư viện chủ đề, có ô tìm theo chủ đề và bài. */
export function Library({ groups, suggestions }: { groups: GroupSummary[]; suggestions: string[] }) {
  // Lần render đầu coi như chưa tìm để khớp bản server; đọc localStorage và ?q= sau khi mount.
  // done = null: chưa đọc localStorage, dòng tiến độ giữ chỗ nhưng ẩn (khỏi nháy "0/3").
  const [done, setDone] = useState<string[] | null>(null);
  const [q, setQ] = useState("");
  const [ready, setReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pendingQ = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // useLayoutEffect: đọc ?q= trước khi trình duyệt vẽ, để quay lại / chuyển trang không nháy ra thư viện chưa tìm.
  // Chữ đã gõ trước khi trang hydrate (ô còn trống trong state) thì giữ lại.
  useLayoutEffect(() => {
    setDone(getCardsDone());
    setQ(new URLSearchParams(location.search).get("q") ?? inputRef.current?.value ?? "");
    setReady(true);
  }, []);

  // Ghi ngay ?q= đang chờ vào URL (nếu có). Không ghi thì bỏ qua khi URL đã đúng, và nuốt lỗi
  // (Safari ném SecurityError nếu replaceState quá 100 lần / 10 giây).
  const flushUrl = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = undefined;
    const value = pendingQ.current;
    pendingQ.current = null;
    if (value === null) return;
    const search = value.trim() ? "?q=" + encodeURIComponent(value) : "";
    if (location.search === search) return;
    try {
      history.replaceState(null, "", "/" + search);
    } catch {
      // bỏ qua: URL không cập nhật thì ô tìm vẫn chạy bình thường
    }
  }, []);

  // Chỉ ghi URL sau khi đã đọc ?q= lúc mount (kẻo "/" ghi đè "/?q=…"), và chờ gõ xong rồi mới ghi.
  useEffect(() => {
    if (!ready) return;
    pendingQ.current = q;
    clearTimeout(timer.current);
    timer.current = setTimeout(flushUrl, 400);
  }, [q, ready, flushUrl]);

  // Rời trang thì chỉ huỷ hẹn giờ, không ghi: ghi lúc đó sẽ đè vào mục lịch sử của trang kế.
  useEffect(() => () => clearTimeout(timer.current), []);

  const trimmed = q.trim();
  const searching = trimmed !== "";
  const hits = searching ? search(q, groups) : [];

  const row = (topic: TopicSummary, group: GroupSummary) => (
    <TopicRow
      key={topic.id}
      topic={topic}
      label={group.title}
      done={topic.open ? (done === null ? null : levelsDone(topic, done)) : undefined}
    />
  );
  const route = groups.flatMap((g) => g.topics).map((t, i) => `${i + 1} ${t.title}`);

  return (
    <>
      <TopBar title="Người thú vị" />
      <div className="mx-auto flex max-w-[440px] flex-col gap-[14px] px-4 pb-8 pt-4">
        <div className="flex flex-col gap-[6px]">
          <span className="text-[12.5px] text-muted">Ai cũng “biết”, nhưng ít người “hiểu”</span>
          <h1 className="text-[24px] font-semibold leading-[1.4] text-bright [text-wrap:balance]">
            Hôm nay bạn muốn hiểu chuyện gì?
          </h1>
        </div>

        <div className="relative">
          <svg
            viewBox="0 0 20 20"
            width="18"
            height="18"
            aria-hidden="true"
            className="pointer-events-none absolute left-[14px] top-[16px] fill-none stroke-muted [stroke-linecap:round] [stroke-width:2]"
          >
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="M13 13 L18 18" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            aria-label="tìm chủ đề hoặc câu hỏi"
            placeholder="gõ: thuế, sao lương bị trừ…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="h-[50px] w-full appearance-none rounded-none border-[1.5px] border-text bg-surface pl-[42px] pr-[44px] text-[16px] text-bright placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {q !== "" && (
            <button
              type="button"
              aria-label="xoá ô tìm"
              onClick={() => {
                // Xoá sạch ngay: huỷ hẹn giờ ghi ?q= và trả URL về "/", kẻo bấm đi chỗ khác sớm thì ?q= cũ còn trong lịch sử.
                clearTimeout(timer.current);
                timer.current = undefined;
                pendingQ.current = null;
                if (location.search) {
                  try {
                    history.replaceState(null, "", "/");
                  } catch {
                    // bỏ qua: URL không cập nhật thì ô tìm vẫn chạy bình thường
                  }
                }
                setQ("");
                inputRef.current?.focus();
              }}
              className="absolute right-[3px] top-[3px] flex h-11 w-11 items-center justify-center text-text transition-colors duration-150 motion-reduce:transition-none hover:text-bright"
            >
              <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
                <path
                  d="M3 3 L13 13 M13 3 L3 13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>

        {!searching && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-hand text-[18px] text-ink">thử gõ:</span>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setQ(s);
                    inputRef.current?.focus();
                  }}
                  className="min-h-11 touch-manipulation whitespace-nowrap border border-muted px-3 text-[13px] text-text transition-colors duration-150 motion-reduce:transition-none hover:bg-hover active:bg-hover"
                >
                  {s}
                </button>
              ))}
            </div>

            <div data-testid="route-box" className={`${DASHED_BOX} border-ink py-3`}>
              <span className="font-hand text-[20px] leading-[1.2] text-ink">
                Mới vào? Đi theo thứ tự này cho dễ
              </span>
              <span className="text-[13.5px] leading-[1.8] text-bright">
                {route.map((step, i) => (
                  <Fragment key={step}>
                    {i > 0 && " "}
                    <span className="inline-block whitespace-nowrap">
                      {step}
                      {i < route.length - 1 && " →"}
                    </span>
                  </Fragment>
                ))}
              </span>
              <span className="text-[12.5px] leading-[1.6] text-muted">
                Trong mỗi chủ đề cũng đi từ dễ tới khó: bậc 1, bậc 2, bậc 3. Không bắt buộc, thích cái nào vào
                cái đó.
              </span>
            </div>

            {groups.flatMap((g) => g.topics.map((t) => row(t, g)))}
          </>
        )}

        {/* Vùng báo cho đọc màn hình: luôn có mặt để thay đổi nội dung bên trong mới được đọc. */}
        <div aria-live="polite" className="flex flex-col empty:-mt-[14px]">
          {searching && hits.length > 0 && (
            <span data-testid="search-count" className="text-[13px] text-muted">
              {hits.length} kết quả cho “{trimmed}”
            </span>
          )}
          {searching && hits.length === 0 && (
            <div data-testid="search-empty" className={`${DASHED_BOX} border-muted py-4`}>
              <span className="text-[15px] leading-[1.6] text-bright">Chưa có bài nào khớp.</span>
              <span className="font-hand text-[19px] leading-[1.3] text-ink">Thử gõ ngắn hơn, ví dụ “thuế”.</span>
            </div>
          )}
        </div>

        {searching && hits.length > 0 && (
          // Bấm kết quả: ghi ?q= ngay trước khi chuyển trang, để quay lại còn nguyên ô tìm.
          <div onClickCapture={flushUrl} className="flex flex-col gap-[14px]">
            {hits.map((hit) =>
              hit.kind === "topic" ? row(hit.topic, hit.group) : <LessonHit key={hit.lesson.id} hit={hit} />,
            )}
          </div>
        )}
      </div>
    </>
  );
}
