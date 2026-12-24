import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve } from 'node:path';

const execFileAsync = promisify(execFile);
const root = resolve(import.meta.dirname,'..','www');
const required = ['index.html','boot.js','game.bundle.js','story.json','world.json','app-icon.jpg','real-linz.html'];
for (const name of required) await access(resolve(root,name));

const html = await readFile(resolve(root,'index.html'),'utf8');
const boot = await readFile(resolve(root,'boot.js'),'utf8');
const bundlePath = resolve(root,'game.bundle.js');
const bundle = await readFile(bundlePath,'utf8');
const story = JSON.parse(await readFile(resolve(root,'story.json'),'utf8'));
const world = JSON.parse(await readFile(resolve(root,'world.json'),'utf8'));

assert.match(html,/src="\.\/boot\.js\?v=20261206[a-z]"/,'Android HTML must load boot.js by relative path with a dated cache token');
assert.ok(boot.includes('./game.bundle.js?v=20261206a'),'Android boot loader must resolve one local compatibility bundle');
assert.ok(!/\bimport\s*\(/.test(boot),'Android boot loader must not depend on dynamic module import');
assert.ok(!/^\s*(?:import|export)\s/m.test(bundle),'Android runtime bundle must not contain ES module declarations');
assert.ok(!bundle.includes('cdn.jsdelivr.net'),'Android bundle must not depend on a runtime CDN request');
assert.ok(bundle.includes('initializing-game'),'Android bundle must expose its initialization stage');
assert.match(bundle,/window\.__USR_GAME_BOOTED__\s*=\s*true/,'Android bundle must expose readiness after the first rendered frame');
assert.ok(story.schemaVersion === 1 && Array.isArray(story.paths),'bundled story data must remain valid');
assert.ok(world.schemaVersion === 1 && Array.isArray(world.hotspots),'bundled city data must remain valid');

await execFileAsync(process.execPath,['--check',bundlePath],{maxBuffer:4*1024*1024});
assert.ok(html.includes('clip-path:circle(50%)'),'game logo must be clipped to a circle');
const real=await readFile(resolve(root,'real-linz.html'),'utf8');
assert.ok(real.includes('EPSG:31255')&&real.includes('id="water"')&&real.includes('id="sponsors"')&&!real.includes('__LINZ_DATA__'),'real map must embed authentic data, water and sponsor manifest');
assert.ok(html.includes('realLinzBtn')&&html.includes('./real-linz.html'),'local city ride must be reachable from menu');
assert.ok(real.includes('id="photoBuildings"')&&real.includes('id="groundData"')&&real.includes('id="leftStick"')&&real.includes('id="rightStick"')&&real.includes('id="layoutSelect"'),'local phototextures, real aerial imagery and configurable dual sticks required');
assert.ok(real.includes('id="treeData"')&&real.includes('id="fixtureData"')&&real.includes('id="publicBoardsData"')&&real.includes('id="streetPhotoData"'),'local city objects and original street photos required');
assert.ok(real.includes('id="bridgeOutlines"')&&real.includes('freeDrive')&&real.includes('GPS:'),'free steering and real bridge imagery assets must be present');
console.log('PASS: offline APK has one syntax-checked, CDN-free classic bundle (Chrome 58 target) and valid local game data.');
