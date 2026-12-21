from pathlib import Path
import shutil
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'dist'
FILES=['index.html','styles.css','app.js','model.js','storage.js','sw.js','manifest.webmanifest','icon.svg']
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir()
for name in FILES: shutil.copy2(ROOT/name,OUT/name)
print(f'Copied {len(FILES)} static PWA files into {OUT}')
