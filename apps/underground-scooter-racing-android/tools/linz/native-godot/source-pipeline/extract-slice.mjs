import fs from 'node:fs';import path from 'node:path';import {gunzipSync} from 'node:zlib';import {pathToFileURL} from 'node:url';
const src=process.argv[2];if(!src)throw Error('pass real-world directory');
const read=f=>{const p=path.join(src,'data',f);return JSON.parse(gunzipSync(fs.statSync(p).isDirectory()?Buffer.concat(fs.readdirSync(p).filter(n=>/^part-\d{3}$/.test(n)).sort().map(n=>fs.readFileSync(path.join(p,n)))):fs.readFileSync(p)))};
const {buildGraph}=await import(pathToFileURL(path.resolve(src,'real-linz-core.mjs')));
const {buildBuildingIndex}=await import(pathToFileURL(path.resolve(src,'real-linz-buildings.mjs')));
const graph=buildGraph(read('roads')),osm=read('osm-full-buildings'),official=fs.readdirSync(path.join(src,'data/buildings')).filter(f=>f.endsWith('.gz')).map(f=>read('buildings/'+f));
const packs=['phototextures','phototexture-supplement','phototexture-extension','phototexture-landstrasse','phototexture-monument'];
const photo={atlases:[],buildings:[]};for(const name of packs){const q=read(name),fp=JSON.parse(fs.readFileSync(path.join(src,'data',name==='phototextures'?'phototexture-footprints.json':name+'-footprints.json')));const byKey=new Map(fp.buildings.map(b=>[b.tile+'|'+b.sourceId,b.footprints]));for(const b of q.buildings){b.footprints=byKey.get(b.tile+'|'+b.sourceId);for(const m of b.meshes)if(Number.isInteger(m.atlas))m.atlas+=photo.atlases.length;photo.buildings.push(b)}photo.atlases.push(...q.atlases)}
const bounds={minX:-5750,maxX:-5350,minZ:-5480,maxZ:-5080},origin=[-5550,0,-5280];
const center=(x,z)=>x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ;
const {index,textureIndex}=buildBuildingIndex(graph,official,osm,photo,[],{freeDrive:true});
const buildings=[...index.values()].flat().filter(b=>b.polygon[0].some(p=>center(...p)));
const textured=[...textureIndex.values()].flat().filter(b=>center(...b.centerXZ));
const dgm=read('dgm10m'),data={bounds,origin,spawn:[-5550.183,-5285.928],buildings,textured,dgm:{...dgm},atlases:photo.atlases,surfaces:read('street-surfaces-plus-widths')};
fs.writeFileSync('slice-source.json',JSON.stringify(data));console.log(JSON.stringify({buildings:buildings.length,textured:textured.length,bounds}));
