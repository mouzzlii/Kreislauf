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
const water=await readJson(process.env.USR_WATER_FILE||path.resolve(here,'data/water/linz-water.json.gz'));
const osmBuildings=await readJson(process.env.USR_OSM_BUILDING_FILE||path.resolve(here,'data/osm-full-buildings'));
let photoBuildings=await readJson(process.env.USR_PHOTO_FILE||path.resolve(here,'data/phototextures'));
async function attachFootprints(data,file){if(!data||!file)return;const fp=await readJson(file);const byKey=new Map((fp.buildings||[]).map(b=>[b.tile+'|'+b.sourceId,b.footprints]));for(const b of data.buildings||[]){const footprint=byKey.get(b.tile+'|'+b.sourceId);if(footprint)b.footprints=footprint}}
await attachFootprints(photoBuildings,process.env.USR_PHOTO_FOOTPRINTS||path.resolve(here,'data/phototexture-footprints.json'));
if(photoBuildings){const extra=await readJson(process.env.USR_PHOTO_SUPPLEMENT||path.resolve(here,'data/phototexture-supplement'));await attachFootprints(extra,process.env.USR_PHOTO_SUPPLEMENT_FOOTPRINTS||path.resolve(here,'data/phototexture-supplement-footprints.json'));const offset=photoBuildings.atlases.length;photoBuildings={...photoBuildings,renderDatasets:[photoBuildings.source,extra.source],atlases:[...photoBuildings.atlases,...extra.atlases],buildings:[...photoBuildings.buildings,...extra.buildings.map(b=>({...b,meshes:b.meshes.map(m=>({...m,atlas:Number.isInteger(m.atlas)?m.atlas+offset:m.atlas}))}))]};}
for(const [file,footprints] of [[process.env.USR_PHOTO_EXTENSION||path.resolve(here,'data/phototexture-extension'),process.env.USR_PHOTO_EXTENSION_FOOTPRINTS||path.resolve(here,'data/phototexture-extension-footprints.json')],[process.env.USR_PHOTO_LANDSTRASSE||path.resolve(here,'data/phototexture-landstrasse'),process.env.USR_PHOTO_LANDSTRASSE_FOOTPRINTS||path.resolve(here,'data/phototexture-landstrasse-footprints.json')],[process.env.USR_PHOTO_MONUMENT||path.resolve(here,'data/phototexture-monument'),process.env.USR_PHOTO_MONUMENT_FOOTPRINTS||path.resolve(here,'data/phototexture-monument-footprints.json')]]){
 if(photoBuildings&&file){const extra=await readJson(file);await attachFootprints(extra,footprints);const offset=photoBuildings.atlases.length;photoBuildings={...photoBuildings,renderDatasets:[...(photoBuildings.renderDatasets||[photoBuildings.source]),extra.source],atlases:[...photoBuildings.atlases,...extra.atlases],buildings:[...photoBuildings.buildings,...extra.buildings.map(b=>({...b,meshes:b.meshes.map(m=>({...m,atlas:Number.isInteger(m.atlas)?m.atlas+offset:m.atlas}))}))]};}
}
const groundPath=process.env.USR_GROUND_MANIFEST||path.resolve(here,'data/ortho/ortho-manifest.json');
const overviewPath=process.env.USR_OVERVIEW_MANIFEST||path.resolve(here,'data/ortho/overview-manifest.json');
const ground=await readJson(groundPath);
async function readAsset(f){if(await fs.access(f).then(()=>true,()=>false))return fs.readFile(f);const dir=f+'.parts',names=(await fs.readdir(dir)).filter(n=>/^part-\d{3}$/.test(n)).sort();if(!names.length||names.some((n,i)=>n!==`part-${String(i).padStart(3,'0')}`))throw Error('Missing image data part: '+f);return Buffer.concat(await Promise.all(names.map(n=>fs.readFile(path.join(dir,n)))));}
if(ground){
 {const x=await readJson(overviewPath),o=x.overview||x.tiles?.[0]||x;ground.overview={...o,role:'overview'};}
 for(const tile of [...(ground.overview?[ground.overview]:[]),...(ground.tiles||[])]){const bytes=await readAsset(path.resolve(path.dirname(tile.role==='overview'?overviewPath:groundPath),tile.file));tile.dataUrl='data:image/jpeg;base64,'+bytes.toString('base64')}
}
const pbr={};
for(const file of ['asphalt.jpg','paving-diff.jpg','paving-normal.jpg','paving-rough.jpg','wall-diff.jpg','wall-normal.jpg','wall-rough.jpg','roof-diff.jpg','roof-normal.jpg','roof-rough.jpg']) pbr[file]='data:image/jpeg;base64,'+(await fs.readFile(path.resolve(app,'source/materials',file))).toString('base64');
const trees=await readJson(process.env.USR_TREE_FILE||path.resolve(here,'data/trees'));
const fixtureSource=await readJson(process.env.USR_FIXTURE_FILE||path.resolve(here,'data/fixtures-osm'));
// Exact positional rendering projection; full independent ODbL source is archived separately.
const fixtures=fixtureSource?{version:fixtureSource.version,origin:fixtureSource.origin,bounds:fixtureSource.bounds,source:fixtureSource.source,stats:fixtureSource.stats,points:fixtureSource.points.map(p=>({osmNodeId:p.osmNodeId,kind:p.kind,x:p.x,z:p.z,locationRole:p.locationRole,bearingDegrees:p.bearingDegrees,bearingMeaning:p.bearingMeaning,widthMeters:p.widthMeters,heightMeters:p.heightMeters,tags:Object.fromEntries(Object.entries(p.tags||{}).filter(([k])=>['name','traffic_sign','traffic_sign:forward','traffic_sign:backward','traffic_sign:direction','traffic_sign:id','maxspeed','maxspeed:forward','maxspeed:backward','direction','highway','advertising','material','lit','colour','amenity','tourism','information','operator','clock','direction','bench','backrest','shelter'].includes(k)))}))}:null;
const publicBoards=await readJson(process.env.USR_PUBLIC_BOARD_FILE||path.resolve(here,'data/linz-public-plakatflaechen.json'));
const streetPhotos=await readJson(process.env.USR_STREET_PHOTO_FILE||path.resolve(here,'data/streetphotos'));
const treeTextures={};const treeAssetDir=process.env.USR_TREE_ASSET_DIR||path.resolve(here,'data/tree-assets');{for(const f of ['bark-platanus.jpg','broadleaf-card.png','conifer-card.png'])treeTextures[f]='data:image/'+(f.endsWith('.png')?'png':'jpeg')+';base64,'+(await readAsset(path.resolve(treeAssetDir,f))).toString('base64')}
const visualAssetDir=process.env.USR_VISUAL_ASSET_DIR||path.resolve(here,'data/visual-assets');{for(const f of ['sky-photo.jpg','grass-detail.jpg','clean-plaster.jpg','clean-plaster-normal.jpg','road-clean.jpg','road-clean-normal.jpg','road-clean-rough.jpg','sett-diff.jpg','sett-normal.jpg','sett-rough.jpg','sett-ao.jpg'])pbr[f]='data:image/jpeg;base64,'+(await readAsset(path.resolve(visualAssetDir,f))).toString('base64')}
const bridgeOutlines=await readJson(process.env.USR_BRIDGE_OUTLINES||path.resolve(here,'data/bridge-outlines/linz-bridge-outlines.json.gz'));
const heightfield=await readJson(process.env.USR_DGM_FILE||path.resolve(here,'data/dgm10m'));
const streetSurfaces=await readJson(process.env.USR_STREET_SURFACE_FILE||path.resolve(here,'data/street-surfaces-plus-widths'));
const sponsors=JSON.parse(await fs.readFile(path.resolve(here,'sponsor-manifest.json'),'utf8'));
let html=await fs.readFile(path.resolve(here,'real-linz.html'),'utf8');
html=html.replace('__LINZ_DATA__',()=>json(graph)).replace('__LINZ_BUILDINGS__',()=>json(buildings)).replace('__LINZ_OSM_BUILDINGS__',()=>json(osmBuildings)).replace('__LINZ_PHOTO_BUILDINGS__',()=>json(photoBuildings)).replace('__LINZ_GROUND__',()=>json(ground)).replace('__LINZ_PBR__',()=>json(pbr)).replace('__LINZ_TREES__',()=>json(trees)).replace('__LINZ_FIXTURES__',()=>json(fixtures)).replace('__LINZ_PUBLIC_BOARDS__',()=>json(publicBoards)).replace('__LINZ_STREET_PHOTOS__',()=>json(streetPhotos)).replace('__LINZ_TREE_TEXTURES__',()=>json(treeTextures)).replace('__LINZ_BRIDGE_OUTLINES__',()=>json(bridgeOutlines)).replace('__LINZ_WATER__',()=>json(water)).replace('__LINZ_HEIGHTFIELD__',()=>json(heightfield)).replace('__LINZ_STREET_SURFACES__',()=>json(streetSurfaces)).replace('__LINZ_SPONSORS__',()=>json(sponsors)).replace('__LINZ_BUNDLE__',()=>built.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
await fs.writeFile(outputFile,html);console.log(outputFile,Buffer.byteLength(html),buildings.length+' building tiles');
