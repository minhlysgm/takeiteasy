import { test, expect, type Page, type Response } from "@playwright/test";
import { card01 } from "@/content/topics/thue/card-01";
import type { SayScreen } from "@/content/topics/types";

// Tiêu chí 10 trong spec 2026-12-23-vun-vat-ui-nguoi-thu-vi-design.md: trang chỉ mang lời của chính nó.

const STORY_04 = "Nhắc lại chút"; // lời bài 4
const STORY_03 = "Đây là Minh."; // lời bài 3
const CARD_01 = (card01.screens[0] as SayScreen).say; // câu đầu bài 1

/** Chữ có thể nằm nguyên văn hoặc bị đổi sang \uXXXX trong JS. */
const forms = (s: string): string[] => {
  const esc = (upper: boolean) =>
    s.replace(/[^\x00-\x7f]/g, (c) => {
      const hex = c.charCodeAt(0).toString(16).padStart(4, "0");
      return `\\u${upper ? hex.toUpperCase() : hex}`;
    });
  return [s, esc(false), esc(true)];
};

/** Tải trang, gom HTML của trang và mọi file JS tải về trong lần tải đó. */
async function payload(page: Page, path: string): Promise<{ text: string; js: number }> {
  const bodies: Promise<string>[] = [];
  let js = 0;
  const onResponse = (res: Response) => {
    const url = new URL(res.url());
    const isJs = url.pathname.endsWith(".js") || (res.headers()["content-type"] ?? "").includes("javascript");
    if (!isJs) return;
    js += 1;
    bodies.push(res.text().catch(() => ""));
  };
  page.on("response", onResponse);
  const doc = await page.goto(path, { waitUntil: "networkidle" });
  page.off("response", onResponse);
  expect(doc?.status()).toBe(200);
  const html = await doc!.text();
  return { text: [html, ...(await Promise.all(bodies))].join("\n"), js };
}

const contains = (text: string, needle: string) => forms(needle).some((f) => text.includes(f));

test("TC10 trang chủ và trang chủ đề không mang lời bài tình huống", async ({ page }) => {
  for (const path of ["/", "/chu-de/thue"]) {
    const { text, js } = await payload(page, path);
    expect(js, `${path}: có tải file JS`).toBeGreaterThan(0);
    expect(contains(text, STORY_04), `${path} chứa "${STORY_04}"`).toBe(false);
    expect(contains(text, STORY_03), `${path} chứa "${STORY_03}"`).toBe(false);
  }
});

test("TC10 bài 1 không mang lời bài 4; bài 4 không mang lời bài 1", async ({ page }) => {
  const one = await payload(page, "/chu-de/thue/1");
  expect(contains(one.text, CARD_01), "bài 1 phải có lời của chính nó").toBe(true);
  expect(contains(one.text, STORY_04), `bài 1 chứa "${STORY_04}"`).toBe(false);

  const four = await payload(page, "/chu-de/thue/6");
  expect(contains(four.text, STORY_04), "bài 4 phải có lời của chính nó").toBe(true);
  expect(contains(four.text, CARD_01), `bài 4 chứa câu đầu bài 1`).toBe(false);
});
