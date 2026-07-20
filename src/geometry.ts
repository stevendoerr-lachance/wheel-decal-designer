/** Scene scale used by the production WebGPU viewer: one unit is roughly 110 mm. */
export const RIM_OUTER_RADIUS = 2.87;
export const ROLLING_RADIUS_METERS = 0.338;

export type RimDimensions = {
  depthMm: number;
  outerWidthMm: number;
  innerWidthMm: number;
};

export type ProfilePoint = {
  radius: number;
  halfWidth: number;
};

export type TemplateGeometry = {
  canvasSize: number;
  center: number;
  outerRadiusPx: number;
  innerRadiusPx: number;
  centerLineRadiusPx: number;
  printableRingHeightPx: number;
};

function assertFinitePositive(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${label} must be a finite number greater than zero.`);
  }
}

export function validateRimDimensions(dimensions: RimDimensions): void {
  const { depthMm, outerWidthMm, innerWidthMm } = dimensions;
  assertFinitePositive(depthMm, "depthMm");
  assertFinitePositive(outerWidthMm, "outerWidthMm");
  assertFinitePositive(innerWidthMm, "innerWidthMm");

  if (depthMm < 20 || depthMm > 100) {
    throw new RangeError("depthMm must be between 20 and 100 mm.");
  }
  if (innerWidthMm >= outerWidthMm) {
    throw new RangeError("innerWidthMm must be smaller than outerWidthMm.");
  }
}

/**
 * Builds one side of a smooth aero rim cross-section.
 *
 * The profile expands from the spoke bed into a subtle 60% belly and then
 * tapers towards the bead hook. A Three.js client can mirror and revolve these
 * points with LatheGeometry; exporters can use the same data for 2D guides.
 */
export function buildAeroRimProfile(
  dimensions: RimDimensions,
  segments = 32,
): ProfilePoint[] {
  validateRimDimensions(dimensions);
  if (!Number.isInteger(segments) || segments < 4 || segments > 256) {
    throw new RangeError("segments must be an integer between 4 and 256.");
  }

  const { depthMm, outerWidthMm, innerWidthMm } = dimensions;
  const depth = depthMm / 100;
  const innerRadius = RIM_OUTER_RADIUS - depth;
  const outerHalfWidth = outerWidthMm / 200;
  const innerHalfWidth = innerWidthMm / 200;
  const bellyPosition = 0.6;
  const bellyHalfWidth = outerHalfWidth * 1.06;

  const points: ProfilePoint[] = [
    { radius: innerRadius, halfWidth: innerHalfWidth },
  ];

  for (let index = 1; index <= segments; index += 1) {
    const progress = index / (segments + 1);
    const radius = innerRadius + depth * progress;
    let halfWidth: number;

    if (progress <= bellyPosition) {
      const local = progress / bellyPosition;
      halfWidth =
        innerHalfWidth +
        (bellyHalfWidth - innerHalfWidth) * Math.sin((local * Math.PI) / 2);
    } else {
      const local = (progress - bellyPosition) / (1 - bellyPosition);
      halfWidth =
        bellyHalfWidth -
        (bellyHalfWidth - outerHalfWidth) * Math.sin((local * Math.PI) / 2);
    }

    points.push({ radius, halfWidth });
  }

  points.push({ radius: RIM_OUTER_RADIUS, halfWidth: outerHalfWidth });
  return points;
}

export function calculateTemplateGeometry(
  depthMm: number,
  canvasSize = 2048,
): TemplateGeometry {
  assertFinitePositive(depthMm, "depthMm");
  if (depthMm < 20 || depthMm > 100) {
    throw new RangeError("depthMm must be between 20 and 100 mm.");
  }
  if (!Number.isInteger(canvasSize) || canvasSize < 512 || canvasSize > 8192) {
    throw new RangeError("canvasSize must be an integer between 512 and 8192.");
  }

  const center = canvasSize / 2;
  const innerRadius = RIM_OUTER_RADIUS - depthMm / 100;
  const outerRadiusPx = center * 0.98;
  const innerRadiusPx = (innerRadius / RIM_OUTER_RADIUS) * center * 1.02;

  return {
    canvasSize,
    center,
    outerRadiusPx,
    innerRadiusPx,
    centerLineRadiusPx: (outerRadiusPx + innerRadiusPx) / 2,
    printableRingHeightPx: outerRadiusPx - innerRadiusPx,
  };
}

export function kmhToRadiansPerSecond(kmh: number): number {
  if (!Number.isFinite(kmh) || kmh < 0) {
    throw new RangeError("kmh must be a finite number greater than or equal to zero.");
  }
  return kmh === 0 ? 0 : kmh / 3.6 / ROLLING_RADIUS_METERS;
}

export function motionBlurDamping(kmh: number): number {
  if (!Number.isFinite(kmh) || kmh < 0) {
    throw new RangeError("kmh must be a finite number greater than or equal to zero.");
  }
  if (kmh < 0.5) return 0;
  const normalized = Math.min(kmh / 45, 1);
  return 0.15 + normalized * 0.63;
}

