# Architecture notes

The production configurator treats geometry, rendering and export as separate systems. That separation keeps the 3D preview responsive while ensuring print files remain deterministic.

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

## Design decisions

- **One geometry model, multiple outputs.** The same physical dimensions drive the 3D rim and the exported guide, avoiding preview-to-print drift.
- **Pure calculations at the boundary.** This package has no DOM, React or Three.js dependency, so the critical math is cheap to test and safe to run in workers.
- **Explicit validation.** Impossible or unbounded dimensions fail before they reach GPU allocation or file generation.
- **Deterministic SVG.** Identical input produces identical output, which makes exports cacheable and easy to regression-test.

## Production integration

The live application adds a WebGPU-first renderer with a WebGL fallback, physically based carbon and foil materials, progressive HDR environment loading, responsive controls and a print-export workflow. Those UI and asset layers remain outside this public extraction so the repository stays portable and legally clean.

