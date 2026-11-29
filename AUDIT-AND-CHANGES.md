# EVE Ledger source audit and first hardening pass

## Reviewed files

- `index.html`
- `scripts/build-data.mjs`
- `.github/workflows/data.yml`
- `.github/workflows/Cleanup.yml` (removed from the improved copy)
- `scripts/Cleanup.yml` (removed from the improved copy)

The ZIP did not contain a separate root-level `data.yml`; `.github/workflows/data.yml` is the GitHub Actions deployment workflow.

## Changes made in this improved copy

1. **Market depth aggregation**
   - Market orders are now aggregated by exact price before retaining the best 40 price levels.
   - This is applied to both the GitHub build parser and the browser-side live snapshot parser.
   - Invalid/non-positive price and volume rows are ignored.
2. **Opportunity scanner accuracy**
   - A blueprint row is excluded from profit ranking if the full material requirement cannot be priced from visible sell depth.
   - Contracts with incomplete material/product pricing are excluded from the fully-costed ranking instead of being described as fully priced.
   - Partial output buy-order depth is called out; unsold output is valued at zero in the immediate-sale estimate.
3. **Character sync reliability**
   - Assets and mining data are retained from the previous sync if pagination is incomplete.
   - Transactions, wallet journal, assets and mining can report partial sync status.
   - The character sync no longer serializes the entire character record to localStorage for every section status update.
   - Final persistence is checked and reported.
4. **ESI request protection**
   - Added a shared queue with a maximum of four active ESI requests.
   - Multi-character sync runs at most two characters concurrently.
   - Added request timeouts, retry/backoff for transient failures, and handling for HTTP 420/429 and their reset/retry headers.
   - Contract finder ESI requests use the same queue.
5. **Character storage**
   - Character datasets migrate to IndexedDB where available.
   - localStorage remains as a fallback; settings and OAuth tokens remain there.
   - The Settings → Clear data action now removes the character, SDE and contract IndexedDB databases as well as local app keys.
6. **Other logic fixes**
   - FIFO matching is performed separately per character before combining item totals.
   - Wealth history chart dates are sorted chronologically.
   - Facility rig verification requires both rig values to be explicitly saved.
   - Full application export warns that it contains OAuth credentials.
7. **Build pipeline**
   - Added HTTP timeouts and bounded retries to external data downloads.
   - Contract snapshots older than 24 hours or missing a valid scrape timestamp are rejected.
   - Market snapshots require a valid Jita timestamp and non-empty data for each hub.
   - Published market files include per-region type and retained price-level counts.
   - The volume dataset's `ok` flag now requires at least 25 of the last 30 days.
   - Temporary contract/snapshot extraction files are cleaned up when the build process exits.
8. **GitHub Actions**
   - Removed the manual cleanup workflow that could delete project files and push the deletion.
   - Updated the build runtime to Node.js 22 and added a 45-minute job timeout.
   - Added a repeatable syntax-check script and repository README.

## Findings intentionally not presented as fully solved

- The manufacturing installation calculation remains a configurable approximation, not a verified full CCP EIV calculation.
- Market depth is still capped at 40 price levels per item/region. Larger requirements are now treated as incomplete in the scanner rather than extrapolated as if fully covered.
- The planner still shows a best-ask fallback estimate for uncovered material quantities, but it warns when the visible depth is insufficient. That estimate must not be treated as a guaranteed executable cost.
- Market fee assumptions in the trading/FIFO and manufacturing scenarios have not been independently reconciled against every possible EVE order execution path.
- OAuth refresh tokens remain in browser localStorage because this is a static GitHub Pages app without a trusted backend. The app warns before exporting them, but same-origin script compromise remains a risk.
- The contract and market BZIP2 decoder is loaded from external CDN sources. A future hardening step should vendor and pin a reviewed decoder locally. The market snapshot parser now refuses to fall back to main-thread decompression; the contract archive parser still has a main-thread fallback if its worker cannot start.
- The build and browser app were not run against live EVE Ref/ESI services in this review environment. The JavaScript syntax checks are not a substitute for live integration testing, mobile rendering checks or a full GitHub Pages deployment.

## Source credential scan

No hardcoded private-key blocks, literal bearer tokens or client secrets were found in the uploaded source. The OAuth client ID in `index.html` is a public client identifier, not a secret.

## Validation performed

- Node syntax check on every inline script in `index.html`.
- Node syntax check on `scripts/build-data.mjs`.
- Sample market-depth test confirming same-price orders aggregate into one price level.
- Static inspection of the workflow and data pipeline.
