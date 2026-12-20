# DrugHorizons

A clinical research discovery platform with trial exploration, sourced research reporting, and an integrated molecular workspace.

## Run locally

Requirements: Python 3; Node.js 18+ for JavaScript syntax checks. Install the pinned account-client dependencies with `npm ci` before building. Static deployment output is committed.

```sh
npm ci
npm run dev
```

Open http://localhost:8000. The server serves `dist/` at the origin root; relative asset paths support both local development and the GitHub Pages project subdirectory.

```sh
npm run check
```

This checks JavaScript syntax. It does not replace browser interaction testing or verify external APIs.

## Pages

- `/trials/`: body-system discovery, registry search, and on-platform trial details.
- `/reports/`: curated research news with publisher, publication date, and source type.
- `/molecules/`: PubChem name/SMILES lookup, 3D conformers, calculated descriptors, and educational reaction schemes.
- `/saved/`: trials saved in the current browser.
- `/provenance/`: sources, methods, and limitations.
- `/guide/`: illustrated clinical trial phase guide.

The root URL also opens the trial explorer.

## Implementation

The deployable application is in `dist/`: HTML page documents, shared vanilla JavaScript, CSS, and image assets. Despite its conventional name, `dist/` currently contains the editable application source and must be committed. Shared markup is repeated in the page documents; update all affected pages when changing common HTML.

- `app.js`: registry exploration and molecular workspace.
- `trial-details.js`: on-platform trial details, locations, contacts, and posted registry results.
- `news.js`: curated reports and filtering.
- `pages.js`: initialization for each page.
- `theme.js`: system/light/dark preference and keyboard controls.
- `console.css`: shared visual system.

## Data and current limitations

ClinicalTrials.gov records and PubChem properties/conformers are fetched from their public APIs in the visitor's browser. Registry records may lag individual site status. PubChem, 3Dmol.js, and Google Fonts require external network access. A labeled 2D fallback is used when a 3D conformer or renderer is unavailable.

Reports are curated, not automatically ingested. Saved trials and theme preferences use browser-local storage. Supabase account UI is prepared on the feature branch; public registration remains disabled until email and callback setup is verified. Saved trials do not yet synchronize across devices. See `supabase/SETUP.md`.

Synthesis routes are educational examples, not validated predictions. Missing affinity, pKa, and confidence intervals are not fabricated. Registry-posted results are displayed when available. This is research information, not individual treatment advice.

## Hosting on GitHub Pages

Public website: https://notarobotiam.github.io/drughorizons/

GitHub Pages currently publishes the repository root from `main`. The generated root `index.html` loads the app with a `docs/` base URL. Publishing `main` → `/docs` is also supported. The `.nojekyll` file makes this a plain static deployment. No paid backend, dependency install, or API keys are required for the current feature set.

After editing `dist/`, prepare and commit the deployment output:

```sh
npm run check
npm run build:pages
git add dist docs scripts package.json README.md index.html CNAME .nojekyll
git commit -m "Update DrugHorizons"
git push origin main
```

GitHub rebuilds Pages after updates to its configured source. `docs/` is generated; edit `dist/` and regenerate it. The current Sites deployment is separate, and this repository does not automatically update it. `.openai/hosting.json` records the existing Sites configuration and is not required by Pages.

## Assets and licensing

The clinical trial phase illustration and Molecular Horizon branding were created for DrugHorizons. External data, reporting, fonts, and rendering libraries remain subject to their respective terms. No open-source license has been selected for this repository.

### Focused disease workspaces

`/melanoma/` and `/alzheimers/` provide cited pathway introductions and condition-constrained registry searches. These start with recently updated drug/biologic records across all registration dates; the general explorer still starts with newly registered studies from the last 90 days. Pathway searches are keyword matches, not verified target classifications. Trial comparison supports up to three fetched records per page session. It compares registered designs and posted-results availability, not efficacy rankings. Trial data is fetched from ClinicalTrials.gov in the browser, not persisted in Supabase; this release does not add automated news ingestion or a trial-data warehouse.

### Interactive body explorer

The main workspace includes a continuous MakeHuman hm08 human mesh (`src/body-map.js`) using Three.js. Pointer selection and the accessible body-system buttons share the existing trial filters. It supports drag/arrow rotation, zoom buttons, and reset. A Canvas 2D projection of the same 3D geometry preserves interaction when WebGL is unavailable. Regions are navigation aids rather than anatomical or diagnostic boundaries; no symptom profile is collected.

The human mesh is adapted from MakeHuman’s CC0 base asset. Source, modifications, and full license are in `dist/assets/MAKEHUMAN-LICENSE.txt`. Surface-region assignments are approximate navigation zones, not an organ atlas.

### December 2026 trial collection and body regions

The `Browse past-year collection` action opens a public, dated snapshot of drug/biologic study summaries for all eight systems plus a dedicated Alzheimer search. Live searches remain available. The collection is labeled as downloaded data and is used as a fallback only for compatible searches; arbitrary condition searches are not approximated from a different query. Opening a trial requests its full current record. The collection is not a Supabase trial database and does not ingest news.

Run `npm run refresh:trials` to fetch every paginated match from the last year, deduplicate, validate totals, and atomically replace `dist/data/recent-trials.json`. In environments requiring a network proxy, Node 24 may require `NODE_USE_ENV_PROXY=1`. The GitHub `Refresh public trial collection` workflow runs daily at 09:17 UTC, validates all queries before saving, rebuilds Pages, and deploys. A failed refresh preserves the previous collection. Registry status is sponsor-reported; downloaded records do not establish live recruitment status.

The viewer has Standard (26,756 triangles) and High (107,024 triangles) modes. High uses one Loop subdivision step. Standard is selected automatically for software rendering. The 31 surface regions are approximate external navigation zones with left/right and front/back distinctions. Picking uses the actual 3D hit point, independently of triangle grouping. Selecting a region opens explicit condition choices; it does not infer a diagnosis, assign symptoms to an organ, or determine eligibility. Source modules: `src/body-detail.js`, `src/body-regions.js`, `src/body-map.js`.

`npm test` checks geometry validity, landmark navigation, and the published collection's dates, scope, uniqueness, and totals. Browser integration checks also covered knee selection, query handoff, collection pagination, registry-outage fallback, Alzheimer scope, and mobile overflow using recorded registry responses.

### Study participation pathway

`/participate/` helps visitors review a fresh registry record, inspect eligibility and locations, and prepare an email inquiry to listed coordinators. Trial cards and full trial dialogs link to `/participate/?trial=NCT…`; a global Join a Trial navigation entry provides recruiting searches and direct ID/link lookup. Search links with `recruiting=1` start in Recruiting mode across all registration dates.

Recruiting studies offer screening inquiries; not-yet-recruiting and invitation-only studies use different wording. Closed, suspended, or unknown-status studies do not offer the screening draft. Site status is displayed independently. Contact data is taken from the public registry and is not a guarantee of availability. If the current full record is unavailable, the participation route does not substitute a stale summary for enrollment guidance.

Email actions open a draft in the visitor’s email app. Nothing is automatically sent. The page collects no patient contact details, medical history, screening answers, consent signatures, or applications. It does not enroll participants or certify eligibility. Actual on-platform applications would require study-team agreements, a defined intake process, appropriate consent/privacy controls, and a secure authorized handoff before collecting patient data. No such integration is claimed by this release.

Tests cover status-specific actions, contact/URL validation, safe drafts, location filtering, recruiting-search handoff, invalid IDs, network failure, and mobile overflow.
