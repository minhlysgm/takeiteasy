"use client";
import Link from "next/link";
import { useTheme } from "@/lib/useTheme";

const HIT = "flex h-11 w-11 flex-none items-center justify-center text-text transition-colors duration-150 motion-reduce:transition-none hover:text-bright";

/** Thanh trên của thẻ chạm (48px): ✕ về trang chủ · tiêu đề · nút đổi nền. */
export function TopBar({ title, closeHref }: { title: string; closeHref?: string }) {
  const { toggle } = useTheme();
  return (
    <header className="flex h-12 flex-none items-center justify-between border-b border-line bg-surface">
      {closeHref ? (
        <Link href={closeHref} aria-label="về trang chủ" className={HIT}>
          ✕
        </Link>
      ) : (
        <span className="w-11 flex-none" aria-hidden="true" />
      )}
      <span className="min-w-0 truncate text-[13.5px] text-bright">{title}</span>
      <button type="button" aria-label="đổi nền sáng tối" onClick={toggle} className={HIT}>
        <svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true">
          <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" />
        </svg>
      </button>
    </header>
  );
}
