import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here,'source');
const web = resolve(here,'www');
await mkdir(web,{recursive:true});
for (const name of ['index.html','boot.js','game.js','story.json','city-world.js','world.json']) {
  await copyFile(resolve(source,name),resolve(web,name));
}
await copyFile(resolve(here,'assets/app-icon.jpg'),resolve(web,'app-icon.jpg'));
const gamePath=resolve(web,'game.js');
const game=await readFile(gamePath,'utf8');
const cdn="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
if(!game.includes(cdn)) throw new Error('Three.js import not found; refusing to build an APK with a remote runtime dependency.');
await writeFile(gamePath,game.replace(cdn,'./three.module.js'),'utf8');
await copyFile(resolve(here,'node_modules/three/build/three.module.js'),resolve(web,'three.module.js'));
const bootPath=resolve(web,'boot.js');
const boot=await readFile(bootPath,'utf8');
if(!boot.includes("import('./game.js?v=20261203a')")) throw new Error('Unexpected game boot target.');
console.log('Android web bundle prepared: local index.html, boot.js, game.js and three.module.js.');
