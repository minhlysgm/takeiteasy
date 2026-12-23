import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Phần đọc sách tiếng Anh đã gỡ hẳn — test này giữ cho nó không quay lại.
const ROOT = join(__dirname, "..");

export const REMOVED_PATHS: string[] = [
  "app/sach",
  "app/read",
  "app/api/lookup",
  "components/reader",
  "components/shelf",
  "content/books",
  "content/types.ts",
  "lib/annotate.ts",
  "lib/content.ts",
  "lib/hints.ts",
  "lib/lookupClient.ts",
  "lib/lookupTypes.ts",
  "lib/motion.ts",
  "lib/passageIndex.ts",
  "lib/progress.ts",
  "lib/readPassages.ts",
  "lib/selection.ts",
  "lib/speech.ts",
  "lib/useCloseOnFocusOut.ts",
  "lib/useHideOnScroll.ts",
  "lib/useTextSelection.ts",
  "lib/useTypingText.ts",
  "lib/sketchSeen.ts",
  "lib/audio",
  "lib/server",
  "lib/sketch",
  "public/audio",
  "scripts/audio",
  "scripts/content",
];

export const REMOVED_DEPS: string[] = [
  "@anthropic-ai/sdk",
  "@upstash/redis",
  "zod",
  "rough-notation",
  "roughjs",
  "server-only",
  "tsx",
];

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
};

describe("phần đọc sách tiếng Anh đã gỡ", () => {
  it.each(REMOVED_PATHS)("%s không còn", (p) => {
    expect(existsSync(join(ROOT, p))).toBe(false);
  });

  it.each(REMOVED_DEPS)("thư viện %s không còn trong package.json", (dep) => {
    expect(pkg.dependencies ?? {}).not.toHaveProperty(dep);
    expect(pkg.devDependencies ?? {}).not.toHaveProperty(dep);
  });

  it("script audio và content không còn", () => {
    expect(pkg.scripts?.audio).toBeUndefined();
    expect(pkg.scripts?.content).toBeUndefined();
  });

  it.each([
    ["app/globals.css", ["animate-blink", "arrow-draw", "sketch-gate", "animate-passage-in"]],
    ["tailwind.config.ts", ["2col", "caption-in"]],
    ["lib/breakpoints.ts", ["DOCK_QUERY"]],
    ["scripts/ui-snap.mjs", ["/sach", "/read/"]],
    [".gitignore", ["content-src"]],
  ])("%s không còn dấu vết phần cũ", (file, banned) => {
    const text = readFileSync(join(ROOT, file), "utf8");
    for (const word of banned) expect(text).not.toContain(word);
  });

  it("token màu chết không còn", () => {
    expect(readFileSync(join(ROOT, "lib/theme.css"), "utf8")).not.toContain("--danger");
    const tw = readFileSync(join(ROOT, "tailwind.config.ts"), "utf8");
    expect(tw).not.toContain("danger");
    expect(tw).not.toMatch(/\bsel:/);
  });

  it(".env.example không còn", () => {
    expect(existsSync(join(ROOT, ".env.example"))).toBe(false);
  });

  it.each(["CLAUDE.md", ".claude/skills/workflow/SKILL.md", ".claude/skills/ui-review/SKILL.md"])(
    "%s không còn nhắc phần đọc sách",
    (file) => {
      const text = readFileSync(join(ROOT, file), "utf8").toLowerCase();
      for (const word of [
        "/sach",
        "/read/",
        "components/reader",
        "bien-tap",
        "tra nghĩa",
        "npm run audio",
        "npm run content",
        "content/books",
      ]) {
        expect(text, `${file} còn chứa "${word}"`).not.toContain(word);
      }
    },
  );

  it.each([".claude/skills/bien-tap", "docs/content/the-subtle-art"])("%s không còn", (p) => {
    expect(existsSync(join(ROOT, p))).toBe(false);
  });

  it("không còn spec/plan cũ của phần đọc sách", () => {
    const old = ["2026-08-25-", "2026-11-05-", "2026-11-06-"];
    for (const dir of ["plans", "specs"]) {
      const left = readdirSync(join(ROOT, "docs/superpowers", dir)).filter((f) =>
        old.some((prefix) => f.startsWith(prefix)),
      );
      expect(left, `docs/superpowers/${dir} còn file cũ`).toEqual([]);
    }
  });
});
