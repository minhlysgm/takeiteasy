import { test, expect } from "@playwright/test";
import { audioPath } from "@/lib/audio/audioPath";
import { DEFAULT_VOICE } from "@/lib/audio/voices";
import { getPassage } from "@/lib/content";
import type { LookupRequest, LookupResponse } from "@/lib/lookupTypes";

const BOOK = "the-subtle-art";
const CH = "ch01";
const PASSAGE_1 = getPassage(BOOK, CH, 1)!;

test("file audio tải được", async ({ request }) => {
  const text = PASSAGE_1.chunks[0].examples[0].en;
  const res = await request.get(audioPath(DEFAULT_VOICE, text));
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("audio");
  expect((await res.body()).length).toBeGreaterThan(1024);
});

/** Chữ để tra: từ chỉ gồm chữ cái, dài ≥ 5, không trùng; xoay theo ngày để không dồn vào một chữ. */
function pickWord(caption: string): string {
  const words = [...new Set(caption.split(/[^A-Za-z]+/).filter((w) => w.length >= 5))];
  const day = Math.floor(Date.now() / 86_400_000);
  return words[day % words.length];
}

test("tra nghĩa thật", async ({ request }) => {
  const caption = PASSAGE_1.caption;
  const word = pickWord(caption);
  const start = caption.indexOf(word);
  const body: LookupRequest = {
    bookId: BOOK,
    chapterId: CH,
    passageIndex: 1,
    text: word,
    start,
    end: start + word.length,
  };
  const res = await request.post("/api/lookup", { data: body });
  const json = (await res.json()) as LookupResponse;

  if (json.status === "unavailable" && json.reason === "limited") {
    test.skip(true, "bị giới hạn 30 lượt/giờ — không kiểm được tra nghĩa lần này");
    return;
  }
  if (json.status === "unavailable") {
    throw new Error(`Tra nghĩa "${word}" không dùng được: reason = ${json.reason} (HTTP ${res.status()})`);
  }
  expect(json.result.meaning.trim()).not.toBe("");
});
