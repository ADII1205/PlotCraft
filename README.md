<div align="center">
<img src="assets/mark.svg" width="80" alt="PlotCraft logo">

# PlotCraft Studio

**Good homes start with good ground.**

A privacy-first, dependency-free residential concept planning workbench.

![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-F7DF1E?logo=javascript&logoColor=black) ![Tests](https://img.shields.io/badge/tests-Node.js-339933?logo=node.js&logoColor=white) ![Status](https://img.shields.io/badge/status-prototype-blue) ![No API keys](https://img.shields.io/badge/API_keys-none-16816d)

</div>

![Sample concept layout](assets/sample-plan.svg)

## What it does

- Accept rectangular plot dimensions in feet or metres, front/rear/side setbacks and a road-facing compass edge.
- Generate three deterministic concept layouts with up to four bedrooms, three bathrooms and an optional study.
- Capture a site label, manual coordinates, device GPS (permission required), coordinate-bearing Maps links or GeoJSON points/polygons.
- Import an approximate north-aligned polygon bounding box only with explicit confirmation.
- Produce a room schedule, area reconciliation and compact-space warnings.
- Export an SVG drawing, JSON project snapshot, or printable concept.
- Keep inputs local in the browser; opening an external map sends the chosen query to that map provider.

## Run locally

```bash
npm start
# open http://localhost:8000
npm test
```

Requires Node.js 20+ for tests and Python 3 for the development server. No dependencies to install. Serve over HTTPS or localhost for browser geolocation.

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
| src/app.js | Browser UI, local inputs and exports |
| styles/main.css | Responsive design system and print styling |
| tests/ | Geometry, orientation and location tests |
| docs/ | Architecture, privacy and roadmap |

## Deploy

Host the root directory with any static web host. For GitHub Pages, select the main branch and root directory under repository Settings → Pages. No environment secrets or backend are required. The included CI configuration is intended to run unit tests on pushes and pull requests.

## Important limitations

PlotCraft is an early concept tool, not an architect, surveyor, structural engineer or code-compliance checker. Setbacks are user-provided. Layouts use a rectangular envelope, gross room areas and a simple central circulation strip. Wall thickness, actual doors, windows, stairs, structural grids, parking, daylight, climate, utilities, terrain, Vastu and legal restrictions are not modeled. Coordinates are metadata and do not determine local planning laws. Polygon bounding boxes can exceed real parcel boundaries. Consult qualified local professionals before building.

See [roadmap](docs/ROADMAP.md), [architecture](docs/ARCHITECTURE.md) and [privacy](docs/PRIVACY.md). No license is granted beyond applicable law until the repository owner selects one.
