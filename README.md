# Recall PWA feasibility probe

A tiny mobile-first, local-first PWA feasibility test. It stores sample thoughts in browser IndexedDB, lists and deletes them, shows connectivity/storage/service-worker status, and caches its static shell for offline use. It is not the Recall learning application.

## Local checks

No npm dependencies are required. Run `npm run build` and `npm test`.

GitHub Pages project-relative paths are used for the manifest, app assets, and service worker. On push to `main`, `.github/workflows/pages.yml` builds the static site and deploys it to GitHub Pages. Enable Pages for the repository with GitHub Actions as the deployment source if needed.

After the Pages workflow succeeds, open the deployment URL on Android Chrome, install from the browser menu, save a sample, close/reopen, and test again in airplane mode. This is only a storage/offline feasibility app; it does not sync data across browsers or devices.
