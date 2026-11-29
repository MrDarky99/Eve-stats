# EVE Ledger

A browser-based EVE Online dashboard hosted on GitHub Pages.

## Deployment

The site is built and deployed by `.github/workflows/data.yml`.

- Runs on pushes to `main`, on a three-hour schedule, or manually through **Actions → Build data and deploy site → Run workflow**.
- Uses Node.js 22 on GitHub Actions.
- `scripts/build-data.mjs` generates the published JSON files under `site/data`.
- The workflow copies `index.html` to `site/index.html` and deploys the `site` directory to GitHub Pages.
- The build uses EVE Ref and the EVE SDE for public market, contract, blueprint, facility and market-history data. It does not make ESI market-price requests.

In GitHub, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**.

## Local validation

From the repository root, run:

```bash
node scripts/check-syntax.mjs
node scripts/test-market-depth.mjs
```

This checks all inline JavaScript blocks in `index.html` and the data builder. It does not replace browser testing or a full data build.

## Data and performance notes

- Character sync is user-triggered; it does not start automatically on page load.
- Contract archive download and indexing are on-demand.
- Planner SDE loading is deferred until the planner is opened.
- ESI calls share a bounded request queue with timeouts and retry handling.
- Large character datasets are stored in IndexedDB when available, with localStorage fallback for older browsers or storage failures.
- Character settings and OAuth tokens remain in browser localStorage. Treat full application exports as sensitive because they include OAuth credentials.
- Generated `site/` output is not committed; GitHub Actions creates it for deployment.

## Privacy and security

The OAuth client ID in the source is a public client identifier, not a client secret. Do not commit access tokens, refresh tokens, passwords or private credentials. Never share a full application backup unless you intentionally want to share the included OAuth credentials.
