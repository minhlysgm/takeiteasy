import { describe, expect, it } from "vitest";
import { parseSmokeUrl } from "../scripts/deploy/smoke.mjs";

describe("parseSmokeUrl", () => {
  it("nhận https và bỏ / cuối", () => {
    expect(parseSmokeUrl("https://a.vercel.app/")).toBe("https://a.vercel.app");
    expect(parseSmokeUrl("https://a.vercel.app")).toBe("https://a.vercel.app");
  });

  it("thiếu URL → ném lỗi có chữ 'URL'", () => {
    expect(() => parseSmokeUrl(undefined)).toThrow(/URL/);
    expect(() => parseSmokeUrl("")).toThrow(/URL/);
  });

  it("không có http(s) → ném lỗi", () => {
    expect(() => parseSmokeUrl("a.vercel.app")).toThrow(/http/);
    expect(() => parseSmokeUrl("ftp://a.vercel.app")).toThrow(/http/);
  });

  it("localhost / 127.0.0.1 → ném lỗi", () => {
    // smoke không bao giờ chạy vào máy mình
    expect(() => parseSmokeUrl("http://localhost:3000")).toThrow(/localhost/);
    expect(() => parseSmokeUrl("http://127.0.0.1:3000/")).toThrow(/localhost/);
  });
});
