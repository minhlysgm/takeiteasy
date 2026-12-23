"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import type { Card, Topic } from "@/content/topics/types";
import type { LevelNo } from "@/lib/levels";
import { markCardDone } from "@/lib/cardsDone";
import { Figure } from "./Figure";
import { PayslipGame } from "./PayslipGame";
import { PickGame } from "./PickGame";
import { SourceSheet } from "./SourceSheet";
import { TopBar } from "./TopBar";

const BTN =
  "inline-flex min-h-[44px] min-w-[64px] touch-manipulation items-center justify-center border bg-transparent px-[14px] text-[14px] transition-colors duration-150 motion-reduce:transition-none";

/** Khoảng đầu ở màn cuối mà "xong" và ô món lờ cú bấm — cú chạm dồn để sang màn không lọt vào đó. */
export const SETTLE_MS = 700;

/** Giữ Enter: trình duyệt bấm nút lại theo mỗi keydown lặp — chặn, chỉ nhận lần đầu. */
const ignoreRepeat = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
  if (e.key === "Enter" && e.repeat) e.preventDefault();
};

/**
 * Khung thẻ chạm: mỗi lần chạm phần giữa (hoặc "tiếp →", phím →) là sang màn kế.
 * Màn đang xem không nằm trong URL, không lưu; chỉ ghi "đã xem" khi tới màn cuối.
 */
export function TapCard({ topic, card, level }: { topic: Pick<Topic, "id" | "title">; card: Card; level: LevelNo }) {
  const router = useRouter();
  const topicHref = `/chu-de/${topic.id}`;
  const [at, setAt] = useState(1); // số màn, đếm từ 1
  const [ready, setReady] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sourceBtnRef = useRef<HTMLButtonElement>(null);
  const gameTitleRef = useRef<HTMLHeadingElement>(null);
  const last = card.screens.length;
  const screen = card.screens[at - 1];

  const [more, setMore] = useState(false); // phần giữa còn nội dung bên dưới chưa cuộn tới
  const checkMore = useCallback(() => {
    const el = bodyRef.current;
    if (el) setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 1);
  }, []);

  useEffect(() => setReady(true), []);

  // Sang màn mới: phần giữa cuộn về đầu; vừa tới màn cuối thì ghi đã xem.
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    checkMore();
    if (at === last) markCardDone(card.id);
  }, [at, last, card.id, checkMore]);

  // Vào màn trò chơi mà focus rơi về body (vd. Enter trên lớp chạm, lớp đó bị gỡ) → đưa focus vào tiêu đề trò chơi.
  useEffect(() => {
    if (screen.kind === "say") return;
    const a = document.activeElement;
    if (!a || a === document.body) gameTitleRef.current?.focus({ preventScroll: true });
  }, [screen.kind]);

  // Đổi cỡ màn / chữ tải xong làm nội dung cao lên → tính lại vệt mờ.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(checkMore);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [checkMore]);

  // Màn cuối: SETTLE_MS đầu lờ cú bấm "xong" và ô món (`armed` = đã qua khoảng đó; rời màn thì đặt lại).
  const [armed, setArmed] = useState(false);
  const settling = at === last && !armed;
  useEffect(() => {
    if (at !== last) return;
    const t = setTimeout(() => setArmed(true), SETTLE_MS);
    return () => {
      clearTimeout(t);
      setArmed(false);
    };
  }, [at, last]);

  const forward = () => setAt((s) => Math.min(s + 1, last));
  const done = () => {
    if (!settling) router.push(topicHref);
  };
  const back = () => (at === 1 ? router.push(topicHref) : setAt(at - 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      // Đang gõ trong ô số của trò (phiếu lương): mũi tên chỉ dời con trỏ, không đổi màn
      if (e.target instanceof HTMLInputElement) return;
      if (sourceOpen) {
        // Tấm nguồn đang mở: chỉ Escape có tác dụng, phím mũi tên không đổi màn
        if (e.key === "Escape") setSourceOpen(false);
        return;
      }
      if (e.key === "ArrowRight" && screen.kind === "say") setAt((s) => Math.min(s + 1, last));
      else if (e.key === "ArrowLeft") {
        if (at === 1) router.push(topicHref);
        else setAt(at - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, last, screen.kind, router, sourceOpen, topicHref]);

  return (
    <div
      data-testid="tap-card"
      data-screen={at}
      data-ready={ready}
      data-settling={settling ? "true" : undefined}
      className="flex h-dvh flex-col"
    >
      {/* Tấm nguồn đang mở: phần còn lại của thẻ bị khoá (inert), Tab/Enter không lọt xuống dưới nền mờ ở mọi bề rộng */}
      <div inert={sourceOpen} className="contents">
        <TopBar title={`${topic.title} · bậc ${level}`} nav={{ href: topicHref, label: "đóng bài", icon: "close" }} />
        {/* Vùng đọc cho trình đọc màn hình: đứng yên từ đầu, chỉ đổi chữ → mỗi màn mới được đọc kèm số màn */}
        <p data-testid="card-live" aria-live="polite" className="sr-only">
          màn {at}/{last}: {screen.kind === "say" ? screen.say : screen.title}
        </p>

        <div className="relative min-h-0 flex-1">
          <div ref={bodyRef} data-testid="card-body" onScroll={checkMore} className="h-full overflow-y-auto">
            <div className="relative flex min-h-full flex-col">
              {/* Cột là khung `cqw` cho hộp hình; hình lấy phần cao còn lại nên màn thấp vẫn đọc hết không phải cuộn */}
              <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-4 px-4 pb-6 pt-4 [container-type:inline-size]">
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
                    className={`text-[19px] font-semibold leading-[1.45] [text-wrap:balance] ${at > 1 ? "text-muted" : "text-bright"}`}
                  >
                    {card.question}
                  </h1>
                )}

                <div key={at} className="flex flex-1 flex-col">
                  {screen.kind === "say" ? (
                    <>
                      <Figure figure={screen.figure} />
                      <p
                        data-testid="card-say"
                        data-strong={screen.strong ? "true" : undefined}
                        className={`fig-fade mt-6 text-[22px] leading-[1.6] [text-wrap:pretty] ${
                          screen.strong ? "font-semibold text-accent-strong" : "text-bright"
                        }`}
                        style={{ animationDelay: "0.15s" }}
                      >
                        {screen.say}
                      </p>
                    </>
                  ) : screen.kind === "pick" ? (
                    <PickGame screen={screen} settling={settling} titleRef={gameTitleRef} />
                  ) : (
                    <PayslipGame screen={screen} settling={settling} titleRef={gameTitleRef} />
                  )}
                </div>
              </div>

              {screen.kind === "say" && (
                <button
                  type="button"
                  aria-label="câu tiếp theo"
                  onClick={forward}
                  onKeyDown={ignoreRepeat}
                  className="absolute inset-0 cursor-pointer touch-manipulation bg-transparent focus-visible:outline-offset-[-4px]"
                />
              )}
            </div>
          </div>
          {/* Vệt mờ: còn chữ bên dưới chưa cuộn tới; không bắt chạm để lớp "câu tiếp theo" vẫn nhận */}
          {more && screen.kind === "say" && (
            <div
              data-testid="card-fade"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-bg to-transparent"
            />
          )}
        </div>

        <footer className="flex-none border-t border-line pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex h-16 w-full max-w-[440px] items-center justify-between px-4">
            <button type="button" onClick={back} className={`${BTN} border-line text-bright hover:border-muted`}>
              ← trước
            </button>
            <button
              ref={sourceBtnRef}
              type="button"
              onClick={() => setSourceOpen(true)}
              className="min-h-[44px] touch-manipulation bg-transparent px-3 text-[13px] text-muted underline underline-offset-4 transition-colors duration-150 motion-reduce:transition-none hover:text-bright"
            >
              nguồn
            </button>
            {/* "tiếp →" và "xong" cùng bề rộng → nút "nguồn" ở giữa không nhích khi tới màn cuối */}
            <button
              type="button"
              onClick={at === last ? done : forward}
              onKeyDown={ignoreRepeat}
              className={`${BTN} w-[96px] whitespace-nowrap border-accent text-accent-strong hover:bg-hover active:bg-hover`}
            >
              {at === last ? "xong" : "tiếp →"}
            </button>
          </div>
        </footer>
      </div>

      {sourceOpen && (
        <SourceSheet
          source={card}
          onClose={() => setSourceOpen(false)}
          returnFocus={() => sourceBtnRef.current}
        />
      )}
    </div>
  );
}
