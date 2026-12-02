import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..','www');
const required=['index.html','boot.js','game.js','story.json','city-world.js','world.json','three.module.js','app-icon.jpg'];
for(const name of required) await access(resolve(root,name));

const html=await readFile(resolve(root,'index.html'),'utf8');
const boot=await readFile(resolve(root,'boot.js'),'utf8');
const game=await readFile(resolve(root,'game.js'),'utf8');
assert.ok(html.includes('src="./boot.js?v=20261203a"'),'Android HTML must load boot.js by relative path');
assert.ok(boot.includes("import('./game.js?v=20261203a')"),'boot loader must resolve game.js relative to its own location');
assert.ok(game.includes("from './three.module.js'"),'Three.js must be bundled locally');
assert.ok(game.includes("from './city-world.js'"),'city module must be bundled locally');
assert.ok(!game.includes('https://cdn.jsdelivr.net'),'offline game must not retain a CDN dependency');
assert.ok(html.includes('clip-path:circle(50%)'),'game logo must be clipped to a circle');
console.log('PASS: offline APK web bundle contains every startup asset and resolves its local modules.');
