import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {buildGraph,routeThrough,resolveAnchor,nearestNode,edgeAllowed,createRide,tickRide} from './real-linz-core.mjs';
import {buildBuildingIndex} from './real-linz-buildings.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const html=fs.readFileSync(process.argv[2]||path.resolve(here,'../../../../../public/underground-scooter-racing/real-linz.html'),'utf8');
const get=id=>{const open='<script id="'+id+'" type="application/json">',i=html.indexOf(open);assert.ok(i>=0,id);return JSON.parse(html.slice(i+open.length,html.indexOf('</script>',i)));};
const data=get('data'),buildings=get('buildings'),osm=get('osmBuildings'),photo=get('photoBuildings'),ground=get('groundData'),g=buildGraph(data);
const hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(buildings.length,13);assert.equal(new Set(buildings.flatMap(x=>x.buildings.map(b=>b.sourceId))).size,5107);
assert.equal(osm.buildings.length,53956);assert.equal(osm.license,'ODbL 1.0');assert.equal(photo.buildings.length,39);assert.equal(photo.atlases.length,14);
for(const a of photo.atlases){const b=Buffer.from(a.dataUrl.split(',')[1],'base64');assert.equal(hash(b),a.sha256);assert.equal(b.length,a.bytes);}
assert.equal(ground.tiles.length,13);assert.ok(ground.overview);for(const t of [...ground.tiles,ground.overview]){assert.ok(t.dataUrl.startsWith('data:image/jpeg;base64,'));const b=Buffer.from(t.dataUrl.split(',')[1],'base64');const expected=t.sha256||t.outputSha256||t.output?.sha256; if(expected)assert.equal(hash(b),expected);}
const aec=photo.buildings.find(b=>b.sourceId==='AEC');assert.ok(aec);
const anchor=n=>n==='Ars Electronica Center'?nearestNode(g,aec.centerXZ[0],aec.centerXZ[1],(node,i)=>node.edges.some(e=>edgeAllowed(e,i))).index:resolveAnchor(data,g,n);
const routes=[['solarCity','Ebelsberg','Kleinmünchen','Hauptplatz','Urfahr'],['Hauptplatz','Urfahr'],['Urfahr','Hauptplatz'],['Ars Electronica Center','Hauptplatz']].map(names=>names.map(anchor));
const idx=buildBuildingIndex(g,buildings,osm,photo,routes,{freeDrive:true});assert.equal(idx.stats.textured,39);assert.equal(idx.stats.texturedOmitted,0);assert.equal(idx.stats.closedForPhoto,0);assert.ok(idx.stats.texturedRenderedIds.includes('AEC'));const bridge=get('bridgeOutlines');assert.equal(bridge.areas?.length||bridge.polygons?.length||bridge.bridges?.length,62);
for(const anchors of routes){const route=routeThrough(g,anchors);assert.ok(route);const ride=createRide(g,anchors[0],route);for(let i=0;i<20000&&!ride.completed;i++)tickRide(g,ride,{throttle:1,brake:0,steer:0},.1);assert.equal(ride.completed,true);assert.equal(ride.to,anchors.at(-1));assert.ok(Math.abs(ride.distance-route.distance)<.2);console.log('Route PASS',route.distance,route.edges.length);}
console.log('CITYVIEW PASS',idx.stats,'39 photo buildings, 14 verified atlas JPEGs, 14 air imagery assets; four source graph routes');
