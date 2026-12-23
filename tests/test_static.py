import json, tempfile, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
from scripts.assemble_pages import assemble
class PwaTests(unittest.TestCase):
 def test_manifest_paths_are_project_relative(self):
  m=json.loads((ROOT/'manifest.webmanifest').read_text());self.assertEqual(m['display'],'standalone');self.assertTrue(m['start_url'].startswith('./'));self.assertTrue(m['icons'][0]['src'].startswith('./'))
 def test_shell_contains_app_modules(self):
  sw=(ROOT/'sw.js').read_text()
  for f in ['./index.html','./styles.css','./app.js','./model.js','./storage.js','./fsrs-adapter.js','./manifest.webmanifest','./icon.svg']:self.assertIn(f,sw)
  self.assertIn('recall-shell-v5',sw);self.assertIn('./example-cards-v2.json',sw)
  self.assertIn("url.pathname.startsWith(previewPath)",sw)
 def test_database_version_and_atomic_stores(self):
  code=(ROOT/'storage.js').read_text();self.assertIn('DATABASE_VERSION=3',code);self.assertIn("ensureIndex(cards,'byDueAt','schedule.dueAt')",code);self.assertIn("ensureIndex(reviews,'byCardAt',['cardId','at'])",code);self.assertIn("db.transaction(['cards','reviews'],'readwrite')",code);self.assertIn("db.transaction(STORES,'readwrite')",code)
 def test_user_content_uses_text_nodes(self):
  code=(ROOT/'app.js').read_text();self.assertIn('document.createTextNode',code);self.assertNotIn('innerHTML',code);self.assertIn('s.revealed=true;s.revealedAt=Date.now();s.cardDeadline=null;saveSession(s).then(refresh)',code)
 def test_pages_workflow_still_deploys_static_dist(self):
  wf=(ROOT/'.github/workflows/pages.yml').read_text();self.assertIn('actions/deploy-pages@v4',wf);self.assertIn('npm run build',wf);self.assertIn('ref: main',wf);self.assertIn('ref: codex/recall-product-spec',wf);self.assertIn('scripts/assemble_pages.py',wf);self.assertIn('tests/browser/verify_pages.mjs site',wf);self.assertIn('playwright@1.66.1',wf);self.assertIn('ts-fsrs@6.0.1',wf);self.assertIn('esbuild@0.25.12',wf);self.assertIn('path: site',wf);self.assertIn("if: github.ref == 'refs/heads/main'",wf)
 def test_mobile_shell_and_review_setup_contracts(self):
  app=(ROOT/'app.js').read_text();css=(ROOT/'styles.css').read_text()
  self.assertIn('function setup()',app);self.assertIn('selectSessionCards',app)
  self.assertIn("['progress','◷','Progress']",app);self.assertIn('immersive?null:nav()',app)
  self.assertIn('function progress()',app);self.assertIn('Knowledge strength by domain',app);self.assertIn('Frequently forgotten knowledge',app);self.assertIn('activity-bars',app);self.assertIn('.activity-bars',css)
  self.assertIn("'aria-live':'polite'",app);self.assertIn('updateCount()',app)
  self.assertIn('max-width:480px',css);self.assertIn('prefers-reduced-motion:reduce',css);self.assertIn('overflow-x:hidden',css)
 def test_combined_pages_preview_isolated_from_production(self):
  with tempfile.TemporaryDirectory() as temp:
   base=Path(temp);prod=base/'production';preview=base/'preview';out=base/'site'
   for folder in (prod,preview):
    folder.mkdir()
    for name in ['index.html','styles.css','app.js','model.js','storage.js','fsrs-adapter.js','sw.js','manifest.webmanifest','icon.svg']:
     (folder/name).write_text((ROOT/name).read_text())
   assemble(prod,preview,out)
   self.assertTrue((out/'index.html').is_file());self.assertTrue((out/'preview/index.html').is_file())
   self.assertIn("const DB='recall-preview'",(out/'preview/storage.js').read_text())
   self.assertIn("recall-preview-shell-v1",(out/'preview/sw.js').read_text())
   self.assertIn("recall-preview-shell-",(out/'preview/sw.js').read_text())
   manifest=json.loads((out/'preview/manifest.webmanifest').read_text())
   self.assertEqual(manifest['name'],'Recall Preview');self.assertEqual(manifest['scope'],'./');self.assertEqual(manifest['start_url'],'./')
   self.assertNotIn("const DB='recall-preview'",(out/'storage.js').read_text())
