import fs from 'node:fs';import assert from 'node:assert/strict';import {buildGraph,routeThrough,resolveAnchor,nearestNode,edgeAllowed,CHUNK,createRide,tickRide} from './real-linz-core.mjs';import {buildBuildingIndex} from './real-linz-buildings.mjs';import {prepareRealFixtures} from './real-linz-fixtures.mjs';import {buildFreeCollisionWorld,createFreeRide,advanceFreeRide,planClearGuide,circleHitsPolygon,PLAYER_RADIUS,MAX_FORWARD} from './real-linz-free-drive.mjs';
const rect=(a,b,c,d)=>[[[a,b],[c,b],[c,d],[a,d]]];
// Geometry and independent continuous steering, high-speed swept collision, reverse and yaw.
assert.equal(circleHitsPolygon(0,0,.4,rect(-1,-1,1,1)),true);
assert.equal(circleHitsPolygon(1.3,0,.4,rect(-1,-1,1,1)),true);
assert.equal(circleHitsPolygon(1.5,0,.4,rect(-1,-1,1,1)),false);
const withHole=[rect(-3,-3,3,3)[0],rect(-1,-1,1,1)[0]];
assert.equal(circleHitsPolygon(0,0,.4,withHole),false);
assert.equal(circleHitsPolygon(.8,0,.4,withHole),true);
const syntheticGraph={bounds:{minX:-200,maxX:200,minZ:-200,maxZ:200},chunks:new Map(),nodes:[]};
const build=new Map([['0,0',[{polygon:rect(-1,4,1,4.05),sourceId:'thin'}]]]),fixtures={trees:new Map([['0,0',[{x:-3,z:8,radius:.4,id:'tree'}]]]),fixtures:new Map([['0,0',[{x:5,z:8,kind:'bench',width:1.7,id:'bench'}]]])};
const world=buildFreeCollisionWorld(syntheticGraph,build,new Map(),fixtures,{areas:[{id:'river',polygons:[{outer:{points:rect(-100,20,100,30)[0]}}]}]});
const sim=(x,z,heading,speed)=>({position:{x,z},heading,speed,distance:0,reverseHold:0,reverse:false,goal:{x:190,z:190},totalSteps:0});
let rider=sim(0,0,0,MAX_FORWARD);for(let i=0;i<20;i++)advanceFreeRide(rider,world,{throttle:1,brake:0,steer:0},.13);
assert.equal(rider.collision?.type,'building');assert.ok(rider.position.z<4-PLAYER_RADIUS+.001);
let reverseBefore=rider.position.z,heading=rider.heading;for(let i=0;i<100;i++)advanceFreeRide(rider,world,{throttle:0,brake:1,steer:0},.016);
assert.ok(rider.speed<0&&rider.position.z<reverseBefore-.25);assert.equal(rider.heading,heading);
rider=sim(-50,-50,0,0);for(let i=0;i<100;i++)advanceFreeRide(rider,world,{throttle:1,brake:0,steer:.6},.016);assert.ok(rider.position.x< -51&&rider.position.z> -49);assert.ok(Math.abs(rider.heading)>.4&&rider.distance>2);
const second=sim(-50,-50,0,0);for(let i=0;i<100;i++)advanceFreeRide(second,world,{throttle:1,brake:0,steer:-.6},.016);assert.ok(second.position.x> -49&&second.position.z> -49);assert.ok(second.heading>.4);
assert.equal(world.collision(-3,8)?.type,'tree');assert.equal(world.collision(5.78,8)?.type,'fixture');assert.equal(world.collision(0,25)?.type,'water');assert.equal(world.collision(199.9,0)?.type,'boundary');
const bridgeA={x:0,z:19},bridgeB={x:0,z:31};const e={id:1,a:bridgeA,b:bridgeB,length:12,width:3,playable:true,tram:false,way:{bridge:true,kind:'path'}};syntheticGraph.chunks.set('0,0',[e]);
assert.equal(world.collision(0,25),null);assert.equal(world.collision(2,25)?.type,'water');e.playable=false;assert.equal(world.collision(0,25)?.type,'water');
console.log('Synthetic: continuous left/right, braking and reverse, thin swept wall, hole, measured trunk, fixture, boundaries and bridge-only water clearance PASS');
const html=fs.readFileSync(process.argv[2]||'Linz-Freeplay-Preview8-initial.html','utf8');const read=id=>JSON.parse(html.match(new RegExp('<script id="'+id+'" type="application/json">(.*?)</script>','s'))[1]);const data=read('data'),g=buildGraph(data),photo=read('photoBuildings');const aec=photo.buildings.find(b=>b.sourceId==='AEC');const aecNode=nearestNode(g,...aec.centerXZ,(n,i)=>n.edges.some(e=>edgeAllowed(e,i))).index;
const land=photo.buildings.find(b=>b.sourceId==='g_8.30_330_0');const landNode=land?nearestNode(g,...land.centerXZ,(n,i)=>n.edges.some(e=>edgeAllowed(e,i))).index:null;const sets=[['solarCity','Ebelsberg','Kleinmünchen','Hauptplatz','Urfahr'].map(n=>resolveAnchor(data,g,n)),[resolveAnchor(data,g,'Hauptplatz'),resolveAnchor(data,g,'Urfahr')],[resolveAnchor(data,g,'Urfahr'),resolveAnchor(data,g,'Hauptplatz')],[aecNode,resolveAnchor(data,g,'Hauptplatz')]];if(landNode!==null)sets.push([landNode,resolveAnchor(data,g,'Hauptplatz')]);
console.time('actual index');const b=buildBuildingIndex(g,read('buildings'),read('osmBuildings'),photo,sets,{freeDrive:true}),f=prepareRealFixtures(g,read('treeData'),read('fixtureData'),b.index,read('publicBoardsData')),w=buildFreeCollisionWorld(g,b.index,b.textureIndex,f,read('water'));console.timeEnd('actual index');
assert.equal(b.stats.osmSourceRecords,53956);assert.ok(b.stats.osm>50000);assert.ok(w.stats.buildings>59000);assert.ok(w.stats.treeTrunks>25000);assert.ok(w.stats.photoSilhouettes>0);assert.ok(w.stats.waterPolygons>200);
const results=[];for(const ids of sets){const r=planClearGuide(g,w,ids),p=createFreeRide(g,w,r,ids[0]);assert.equal(w.collision(p.position.x,p.position.z),null);const spawn={...p.spawn};const initialHeading=p.heading;
 let last={...p.position},moved=0;for(let i=0;i<150;i++){advanceFreeRide(p,w,{throttle:1,brake:0,steer:i<60?0:.45},.016);assert.equal(w.collision(p.position.x,p.position.z),null);moved+=Math.hypot(p.position.x-last.x,p.position.z-last.z);last={...p.position}}
 assert.ok(moved>.1);assert.ok(Math.abs(p.heading-initialHeading)>.1);
 results.push({start:ids[0],goal:ids.at(-1),routeDistance:r.distance,gpsPhysicalConflicts:r.physicalConflictCount,gpsRerouted:r.rerouted,spawnOffsetM:spawn.offset,moveM:moved,yawDelta:p.heading-initialHeading,collision:p.collision?.type||null})
}
const r=routeThrough(g,sets[0]);const blocked=[];for(const e of r.edges){for(let d=0;d<=e.length;d+=.75){const t=d/e.length,x=e.a.x+(e.b.x-e.a.x)*t,z=e.a.z+(e.b.z-e.a.z)*t,c=w.collision(x,z);if(c){blocked.push({id:e.id,type:c.type,way:e.way.name});break}}}
console.log(JSON.stringify({buildingStats:b.stats,collisionStats:w.stats,fixtureRendered:f.stats.fixtureRendered,treeRendered:f.stats.treeRendered,realStarts:results,gpsSourceEdges:r.edges.length,gpsEdgesWithPhysicalConflict:blocked.length,gpsConflicts:blocked.slice(0,20)},null,2));
