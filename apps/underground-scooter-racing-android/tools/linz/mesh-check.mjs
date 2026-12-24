import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const raw=readFileSync(process.argv[2]||'solarcity-prototype.json');const data=JSON.parse(raw);assert.equal(data.sourceSha256,'6dcd7a6408a1442583a7892eab2ce76833875f22ea27b064859a3cf5a51c9aec');assert.equal(data.attributionUrl,'https://3d.linz.at/');assert.equal(data.license,'CC BY 4.0');assert.deepEqual(data.originEPSG31255,[76309.319,347127.651,248]);
let triangles=0,vertices=0;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
for(const [name,{positions,indices}] of Object.entries(data.groups)){
 assert.equal(positions.length%3,0);assert.equal(indices.length%3,0);assert.ok(positions.every(Number.isFinite));const n=positions.length/3;
 assert.ok(indices.every(i=>Number.isInteger(i)&&i>=0&&i<n));vertices+=n;triangles+=indices.length/3;
 for(let t=0;t<positions.length;t++){const a=t%3;lo[a]=Math.min(lo[a],positions[t]);hi[a]=Math.max(hi[a],positions[t]);}
 const point=i=>positions.slice(i*3,i*3+3);const sub=(a,b)=>a.map((v,k)=>v-b[k]);
 for(let i=0;i<indices.length;i+=3){const p=point(indices[i]),q=sub(point(indices[i+1]),p),r=sub(point(indices[i+2]),p);const cross=[q[1]*r[2]-q[2]*r[1],q[2]*r[0]-q[0]*r[2],q[0]*r[1]-q[1]*r[0]];assert.ok(Math.hypot(...cross)>1e-10,`degenerate triangle ${name}:${i/3}`)}
}
assert.equal(Object.keys(data.groups).length,4);assert.equal(vertices,17954);assert.equal(triangles,17715);assert.ok(gzipSync(raw).length<200000);console.log(JSON.stringify({triangles,vertices,localBounds:[lo,hi],jsonBytes:raw.length,gzipBytes:gzipSync(raw).length}));
