import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildGraph,resolveAnchor} from './real-linz-core.mjs';
import {createGameElevation} from './real-linz-elevation.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const readParts=n=>JSON.parse(gunzipSync(Buffer.concat(fs.readdirSync(path.join(here,'data',n)).filter(f=>/^part-\d{3}$/.test(f)).sort().map(f=>fs.readFileSync(path.join(here,'data',n,f))))));
const data=readParts('dgm10m'),graph=buildGraph(readParts('roads')),model=createGameElevation(data,graph);
assert(model.stats.fullCoverage);assert.equal(model.hf.cols*model.hf.rows,1142151);
const abs=new Float32Array(Buffer.from(data.grid.float32LEBase64,'base64').buffer.slice(0)); // independent bytes via DataView for accuracy
const bytes=Buffer.from(data.grid.float32LEBase64,'base64'),dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
let samples=0;for(let i=0;i<graph.nodes.length;i+=7){const n=graph.nodes[i],g=model.ground(n.x,n.z);assert(Number.isFinite(g));const qx=(n.x-data.grid.firstSampleX)/10,qz=(n.z-data.grid.firstSampleZ)/10,ix=Math.min(data.grid.cols-2,Math.floor(qx)),iz=Math.min(data.grid.rows-2,Math.floor(qz)),u=qx-ix,v=qz-iz,H=(a,b)=>dv.getFloat32((a+b*data.grid.cols)*4,true),A=H(ix,iz),B=H(ix+1,iz),C=H(ix,iz+1),D=H(ix+1,iz+1);
const expected=u+v<=1?A*(1-u-v)+B*u+C*v:D*(u+v-1)+C*(1-u)+B*(1-v);
assert(Math.abs(g+248-expected)<1e-8);samples++;}
let deckSamples=0;for(const e of graph.drawable.filter(e=>e.way.bridge)){for(let i=0;i<=10;i++){const t=i/10,x=e.a.x+(e.b.x-e.a.x)*t,z=e.a.z+(e.b.z-e.a.z)*t,y=model.deckY(e,x,z);assert(Number.isFinite(y));assert(y>=model.ground(x,z));deckSamples++}}
const anchors={};for(const name of ['solarCity','Ebelsberg','Kleinmünchen','Hauptplatz','Urfahr']){const i=resolveAnchor(graph.data,graph,name),n=graph.nodes[i];anchors[name]=model.ground(n.x,n.z)+248;}
assert(Math.max(...Object.values(anchors))-Math.min(...Object.values(anchors))>10);
assert(model.blockedSlope({x:-999999,z:0},{x:-999999,z:1}));
assert.equal(model.buildingBase([[[0,0],[1,1],[2,0]]],112),112);
console.log(JSON.stringify({samples,deckSamples,anchors,stats:model.stats},null,2));
