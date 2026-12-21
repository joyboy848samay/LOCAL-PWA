import json, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class PwaTests(unittest.TestCase):
 def test_manifest_paths_are_project_relative(self):
  m=json.loads((ROOT/'manifest.webmanifest').read_text());self.assertEqual(m['display'],'standalone');self.assertTrue(m['start_url'].startswith('./'));self.assertTrue(m['icons'][0]['src'].startswith('./'))
 def test_shell_contains_app_modules(self):
  sw=(ROOT/'sw.js').read_text()
  for f in ['./index.html','./styles.css','./app.js','./model.js','./storage.js','./manifest.webmanifest','./icon.svg']:self.assertIn(f,sw)
 def test_database_version_and_atomic_stores(self):
  code=(ROOT/'storage.js').read_text();self.assertIn('const VERSION=2',code);self.assertIn("db.transaction(['cards','reviews'],'readwrite')",code);self.assertIn("db.transaction(STORES,'readwrite')",code)
 def test_user_content_uses_text_nodes(self):
  code=(ROOT/'app.js').read_text();self.assertIn('document.createTextNode',code);self.assertNotIn('innerHTML',code);self.assertIn('s.revealed=true;saveSession(s).then(refresh)',code)
 def test_pages_workflow_still_deploys_static_dist(self):
  wf=(ROOT/'.github/workflows/pages.yml').read_text();self.assertIn('actions/deploy-pages@v4',wf);self.assertIn('npm run build',wf)
