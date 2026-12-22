"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/card/TopBar";
import type { Topic } from "@/content/topics/types";
import { getCardsDone } from "@/lib/cardsDone";
import { lessonsOf } from "@/lib/topics";

/** Trang chủ: các chủ đề và thẻ chạm của từng chủ đề. */
export function TopicHome({ topics }: { topics: Topic[] }) {
  // Lần render đầu coi như chưa xem để khớp bản server; đọc localStorage sau khi mount.
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => setDone(getCardsDone()), []);

  return (
    <>
      <TopBar title="takeiteasy" />
      <div className="mx-auto flex max-w-[440px] flex-col gap-7 px-4 pb-10 pt-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-[27px] font-semibold leading-[1.4] text-bright [text-wrap:balance]">
            Những thứ ai cũng cần mà trường ít dạy
          </h1>
          <p className="text-[15.5px] leading-[1.85] text-text [text-wrap:pretty]">
            Mỗi thẻ vài lần chạm, có hình vẽ, có con số thật.
          </p>
        </div>

        {topics.map((topic) => (
          <section key={topic.id}>
            <h2 className="mb-2.5 text-[13px] font-normal text-muted">{topic.title}</h2>
            {lessonsOf(topic)
              .flatMap(({ lesson, number }) => (lesson.card ? [{ card: lesson.card, number }] : []))
              .map(({ card, number }) => {
              const seen = done.includes(card.id);
              return (
                <Link
                  key={card.id}
                  href={`/chu-de/${topic.id}/${number}`}
                  data-testid="card-link"
                  className="mb-3 flex flex-col gap-2.5 border border-accent bg-surface px-4 py-5 transition-colors duration-150 motion-reduce:transition-none hover:bg-accent-soft"
                >
                  <span className="text-[19px] font-semibold leading-[1.5] text-bright [text-wrap:balance]">
                    {card.question}
                  </span>
                  <span className="flex justify-between gap-3 text-[13px]">
                    <span className="text-muted">
                      {card.screens.length} lần chạm · khoảng {card.minutes} phút
                      {seen && (
                        <>
                          {" "}
                          <span className="whitespace-nowrap">· đã xem ✓</span>
                        </>
                      )}
                    </span>
                    <span className="flex-none text-accent-strong">{seen ? "xem lại →" : "bắt đầu →"}</span>
                  </span>
                </Link>
              );
            })}
          </section>
        ))}
      </div>
    </>
  );
}
