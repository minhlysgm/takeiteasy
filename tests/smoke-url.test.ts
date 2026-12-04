import { describe, expect, it } from "vitest";
import { classifyPreflight, parseSmokeUrl } from "../scripts/deploy/smoke.mjs";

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

describe("classifyPreflight", () => {
  it("401 → locked", () => {
    expect(classifyPreflight(401, null)).toBe("locked");
  });
  it("30x về vercel.com/sso-api → locked", () => {
    expect(classifyPreflight(302, "https://vercel.com/sso-api?url=https%3A%2F%2Fa.vercel.app")).toBe("locked");
  });
  it("30x về vercel.com/login → locked", () => {
    expect(classifyPreflight(307, "https://vercel.com/login?next=%2Fx")).toBe("locked");
  });
  it("200 → ok", () => {
    expect(classifyPreflight(200, null)).toBe("ok");
  });
  it("30x sang đường khác cùng site → ok", () => {
    expect(classifyPreflight(302, "/read/the-subtle-art/ch01/1")).toBe("ok");
    expect(classifyPreflight(308, "https://a.vercel.app/vi")).toBe("ok");
  });
});
