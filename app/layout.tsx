import type { Metadata } from "next";
import { IBM_Plex_Mono, Patrick_Hand } from "next/font/google";
import { SKETCH_SEEN_BOOT_SCRIPT } from "@/lib/sketchSeen";
import "@/lib/theme.css";
import "./globals.css";

const mono = IBM_Plex_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});
const hand = Patrick_Hand({
  subsets: ["latin", "vietnamese"],
  weight: "400",
  variable: "--font-hand",
});

export const metadata: Metadata = {
  title: "takeiteasy — những thứ trường ít dạy",
  description: "Kiến thức đời sống qua thẻ có hình vẽ, mỗi lần chạm một ý.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${mono.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("tie:theme");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}${SKETCH_SEEN_BOOT_SCRIPT}`,
          }}
        />
      </head>
      <body className="min-h-dvh bg-bg font-mono text-text">
        <main className="min-h-dvh">{children}</main>
      </body>
    </html>
  );
}
