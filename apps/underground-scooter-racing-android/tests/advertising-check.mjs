import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
// Run from the app directory after npm install. The actual Three geometry is executed;
// only Canvas 2D text drawing and asynchronous image I/O are stubbed (no network needed).
const source=resolve(process.argv[2]||'source');
const threePath=resolve(process.argv[3]||'node_modules/three/build/three.module.js');
const Real=await import(pathToFileURL(threePath));
const drawn=[];
globalThis.document={createElement(type){assert.equal(type,'canvas');return {width:0,height:0,getContext(){return {fillRect(){},strokeRect(){},fillText(text){drawn.push(text)}}}}}};
const THREE={...Real,TextureLoader:class {load(){} }};
const {buildCityWorld}=await import(pathToFileURL(resolve(source,'city-world.js')));
const world=JSON.parse(readFileSync(resolve(source,'world.json'),'utf8'));
const without={...world,advertisingSlots:[]};
const city=buildCityWorld(THREE,world),base=buildCityWorld(THREE,without);
const slots=city.advertisingSlots;
assert.equal(slots.length,12);assert.equal(new Set(slots.map(s=>s.id)).size,12);assert.equal(new Set(slots.map(s=>s.buildingIndex)).size,12);
assert.equal(new Set(slots.map(s=>s.districtId)).size,5,'advertising inventory covers every configured district');
assert.deepEqual(city.colliders,base.colliders,'ads must not modify collision topology');
assert.equal(city.locations.length,base.locations.length);assert.equal(city.traffic.length,base.traffic.length);assert.equal(city.repairParts.length,base.repairParts.length);assert.equal(city.stuntZones.length,base.stuntZones.length);
const batches=city.group.children.filter(x=>x.name.startsWith('Linz_Ad_Facade_'));
assert.equal(batches.length,3);assert.equal(batches.reduce((n,x)=>n+x.count,0),12);
assert.equal(batches.reduce((n,x)=>n+x.count*x.geometry.index.count/3,0),24,'12 plane signs add only 24 triangles');
assert.equal(new Set(batches.map(x=>x.material.map)).size,3,'shared format textures');
assert.equal(drawn.filter(x=>x==='WERBEFLÄCHE').length,3);assert.equal(drawn.filter(x=>x==='DOUBLEYOU').length,3);
const normal={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]},buildings=[];
let idx=0;for(let bx=-2;bx<=1;bx++)for(let bz=-2;bz<=1;bz++)for(const ox of [-13.5,13.5])for(const oz of [-13.5,13.5]){buildings.push({x:(bx+.5)*world.roadSpacing+ox,z:(bz+.5)*world.roadSpacing+oz,w:13+(idx*7)%4,d:13+(idx*5)%4,index:idx++})}
for(const slot of slots){
 assert.ok(slot.status==='available');assert.ok(slot.y-slot.height/2>=6.1-1e-8,'air clearance');
 const b=buildings[slot.buildingIndex];assert.ok(!world.locations.some(l=>l.buildingIndex===slot.buildingIndex),'never obstruct an accessible building');
 const [nx,nz]=normal[slot.side],half=nx?b.w/2:b.d/2;
 assert.ok(Math.abs((slot.x-b.x)*nx+(slot.z-b.z)*nz-half-.38)<1e-8,'exact facade mounting');
 assert.ok(slot.width<=(nx?b.d:b.w)-1,'panel stays inside facade span');
 const street=nx?Math.round(b.x/world.roadSpacing)*world.roadSpacing:Math.round(b.z/world.roadSpacing)*world.roadSpacing;
 assert.ok(Math.abs((nx?slot.x:slot.z)-street)>world.roadWidth/2,'panel never projects into road');
 const batch=batches.find(m=>m.name.endsWith('_'+slot.format)),i=batch.userData.adSlotIds.indexOf(slot.id);assert.ok(i>=0);
 const matrix=new Real.Matrix4(),p=new Real.Vector3(),q=new Real.Quaternion(),sc=new Real.Vector3();batch.getMatrixAt(i,matrix);matrix.decompose(p,q,sc);
 assert.ok(p.distanceTo(new Real.Vector3(slot.x,slot.y,slot.z))<1e-5,'actual Three matrix position');
 const outward=new Real.Vector3(0,0,1).applyQuaternion(q);
 assert.ok(outward.distanceTo(new Real.Vector3(nx,0,nz))<1e-5,'front side faces road');
 assert.ok(Math.abs(sc.x-slot.width)<1e-5&&Math.abs(sc.y-slot.height)<1e-5);
 const aabb=new Real.Box3().setFromBufferAttribute(batch.geometry.getAttribute('position')).applyMatrix4(matrix);
 assert.ok(aabb.min.y>=6.1-1e-5);
 for(const c of buildings){if(c.index===b.index)continue;assert.ok(aabb.max.x<=c.x-c.w/2||aabb.min.x>=c.x+c.w/2||aabb.max.z<=c.z-c.d/2||aabb.min.z>=c.z+c.d/2,'no sign/other-building intersection');}
}
const bad=buildCityWorld(THREE,{...world,advertisingSlots:[...world.advertisingSlots,{...world.advertisingSlots[0],id:'linz-ad-duplicate'}, {id:'linz-ad-invalid',buildingIndex:9,side:'north',format:'wide'}, {id:'linz-ad-invalid-side',buildingIndex:1,side:'__proto__',format:'wide'}, {id:'linz-ad-invalid-format',buildingIndex:3,side:'north',format:'__proto__'}]});
assert.equal(bad.advertisingSlots.length,12,'malformed/duplicate/accessible-building slots rejected');
console.log('PASS: 12 passive facade ad spaces in 5 districts, 3 instanced batches, 24 triangles, 3 shared local textures, all matrices/clearances/road-facing verified, collision topology and gameplay object counts identical. No remote requests made.');
