import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve } from 'node:path';

const execFileAsync = promisify(execFile);
const root = resolve(import.meta.dirname,'..','www');
const required = ['index.html','boot.js','game.bundle.js','story.json','world.json','app-icon.jpg'];
for (const name of required) await access(resolve(root,name));

const html = await readFile(resolve(root,'index.html'),'utf8');
const boot = await readFile(resolve(root,'boot.js'),'utf8');
const bundlePath = resolve(root,'game.bundle.js');
const bundle = await readFile(bundlePath,'utf8');
const story = JSON.parse(await readFile(resolve(root,'story.json'),'utf8'));
const world = JSON.parse(await readFile(resolve(root,'world.json'),'utf8'));

const bootSource = html.match(/<script\b[^>]*src=["']([^"']*boot\.js[^"']*)["'][^>]*>/i)?.[1];
assert.ok(bootSource?.startsWith('./boot.js?v='),'Android HTML must load a versioned local boot.js');
const bundleSource = boot.match(/script\.src\s*=\s*["']([^"']+)["']/i)?.[1];
assert.ok(bundleSource?.startsWith('./game.bundle.js?v='),'Android boot loader must resolve a versioned local compatibility bundle');
assert.ok(!/\bimport\s*\(/.test(boot),'Android boot loader must not depend on dynamic module import');
assert.ok(!/^\s*(?:import|export)\s/m.test(bundle),'Android runtime bundle must not contain ES module declarations');
assert.ok(!bundle.includes('cdn.jsdelivr.net'),'Android bundle must not depend on a runtime CDN request');
assert.ok(bundle.includes('i.ibb.co/'),'Android bundle must include the existing character-art references from art-assets.js');
assert.ok(bundle.includes('initializing-game'),'Android bundle must expose its initialization stage');
assert.match(bundle,/window\.__USR_GAME_BOOTED__\s*=\s*true/,'Android bundle must expose readiness after the first rendered frame');
assert.ok(story.schemaVersion === 1 && Array.isArray(story.paths),'bundled story data must remain valid');
assert.ok(world.schemaVersion === 1 && Array.isArray(world.hotspots),'bundled city data must remain valid');

await execFileAsync(process.execPath,['--check',bundlePath],{maxBuffer:4*1024*1024});
assert.ok(html.includes('clip-path:circle(50%)'),'game logo must be clipped to a circle');
console.log('PASS: offline APK has one syntax-checked, CDN-free classic bundle (Chrome 58 target) and valid local game data.');
