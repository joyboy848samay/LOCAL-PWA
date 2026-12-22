import json, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class PwaTests(unittest.TestCase):
 def test_manifest_paths_are_project_relative(self):
  m=json.loads((ROOT/'manifest.webmanifest').read_text());self.assertEqual(m['display'],'standalone');self.assertTrue(m['start_url'].startswith('./'));self.assertTrue(m['icons'][0]['src'].startswith('./'))
 def test_shell_contains_app_modules(self):
  sw=(ROOT/'sw.js').read_text()
  for f in ['./index.html','./styles.css','./app.js','./model.js','./storage.js','./manifest.webmanifest','./icon.svg']:self.assertIn(f,sw)
  self.assertIn('recall-shell-v4',sw);self.assertIn('./example-cards-v2.json',sw)
 def test_database_version_and_atomic_stores(self):
  code=(ROOT/'storage.js').read_text();self.assertIn('DATABASE_VERSION=3',code);self.assertIn("ensureIndex(cards,'byDueAt','schedule.dueAt')",code);self.assertIn("ensureIndex(reviews,'byCardAt',['cardId','at'])",code);self.assertIn("db.transaction(['cards','reviews'],'readwrite')",code);self.assertIn("db.transaction(STORES,'readwrite')",code)
 def test_user_content_uses_text_nodes(self):
  code=(ROOT/'app.js').read_text();self.assertIn('document.createTextNode',code);self.assertNotIn('innerHTML',code);self.assertIn('s.revealed=true;s.revealedAt=Date.now();s.cardDeadline=null;saveSession(s).then(refresh)',code)
 def test_pages_workflow_still_deploys_static_dist(self):
  wf=(ROOT/'.github/workflows/pages.yml').read_text();self.assertIn('actions/deploy-pages@v4',wf);self.assertIn('npm run build',wf)
 def test_mobile_shell_and_review_setup_contracts(self):
  app=(ROOT/'app.js').read_text();css=(ROOT/'styles.css').read_text()
  self.assertIn('function setup()',app);self.assertIn('selectSessionCards',app)
  self.assertIn("['progress','◷','Progress']",app);self.assertIn('immersive?null:nav()',app)
  self.assertIn('function progress()',app);self.assertIn('Knowledge strength by domain',app);self.assertIn('Frequently forgotten knowledge',app);self.assertIn('activity-bars',app);self.assertIn('.activity-bars',css)
  self.assertIn("'aria-live':'polite'",app);self.assertIn('updateCount()',app)
  self.assertIn('max-width:480px',css);self.assertIn('prefers-reduced-motion:reduce',css);self.assertIn('overflow-x:hidden',css)
