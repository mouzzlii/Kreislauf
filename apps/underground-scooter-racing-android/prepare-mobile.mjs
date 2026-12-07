import { build } from 'esbuild';
import { copyFile, mkdir, readFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here,'source');
const web = resolve(here,'www');

await rm(web,{recursive:true,force:true});
await mkdir(web,{recursive:true});

for (const name of ['index.html','story.json','world.json']) {
  await copyFile(resolve(source,name),resolve(web,name));
}
await copyFile(resolve(here,'assets/app-icon.jpg'),resolve(web,'app-icon.jpg'));
await copyFile(resolve(source,'mobile-boot.js'),resolve(web,'boot.js'));

const sourceGame = await readFile(resolve(source,'game.js'),'utf8');
const lines = sourceGame.trimStart().split(/\r?\n/);
const imports = [];
while (lines.length && /^import\s/.test(lines[0])) imports.push(lines.shift());
const threeCdn = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
if (imports.length !== 3) throw new Error('Expected three game entry imports: Three.js, city-world.js, and art-assets.js.');
if (!imports[0].includes(threeCdn) || !imports[1].includes('./city-world.js') || !imports[2].includes('./art-assets.js')) {
  throw new Error('Unexpected game import graph; refusing to build an incomplete Android bundle.');
}
imports[0] = imports[0].replace(threeCdn,'three');
// Cache-busting query strings are for browser ESM loading, not filesystem paths in the offline bundle.
imports[1] = imports[1].replace(/(\.\/city-world\.js)\?[^'"]+(?=['"])/, '$1');
imports[2] = imports[2].replace(/(\.\/art-assets\.js)\?[^'"]+(?=['"])/, '$1');

const wrappedEntry = imports.join('\n') + '\n\nwindow.__USR_BOOT_STAGE__ = "initializing-game";\nasync function startGame(){\n' +
  lines.join('\n') + '\n}\n' +
  "startGame().catch(function(error){\n" +
  "  window.__USR_BOOT_ERROR__ = error && error.stack ? error.stack : String(error);\n" +
  "  window.__USR_BOOT_STAGE__ = 'startup-error';\n" +
  "  console.error('UNDERGROUND SCOOTER RACING failed during startup:',error);\n" +
  "  if (typeof window.__USR_SHOW_START_ERROR__ === 'function') window.__USR_SHOW_START_ERROR__(error);\n" +
  '});\n';

await build({
  stdin: {
    contents: wrappedEntry,
    resolveDir: source,
    sourcefile: 'game.android.js',
    loader: 'js'
  },
  bundle: true,
  format: 'iife',
  target: ['chrome58'],
  outfile: resolve(web,'game.bundle.js'),
  minify: false,
  sourcemap: false,
  legalComments: 'none'
});

const bundle = await readFile(resolve(web,'game.bundle.js'),'utf8');
if (/^\s*(?:import|export)\s/m.test(bundle) || bundle.includes('cdn.jsdelivr.net')) {
  throw new Error('Android output is not self-contained; refusing to package external module imports.');
}
console.log('Android compatibility bundle prepared: one local IIFE, Chrome 58 syntax target, no runtime CDN or ES-module loading.');
