# PlotCraft

**[Open the live demo on Vercel ↗](https://plotcraft-rho.vercel.app/)**

Residential schematic drafting in the browser. No account or backend.

[![Build](https://github.com/ADII1205/PlotCraft/actions/workflows/ci.yml/badge.svg)](https://github.com/ADII1205/PlotCraft/actions/workflows/ci.yml) · [Deployment](docs/DEPLOY_NETLIFY.md) · [Architecture](docs/ARCHITECTURE.md)

![Bungalow concept illustration](assets/bungalow-study.svg)

*Illustrative exterior study. Open the application for plot-driven visualizations and technical drawings.*

[Sample schematic plan](assets/sample-plan.svg)

## What it does

- Accept rectangular plot dimensions in feet or metres, front/rear/side setbacks and a road-facing compass edge.
- Generate four deterministic concept layouts and a manually adjustable fifth layout with up to four bedrooms, three bathrooms and an optional study.
- Capture a site label, manual coordinates, device GPS (permission required), coordinate-bearing Maps links or GeoJSON points/polygons.
- Import an approximate north-aligned polygon bounding box only with explicit confirmation.
- Produce a room schedule, area reconciliation and compact-space warnings.
- Export an SVG drawing, JSON project snapshot, or printable concept. Print preview fits the full drawing and switches the villa to a floor plan. Closing preview restores the previous view and zoom.
- Keep inputs local in the browser; opening an external map sends the chosen query to that map provider.

## Visual studio (0.4)

- Opening view: parametric axonometric bungalow illustration based on the current plot envelope, with three exterior finishes and an animated roof reveal. Facade details are illustrative, not a 3D construction model.
- Browser-native on-device AI review and client brief on supported devices. No API key or server billing; model availability varies and a download may be needed. The separate deterministic checklist works everywhere.
- Independent Python rectangle audit for exported JSON: `python3 tools/audit.py project.json`. Run Python tests with `python3 -m unittest discover -s tools -p 'test_*.py'`.

## Drawing workspace (0.3)

- Three-pane drafting interface: project controls, drawing canvas, inspector.
- Linework and zone modes; dimension strings, north arrow and scale bar.
- Manual wing allocation with a 25–75% range; geometry is recomputed, not visually stretched.
- DXF line and text entities with plot, envelope, room and label layers; units are feet or metres. Schematic only; not validated in commercial CAD packages.

## Planning engine

**Smart fit** evaluates 34 candidate wing splits, minimizing compact-room flags, then relative size shortfall, then asymmetry. The search is deterministic and does not certify architectural suitability.

- Three starter plot presets and interactive room inspection.
- Compare all four concepts visually with compact-room flags, smallest bedroom area and circulation share.
- Space-allocation breakdown and user-defined INR construction cost scenarios (not a quotation).
- Export a room schedule as CSV; zoom and fit the schematic drawing.
- Import versioned project JSON, including v1 snapshots. Explicit save, restore and delete on the current device.
- Static deployment build, security headers and Netlify configuration.

## Run locally

Start the local server (requires Python 3):

```bash
npm start
```

Open http://localhost:8000 and leave that terminal running. In a second terminal, use Node.js 20+ to check the project and generate the static deployment output:

```bash
npm test
npm run build
```

No dependencies to install. Serve over HTTPS or localhost for browser geolocation. If you want to check an exported project independently, run `python3 tools/audit.py project.json` from the repository root; this audits modeled rectangle geometry, not compliance with planning rules.

## Architecture

```mermaid
flowchart TD
 A[Plot dimensions and setbacks] --> C[Validated inputs]
 B[Room requirements] --> C
 C --> D[Deterministic layout engine]
 D --> E[North-up SVG]
 D --> F[Room schedule and warnings]
 G[GPS / coordinates / GeoJSON] --> H[Local site metadata]
 H --> I[Project JSON export]
 D --> I
```

| Path | Responsibility |
|---|---|
| src/planner.js | Geometry and room-strip allocation |
| src/location.js | Coordinate validation and GeoJSON parsing |
| src/drawing.js | Standalone SVG renderer |
| src/studio.js | Concept comparison, cost scenarios, validated project snapshots and CSV |
| src/app.js | Browser UI, local inputs and exports |
| styles/main.css | Responsive design system and print styling |
| tests/ | Geometry, orientation and location tests |
| docs/ | Architecture, privacy and roadmap |

## Deploy

**Recommended: Netlify via GitHub.** Import this repository, choose branch `main`, build command `npm test && npm run build`, publish directory `dist`. The included `netlify.toml` sets these automatically. No secrets or backend required. See the [complete deployment guide](docs/DEPLOY_NETLIFY.md). CI runs tests and builds the static output on pushes and pull requests.

## Important limitations

PlotCraft is an early concept tool, not an architect, surveyor, structural engineer or code-compliance checker. Setbacks are user-provided. Layouts use a rectangular envelope, gross room areas and a simple central circulation strip. Wall thickness, actual doors, windows, stairs, structural grids, parking, daylight, climate, utilities, terrain, Vastu and legal restrictions are not modeled. Coordinates are metadata and do not determine local planning laws. Polygon bounding boxes can exceed real parcel boundaries. Consult qualified local professionals before building.

See [roadmap](docs/ROADMAP.md), [architecture](docs/ARCHITECTURE.md) and [privacy](docs/PRIVACY.md). No license is granted beyond applicable law until the repository owner selects one.
