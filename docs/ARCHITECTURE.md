# Architecture

Static ES modules; no bundler or external geocoding API; v0.2 adds an optional browser persistence layer. generate() is a pure deterministic function. The plot frame is north-up, width east-west, depth north-south. A canonical south-facing frame is rotated for the selected road edge. Front and rear setbacks follow the road-facing axis, and side setbacks apply perpendicular to it. A 1.1 m nominal circulation strip divides two weighted room wings; each wing partitions its available depth. Three fixed split ratios offer alternatives; Smart fit searches 34 candidate ratios (including the fixed options) and ranks them lexicographically by compact-room flag count, normalized shortfall and distance from a balanced split. Rectangles tile the full buildable envelope without overlaps, and the engine reconciles gross area. The renderer uses a scalable SVG with north indicator and road marker.

The planner deliberately does not infer buildability from location. Polygon import uses a local approximate north-aligned rectangular bounding box; explicit confirmation is required before replacing dimensions. Imported geometry is not a legal boundary. The room-size warnings are heuristics and are not legal minimums.

## Studio 0.2
`studio.js` composes the strip-layout approach into comparison metrics, area allocation, input-based cost scenarios and validated versioned snapshots. Browser storage is explicit, not automatic. Imported plans are regenerated from validated inputs, never trusted as arbitrary SVG or HTML. `scripts/build.mjs` copies an allowlist of application files into `dist`; Netlify runs the tests before publishing. No backend or location-based legal advice is provided.

## Drawing workspace 0.3
The manual variant (4) takes an explicit wing ratio between 0.25 and 0.75. It reuses the same area-reconciling geometry engine. Snapshots preserve the ratio when supplied; old snapshots still load. SVG has linework and zone presentation modes. DXF emits LINE and TEXT entities with declared drawing units and separate layers; y coordinates are converted from screen-down to CAD-up. No construction wall or opening entities are claimed.

## Visual studio 0.4
`massing.js` projects geometry into an axonometric SVG, adding illustrative exterior surfaces and a roof reveal. `assistant.js` isolates the optional browser LanguageModel API and provides a separately labeled deterministic checklist. `tools/audit.py` independently validates the exported rectangle geometry using Python's standard library. The Netlify build remains static and does not run a Python server.
