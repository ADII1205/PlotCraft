# Deploy PlotCraft to Netlify

## GitHub continuous deployment (recommended)
1. Sign in at https://app.netlify.com/.
2. Add a new project and choose Import from Git / GitHub. Authorize Netlify for this repository.
3. Select ADII1205/PlotCraft and production branch main.
4. Leave base directory at repository root. Use build command `npm test && npm run build`, publish directory `dist`. The checked-in netlify.toml declares these and Node 22. No environment variables required.
5. Deploy, then open the assigned netlify.app URL. Future pushes to main trigger new deploys.
6. Optional: choose an available project name or attach a domain you own.

## Manual deploy
Clone or download the repository, install Node.js 22, run `npm test && npm run build`, then drag the generated dist folder to https://app.netlify.com/drop. Do not upload the source repository instead of dist.

## Smoke test
- Open the home page and select the Family preset.
- Switch among all four comparison cards; check that the room schedule updates.
- Inspect a room, adjust manual wing allocation, switch linework/zones, zoom and fit, export SVG, DXF and CSV.
- Export project JSON and import it again. Try a malformed file; it should be rejected.
- Enter a sample cost rate and contingency; verify the displayed scenario.
- Test mobile layout and print preview. GPS requires HTTPS and explicit permission.

## Troubleshooting
If the build fails, check the deploy log, Node version and test errors. If a 404 appears, ensure publish is dist and index.html exists in the build output. If JS modules fail, use HTTPS or a local HTTP server rather than file://. No live deployment URL is claimed until Netlify returns a successful deploy.

Official docs: https://docs.netlify.com/start/quickstarts/deploy-from-repository/ and https://docs.netlify.com/build/configure-builds/overview/.

## Visual studio and AI
Test Bungalow mode, roof toggle and finish selection. Built-in AI depends on browser/device availability and may require a browser-managed model download. The checklist remains available without a model. No API keys or environment variables are needed.
