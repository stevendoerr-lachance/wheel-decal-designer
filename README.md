# Wheel Decal Designer

The portable geometry and print-export core behind my browser-based 3D wheel decal configurator.

**[Open the live designer →](https://www.stevendoerr.com/wheel-decal)**

The production app turns real rim dimensions into a configurable carbon wheel, maps typography and custom artwork around the rim, previews finishes under HDR lighting, and exports artwork for production. This repository extracts the deterministic TypeScript core with a fresh, auditable history—no private briefs, customer data, binary assets, or environment configuration.

## What is inside

- Aero rim cross-section generation from depth and width measurements
- Shared 3D-to-print coordinate model
- Road-speed to angular-velocity and motion-blur calculations
- Deterministic 2048 × 2048 SVG print-guide generation
- Input guards for physically impossible or unsafe values
- Unit tests and a minimal GitHub Actions pipeline

```ts
import { buildAeroRimProfile, generateTemplateSvg } from "wheel-decal-designer";

const rim = { depthMm: 55, outerWidthMm: 29, innerWidthMm: 21 };
const profile = buildAeroRimProfile(rim);
const template = generateTemplateSvg(rim);
```

## System shape

```mermaid
flowchart LR
    A["Physical rim dimensions"] --> B["Geometry core"]
    B --> C["WebGPU 3D preview"]
    B --> D["SVG print template"]
    E["Typography + artwork"] --> F["Decal canvas"]
    F --> C
    F --> G["PNG / SVG export"]
```

The full architecture and tradeoffs are documented in [docs/architecture.md](docs/architecture.md).

## Run locally

```bash
npm install
npm run check
```

Node 20 or newer is required. The package itself has no runtime dependencies.

## Why this is a separate repository

The live designer is part of a larger private portfolio codebase. Publishing the entire history would also publish unrelated internal planning documents and third-party visual assets. This extraction keeps the technically relevant geometry/export layer reviewable while preserving a clean provenance boundary.

## License

MIT © Steven Dörr

