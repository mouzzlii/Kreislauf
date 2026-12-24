/** Continuous scooter motion over the flat, measured-coordinate city preview.
 * Route graph is only a navigation guide. Collision geometry derives from the
 * visible footprint datasets, actual tree trunks and mapped schematic props.
 */
import {CHUNK,clamp,projectSegment,angleDiff,routeThrough} from './real-linz-core.mjs';
export const PLAYER_RADIUS=.43;
export const MAX_FORWARD=13.89,MAX_REVERSE=4.0;
const GRID=64;
function finite(v){return typeof v==='number'&&Number.isFinite(v)}
function boxRing(ring){
 if(!Array.isArray(ring)||ring.length<3||!ring.every(p=>finite(p?.[0])&&finite(p?.[1])))return null;
 let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
 for(const [x,z] of ring){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)}
 return {minX,minZ,maxX,maxZ};
}
function pointInRing(x,z,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside}
 return inside;
}
function segDist2(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz,t=den?clamp(((x-a[0])*dx+(z-a[1])*dz)/den,0,1):0;
 return (x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2;
}
export function circleHitsPolygon(x,z,r,polygon){
 if(!polygon?.[0])return false;
 const outer=polygon[0],inside=pointInRing(x,z,outer),inHole=inside&&polygon.slice(1).some(h=>pointInRing(x,z,h));
 if(inside&&!inHole)return true;
 const r2=r*r;
 for(const ring of polygon)for(let i=0;i<ring.length;i++)if(segDist2(x,z,ring[i],ring[(i+1)%ring.length])<r2)return true;
 return false;
}
function cellKey(ix,iz){return ix+','+iz}
function makeSpatial(grid=GRID){
 const buckets=new Map(),big=[];let total=0;
 function add(obj){
  const b=obj.box;if(!b)return;
  const x0=Math.floor(b.minX/grid),x1=Math.floor(b.maxX/grid),z0=Math.floor(b.minZ/grid),z1=Math.floor(b.maxZ/grid);
  if((x1-x0+1)*(z1-z0+1)>240){big.push(obj);total++;return;}
  for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){const k=cellKey(ix,iz);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(obj)}
  total++;
 }
 function candidates(x,z,r){
  const seen=new Set(big);
  for(let ix=Math.floor((x-r)/grid);ix<=Math.floor((x+r)/grid);ix++)for(let iz=Math.floor((z-r)/grid);iz<=Math.floor((z+r)/grid);iz++)for(const p of buckets.get(cellKey(ix,iz))||[])seen.add(p);
  return seen;
 }
 return {add,candidates,buckets,big,get total(){return total}};
}
function nearbyBridge(graph,x,z,r){
 const margin=20,seen=new Set();
 for(let ix=Math.floor((x-margin)/CHUNK);ix<=Math.floor((x+margin)/CHUNK);ix++)for(let iz=Math.floor((z-margin)/CHUNK);iz<=Math.floor((z+margin)/CHUNK);iz++)for(const e of graph.chunks.get(ix+','+iz)||[]){
  if(seen.has(e.id))continue;seen.add(e.id);
  if(!e.playable||!e.way.bridge||e.tram||e.way.tunnel||!(e.way.kind==='road'||e.way.kind==='path'))continue;
  const half=Math.max(0,e.width/2-r-.15),p=projectSegment(e,x,z);
  if(p.d<=half)return true;
 }
 return false;
}
function fixtureRadius(f){
 const kind=f.kind,w=f.width||0;
 // Approximate solid base of the matching visible schematic prop, not an asserted real width.
 if(kind==='board')return Math.max(.18,Math.hypot(Math.min(w||3,16)*.5,.065));
 if(kind==='public-noticeboard')return Math.hypot(.63,.05);
 if(kind==='bench')return Math.hypot((w||1.7)*.5,.25);
 if(kind==='shelter')return Math.hypot((w||2.1)*.5,.5);
 if(['column','totem','poster-box'].includes(kind))return Math.max(.22,(w||.75)*.5);
 if(kind==='fountain')return .32;
 if(kind==='bicycle-parking')return .42;
 if(kind==='street-lamp')return .08;
 if(kind==='bollard')return Math.max(.09,(w||.12)*.5);
 if(['traffic-sign','bus-stop','tram-stop','tourism-information','clock'].includes(kind))return .06;
 if(kind==='waste-basket')return .23;
 if(kind==='vending-machine'||kind==='telephone')return Math.hypot(.31,.22);
 return .32;
}
export function buildFreeCollisionWorld(graph,buildingIndex,textureIndex,fixtureIndex,waterData){
 const solid=makeSpatial(),water=makeSpatial(),stats={buildings:0,photoSilhouettes:0,treeTrunks:0,fixtures:0,waterPolygons:0};
 function polygon(poly,type,id){
  const b=boxRing(poly?.[0]);if(!b)return false;
  solid.add({type,id,polygon:poly,box:b});return true;
 }
 function circle(x,z,r,type,id){
  if(!finite(x)||!finite(z)||!finite(r)||r<=0)return false;
  solid.add({type,id,x,z,r,box:{minX:x-r,maxX:x+r,minZ:z-r,maxZ:z+r}});return true;
 }
 for(const records of buildingIndex?.values()||[])for(const b of records)if(polygon(b.polygon,'building',b.sourceId))stats.buildings++;
 for(const records of textureIndex?.values()||[])for(const b of records){
  let footprints=b.footprints;
  if(!footprints?.length&&Array.isArray(b.boundsXYZ)){const [minX,,minZ,maxX,,maxZ]=b.boundsXYZ;footprints=[[[[minX,minZ],[maxX,minZ],[maxX,maxZ],[minX,maxZ]]]]}
  for(const p of footprints||[])if(polygon(p,'building-photo',b.sourceId))stats.photoSilhouettes++;
 }
 for(const records of fixtureIndex?.trees?.values()||[])for(const t of records)if(circle(t.x,t.z,t.radius,'tree',t.id))stats.treeTrunks++;
 for(const records of fixtureIndex?.fixtures?.values()||[])for(const f of records)if(circle(f.x,f.z,fixtureRadius(f),'fixture',f.id))stats.fixtures++;
 for(const area of waterData?.areas||[])for(const p of area.polygons||[]){
  const outer=p.outer?.points,holes=(p.holes||[]).map(h=>h.points).filter(a=>Array.isArray(a)&&a.length>=3),b=boxRing(outer);
  if(b){water.add({type:'water',id:area.id,polygon:[outer,...holes],box:b});stats.waterPolygons++;}
 }
 const bound=graph.bounds;
 function collision(x,z,r=PLAYER_RADIUS){
  if(!finite(x)||!finite(z)||x-r<bound.minX||x+r>bound.maxX||z-r<bound.minZ||z+r>bound.maxZ)return {type:'boundary'};
  for(const o of solid.candidates(x,z,r)){
   const b=o.box;if(x+r<b.minX||x-r>b.maxX||z+r<b.minZ||z-r>b.maxZ)continue;
   if(o.polygon?circleHitsPolygon(x,z,r,o.polygon):(x-o.x)**2+(z-o.z)**2<(o.r+r)**2)return {type:o.type,id:o.id};
  }
  for(const o of water.candidates(x,z,r)){
   const b=o.box;if(x+r<b.minX||x-r>b.maxX||z+r<b.minZ||z-r>b.maxZ)continue;
   if(circleHitsPolygon(x,z,r,o.polygon)&&!nearbyBridge(graph,x,z,r))return {type:'water',id:o.id};
  }
  return null;
 }
 return {collision,stats,solid,water};
}
export function nearestRoad(graph,x,z,radius=30){
 let best=null,dist=radius,seen=new Set();for(let ix=Math.floor((x-radius)/CHUNK);ix<=Math.floor((x+radius)/CHUNK);ix++)for(let iz=Math.floor((z-radius)/CHUNK);iz<=Math.floor((z+radius)/CHUNK);iz++)for(const e of graph.chunks.get(ix+','+iz)||[]){
  if(!e.playable||seen.has(e.id))continue;seen.add(e.id);const p=projectSegment(e,x,z);if(p.d<dist){dist=p.d;best=e}
 }return best?{edge:best,d:dist}:null;
}
export function findSafeSpawn(graph,world,route,start,initialHeading=null){
 const origin=graph.nodes[start];if(!origin)throw Error('Start position missing');
 const first=route.edges[0],next=graph.nodes[route.nodes[1]],heading=finite(initialHeading)?initialHeading:next?Math.atan2(next.x-origin.x,next.z-origin.z):0;
 const candidates=[{x:origin.x,z:origin.z,heading,sourceNode:start}];
 // First exact points along existing guide route, then real edges adjacent to start.
 for(let i=0;i<Math.min(route.edges.length,20);i++){const a=graph.nodes[route.nodes[i]],b=graph.nodes[route.nodes[i+1]],h=Math.atan2(b.x-a.x,b.z-a.z),length=Math.hypot(b.x-a.x,b.z-a.z);if(Math.hypot(a.x-origin.x,a.z-origin.z)>80)break;
  for(let t=0;t<=length;t+=2)candidates.push({x:a.x+Math.sin(h)*t,z:a.z+Math.cos(h)*t,heading:h,sourceNode:route.nodes[i]});
 }
 const localEdges=new Set();for(let ix=Math.floor((origin.x-80)/CHUNK);ix<=Math.floor((origin.x+80)/CHUNK);ix++)for(let iz=Math.floor((origin.z-80)/CHUNK);iz<=Math.floor((origin.z+80)/CHUNK);iz++)for(const e of graph.chunks.get(ix+','+iz)||[])if(e.playable)localEdges.add(e);
 for(const e of localEdges){const p=projectSegment(e,origin.x,origin.z);if(p.d<80)candidates.push({x:p.x,z:p.z,heading:Math.atan2(e.b.x-e.a.x,e.b.z-e.a.z),sourceNode:e.ai});}
 candidates.sort((a,b)=>Math.hypot(a.x-origin.x,a.z-origin.z)-Math.hypot(b.x-origin.x,b.z-origin.z));
 const safe=candidates.find(p=>!world.collision(p.x,p.z,PLAYER_RADIUS+.15));if(!safe)throw Error('Kein kollisionsfreier Startpunkt auf realen Wegen gefunden');
 return {...safe,offset:Math.hypot(safe.x-origin.x,safe.z-origin.z)};
}
export function createFreeRide(graph,world,route,start){
 const spawn=findSafeSpawn(graph,world,route,start);
 return {position:{x:spawn.x,z:spawn.z},heading:spawn.heading,speed:0,distance:0,route,assist:false,completed:false,collision:null,reverseHold:0,reverse:false,spawn,goal:graph.nodes[route.nodes.at(-1)],steering:0,road:nearestRoad(graph,spawn.x,spawn.z),totalSteps:0};
}
export function advanceFreeRide(ride,world,input,dt,extraCollision=null){
 if(!(dt>0)||!finite(dt))return ride;
 dt=Math.min(.13,dt);
 const throttle=clamp(Number(input.throttle)||0,0,1),brake=clamp(Number(input.brake)||0,0,1),steer=clamp(Number(input.steer)||0,-1,1);
 // Brake first, then reverse after a deliberate hold. Negative speed means reversing;
 // the vehicle orientation remains continuous, not a 180° graph turn.
 if(throttle>.05){ride.reverseHold=0;ride.reverse=false;}
 if(brake>.12&&throttle<.05){
  if(ride.speed>.08){ride.speed=Math.max(0,ride.speed-11*brake*dt);ride.reverseHold=0}
  else {ride.reverseHold+=dt;if(ride.reverseHold>.32)ride.reverse=true;if(ride.reverse)ride.speed=Math.max(-MAX_REVERSE,Math.min(0,ride.speed)-3.4*brake*dt);}
 }else if(throttle>.05){
  if(ride.speed<-.08)ride.speed=Math.min(0,ride.speed+10*throttle*dt);
  else ride.speed=Math.min(MAX_FORWARD,Math.max(0,ride.speed)+(4.9*throttle-.4*Math.abs(ride.speed)/MAX_FORWARD)*dt);
 }else{
  ride.reverseHold=0;ride.reverse=false;
  const drag=(.65+Math.abs(ride.speed)*.06)*dt;
  ride.speed=Math.sign(ride.speed)*Math.max(0,Math.abs(ride.speed)-drag);
 }
 const travel=Math.abs(ride.speed*dt),steps=Math.max(1,Math.ceil(travel/.18),Math.ceil(dt/.025)),sub=dt/steps;
 ride.steering=steer;ride.collision=null;ride.totalSteps+=steps;
 for(let i=0;i<steps;i++){
  // Screen-right is negative world yaw when camera looks toward +z.
  const reverseSign=ride.speed<-.08?-1:1,turnRate=Math.abs(ride.speed)<.08?.72:clamp(.65+Math.abs(ride.speed)*.14,.65,2.1);
  ride.heading=angleDiff(ride.heading-steer*turnRate*sub*reverseSign,0);
  const x=ride.position.x+Math.sin(ride.heading)*ride.speed*sub,z=ride.position.z+Math.cos(ride.heading)*ride.speed*sub;
  const hit=world.collision(x,z,PLAYER_RADIUS)||(extraCollision?.(x,z,PLAYER_RADIUS)||null);
  if(hit){ride.collision=hit;ride.speed=0;ride.reverseHold=0;break}
  ride.distance+=Math.hypot(x-ride.position.x,z-ride.position.z);ride.position.x=x;ride.position.z=z;
 }
 if(ride.goal&&Math.hypot(ride.position.x-ride.goal.x,ride.position.z-ride.goal.z)<11)ride.completed=true;
 return ride;
}
export function freeTurnAround(ride){if(Math.abs(ride.speed)>.3)return false;ride.heading=angleDiff(ride.heading+Math.PI,0);return true}

/** Optional visual GPS: try collision-cleared real graph edges; never steer the scooter.
 * Temporary graph adjacency filtering is restored before returning.
 * If source conflicts leave no route, keep a clearly labelled reference route. */
export function planClearGuide(graph,world,anchors){
 const original=routeThrough(graph,anchors);if(!original)return null;
 const blocked=new Set(),memo=new Map(),restored=new Map();
 function isBlocked(e){if(memo.has(e.id))return memo.get(e.id);let result=false;
  const n=Math.max(1,Math.ceil(e.length/.5));for(let i=0;i<=n;i++){const t=i/n,x=e.a.x+(e.b.x-e.a.x)*t,z=e.a.z+(e.b.z-e.a.z)*t;if(world.collision(x,z)){result=true;break}}
  memo.set(e.id,result);return result;
 }
 let route=original,best=original,bestConflicts=Infinity,rerouted=false;
 try{
  for(let turn=0;turn<7&&route;turn++){
   const conflicts=route.edges.filter(isBlocked);
   if(conflicts.length<bestConflicts){best=route;bestConflicts=conflicts.length}
   if(!conflicts.length){rerouted=route!==original;break}
   const newEdges=conflicts.filter(e=>!blocked.has(e.id));if(!newEdges.length)break;
   for(const e of newEdges){blocked.add(e.id);for(const n of [e.a,e.b]){if(!restored.has(n))restored.set(n,n.edges);n.edges=n.edges.filter(q=>q!==e);}}
   route=routeThrough(graph,anchors);
   if(!route||route.distance>original.distance*2.4)break;
  }
 }finally{for(const [n,edges] of restored)n.edges=edges}
 return {...best,physicalConflictCount:bestConflicts,conflictEdgeIds:best.edges.filter(isBlocked).map(e=>e.id),rerouted:best!==original,sourceRouteDistance:original.distance};
}
