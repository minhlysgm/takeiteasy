import { test, expect } from "@playwright/test";
import { audioPath } from "@/lib/audio/audioPath";
import { DEFAULT_VOICE } from "@/lib/audio/voices";
import { getBook, getPassage, getPassages } from "@/lib/content";
import { pickLookupSpan, type SpanSource } from "./pickLookupSpan";
import type { LookupRequest, LookupResponse } from "@/lib/lookupTypes";

const BOOK = "the-subtle-art";
const CH = "ch01";
const PASSAGE_1 = getPassage(BOOK, CH, 1)!;
// Mọi đoạn của mọi chương trong sách — nguồn để chọn chữ tra ngẫu nhiên.
const SOURCES: SpanSource[] = getBook(BOOK)!.chapters.flatMap((c) =>
  getPassages(BOOK, c.id)!.map((p, i) => ({ chapterId: c.id, passageIndex: i + 1, caption: p.caption })),
);

test("file audio tải được", async ({ request }) => {
  const text = PASSAGE_1.chunks[0].examples[0].en;
  const res = await request.get(audioPath(DEFAULT_VOICE, text));
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("audio");
  expect((await res.body()).length).toBeGreaterThan(1024);
});

test("tra nghĩa thật", async ({ request }) => {
  // Chữ ngẫu nhiên ở đoạn ngẫu nhiên → hầu như không trúng cache server, nên khoá Anthropic hỏng sẽ lộ ra.
  const span = pickLookupSpan(SOURCES);
  const body: LookupRequest = {
    bookId: BOOK,
    chapterId: span.chapterId,
    passageIndex: span.passageIndex,
    text: span.text,
    start: span.start,
    end: span.end,
  };
  const res = await request.post("/api/lookup", { data: body });
  const json = (await res.json()) as LookupResponse;

  if (json.status === "unavailable" && json.reason === "limited") {
    test.skip(true, "bị giới hạn 30 lượt/giờ — không kiểm được tra nghĩa lần này");
    return;
  }
  const where = `${span.chapterId}/${span.passageIndex} [${span.start},${span.end}]`;
  if (json.status === "unavailable") {
    throw new Error(
      `Tra nghĩa "${span.text}" (${where}) không dùng được: reason = ${json.reason} (HTTP ${res.status()})`,
    );
  }
  expect(json.result.meaning.trim(), `Tra nghĩa "${span.text}" (${where}) trả nghĩa rỗng`).not.toBe("");
});
