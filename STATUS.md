# Status

Updated: 2026-12-22

## Current stage

The development PWA is published as a GitHub Pages preview. The application source on `main` was not replaced or merged with development. `main` contains only the Pages composition workflow, a production service-worker bypass for `/preview/`, and a rollback record.

- Production: `https://joyboy848samay.github.io/LOCAL-PWA/`
- Development preview: `https://joyboy848samay.github.io/LOCAL-PWA/preview/`
- Development branch: `codex/recall-product-spec`
- Latest verified Pages workflow run: `51019271992` (run 18, success)
- Production baseline before deployment: `7bdabcea7052c9a17c0435a7a7421cc21c40d0fc`
- Rollback details: `docs/engineering/PAGES_PREVIEW_ROLLBACK.md`

## Deployment behavior

The Pages artifact is composed from `main` at `/` and the development branch at `/preview/`. Both branches are tested and built on every Pages workflow run. The GitHub `github-pages` environment rejects deployments originating on `codex/recall-product-spec`, so deployment is gated to `main`. Main pushes publish both versions; use **workflow_dispatch on main** to publish a newer development preview without changing production application code. Development pushes build and verify the combined artifact but do not publish it.

Preview build output has its own IndexedDB name (`recall-preview`), service-worker scope (`/LOCAL-PWA/preview/`), cache name (`recall-preview-shell-v1`) and manifest identity. The production worker bypasses the preview path. No production data was cleared or migrated.

## Verification

- JavaScript syntax checks and Python static tests (7) pass locally. `npm test` and `npm run build` are blocked locally by missing `ts-fsrs` and `esbuild` packages (`ERR_MODULE_NOT_FOUND`); Actions run 40 exposed an adapter field-name mismatch (`due` vs v6 `dueAt`); corrected in a follow-up commit. Re-run must verify installed package and bundled runtime before engineering verification.

- `npm test`: PASS, 30 Node tests and 7 Python static tests.
- `node --check tests/browser/verify_pages.mjs`: PASS.
- `npm run build`: PASS, 9 static PWA files.
- Combined artifact assembly: PASS; production and preview outputs coexist and preview DB/cache/manifest values are distinct.
- GitHub Actions run `51019271992`: PASS for production and development tests/builds, Chromium path/manifest/asset/service-worker/cache/database isolation checks, and offline reload at both artifact paths; same combined artifact was uploaded and deployed.
- Live browser: both URLs opened. Production retained its prior 1 concept, 10 due cards and unfinished session. A preview-only sample imported into the preview remained absent from production.
- Physical Android acceptance: pending; no physical-device test is claimed.

## Known deployment limitation

GitHub environment protection disallows the development branch as a deployment source. That protection was not weakened. Preview updates therefore require a main-branch push or a `workflow_dispatch` run from `main`; ordinary development pushes verify but do not deploy.

FSRS-7 integration is implemented on the development branch: `ts-fsrs@6.0.1`, desired retention 90%, version-aware legacy history replay, preserved prior schedule snapshots, and bundled local runtime. Node/Chromium/Actions verification is pending. The main branch and production application were not changed.

## Next

Have the product owner install/open the preview on Android and complete physical acceptance. Do not mark Android acceptance passed until results are reported.
