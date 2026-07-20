# Architecture notes

The configurator keeps geometry, rendering, and export separate. The preview can change as the user works without changing how the print file is calculated.

```mermaid
flowchart LR
    A["Rim dimensions"] --> B["Pure geometry core"]
    B --> C["Three.js / WebGPU scene"]
    B --> D["SVG print guides"]
    E["Decal controls"] --> F["2048² decal canvas"]
    F --> C
    F --> G["PNG / SVG export"]
    H["Loader state"] --> C
    C --> I["Live product preview"]
```

## Notes

- The 3D rim and exported guide use the same dimensions. This prevents the preview and print file from drifting apart.
- This package does not depend on the DOM, React, or Three.js. Its calculations can run in a worker and are straightforward to test.
- Invalid dimensions are rejected before the renderer allocates GPU resources or the exporter creates a file.
- SVG output is deterministic, so it can be cached and covered by regression tests.

## Production integration

The live application adds a WebGPU renderer with a WebGL fallback, carbon and foil materials, progressive HDR environment loading, responsive controls, and the print workflow. Fonts, environment maps, and interface assets are deliberately not included in this repository.
