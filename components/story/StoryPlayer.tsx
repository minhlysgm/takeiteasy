"use client";
import { Fragment, useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import type { Story, StoryScreen, StorySay, Topic } from "@/content/topics/types";
import type { LevelNo } from "@/lib/levels";
import { DEFAULT_STEP, drawEndMs, isEnd, screenById, wordsOf } from "@/lib/story";
import { markCardDone } from "@/lib/cardsDone";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { Figure } from "@/components/card/Figure";
import { SourceSheet } from "@/components/card/SourceSheet";
import { SETTLE_MS } from "@/components/card/TapCard";
import { TopBar } from "@/components/card/TopBar";
import { SalaryGame } from "./SalaryGame";

const BTN =
  "inline-flex min-h-[44px] min-w-[64px] touch-manipulation items-center justify-center border bg-transparent px-[14px] text-[14px] transition-colors duration-150 motion-reduce:transition-none";

/** Giữ Enter: trình duyệt bấm nút lại theo mỗi keydown lặp — chặn, chỉ nhận lần đầu. */
const ignoreRepeat = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
  if (e.key === "Enter" && e.repeat) e.preventDefault();
};

/** Mỗi tiếng của lời là một ô riêng, hiện ở giây `line.at + i * step`. */
function sayWords(s: StorySay) {
  return s.lines.flatMap((line) =>
    wordsOf(line.text).map((t, i) => ({
      t,
      big: !!line.big,
      strong: !!line.strong,
      delay: (line.at + i * (line.step ?? DEFAULT_STEP)).toFixed(2),
    })),
  );
}

/** Giờ hiện tại — chỉ gọi trong cú bấm / effect, không gọi lúc render. */
const now = () => Date.now();

/** Lần ghé bài đầu tiên của tài liệu này (chuyển trang kiểu SPA không đặt lại). */
let firstMountDone = false;

/**
 * Mốc bắt đầu vẽ màn đầu. Mở thẳng bài (tải cứng đúng đường dẫn này): hình vẽ từ lúc trang hiện ra, sớm hơn lúc React
 * nạp xong rất nhiều trên máy chậm → lấy giờ bắt đầu tải trang để cú chạm sau khi hình vẽ xong không bị nuốt.
 * Vào bài từ link trong ứng dụng (đã ở trong trang lâu, `performance.now()` không đặt lại) → lấy giờ lúc vào bài.
 * Thiếu API nào thì dùng giờ lúc vào bài.
 */
function firstEntryTime(): number {
  const mounted = now();
  const first = !firstMountDone;
  firstMountDone = true;
  if (!first) return mounted;
  try {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (!nav || new URL(nav.name).pathname !== location.pathname) return mounted;
    const start = mounted - performance.now();
    return Number.isFinite(start) ? start : mounted;
  } catch {
    return mounted;
  }
}

/** Chỉ màn kể được đọc qua vùng aria-live; màn chọn / trò cuối đã được đọc khi focus rơi vào tiêu đề h1. */
const liveText = (s: StoryScreen) => (s.kind === "say" ? s.lines.map((l) => l.text).join(" ") : "");

/**
 * Trình chơi bài tình huống: đồ thị các màn (kể / chọn / trò cuối), "← trước" lùi theo đúng đường đã đi.
 * Màn kể: chạm lúc hình còn đang vẽ thì hiện đủ ngay, chạm lần nữa mới sang màn kế.
 * Màn đang xem không nằm trong URL, không lưu; tới màn cuối thì ghi "đã xem".
 */
export function StoryPlayer({ topic, story, level, title }: { topic: Pick<Topic, "id" | "title">; story: Story; level: LevelNo; title: string }) {
  const router = useRouter();
  const topicHref = `/chu-de/${topic.id}`;
  const [path, setPath] = useState<string[]>([story.start]);
  const id = path[path.length - 1];
  const screen = screenById(story, id)!;
  const key = `${path.length}:${id}`; // một lần ghé màn — về lại màn cũ cũng là lần ghé mới
  const end = isEnd(screen);

  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const revealedRef = useRef<string | null>(null); // bản đọc ngay trong cú bấm, không chờ render
  const revealed = reduced || revealedKey === key;
  const enteredAt = useRef(0);

  const [ready, setReady] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef<HTMLButtonElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const sourceBtnRef = useRef<HTMLButtonElement>(null);

  const [more, setMore] = useState(false); // phần giữa còn nội dung bên dưới chưa cuộn tới
  const checkMore = useCallback(() => {
    const el = bodyRef.current;
    if (el) setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 1);
  }, []);

  useEffect(() => {
    enteredAt.current = firstEntryTime();
    setReady(true);
  }, []);

  // Đổi màn: phần giữa cuộn về đầu; focus rơi về body (nút vừa bấm đã bị gỡ) thì đưa về đầu màn; tới màn cuối thì ghi đã xem.
  // `focusedKey` giữ key của lần ghé đã xử lý: lần chạy đầu (null) và lần chạy lại cùng key (StrictMode chạy effect hai lần) không đụng focus.
  const focusedKey = useRef<string | null>(null);
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
    checkMore();
    if (end) markCardDone(story.id);
    const previous = focusedKey.current;
    focusedKey.current = key;
    if (previous === null || previous === key) return;
    const a = document.activeElement;
    if (!a || a === document.body) (tapRef.current ?? headRef.current)?.focus({ preventScroll: true });
  }, [key, end, story.id, checkMore]);

  // Đổi cỡ màn / chữ tải xong làm nội dung cao lên → tính lại vệt mờ.
  useEffect(() => {
    const el = bodyRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(checkMore);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [checkMore]);

  // Màn chọn, trò cuối, màn cuối: SETTLE_MS đầu lờ cú bấm (cú chạm dồn để sang màn không lọt vào phương án / "xong").
  const needsSettle = screen.kind !== "say" || end;
  const [armedKey, setArmedKey] = useState<string | null>(null);
  const settling = needsSettle && armedKey !== key;
  useEffect(() => {
    if (!needsSettle) return;
    const t = setTimeout(() => setArmedKey(key), SETTLE_MS);
    return () => clearTimeout(t);
  }, [key, needsSettle]);

  /** Sang màn khác (tới hay lùi): lần ghé mới — vẽ lại từ đầu, khoảng lờ tính lại. */
  const goTo = (next: string[]) => {
    enteredAt.current = now();
    revealedRef.current = null;
    setRevealedKey(null);
    setArmedKey(null);
    setPath(next);
  };

  /** Chạm / "tiếp →" / phím →: đang vẽ thì hiện đủ, đã hiện đủ thì sang màn kế. */
  const advance = () => {
    if (screen.kind !== "say") return;
    const drawing = !reduced && revealedRef.current !== key && now() - enteredAt.current < drawEndMs(screen);
    if (drawing) {
      revealedRef.current = key;
      setRevealedKey(key);
    } else if (screen.next) goTo([...path, screen.next]);
  };
  const back = () => {
    if (path.length > 1) goTo(path.slice(0, -1));
  };
  const choose = (to: string) => {
    if (!settling) goTo([...path, to]);
  };
  /** "quay lại chọn nhánh kia": bỏ từ màn chọn cuối cùng trên đường đi trở đi, rồi sang màn `to`. */
  const again = (to: string) => {
    if (settling) return;
    let i = path.length - 1;
    while (i >= 0 && screenById(story, path[i])?.kind !== "choice") i--;
    goTo([...(i >= 0 ? path.slice(0, i) : path), to]);
  };
  const done = () => {
    if (!settling) router.push(topicHref);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (sourceOpen) {
        // Tấm nguồn đang mở: chỉ Escape có tác dụng, phím mũi tên không đổi màn
        if (e.key === "Escape") setSourceOpen(false);
        return;
      }
      if (e.key === "ArrowRight") advance();
      else if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div
      data-testid="story"
      data-screen={id}
      data-revealed={revealed ? "true" : "false"}
      data-ready={ready}
      data-settling={settling ? "true" : undefined}
      className="flex h-dvh flex-col"
    >
      {/* Tấm nguồn đang mở: phần còn lại bị khoá (inert), Tab/Enter không lọt xuống dưới nền mờ */}
      <div inert={sourceOpen} className="contents">
        <TopBar title={`${topic.title} · bậc ${level}`} nav={{ href: topicHref, label: "đóng bài", icon: "close" }} />
        {/* Vùng đọc cho trình đọc màn hình: đứng yên từ đầu, chỉ đổi chữ → mỗi màn mới được đọc */}
        <p data-testid="story-live" aria-live="polite" className="sr-only">
          {liveText(screen)}
        </p>

        <div className="relative min-h-0 flex-1">
          <div ref={bodyRef} data-testid="story-body" onScroll={checkMore} className="h-full overflow-y-auto">
            <div className="relative flex min-h-full flex-col">
              <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-4 px-4 pb-6 pt-4 [container-type:inline-size]">
                <p data-testid="story-title" className="text-[13px] leading-[1.6] text-muted">
                  {title}
                </p>

                <div key={key} className="flex flex-1 flex-col">
                  {screen.kind === "say" && (
                    <>
                      <Figure figure={screen.figure} />
                      {/* Trình đọc màn hình đọc cả câu một lần; bản vẽ từng chữ bên dưới bị ẩn khỏi nó */}
                      <p data-testid="story-say-sr" className="sr-only">
                        {liveText(screen)}
                      </p>
                      <p
                        data-testid="story-say"
                        aria-hidden="true"
                        data-strong={screen.strong ? "true" : undefined}
                        className={`mt-6 text-[20px] leading-[1.65] text-bright [text-wrap:pretty] ${
                          screen.strong ? "font-semibold" : ""
                        }`}
                      >
                        {sayWords(screen).map((w, i) => (
                          <Fragment key={i}>
                            {i > 0 && " "}
                            <span
                              className={`fig-word inline-block ${
                                w.big ? "text-[25px] font-semibold text-ink" : w.strong ? "font-semibold" : ""
                              }`}
                              style={{ animationDelay: `${w.delay}s` }}
                            >
                              {w.t}
                            </span>
                          </Fragment>
                        ))}
                      </p>
                    </>
                  )}

                  {screen.kind === "choice" && (
                    <div className="flex flex-1 flex-col justify-center gap-3">
                      <h1
                        ref={headRef}
                        tabIndex={-1}
                        className="text-[25px] font-semibold leading-[1.45] text-bright outline-none [text-wrap:balance]"
                      >
                        {screen.question}
                      </h1>
                      <p className="mb-[6px] origin-left -rotate-[1.5deg] font-hand text-[21px] text-ink">{screen.prompt}</p>
                      {screen.options.map((o) => (
                        <button
                          key={o.label}
                          type="button"
                          data-testid="story-option"
                          onClick={() => choose(o.to)}
                          onKeyDown={ignoreRepeat}
                          className={`min-h-[56px] w-full touch-manipulation border-[1.5px] border-text bg-surface px-4 py-[14px] text-left text-[15.5px] leading-[1.6] text-bright transition-colors duration-150 motion-reduce:transition-none hover:bg-hover active:bg-hover`}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {screen.kind === "salary-game" && (
                    <SalaryGame screen={screen} settling={settling} titleRef={headRef} onAgain={() => again(screen.again.to)} />
                  )}
                </div>
              </div>

              {screen.kind === "say" && (
                <button
                  ref={tapRef}
                  type="button"
                  aria-label="câu tiếp theo"
                  onClick={advance}
                  onKeyDown={ignoreRepeat}
                  className="absolute inset-0 cursor-pointer touch-manipulation bg-transparent focus-visible:outline-offset-[-4px]"
                />
              )}
            </div>
          </div>
          {/* Vệt mờ (mọi loại màn): còn nội dung bên dưới chưa cuộn tới; không bắt chạm để lớp "câu tiếp theo" vẫn nhận */}
          {more && (
            <div
              data-testid="story-fade"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-bg to-transparent"
            />
          )}
        </div>

        <footer className="flex-none border-t border-line pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex h-16 w-full max-w-[440px] items-center justify-between px-4">
            <button
              type="button"
              onClick={back}
              disabled={path.length === 1}
              className={`${BTN} border-muted text-bright disabled:cursor-default disabled:opacity-50`}
            >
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
            {/* "tiếp →" và "xong" cùng bề rộng; màn chọn không có nút này → chừa chỗ để "nguồn" không nhích */}
            {screen.kind === "choice" ? (
              <span aria-hidden="true" className="w-[96px]" />
            ) : (
              <button
                type="button"
                onClick={end ? done : advance}
                onKeyDown={ignoreRepeat}
                className={`${BTN} w-[96px] whitespace-nowrap border-accent text-accent-strong hover:bg-hover active:bg-hover`}
              >
                {end ? "xong" : "tiếp →"}
              </button>
            )}
          </div>
        </footer>
      </div>

      {sourceOpen && (
        <SourceSheet source={story} onClose={() => setSourceOpen(false)} returnFocus={() => sourceBtnRef.current} />
      )}
    </div>
  );
}
