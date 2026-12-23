"use client";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { TopBar } from "@/components/card/TopBar";
import type { GroupSummary, TopicSummary } from "@/content/topics/types";
import { getCardsDone } from "@/lib/cardsDone";
import { LEVEL_NAMES, lessonsOf, levelHints, levelsDone, nextTopic } from "@/lib/levels";
import { TopicRow } from "./TopicRow";

const BTN =
  "inline-flex min-h-[44px] touch-manipulation items-center justify-center border-[1.5px] px-[14px] text-[14px] transition-colors duration-150 motion-reduce:transition-none hover:bg-hover active:bg-hover";

/** Trang một chủ đề: ba bậc, từng bài trong bậc, khái niệm sẽ gặp, chủ đề kế. */
export function TopicPage({ topic, group }: { topic: TopicSummary; group: GroupSummary }) {
  // null = chưa đọc localStorage (bản server và lần render đầu): chưa hiện số bậc, chưa hiện ✓, khỏi nháy "0/3".
  const [done, setDone] = useState<string[] | null>(null);
  // useLayoutEffect (như Library): đọc trước khi trình duyệt vẽ, nên số bậc và ✓ hiện ngay lần vẽ đầu.
  useLayoutEffect(() => setDone(getCardsDone()), []);

  const total = group.topics.length;
  const order = group.topics.findIndex((t) => t.id === topic.id) + 1;
  const ready = done !== null;
  const seenIds = done ?? [];
  const levelDone = levelsDone(topic, seenIds);
  const hints = levelHints(topic, seenIds);
  const refs = lessonsOf(topic);
  const next = nextTopic(group, topic.id);
  const nextOrder = next ? group.topics.findIndex((t) => t.id === next.id) + 1 : 0;

  return (
    <>
      <TopBar title="Người thú vị" nav={{ href: "/", label: "về thư viện", icon: "back" }} />
      <div className="mx-auto flex max-w-[440px] flex-col gap-[14px] px-4 pb-8 pt-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12.5px] text-muted">{`${group.title} · chủ đề ${order}/${total}`}</span>
          <h1 className="text-[36px] font-semibold leading-[1.2] text-bright">{topic.title}</h1>
          <span className="origin-left -rotate-1 font-hand text-[23px] leading-[1.25] text-ink">{topic.hook}</span>
        </div>

        <span
          data-testid="topic-progress"
          aria-hidden={ready ? undefined : true}
          className={`text-[13px] text-text ${ready ? "" : "invisible"}`}
        >
          đã hiểu {ready ? levelDone.filter(Boolean).length : "–"}/3 bậc
        </span>

        {topic.levels.map((level, i) => {
          const no = (i + 1) as 1 | 2 | 3;
          const isDone = ready && levelDone[i];
          const hint = hints[i];
          return (
            <div
              key={no}
              data-testid="level"
              data-level={no}
              data-done={isDone}
              className="flex items-stretch gap-3"
            >
              <div className="flex flex-col items-center gap-1">
                <span
                  aria-hidden="true"
                  className={`flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full border-[1.5px] text-[15px] font-semibold ${
                    isDone ? "border-accent bg-accent text-bg" : "border-text bg-bg text-bright"
                  }`}
                >
                  {isDone ? "✓" : no}
                </span>
                {no < 3 && <span className="w-0 flex-1 border-l-[1.5px] border-dashed border-muted" />}
              </div>
              <div className="mb-1 flex min-w-0 flex-1 flex-col gap-[6px] border-[1.5px] border-text bg-surface px-[14px] pb-[14px] pt-3">
                <span className="text-[12px] text-muted">{`Bậc ${no} · ${LEVEL_NAMES[i]}`}</span>
                {isDone && <span className="sr-only">đã xong</span>}
                {hint && <span className="font-hand text-[17px] leading-[1.3] text-muted [text-wrap:balance]">{hint}</span>}
                {level.lessons.map((lesson, j) => {
                  const ref = refs.find((r) => r.lesson.id === lesson.id)!;
                  const seen = seenIds.includes(lesson.id);
                  const published = lesson.published;
                  return (
                    <div
                      key={lesson.id}
                      data-testid="lesson"
                      data-lesson={lesson.id}
                      className={`flex flex-col gap-[6px] ${j > 0 ? "mt-1 border-t border-line pt-3" : ""}`}
                    >
                      <span
                        className={`text-[16.5px] font-semibold leading-[1.45] [overflow-wrap:anywhere] ${
                          published ? "text-bright" : "text-text"
                        }`}
                      >
                        {lesson.title}
                      </span>
                      {published ? (
                        <>
                          <span className="text-[12.5px] text-muted">
                            {lesson.screens} · chừng {lesson.minutes} phút
                          </span>
                          <Link
                            href={`/chu-de/${topic.id}/${ref.number}`}
                            className={`${BTN} mt-1 self-start ${
                              seen
                                ? "border-muted bg-bg text-text"
                                : "border-accent bg-bg font-semibold text-accent-strong"
                            }`}
                          >
                            {seen ? "đọc lại" : "bắt đầu →"}
                          </Link>
                        </>
                      ) : (
                        <span className="text-[12.5px] text-muted">đang viết</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {topic.terms.length > 0 && (
          <div className="mt-1 flex flex-col gap-2">
            <span className="text-[12.5px] text-muted">Khái niệm sẽ gặp trong chủ đề này</span>
            <span className="text-[13.5px] leading-[1.9] text-text">{topic.terms.join(" · ")}</span>
          </div>
        )}

        {next && (
          <div className="flex flex-col gap-2">
            <span className="text-[12.5px] text-muted">Học tiếp</span>
            <TopicRow topic={next} label={`chủ đề ${nextOrder}/${total}`} />
          </div>
        )}
      </div>
    </>
  );
}
