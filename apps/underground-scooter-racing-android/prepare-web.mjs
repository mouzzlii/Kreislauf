import {prepareRealLinz} from './prepare-real-linz.mjs';
import { build } from 'esbuild';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here,'source');
const output = resolve(here,'../../public/underground-scooter-racing');
await mkdir(output,{recursive:true});

const sourceGame = await readFile(resolve(source,'game.js'),'utf8');
const lines = sourceGame.trimStart().split(/\r?\n/);
const imports = [];
while (lines.length && /^import\s/.test(lines[0])) imports.push(lines.shift());
if (imports.length !== 2) throw new Error('Expected exactly two game entry imports before web bundling.');
const threeCdn = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
if (!imports[0].includes(threeCdn) || !imports[1].includes('./city-world.js')) {
  throw new Error('Unexpected game import graph; refusing to build an incomplete browser bundle.');
}
imports[0] = imports[0].replace(threeCdn,'three');

const wrappedEntry = imports.join('\n') + '\n\nwindow.__USR_BOOT_STAGE__ = "initializing-game";\nasync function startGame(){\n' +
  lines.join('\n') + '\n}\n' +
  "startGame().catch(function(error){\n" +
  "  window.__USR_BOOT_ERROR__ = error && error.stack ? error.stack : String(error);\n" +
  "  window.__USR_BOOT_STAGE__ = 'startup-error';\n" +
  "  console.error('UNDERGROUND SCOOTER RACING failed during startup:',error);\n" +
  "  if (typeof window.__USR_SHOW_START_ERROR__ === 'function') window.__USR_SHOW_START_ERROR__(error);\n" +
  '});\n';

await build({
  stdin: { contents: wrappedEntry, resolveDir: source, sourcefile: 'game.web.js', loader: 'js' },
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  outfile: resolve(output,'game.bundle.js'),
  minify: false,
  sourcemap: false,
  legalComments: 'none'
});

const bundle = await readFile(resolve(output,'game.bundle.js'),'utf8');
if (/^\s*(?:import|export)\s/m.test(bundle) || bundle.includes('cdn.jsdelivr.net')) {
  throw new Error('Browser output is not self-contained; refusing to publish external module imports.');
}
if (!bundle.includes('window.__USR_GAME_BOOTED__')) {
  throw new Error('Browser bundle is missing the game-ready signal.');
}
console.log('Browser bundle prepared: bundled Three.js, local IIFE, no runtime CDN or ES-module loading.');

await prepareRealLinz(output);
