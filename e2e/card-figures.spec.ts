import { test, expect, type Page } from "@playwright/test";
import type { Story } from "@/content/topics/types";
import { screenById } from "@/lib/story";
import { allCards, allStories } from "@/lib/topics";
import { labelProblems, openCard } from "./tap-helpers";
import { back, choose, next, openStory } from "./story-helpers";

// Tiêu chí 22 (thẻ chạm) và 26 (tình huống): mọi hình — chữ cách nét ≥ 6, nằm trong khung, không đè nhau.
test.use({ reducedMotion: "reduce" });

for (const { topic, card, number } of allCards()) {
  test(`hình của thẻ ${card.id} đạt chuẩn chữ`, async ({ page }) => {
    await openCard(page, `/chu-de/${topic.id}/${number}`);
    for (let n = 1; n <= card.screens.length; n++) {
      await expect(page.getByTestId("tap-card")).toHaveAttribute("data-screen", String(n));
      const kind = card.screens[n - 1].kind;
      if (kind === "say") {
        expect(await labelProblems(page.getByTestId("figure")), `màn ${n}`).toEqual([]);
      } else if (kind === "pick") {
        await expect(page.getByTestId("pick-jar")).toBeVisible();
      } else {
        await expect(page.getByTestId("payslip")).toBeVisible();
      }
      if (n < card.screens.length) await page.getByRole("button", { name: "tiếp →" }).click();
    }
  });
}

/**
 * Đi sâu qua mọi màn từ màn đang đứng (`id`): màn kể thì soát hình rồi đi tiếp, màn chọn thì thử lần lượt từng
 * phương án; xong mỗi nhánh thì "← trước" về lại để thử nhánh kế. `seen` = các màn đã soát.
 */
async function explore(page: Page, story: Story, id: string, seen: Set<string>): Promise<void> {
  if (seen.has(id)) return;
  seen.add(id);
  const s = screenById(story, id)!;
  if (s.kind === "say") {
    expect.soft(await labelProblems(page.getByTestId("figure")), `${story.id} màn ${id}`).toEqual([]);
    if (s.next && !seen.has(s.next)) {
      await next(page, s.next);
      await explore(page, story, s.next, seen);
      await back(page, id);
    }
  } else if (s.kind === "choice") {
    for (const o of s.options) {
      if (seen.has(o.to)) continue;
      await choose(page, o.label, o.to);
      await explore(page, story, o.to, seen);
      await back(page, id);
    }
  } else {
    await expect(page.getByTestId("salary-result")).toBeVisible();
  }
}

for (const { topic, story, number } of allStories()) {
  test(`hình của bài tình huống ${story.id} đạt chuẩn chữ`, async ({ page }) => {
    test.setTimeout(120_000);
    await openStory(page, `/chu-de/${topic.id}/${number}`);
    const seen = new Set<string>();
    await explore(page, story, story.start, seen);
    expect([...seen].sort()).toEqual(story.screens.map((s) => s.id).sort());
  });
}
