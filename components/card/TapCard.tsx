"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Card, Topic } from "@/content/topics/types";
import { markCardDone } from "@/lib/cardsDone";
import { Figure } from "./Figure";
import { PickGame } from "./PickGame";
import { SourceSheet } from "./SourceSheet";
import { TopBar } from "./TopBar";

const BTN =
  "inline-flex min-h-[44px] min-w-[64px] items-center justify-center border bg-transparent px-[14px] text-[14px]";

/**
 * Khung thẻ chạm: mỗi lần chạm phần giữa (hoặc "tiếp →", phím →) là sang màn kế.
 * Màn đang xem không nằm trong URL, không lưu; chỉ ghi "đã xem" khi tới màn cuối.
 */
export function TapCard({ topic, card, number }: { topic: Topic; card: Card; number: number }) {
  const router = useRouter();
  const [at, setAt] = useState(1); // số màn, đếm từ 1
  const [ready, setReady] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sourceBtnRef = useRef<HTMLButtonElement>(null);
  const last = card.screens.length;
  const screen = card.screens[at - 1];

  useEffect(() => setReady(true), []);

  // Sang màn mới: phần giữa cuộn về đầu; vừa tới màn cuối thì ghi đã xem.
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    if (at === last) markCardDone(card.id);
  }, [at, last, card.id]);

  const forward = () => setAt((s) => Math.min(s + 1, last));
  const back = () => (at === 1 ? router.push("/") : setAt(at - 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (sourceOpen) {
        // Tấm nguồn đang mở: chỉ Escape có tác dụng, phím mũi tên không đổi màn
        if (e.key === "Escape") setSourceOpen(false);
        return;
      }
      if (e.key === "ArrowRight" && screen.kind === "say") setAt((s) => Math.min(s + 1, last));
      else if (e.key === "ArrowLeft") {
        if (at === 1) router.push("/");
        else setAt(at - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, last, screen.kind, router, sourceOpen]);

  return (
    <div data-testid="tap-card" data-screen={at} data-ready={ready} className="flex h-dvh flex-col">
      {/* Tấm nguồn đang mở: phần còn lại của thẻ bị khoá (inert), Tab/Enter không lọt xuống dưới nền mờ ở mọi bề rộng */}
      <div inert={sourceOpen} className="contents">
        <TopBar title={`${topic.title} · thẻ ${number}`} closeHref="/" />

        <div ref={bodyRef} data-testid="card-body" className="relative flex-1 overflow-y-auto">
          <div className="relative min-h-full">
            <div className="mx-auto flex max-w-[440px] flex-col gap-4 px-4 pb-6 pt-4">
              <div data-testid="card-progress" aria-hidden="true" className="flex gap-[6px]">
                {card.screens.map((_, i) => (
                  <span
                    key={i}
                    data-on={i < at}
                    className={`h-1 flex-1 ${i < at ? "bg-accent" : "bg-line"}`}
                  />
                ))}
              </div>

              {screen.kind === "say" && (
                <h1
                  data-testid="card-question"
                  data-dim={at > 1 ? "true" : undefined}
                  className={`text-[19px] font-semibold leading-[1.45] ${at > 1 ? "text-muted" : "text-bright"}`}
                >
                  {card.question}
                </h1>
              )}

              <div aria-live="polite" key={at}>
                {screen.kind === "say" ? (
                  <>
                    <Figure figure={screen.figure} />
                    <p
                      data-testid="card-say"
                      data-strong={screen.strong ? "true" : undefined}
                      className={`fig-fade mt-6 text-[22px] leading-[1.6] ${
                        screen.strong ? "font-semibold text-accent-strong" : "text-bright"
                      }`}
                      style={{ animationDelay: "0.15s" }}
                    >
                      {screen.say}
                    </p>
                  </>
                ) : (
                  <PickGame screen={screen} />
                )}
              </div>
            </div>

            {screen.kind === "say" && (
              <button
                type="button"
                aria-label="câu tiếp theo"
                onClick={forward}
                className="absolute inset-0 bg-transparent"
              />
            )}
          </div>
        </div>

        <footer className="h-16 flex-none border-t border-line">
          <div className="mx-auto flex h-full w-full max-w-[440px] items-center justify-between px-4">
            <button type="button" onClick={back} className={`${BTN} border-line text-bright`}>
              ← trước
            </button>
            <button
              ref={sourceBtnRef}
              type="button"
              onClick={() => setSourceOpen(true)}
              className="min-h-[44px] bg-transparent px-3 text-[13px] text-muted underline underline-offset-4"
            >
              nguồn
            </button>
            <button
              type="button"
              onClick={at === last ? () => router.push("/") : forward}
              className={`${BTN} border-accent text-accent-strong`}
            >
              {at === last ? "xong" : "tiếp →"}
            </button>
          </div>
        </footer>
      </div>

      {sourceOpen && (
        <SourceSheet
          card={card}
          onClose={() => setSourceOpen(false)}
          returnFocus={() => sourceBtnRef.current}
        />
      )}
    </div>
  );
}
