import { describe, expect, it } from "vitest";
import {
  buildAeroRimProfile,
  calculateTemplateGeometry,
  kmhToRadiansPerSecond,
  motionBlurDamping,
} from "../src/geometry.js";

describe("buildAeroRimProfile", () => {
  it("creates a smooth profile with deterministic endpoints", () => {
    const profile = buildAeroRimProfile({
      depthMm: 55,
      outerWidthMm: 29,
      innerWidthMm: 21,
    });

    expect(profile).toHaveLength(34);
    expect(profile[0]?.radius).toBeCloseTo(2.32);
    expect(profile[0]?.halfWidth).toBeCloseTo(0.105);
    expect(profile.at(-1)?.radius).toBeCloseTo(2.87);
    expect(profile.at(-1)?.halfWidth).toBeCloseTo(0.145);
    expect(Math.max(...profile.map((point) => point.halfWidth))).toBeGreaterThan(0.145);
  });

  it("rejects impossible rim dimensions", () => {
    expect(() =>
      buildAeroRimProfile({ depthMm: 55, outerWidthMm: 21, innerWidthMm: 22 }),
    ).toThrow(/smaller/);
  });
});

describe("motion model", () => {
  it("maps road speed to angular velocity", () => {
    expect(kmhToRadiansPerSecond(0)).toBe(0);
    expect(kmhToRadiansPerSecond(36)).toBeCloseTo(29.5858, 3);
  });

  it("caps blur damping at the production ceiling", () => {
    expect(motionBlurDamping(0)).toBe(0);
    expect(motionBlurDamping(45)).toBeCloseTo(0.78);
    expect(motionBlurDamping(90)).toBeCloseTo(0.78);
  });
});

describe("calculateTemplateGeometry", () => {
  it("keeps every guide centered on the same artboard", () => {
    const geometry = calculateTemplateGeometry(55);
    expect(geometry.center).toBe(1024);
    expect(geometry.outerRadiusPx).toBeGreaterThan(geometry.innerRadiusPx);
    expect(geometry.centerLineRadiusPx).toBeCloseTo(
      (geometry.outerRadiusPx + geometry.innerRadiusPx) / 2,
    );
  });
});
