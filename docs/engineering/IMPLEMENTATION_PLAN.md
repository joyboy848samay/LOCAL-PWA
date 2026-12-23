# Implementation plan

## Baseline and feasibility (completed before app source work)

- Public repo: `joyboy848samay/LOCAL-PWA`, `main` at audit `7bdabcea7052c9a17c0435a7a7421cc21c40d0fc`; GitHub connector reports push permission. Local workspace does not contain `.git`, so remote operations use GitHub integration.
- Current app is plain JS/CSS/HTML, Node + Python scripts, IndexedDB v2, import schema v1, no npm dependencies, existing Pages workflow.
- Node 24.22.3, npm 11.19.1, Python 3.12.14, Git 2.56.1. No `node_modules`.
- Npm registry is not reachable: `curl` failed connecting to proxy port 8080; npm metadata request stalled. GitHub repository connector works.
- `ts-fsrs` GitHub source reports v6.0.1/MIT/ESM, FSRS-3 to FSRS-7, Node >=24. This does not verify npm package installation/tarball/browser build. Keep current SM-2 scheduler during dependency blocker; don't call it FSRS.
- Pages workflow runs `npm test`, `npm run build`, and deploys `dist`; last observed run `50922274420` succeeded on old main. Preserve route-relative paths.
- At 1212×799, deployed revision measured `.app` 1100px, `.page`/`.review-card` 760px; shared header/footer/bottom navigation remain visible. This reproduces the issue. Cause: generic shell plus 1100/760px CSS caps. Use dedicated session shell and ~480px width, then verify 320/360/390/430px and desktop.

## Controlled implementation batches

1. **Documentation and baseline (completed):** all approved requirements from both parts are consolidated; docs and maps/status/testing updated. Baseline `npm test` and `npm run build` pass. Source-change gate is closed.
2. **Data foundation (implemented, browser migration check pending):** v2 import validation/normalization while retaining v1; stable IDs/versioning; additive IndexedDB v3 indexes; bounded backup validation. Preserve legacy and scheduler data. Exercise a populated v2 DB in browser before marking verified.
3. **Learning core (pure model primitives implemented):** deterministic card-type assessment, knowledge-strength thresholds, tiered target queue and timer defaults have unit tests. Persistence/UI integration and timestamp lifecycle work remain. Keep scheduler boundary isolated. FSRS-7 adapter, 90% retention, history replay migration and local browser bundle are implemented in the current development batch; keep this milestone unverified until Node, Chromium offline and full Actions checks pass.
4. **Mobile shell (initial batch implemented; visual/runtime verification pending):** black/ivory tokens, ~480px single-column layout, four-item navigation, actionable dashboard counts, setup mode/size, Progress entry, immersive session shell and reduced-motion CSS. Settings controls and complete screen behaviors remain.
5. **Card UI:** implement nine approved interaction designs, progressive feedback/rating and explicit Next. Preserve short-answer/diagram compatibility. Test shuffled IDs, partial responses, repeated blank words, constraint scoring, line evidence, touch and keyboard paths.
6. **Sessions/library/import:** full-screen session pause/exit/restore/summary; hierarchical library/search at scale; selected import previews, merge/conflicts/legacy handling.
7. **Data/quality:** backup and restore; progress/forgotten points; migrations; offline update behavior; accessibility/performance regression.
8. **Release:** run all automated checks/build, viewport and browser tests, offline and recovery tests. Update maps/status/testing. Push milestone commit via GitHub connector, verify remote files and Actions success. Do not deploy unverified change. Physical Android acceptance remains user responsibility.

Order can change for dependency reasons with the reason recorded. Keep each batch focused, tested, documented and committed. Avoid framework rewrites and unnecessary dependencies.
