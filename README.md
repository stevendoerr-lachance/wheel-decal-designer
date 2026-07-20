# Wheel Decal Designer

This repository contains the standalone geometry and print-export code used by my browser-based 3D wheel decal configurator.

[Open the live designer](https://www.stevendoerr.com/wheel-decal)

The live app uses real rim dimensions to build the wheel model, wraps text and uploaded artwork around the rim, previews different finishes under HDR lighting, and exports files for printing. The UI and renderer live in my website project. This repo focuses on the calculations that can be tested without a browser or GPU.

## Included

- Aero rim cross-section generation from depth and width measurements
- A shared coordinate model for the 3D preview and print files
- Road-speed to angular-velocity and motion-blur calculations
- 2048 × 2048 SVG print guides
- Input validation, unit tests, and a small CI workflow

```ts
import { buildAeroRimProfile, generateTemplateSvg } from "wheel-decal-designer";

const rim = { depthMm: 55, outerWidthMm: 29, innerWidthMm: 21 };
const profile = buildAeroRimProfile(rim);
const template = generateTemplateSvg(rim);
```

## How it fits together

```mermaid
flowchart LR
    A["Physical rim dimensions"] --> B["Geometry core"]
    B --> C["WebGPU 3D preview"]
    B --> D["SVG print template"]
    E["Typography + artwork"] --> F["Decal canvas"]
    F --> C
    F --> G["PNG / SVG export"]
```

More detail is available in [the architecture notes](docs/architecture.md).

## Run locally

```bash
npm install
npm run check
```

The project requires Node 20 or newer and has no runtime dependencies.

## Repository scope

The complete interface is part of my private website repository and includes licensed fonts, environment maps, and other visual assets that cannot be redistributed here. Keeping this code separate makes the geometry and export logic easy to inspect, test, and reuse.

## License

MIT © Steven Dörr
