"use client";
import Link from "next/link";
import { useTheme } from "@/lib/useTheme";

const HIT = "flex h-11 w-11 flex-none items-center justify-center text-text transition-colors duration-150 motion-reduce:transition-none hover:text-bright";

export interface TopBarNav {
  href: string;
  label: string;
  icon: "close" | "back";
}

/** Thanh trên (48px): nút điều hướng (✕ đóng hoặc ‹ quay lại) · tiêu đề · nút đổi nền. */
export function TopBar({ title, nav }: { title: string; nav?: TopBarNav }) {
  const { toggle } = useTheme();
  return (
    <header className="sticky top-0 z-10 h-12 flex-none border-b border-line bg-surface">
      {/* Nền + vạch trải hết bề ngang; nút và tiêu đề nằm trong cột 440px như phần thân */}
      <div className="mx-auto flex h-full w-full max-w-[440px] items-center justify-between">
        {nav ? (
          <Link href={nav.href} aria-label={nav.label} className={HIT}>
            {nav.icon === "close" ? (
              "✕"
            ) : (
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path
                  d="M10 3 L5 8 L10 13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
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
      </div>
    </header>
  );
}
