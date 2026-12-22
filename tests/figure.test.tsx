import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Figure } from "@/components/card/Figure";
import type { Figure as FigureData, FigurePart } from "@/content/topics/types";
import { card01 } from "@/content/topics/thue/card-01";

const mau: FigureData = {
  alt: "hình mẫu",
  parts: [
    { kind: "path", d: "M0 0 L10 10", tone: "text" },
    { kind: "path", d: "M0 0 L20 20", tone: "ink", at: 0.5 },
    { kind: "path", d: "M5 5 L9 9", tone: "accent", solid: true },
    { kind: "fill", d: "M0 0 L5 0 L5 5 Z", tone: "ink", opacity: 0.3 },
    { kind: "text", text: "giữa", x: 180, y: 40, size: 20, tone: "text", anchor: "middle" },
    { kind: "text", text: "trượt", x: 10, y: 60, size: 16, tone: "accent", at: 1.2, enter: "slide" },
    { kind: "text", text: "mờ", x: 10, y: 90, size: 16, tone: "ink", at: 0.9 },
    { kind: "group", enter: "fall", at: 2, parts: [{ kind: "path", d: "M1 1 L2 2", tone: "accent" }] },
  ],
};

describe("Figure", () => {
  it("vẽ svg đúng khung, có nhãn alt", () => {
    render(<Figure figure={mau} />);
    const svg = screen.getByRole("img", { name: "hình mẫu" });
    expect(svg.getAttribute("viewBox")).toBe("0 0 360 350");
    expect(svg.getAttribute("data-testid")).toBe("figure");
  });

  it("có khung cắt → viewBox chỉ đổi y và chiều cao, x vẫn 0..360", () => {
    render(<Figure figure={{ ...mau, crop: { y: 22, h: 306 } }} />);
    expect(screen.getByRole("img", { name: "hình mẫu" }).getAttribute("viewBox")).toBe("0 22 360 306");
  });

  it("path có at → fig-pen, pathLength, animationDelay; không at → đứng yên", () => {
    const { container } = render(<Figure figure={mau} />);
    const paths = container.querySelectorAll<SVGPathElement>('[data-part="path"]');
    const co = paths[1];
    expect(co.getAttribute("class")).toContain("fig-pen");
    expect(co.getAttribute("pathLength")).toBe("1");
    expect(co.style.animationDelay).toBe("0.5s");
    const khong = paths[0];
    expect(khong.getAttribute("class") ?? "").not.toContain("fig-pen");
    expect(khong.getAttribute("style") ?? "").not.toContain("animation-delay");
  });

  it("path: nét 2.4, bo tròn, fill none; solid tô cùng màu tone", () => {
    const { container } = render(<Figure figure={mau} />);
    const paths = container.querySelectorAll('[data-part="path"]');
    expect(paths[0].getAttribute("fill")).toBe("none");
    expect(paths[0].getAttribute("stroke-width")).toBe("2.4");
    expect(paths[0].getAttribute("stroke-linecap")).toBe("round");
    expect(paths[0].getAttribute("stroke-linejoin")).toBe("round");
    expect(paths[0].getAttribute("stroke")).toBe("var(--text)");
    expect(paths[1].getAttribute("stroke")).toBe("var(--ink)");
    expect(paths[2].getAttribute("fill")).toBe("var(--accent)");
  });

  it("fill: không viền, đúng opacity", () => {
    const { container } = render(<Figure figure={mau} />);
    const f = container.querySelector('[data-part="fill"]')!;
    expect(f.getAttribute("stroke")).toBe("none");
    expect(f.getAttribute("opacity")).toBe("0.3");
    expect(f.getAttribute("fill")).toBe("var(--ink)");
  });

  it("text: anchor, slide, fade, font tay", () => {
    const { container } = render(<Figure figure={mau} />);
    const ts = container.querySelectorAll<SVGTextElement>('[data-part="text"]');
    expect(ts[0].getAttribute("text-anchor")).toBe("middle");
    expect(ts[0].getAttribute("class") ?? "").not.toMatch(/fig-/);
    expect(ts[1].getAttribute("class")).toContain("fig-slide");
    expect(ts[1].style.animationDelay).toBe("1.2s");
    expect(ts[2].getAttribute("class")).toContain("fig-fade");
    expect(ts[0].getAttribute("font-family")).toContain("var(--font-hand)");
    expect(ts[0].getAttribute("font-size")).toBe("20");
    expect(ts[0].textContent).toBe("giữa");
  });

  it("group → g.fig-fall chứa path con", () => {
    const { container } = render(<Figure figure={mau} />);
    const g = container.querySelector("g.fig-fall")!;
    expect(g).toBeTruthy();
    expect((g as SVGGElement).style.animationDelay).toBe("2s");
    expect(g.querySelector('[data-part="path"]')).toBeTruthy();
  });

  describe("6 hình thẻ 1", () => {
    const hinh = card01.screens.flatMap((s) => (s.kind === "say" ? [s.figure] : []));
    const demNhan = (parts: FigurePart[]): number =>
      parts.reduce((n, p) => n + (p.kind === "text" ? 1 : p.kind === "group" ? demNhan(p.parts) : 0), 0);

    it("có đủ 6 hình", () => expect(hinh).toHaveLength(6));

    it.each(hinh.map((h, i) => [i + 1, h] as const))("hình %i: không mã hex, đủ nhãn", (_i, h) => {
      const { container } = render(<Figure figure={h} />);
      expect(container.innerHTML).not.toMatch(/#[0-9a-f]{3,8}\b/i);
      expect(container.querySelectorAll('[data-part="text"]')).toHaveLength(demNhan(h.parts));
    });
  });
});
