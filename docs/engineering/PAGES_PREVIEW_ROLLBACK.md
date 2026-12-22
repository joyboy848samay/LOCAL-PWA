# GitHub Pages Preview Deployment Rollback Record

Captured immediately before the combined production and preview deployment change.

## Production baseline

- Repository: `joyboy848samay/LOCAL-PWA`
- Production branch: `main`
- Production commit: `7bdabcea7052c9a17c0435a7a7421cc21c40d0fc`
- Existing `.github/workflows/pages.yml` blob: `dd259d8916f892664c6bd941763457ccd54a8790`
- Existing production `sw.js` blob: `350e925cb1a599b0ae676c78066692d5b51dda11`

## Previous Pages workflow

```yaml
name: Deploy PWA to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

## Rollback procedure

If post-deployment verification fails, restore `.github/workflows/pages.yml` and `sw.js` from the recorded baseline commit, then trigger the original Pages workflow on `main`. That rebuilds the production-only artifact at the existing root URL. The rollout changes do not clear, rename, migrate, or write to production IndexedDB; application code on `main` is otherwise unchanged.

The preview source remains on `codex/recall-product-spec` and is not merged into `main`.
