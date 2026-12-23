"""Assemble production and isolated preview builds for one GitHub Pages site."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import shutil


def replace_once(path: Path, pattern: str, replacement: str, label: str) -> None:
    text = path.read_text(encoding="utf-8")
    changed, count = re.subn(pattern, replacement, text, count=1)
    if count != 1:
        raise ValueError(f"Expected exactly one {label} in {path}; found {count}")
    path.write_text(changed, encoding="utf-8")


def assemble(production: Path, preview: Path, output: Path) -> None:
    required = {"index.html", "styles.css", "app.js", "model.js", "storage.js", "sw.js", "manifest.webmanifest", "icon.svg"}
    for label, directory in (("production", production), ("preview", preview)):
        needed = required | ({"fsrs-adapter.js"} if label == "preview" else set())
        missing = sorted(name for name in needed if not (directory / name).is_file())
        if missing:
            raise ValueError(f"{label} build is missing: {', '.join(missing)}")

    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)
    shutil.copytree(production, output, dirs_exist_ok=True)
    preview_out = output / "preview"
    shutil.copytree(preview, preview_out)
    production_sw = (output / "sw.js").read_text(encoding="utf-8")
    if "url.pathname.startsWith(previewPath)" not in production_sw:
        raise ValueError("Production service worker must bypass the preview path")

    # The GitHub Pages origin is shared by both paths, so IndexedDB names must
    # differ even though their service worker scopes and URLs are path-local.
    replace_once(preview_out / "storage.js", r"const DB='recall-local';", "const DB='recall-preview';", "preview database name")
    replace_once(preview_out / "sw.js", r"const CACHE='[^']+';", "const CACHE='recall-preview-shell-v1';", "preview cache name")
    replace_once(preview_out / "sw.js", r"key\.startsWith\('recall-shell-'\)", "key.startsWith('recall-preview-shell-')", "preview cache cleanup prefix")

    manifest_path = preview_out / "manifest.webmanifest"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    # Relative identity resolves to /LOCAL-PWA/preview/ here and remains
    # distinct from production's /LOCAL-PWA/ identity.
    manifest.update({"id": "./", "name": "Recall Preview", "short_name": "Recall Preview", "start_url": "./", "scope": "./"})
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

    html = (preview_out / "index.html").read_text(encoding="utf-8")
    if not all(f'"./{asset}"' in html for asset in ("manifest.webmanifest", "icon.svg", "styles.css", "app.js")):
        raise ValueError("Preview HTML must keep all shell assets project-relative")
    if "./sw.js" not in (preview_out / "app.js").read_text(encoding="utf-8"):
        raise ValueError("Preview service worker registration must remain relative to the preview path")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--production", type=Path, required=True)
    parser.add_argument("--preview", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    assemble(args.production, args.preview, args.output)
    print(f"Combined GitHub Pages site written to {args.output}")


if __name__ == "__main__":
    main()
