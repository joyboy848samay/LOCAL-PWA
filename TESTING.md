# Testing and acceptance

## Existing implementation baseline (previously recorded)

Remote `main`'s previous check record reports `npm test` passed 12 Node domain tests and 5 Python static tests, and `npm run build` passed with 8 PWA assets. That record describes the prior foundation only. Fresh baseline commands for this design stage are pending and will be recorded here with actual output/results.

## Target product acceptance

`docs/engineering/ACCEPTANCE_TESTS.md` is the planned test matrix for the approved target. It is not evidence of implementation or test success. Add the command, browser/device, expected and actual outcome, pass/fail, and issue for each executed case.

## Android manual acceptance

After verified deployment, the product owner should test installation/start/offline; all four navigation routes; 320–430px readability and keyboard; import v1/v2 and data persistence; nine redesigned interactions plus short-answer/diagram compatibility; timers/pausing/background recovery; session summary and targeted practice; library search/edit/delete/history; progress and settings; backup/restore/data deletion; offline update behavior. Do not mark physical tests passed until the owner reports results.

## Fresh baseline in documentation milestone

- `npm test` — PASS, exit 0. `node --check` passed for `app.js`, `model.js`, `storage.js`; all 12 Node domain tests passed; all 5 Python static checks passed.
- `npm run build` — PASS, exit 0. Build copied 8 static PWA files to `dist/`.
- Live deployed-page check — at 1212×799 CSS px, active review measured `.app` 1100px and `.page`/review card 760px; brand/footer/bottom nav remained. This reproduces the desktop-like/ordinary-shell issue and diagnoses shared shell/width constraints. It is not verification of the target redesign or mobile viewport matrix.
- FSRS feasibility — shell `curl` to npm registry failed connecting to proxy port 8080; metadata query stalled. GitHub source metadata was inspected only. No dependency was installed and no FSRS integration was built.
