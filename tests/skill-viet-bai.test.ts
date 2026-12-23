import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Skill viết bài + sổ bài: giữ cho tên, đường dẫn và lệnh trong skill luôn có thật.
const ROOT = join(__dirname, "..");
const SKILL = ".claude/skills/viet-bai/SKILL.md";
const SO_BAI_THUE = "docs/content/thue/SO-BAI.md";

const read = (p: string): string => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");

const frontmatter = (text: string): string => /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? "";

describe("skill viet-bai", () => {
  const text = read(SKILL);
  const head = frontmatter(text);
  const description = /^description:\s*(.+)$/m.exec(head)?.[1] ?? "";

  it("file skill có thật", () => {
    expect(existsSync(join(ROOT, SKILL))).toBe(true);
  });

  it("frontmatter có tên viet-bai", () => {
    expect(head).toMatch(/^name: viet-bai$/m);
  });

  it.each(["bài mới", "viết bài", "viết tiếp", "biên tập", "sửa bài"])("description có câu Minh hay nói: %s", (word) => {
    expect(description).toContain(word);
  });

  it.each(["①", "②", "③", "④", "⑤", "⑥", "⑦"])("có trạm %s", (station) => {
    expect(text).toContain(station);
  });

  it.each([
    "docs/content/",
    "SO-BAI.md",
    "-luat-goc.md",
    "content/topics/index.ts",
    "bai/",
    "npm run verify",
    "npm run deploy:wait",
    "npm run smoke",
    "Bước 0",
    "đã trên web",
    "văn bản gốc",
  ])("có nhắc %s", (needle) => {
    expect(text).toContain(needle);
  });

  it("không nhắc tên skill cũ đã gỡ", () => {
    expect(text.toLowerCase()).not.toContain("bien-tap");
  });

  it("mọi lệnh npm run trong skill có trong package.json", () => {
    const scripts = (JSON.parse(read("package.json")) as { scripts: Record<string, string> }).scripts;
    const names = [...text.matchAll(/npm run ([\w:-]+)/g)].map((m) => m[1]);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(scripts, `npm run ${name} không có`).toHaveProperty(name);
  });

  it("mọi đường dẫn cụ thể trong skill có thật", () => {
    const prefix = /^(content|tests|e2e|lib|docs|scripts|app|components|\.claude)\//;
    const paths = [...text.matchAll(/`([^`]+)`/g)]
      .map((m) => m[1])
      .filter((p) => prefix.test(p) && !/[<*{]/.test(p));
    expect(paths.length).toBeGreaterThan(0);
    for (const p of paths) expect(existsSync(join(ROOT, p)), `${p} không có`).toBe(true);
  });
});

describe("sổ bài Thuế", () => {
  const text = read(SO_BAI_THUE);

  it("file sổ có thật", () => {
    expect(existsSync(join(ROOT, SO_BAI_THUE))).toBe(true);
  });

  it.each(["thue-01", "thue-02", "thue-03", "thue-04"])("%s ghi là đã trên web", (id) => {
    const line = text.split("\n").find((l) => l.includes(id) && l.includes("trên web"));
    expect(line, `không có dòng nào ghi ${id} trên web`).toBeDefined();
  });
});

describe("chỉ đường sang skill viet-bai", () => {
  it("CLAUDE.md nhắc skill viet-bai và sổ SO-BAI.md", () => {
    const text = read("CLAUDE.md");
    expect(text).toContain("viet-bai");
    expect(text).toContain("SO-BAI.md");
  });

  it("skill workflow chỉ sang viet-bai", () => {
    expect(read(".claude/skills/workflow/SKILL.md")).toContain("viet-bai");
  });

  it("\"ok\" ở cổng của bài đi sang viet-bai (có tiebreak)", () => {
    expect(read("CLAUDE.md")).toContain("ok/duyệt/chốt");
    expect(read("CLAUDE.md")).toContain("đang chờ Minh ở ②/⑥");
    expect(read(".claude/skills/workflow/SKILL.md")).toContain("đang chờ Minh ở ②/⑥");
    const head = frontmatter(read(SKILL));
    expect(head).toContain('"ok"/"duyệt"/"chốt" khi bài đang chờ Minh ở ② hoặc ⑥');
  });

  it("backlog không còn mục skill biên tập cũ", () => {
    expect(read("docs/workflow/STATE.md")).not.toContain("Skill biên tập thẻ chạm");
  });
});
