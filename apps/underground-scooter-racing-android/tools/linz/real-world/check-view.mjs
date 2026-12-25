import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeDetailedScooter} from './real-linz-scooter.mjs';
import {viewFov,rotateView,firstEye,firstPersonPose,cameraLookDirection,EYE_HEIGHT,EYE_FORWARD,limitViewPitch} from './real-linz-view.mjs';
const world={solid:{candidates:()=>[]}},elevation={at:(x,z)=>12+x*.13};
const p={x:4,z:9},gy=elevation.at(p.x,p.z);
for(let i=0;i<360;i+=3){
 const a=i*Math.PI/180,eye=firstEye(world,elevation,p,a,gy);
 assert(Math.abs(Math.hypot(eye.x-p.x,eye.z-p.z)-Math.abs(EYE_FORWARD))<1e-8);
 assert(eye.y>=gy+EYE_HEIGHT-.000001&&eye.y<gy+EYE_HEIGHT+.02);
 for(const pitch of [-.7,-.2,0,.19,.8,1.05]){
  const dir=cameraLookDirection(a,pitch);
  assert(Math.abs(Math.hypot(dir.x,dir.y,dir.z)-1)<1e-12);
  const c=new THREE.PerspectiveCamera(63,1,.07,1000);
  firstPersonPose(c,world,elevation,p,a,gy,a,pitch);
  const v=c.getWorldDirection(new THREE.Vector3());
  assert(Math.abs(v.x-dir.x)+Math.abs(v.y-dir.y)+Math.abs(v.z-dir.z)<1e-8);
 }
}
assert.equal(viewFov('third',2),63);assert.equal(viewFov('first',.45),91);
assert(viewFov('first',16/9)>=57&&viewFov('first',16/9)<65);
assert.equal(limitViewPitch(-2,'first'),-.7);
assert.equal(limitViewPitch(-2,'third'),.04);
let state={cameraHeading:.7,lookYaw:0,lookPitch:.19};
for(let i=0;i<360;i++){
 state=rotateView(state,i*Math.PI/180,'direction','first',{dt:.016});
 assert(Math.abs(state.cameraHeading-.7)<1e-10);
}
state=rotateView(state,1,'direction','first',{yaw:.4,dt:.016});assert(Math.abs(state.cameraHeading-1.1)<1e-10);
const full=makeDetailedScooter(THREE),cockpit=makeDetailedScooter(THREE,{cockpitOnly:true});
assert(new THREE.Box3().setFromObject(cockpit).max.y<EYE_HEIGHT-.10);
assert(!cockpit.children.some(m=>/helmet|skin/.test(m.material.name)));
assert(cockpit.userData.triangleCount<full.userData.triangleCount*.8);
assert(cockpit.children.length<full.children.length);
console.log('PASS',JSON.stringify({cameraRays:120*6,independentHeadingFrames:360,metricEyeHeight:EYE_HEIGHT,firstPersonFovPortrait:viewFov('first',.45),firstPersonFovLandscape:viewFov('first',16/9),cockpitTriangles:cockpit.userData.triangleCount,cockpitMaterials:cockpit.children.length}));
