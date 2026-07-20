import { calculateTemplateGeometry } from "./geometry.js";

export type TemplateOptions = {
  depthMm: number;
  outerWidthMm: number;
  canvasSize?: number;
  productUrl?: string;
};

const escapeXml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

/** Generates a deterministic, print-ready SVG guide with no browser dependency. */
export function generateTemplateSvg(options: TemplateOptions): string {
  const {
    depthMm,
    outerWidthMm,
    canvasSize = 2048,
    productUrl = "https://www.stevendoerr.com/wheel-decal",
  } = options;
  if (!Number.isFinite(outerWidthMm) || outerWidthMm <= 0) {
    throw new RangeError("outerWidthMm must be a finite number greater than zero.");
  }

  const geometry = calculateTemplateGeometry(depthMm, canvasSize);
  const {
    center,
    outerRadiusPx,
    innerRadiusPx,
    centerLineRadiusPx,
    printableRingHeightPx,
  } = geometry;
  const ticks: string[] = [];

  for (let degrees = 0; degrees < 360; degrees += 30) {
    const radians = (degrees * Math.PI) / 180 - Math.PI / 2;
    const cosine = Math.cos(radians);
    const sine = Math.sin(radians);
    const major = degrees % 90 === 0;
    const length = major ? 24 : 12;
    ticks.push(
      `<line x1="${center + cosine * (outerRadiusPx - length)}" y1="${center + sine * (outerRadiusPx - length)}" x2="${center + cosine * outerRadiusPx}" y2="${center + sine * outerRadiusPx}" stroke="#ff5f57" stroke-width="${major ? 2 : 1}" opacity="0.68"/>`,
    );
    ticks.push(
      `<line x1="${center + cosine * innerRadiusPx}" y1="${center + sine * innerRadiusPx}" x2="${center + cosine * (innerRadiusPx + length)}" y2="${center + sine * (innerRadiusPx + length)}" stroke="#ff5f57" stroke-width="${major ? 2 : 1}" opacity="0.68"/>`,
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize}" height="${canvasSize}" viewBox="0 0 ${canvasSize} ${canvasSize}">
  <rect width="${canvasSize}" height="${canvasSize}" fill="none"/>
  <circle cx="${center}" cy="${center}" r="${outerRadiusPx}" fill="none" stroke="#ff5f57" stroke-width="2" stroke-dasharray="12 6"/>
  <circle cx="${center}" cy="${center}" r="${innerRadiusPx}" fill="none" stroke="#ff5f57" stroke-width="2" stroke-dasharray="12 6"/>
  <circle cx="${center}" cy="${center}" r="${centerLineRadiusPx}" fill="none" stroke="#4dd8c7" stroke-width="1" stroke-dasharray="6 6" opacity="0.7"/>
  ${ticks.join("\n  ")}
  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace">
    <text x="${center}" y="36" text-anchor="middle" fill="#777" font-size="24" letter-spacing="3">WHEEL DECAL TEMPLATE</text>
    <text x="${center}" y="62" text-anchor="middle" fill="#666" font-size="14">${escapeXml(productUrl)}</text>
    <rect x="40" y="${canvasSize - 126}" width="480" height="92" rx="8" fill="#111" opacity="0.9"/>
    <text x="60" y="${canvasSize - 92}" fill="#aaa" font-size="16">Depth ${depthMm} mm · Width ${outerWidthMm} mm</text>
    <text x="60" y="${canvasSize - 64}" fill="#aaa" font-size="16">Printable ring ${Math.round(printableRingHeightPx)} px · ${canvasSize} × ${canvasSize}</text>
  </g>
</svg>`;
}

