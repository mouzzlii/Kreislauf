import assert from 'node:assert/strict';
import fs from 'node:fs';
import {angleDiff,buildGraph,resolveAnchor} from './real-linz-core.mjs';
import {buildBuildingIndex} from './real-linz-buildings.mjs';
import {prepareRealFixtures} from './real-linz-fixtures.mjs';
import {buildFreeCollisionWorld,createFreeRide,planClearGuide,PLAYER_RADIUS} from './real-linz-free-drive.mjs';
import {createGameElevation} from './real-linz-elevation.mjs';
import {normalizedStick,cameraRelativeIntent,advanceDirectionalRide,DIRECTION_LIMITS as L} from './real-linz-direction-drive.mjs';
const eps=1e-8,close=(a,b)=>assert(Math.abs(a-b)<eps,`${a} vs ${b}`);
const rect=(a,b,c,d)=>[[[a,b],[c,b],[c,d],[a,d]]];
const bounds={minX:-200,maxX:200,minZ:-200,maxZ:200};
const graph={bounds,chunks:new Map(),nodes:[]};
const build=new Map([['0,0',[{polygon:rect(-1,4,1,4.025),sourceId:'thin'}]]]);
const empty=buildFreeCollisionWorld(graph,new Map(),new Map(),null,null);
const wall=buildFreeCollisionWorld(graph,build,new Map(),null,null);
const ride=(heading=0,x=0,z=0)=>({position:{x,z},heading,speed:0,distance:0,reverseHold:0,reverse:false,goal:{x:190,z:190},totalSteps:0});
assert.deepEqual(normalizedStick(.02,.04),{x:0,y:0,magnitude:0});
close(normalizedStick(.3,.4).magnitude,(.5-L.stickDeadzone)/(1-L.stickDeadzone));
close(normalizedStick(20,20).magnitude,1);
close(Math.hypot(normalizedStick(20,20).x,normalizedStick(20,20).y),1);
const cases=[];
for(const camera of [0,.9,Math.PI/2,-1.7])for(let i=0;i<8;i++){
 const a=i*Math.PI/4,input={x:Math.sin(a),y:-Math.cos(a)},s=ride(angleDiff(camera+1.6,0));
 const intent=cameraRelativeIntent(input.x,input.y,camera);
 close(Math.abs(angleDiff(intent.heading,angleDiff(camera-a,0))),0);
 for(let n=0;n<125;n++)advanceDirectionalRide(s,empty,input,camera,.016);
 const d=Math.hypot(s.position.x,s.position.z),motionYaw=Math.atan2(s.position.x,s.position.z);
 assert(d>9&&Math.abs(angleDiff(motionYaw,intent.heading))<.10,{d,motionYaw,intent});
 close(Math.abs(angleDiff(s.heading,intent.heading)),0);
 assert(s.speed>=L.maxSpeed-.01,s.speed);
 const lastDistance=s.distance,lastHeading=s.heading;
 for(let n=0;n<20;n++)advanceDirectionalRide(s,empty,{x:0,y:0},camera,.016);
 assert.equal(s.speed,0);close(s.heading,lastHeading);assert(s.distance-lastDistance<1.2,s.distance-lastDistance);
 cases.push({camera,input,motionYaw,distance:d,stopDistance:s.distance-lastDistance});
}
const slow=ride();for(let n=0;n<125;n++)advanceDirectionalRide(slow,empty,{x:0,y:-.45},0,.016);
 close(slow.speed,L.maxSpeed*.45**L.responseExponent);assert(slow.speed<L.maxSpeed*.5);
const fast=ride(0);for(let n=0;n<50;n++)advanceDirectionalRide(fast,wall,{x:0,y:-1},0,.1);
assert.equal(fast.collision.type,'building');assert(fast.position.z<4-PLAYER_RADIUS+.001);assert.equal(fast.speed,0);
const before=fast.position.z;for(let n=0;n<50;n++)advanceDirectionalRide(fast,wall,{x:0,y:1},0,.016);
assert(fast.position.z<before-.5);assert(Math.abs(angleDiff(fast.heading,Math.PI))<.1);
console.log('Synthetic: radial normalization, all 8 directions × 4 camera yaws, full speed all directions, proportional precision, neutral braking, 180° escape, 2.5cm swept wall PASS');
const html=fs.readFileSync(process.argv[2]||'www/real-linz.html','utf8'),read=id=>JSON.parse(html.match(new RegExp('<script id="'+id+'" type="application/json">(.*?)</script>','s'))[1]);
const data=read('data'),g=buildGraph(data),b=buildBuildingIndex(g,read('buildings'),read('osmBuildings'),read('photoBuildings'),[],{freeDrive:true});
const fixtures=prepareRealFixtures(g,read('treeData'),read('fixtureData'),b.index,read('publicBoardsData'));
const w=buildFreeCollisionWorld(g,b.index,b.textureIndex,fixtures,read('water')),elev=createGameElevation(read('heightfield'),g),goals=['solarCity','Ebelsberg','Kleinmünchen','Hauptplatz','Urfahr'].map(n=>resolveAnchor(data,g,n));
const actual=[];for(let k=0;k<goals.length-1;k++){
 const ids=goals.slice(k),route=planClearGuide(g,w,ids);assert(route);const s=createFreeRide(g,w,route,ids[0]);
 const p={...s.position};
 for(let a=0;a<8;a++){
  const initial=s.distance,camera=s.heading;const i={x:Math.sin(a*Math.PI/4)*.7,y:-Math.cos(a*Math.PI/4)*.7};
  for(let n=0;n<50;n++){
   advanceDirectionalRide(s,w,i,camera,.016,(x,z)=>elev.blockedSlope(s.position,{x,z})?{type:'slope'}:null);
   assert.equal(w.collision(s.position.x,s.position.z),null);
  }
  for(let n=0;n<18;n++)advanceDirectionalRide(s,w,{x:0,y:0},camera,.016);
  assert.equal(s.speed,0);
  actual.push({start:ids[0],input:i,travelM:s.distance-initial,hit:s.collision?.type||null});
 }
 assert(s.distance>.1);
}
assert(actual.some(a=>a.travelM>1));
console.log(JSON.stringify({directionCases:cases.length,stopDistanceRange:[Math.min(...cases.map(x=>x.stopDistance)),Math.max(...cases.map(x=>x.stopDistance))],halfSpeed:slow.speed,thinWallStopZ:before,actualCityCases:actual.length,actualTotalTravel:actual.reduce((n,a)=>n+a.travelM,0),actual},null,2));
