from pathlib import Path
import shutil
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'dist'
FILES=['index.html','styles.css','app.js','model.js','storage.js','fsrs-adapter.js','sw.js','manifest.webmanifest','icon.svg','example-cards-v2.json']
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir()
for name in FILES:
 source=ROOT/'docs'/'example-cards-v2.json' if name=='example-cards-v2.json' else ROOT/name
 shutil.copy2(source,OUT/name)
print(f'Copied {len(FILES)} static PWA files into {OUT}')
