import {build} from 'esbuild';
import {resolve} from 'node:path';

await build({
  entryPoints:[resolve('fsrs-adapter.js')],
  outfile:resolve('dist/fsrs-adapter.js'),
  bundle:true,
  format:'esm',
  platform:'browser',
  target:['es2022'],
  minify:true,
  legalComments:'none'
});
console.log('Bundled ts-fsrs and its runtime dependencies into dist/fsrs-adapter.js');
