import fs from 'node:fs/promises';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const [dataFile,outputFile,...buildingFiles]=process.argv.slice(2);
if(!dataFile||!outputFile)throw Error('Usage: node build-real-linz.mjs graph.json output.html [citymodel-visual.json ...]');
const app=process.env.USR_APP_DIR||path.resolve(here,'../../..');
const esbuild=await import(pathToFileURL(path.resolve(app,'node_modules/esbuild/lib/main.js')).href);
const built=await esbuild.build({entryPoints:[path.resolve(here,'real-linz-game.mjs')],nodePaths:[path.resolve(app,'node_modules')],bundle:true,format:'iife',target:'es2020',minify:true,write:false,legalComments:'none'});
const json=s=>JSON.stringify(s).replace(/</g,'\\u003c');
async function readJson(f){
 const info=await fs.stat(f);
 if(info.isDirectory()){
  const names=(await fs.readdir(f)).filter(n=>/^part-\d{3}$/.test(n)).sort();
  if(!names.length||names.some((n,i)=>n!==`part-${String(i).padStart(3,'0')}`))throw Error('Missing road data part');
  return JSON.parse(gunzipSync(Buffer.concat(await Promise.all(names.map(n=>fs.readFile(path.join(f,n)))))).toString('utf8'));
 }
 const bytes=await fs.readFile(f);return JSON.parse((f.endsWith('.gz')?gunzipSync(bytes):bytes).toString('utf8'));
}
const graph=await readJson(dataFile),buildings=await Promise.all(buildingFiles.map(readJson));
const water=await readJson(path.resolve(here,'data/water/linz-water.json.gz'));
const sponsors=JSON.parse(await fs.readFile(path.resolve(here,'sponsor-manifest.json'),'utf8'));
let html=await fs.readFile(path.resolve(here,'real-linz.html'),'utf8');
html=html.replace('__LINZ_DATA__',()=>json(graph)).replace('__LINZ_BUILDINGS__',()=>json(buildings)).replace('__LINZ_WATER__',()=>json(water)).replace('__LINZ_SPONSORS__',()=>json(sponsors)).replace('__LINZ_BUNDLE__',()=>built.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
await fs.writeFile(outputFile,html);console.log(outputFile,Buffer.byteLength(html),buildings.length+' building tiles');
