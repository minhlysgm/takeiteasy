import { describe, expect, it } from "vitest";
import { trialPagesEnabled } from "@/lib/trial";

// Trang thử (/thu/…): có ở dev và Preview, 404 ở Production — tiêu chí 9 (spec 2026-12-23-tro-phieu-luong).
describe("trialPagesEnabled", () => {
  it("Production: tắt", () => {
    expect(trialPagesEnabled("production")).toBe(false);
  });

  it("Preview, dev, máy mình (không có VERCEL_ENV): bật", () => {
    expect(trialPagesEnabled("preview")).toBe(true);
    expect(trialPagesEnabled("development")).toBe(true);
    expect(trialPagesEnabled(undefined)).toBe(true);
  });
});
