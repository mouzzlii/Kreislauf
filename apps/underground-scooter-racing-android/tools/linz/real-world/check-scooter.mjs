import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeDetailedScooter,SCOOTER_SIZE} from './real-linz-scooter.mjs';
const m=makeDetailedScooter(THREE),b=new THREE.Box3().setFromObject(m),s=b.getSize(new THREE.Vector3());
assert(Math.abs(b.min.y)<1e-6,'both tyres rest on local floor');
assert(s.x>.58&&s.x<.68,'overall body/handlebar width is near human scale');
assert(s.y>1.82&&s.y<1.96,'standing helmeted rider height incl deck');
assert(s.z>1.29&&s.z<1.36,'no oversized vehicle length');
assert.equal(SCOOTER_SIZE.wheelRadius*2,.254);
assert.equal(SCOOTER_SIZE.wheelbase,1.04);
assert(m.children.length<=18);
let count=0;
for(const mesh of m.children){
 assert(mesh.castShadow&&mesh.receiveShadow);
 assert(mesh.geometry.attributes.position.array.every(Number.isFinite));
 assert(mesh.geometry.attributes.normal.array.every(Number.isFinite));
 assert.equal(mesh.geometry.attributes.position.count,mesh.geometry.attributes.normal.count);
 count+=mesh.geometry.attributes.position.count/3;
}
assert(count<21000);assert.equal(count,m.userData.triangleCount);
console.log(JSON.stringify({passed:true,bounds:{min:b.min.toArray(),max:b.max.toArray(),size:s.toArray()},triangles:count,drawCalls:m.children.length},null,2));
