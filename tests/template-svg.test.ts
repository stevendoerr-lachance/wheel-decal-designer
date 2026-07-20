import { describe, expect, it } from "vitest";
import { generateTemplateSvg } from "../src/template-svg.js";

describe("generateTemplateSvg", () => {
  it("emits a portable SVG with twelve pairs of tick marks", () => {
    const svg = generateTemplateSvg({ depthMm: 55, outerWidthMm: 29 });
    expect(svg).toContain('viewBox="0 0 2048 2048"');
    expect(svg.match(/<line /g)).toHaveLength(24);
    expect(svg).toContain("Depth 55 mm · Width 29 mm");
  });

  it("escapes custom product URLs", () => {
    const svg = generateTemplateSvg({
      depthMm: 55,
      outerWidthMm: 29,
      productUrl: "https://example.com/?a=1&b=<unsafe>",
    });
    expect(svg).toContain("a=1&amp;b=&lt;unsafe&gt;");
    expect(svg).not.toContain("b=<unsafe>");
  });
});

