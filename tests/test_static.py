import json
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class StaticPwaTests(unittest.TestCase):
 def test_manifest_is_installable_shape(self):
  m=json.loads((ROOT/'manifest.webmanifest').read_text());self.assertEqual(m['display'],'standalone');self.assertTrue(m['start_url']);self.assertTrue(m['icons'])
 def test_service_worker_caches_application_shell(self):
  sw=(ROOT/'sw.js').read_text()
  for file in ['./index.html','./styles.css','./app.js','./storage.js','./manifest.webmanifest','./icon.svg']:self.assertIn(file,sw)
 def test_persistence_uses_indexeddb(self):
  code=(ROOT/'storage.js').read_text();self.assertIn('indexedDB.open',code);self.assertIn("db.transaction(STORE,'readwrite')",code);self.assertIn('objectStore(STORE).delete(id)',code)
 def test_rendering_escapes_user_content(self):
  self.assertIn('span.textContent=text',(ROOT/'app.js').read_text())
 def test_paths_are_relative_for_project_pages(self):
  html=(ROOT/'index.html').read_text();manifest=json.loads((ROOT/'manifest.webmanifest').read_text());app=(ROOT/'app.js').read_text()
  self.assertIn('href="./styles.css"',html);self.assertTrue(manifest['start_url'].startswith('./'));self.assertIn("new URL('./sw.js',import.meta.url)",app)
