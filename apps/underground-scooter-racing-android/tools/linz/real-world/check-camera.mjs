import assert from 'node:assert/strict';
import {cameraBuildingHit,cameraClearDistance,cameraResetHeading,cameraPositionSafe} from './real-linz-camera.mjs';
import {buildFreeCollisionWorld} from './real-linz-free-drive.mjs';
const world=buildFreeCollisionWorld({bounds:{minX:-100,maxX:100,minZ:-100,maxZ:100}},new Map([['0,0',[{polygon:[[[1,-2],[1.025,-2],[1.025,2],[1,2]]],sourceId:'thin'}]]]),new Map(),{trees:new Map([['0,0',[{x:.3,z:.2,radius:.1,id:'tree'}]]])},null);
const origin={x:0,z:0};
assert.equal(cameraBuildingHit(world,.3,.2),null); // tree is not a building
assert.equal(cameraBuildingHit(world,1,0)?.id,'thin');
const d=cameraClearDistance(world,origin,1,0,8.5);
assert.ok(d>.65&&d<.76,d);
assert(!cameraPositionSafe(world,origin,2,0)); // clear endpoint behind wall is still forbidden
assert(cameraPositionSafe(world,origin,d,0));
assert(cameraPositionSafe(world,origin,0,8.5));
const start=cameraResetHeading(world,origin,-Math.PI/2,8.5);
assert(Math.abs(start+Math.PI/2)>.1);
assert(cameraClearDistance(world,origin,-Math.sin(start),-Math.cos(start),8.5)>3.2);
assert.equal(cameraResetHeading(world,origin,0,8.5),0);
const tight={x:.58,z:0};
const nearD=cameraClearDistance(world,tight,1,0,8.5);
assert(nearD>0&&nearD<.16,nearD); // old forced .65 camera would be beyond wall
assert(cameraPositionSafe(world,tight,tight.x+nearD,0));
console.log(JSON.stringify({thinWallDistance:d,veryCloseWallDistance:nearD,selectedResetYaw:start},null,2));
