import { test, expect } from "@playwright/test";
import { topics } from "@/lib/topics";
import { labelProblems, openCard } from "./tap-helpers";

// Tiêu chí 22: mọi hình của mọi thẻ — chữ cách nét ≥ 6, nằm trong khung, không đè nhau.
test.use({ reducedMotion: "reduce" });

for (const topic of topics) {
  topic.cards.forEach((card, i) => {
    test(`hình của thẻ ${card.id} đạt chuẩn chữ`, async ({ page }) => {
      await openCard(page, `/chu-de/${topic.id}/${i + 1}`);
      for (let n = 1; n <= card.screens.length; n++) {
        await expect(page.getByTestId("tap-card")).toHaveAttribute("data-screen", String(n));
        if (card.screens[n - 1].kind === "say") {
          expect(await labelProblems(page.getByTestId("figure")), `màn ${n}`).toEqual([]);
        } else {
          await expect(page.getByTestId("pick-jar")).toBeVisible();
        }
        if (n < card.screens.length) await page.getByRole("button", { name: "tiếp →" }).click();
      }
    });
  });
}
