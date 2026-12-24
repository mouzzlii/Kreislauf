/** Real Linz: the road graph is the authority for connectivity, never geometric overlap. */
export const CHUNK=384;
const EXCLUDED=new Set(['motorway','motorway_link','trunk','trunk_link','steps','construction','proposed','raceway','busway']);
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const widthFor=w=>clamp(Number(w.width)||({primary:10,secondary:8,tertiary:7,residential:6,living_street:5,service:4,unclassified:5,cycleway:2.8,path:2.6,footway:2.1}[w.highway]||5),2,18);
export function playableWay(w){
 const t=w.tags||w, deny=new Set(['no','private','customers','delivery','agricultural','forestry','permit','restricted']), allow=new Set(['yes','designated','permissive','destination']);
 return w.drivable!==false&&(w.kind==='road'||w.kind==='path')&&!EXCLUDED.has(w.highway)&&!w.tunnel&&!['use_sidepath','dismount','separate'].includes(t.bicycle)&&!deny.has(t.bicycle)&&(allow.has(t.bicycle)||(!deny.has(t.access)&&!deny.has(t.vehicle)))&&t.motorroad!=='yes';
}
export function buildGraph(data){
 if(data.version!==1||!Array.isArray(data.nodes)||!Array.isArray(data.ways))throw Error('Ungültiger Linz-Straßengraph');
 const nodes=data.nodes.map((n,i)=>{if(!Array.isArray(n)||n.length<3||!Number.isFinite(n[1])||!Number.isFinite(n[2]))throw Error('Ungültiger Knoten '+i);return {id:n[0],x:n[1],z:n[2],edges:[]};});
 const edges=[],chunks=new Map(),drawable=[],wayIds=new Set(),bounds={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};
 const key=(x,z)=>Math.floor(x/CHUNK)+','+Math.floor(z/CHUNK);
 function insert(e){
  const minX=Math.min(e.a.x,e.b.x),maxX=Math.max(e.a.x,e.b.x),minZ=Math.min(e.a.z,e.b.z),maxZ=Math.max(e.a.z,e.b.z);
  for(let ix=Math.floor(minX/CHUNK);ix<=Math.floor(maxX/CHUNK);ix++)for(let iz=Math.floor(minZ/CHUNK);iz<=Math.floor(maxZ/CHUNK);iz++){
   const k=ix+','+iz;if(!chunks.has(k))chunks.set(k,[]);chunks.get(k).push(e);
  }
  bounds.minX=Math.min(bounds.minX,minX);bounds.maxX=Math.max(bounds.maxX,maxX);bounds.minZ=Math.min(bounds.minZ,minZ);bounds.maxZ=Math.max(bounds.maxZ,maxZ);
 }
 for(const w of data.ways){
  const wayKey=w.id+':'+(w.part??0); if(wayIds.has(wayKey))throw Error('Doppelte Weg-ID: '+wayKey);
  wayIds.add(wayKey);
  if(!Array.isArray(w.nodes)||w.nodes.length<2)continue;
  const playable=playableWay(w),tram=w.kind==='tram'&&!w.tunnel;
  const visibleRoad=(w.kind==='road'||w.kind==='path')&&!w.tunnel;
  if(!visibleRoad&&!tram)continue;
  const width=tram?2.3:widthFor(w);
  const oneway=w.oneway===true||w.oneway===1||w.oneway==='1'||w.oneway==='yes'?1:(w.oneway===-1||w.oneway==='-1'?-1:0);
  for(let i=1;i<w.nodes.length;i++){
   const ai=w.nodes[i-1],bi=w.nodes[i],a=nodes[ai],b=nodes[bi];
   if(!a||!b)throw Error('Ungültiger Weg-Knoten '+w.id);
   const length=Math.hypot(b.x-a.x,b.z-a.z);if(length<.1)continue;
   const e={id:drawable.length,ai,bi,a,b,length,width,way:w,playable,tram,oneway};
   drawable.push(e);insert(e);
   if(playable){edges.push(e);a.edges.push(e);b.edges.push(e)}
  }
 }
 if(!edges.length)throw Error('Keine befahrbaren Strecken vorhanden');
 return {data,nodes,edges,drawable,chunks,bounds,key};
}
export function edgeAllowed(e,from){return e.oneway===0||(e.oneway===1&&from===e.ai)||(e.oneway===-1&&from===e.bi)}
export function projectSegment(e,x,z){
 const t=clamp(((x-e.a.x)*(e.b.x-e.a.x)+(z-e.a.z)*(e.b.z-e.a.z))/(e.length*e.length),0,1);
 const px=e.a.x+(e.b.x-e.a.x)*t,pz=e.a.z+(e.b.z-e.a.z)*t;
 return {t,x:px,z:pz,d:Math.hypot(x-px,z-pz)};
}
export function nearestNode(graph,x,z,filter=null){
 let best=-1,d=Infinity;for(let i=0;i<graph.nodes.length;i++){const n=graph.nodes[i];if(!n.edges.length||filter&&!filter(n,i))continue;const q=Math.hypot(n.x-x,n.z-z);if(q<d){best=i;d=q}}return {index:best,d};
}
class Queue{
 constructor(){this.a=[]}
 push(i,d){const a=this.a;a.push({i,d});let j=a.length-1;while(j){const p=(j-1)>>1;if(a[p].d<=d)break;a[j]=a[p];j=p}a[j]={i,d}}
 pop(){const a=this.a;if(!a.length)return null;const top=a[0],end=a.pop();if(a.length){let j=0;while(j*2+1<a.length){let c=j*2+1;if(c+1<a.length&&a[c+1].d<a[c].d)c++;if(a[c].d>=end.d)break;a[j]=a[c];j=c}a[j]=end}return top}
}
export function routeBetween(graph,start,end){
 if(start===end)return {nodes:[start],edges:[],distance:0};
 if(!graph.nodes[start]?.edges.length||!graph.nodes[end]?.edges.length)return null;
 const n=graph.nodes.length,dist=new Float64Array(n);dist.fill(Infinity);dist[start]=0;
 const prev=new Int32Array(n);prev.fill(-1);const prevEdge=new Int32Array(n);prevEdge.fill(-1);
 const q=new Queue();q.push(start,0);
 for(let item;(item=q.pop());){
  const {i,d}=item;if(d!==dist[i])continue;if(i===end)break;
  for(const e of graph.nodes[i].edges){if(!edgeAllowed(e,i))continue;
   const b=e.ai===i?e.bi:e.ai, cost=e.length*(e.way.kind==='path'?1.25:1);
   const nd=d+cost;if(nd<dist[b]){dist[b]=nd;prev[b]=i;prevEdge[b]=e.id;q.push(b,nd)}
  }
 }
 if(prev[end]<0)return null;
 const ns=[end],es=[];let total=0;
 for(let i=end;i!==start;i=prev[i]){const e=graph.drawable[prevEdge[i]];es.push(e);total+=e.length;ns.push(prev[i])}
 return {nodes:ns.reverse(),edges:es.reverse(),distance:total};
}
export function resolveAnchor(data,graph,name){
 let anchors=data.anchors;
 if(Array.isArray(anchors)){
  anchors=anchors.find(a=>String(a.name??a.id).toLowerCase().includes(name.toLowerCase()));
 }else if(anchors&&typeof anchors==='object'){
  const key=Object.keys(anchors).find(k=>k.toLowerCase().includes(name.toLowerCase()));anchors=key?anchors[key]:null;
 }
 if(Number.isInteger(anchors)&&graph.nodes[anchors]?.edges.length)return anchors;
 const idx=anchors?.index??anchors?.nodeIndex??anchors?.node;
 if(Number.isInteger(idx)&&graph.nodes[idx]?.edges.length)return idx;
 if(Number.isFinite(anchors?.x)&&Number.isFinite(anchors?.z))return nearestNode(graph,anchors.x,anchors.z).index;
 return -1;
}
export function routeThrough(graph,anchors){
 const routes=[];for(let i=1;i<anchors.length;i++){const r=routeBetween(graph,anchors[i-1],anchors[i]);if(!r)return null;routes.push(r)}
 if(!routes.length)return null;
 return {nodes:routes.flatMap((r,i)=>i?r.nodes.slice(1):r.nodes),edges:routes.flatMap(r=>r.edges),distance:routes.reduce((s,r)=>s+r.distance,0)};
}
const outgoing=(graph,node,edge)=>graph.nodes[node].edges.filter(e=>e.id!==edge.id&&edgeAllowed(e,node));
const direction=(e,from)=>from===e.ai?Math.atan2(e.b.x-e.a.x,e.b.z-e.a.z):Math.atan2(e.a.x-e.b.x,e.a.z-e.b.z);
export function angleDiff(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
export function selectNext(graph,node,edge,steer,route,nextRouteIndex,assist){
 let choices=outgoing(graph,node,edge);
 if(!choices.length&&edgeAllowed(edge,node))choices=[edge];
 const target=route?.edges[nextRouteIndex];
 if(assist&&Math.abs(steer)<.55&&target&&(choices.includes(target)||(target===edge&&edgeAllowed(edge,node))))return target;
 if(!choices.length)return null;
 const heading=direction(edge,edge.ai===node?edge.bi:edge.ai);
 const desired=heading+steer*Math.PI*.72;
 return choices.reduce((best,e)=>Math.abs(angleDiff(direction(e,node),desired))<Math.abs(angleDiff(direction(best,node),desired))?e:best,choices[0]);
}
export function createRide(graph,start,route){
 const e=route?.edges[0]??graph.nodes[start]?.edges.find(e=>edgeAllowed(e,start));
 if(!e)throw Error('Kein legaler Startweg');
 return {edge:e,from:start,to:e.ai===start?e.bi:e.ai,progress:0,speed:0,distance:0,turn:0,routeIndex:0,completed:false,route,assist:true,position:{...graph.nodes[start]},heading:direction(e,start),stop:false};
}
export function positionRide(ride){
 const f=ride.from===ride.edge.ai?ride.edge.a:ride.edge.b,t=ride.to===ride.edge.bi?ride.edge.b:ride.edge.a,u=ride.progress/ride.edge.length;
 const x=f.x+(t.x-f.x)*u,z=f.z+(t.z-f.z)*u;
 return {x,z};
}
export function tickRide(graph,ride,input,dt){
 dt=clamp(dt,0,.1);
 ride.speed=clamp(ride.speed+((input.throttle??0)*5-((input.brake??0)*12)-(.48+ride.speed*.12))*dt,0,13.89); // 50 km/h
 ride.turn+=(clamp(input.steer||0,-1,1)-ride.turn)*Math.min(1,dt*7);
 let left=ride.speed*dt,guard=0;ride.stop=false;
 while(left>1e-8&&guard++<50){
  const remaining=ride.edge.length-ride.progress,used=Math.min(left,remaining);
  ride.progress+=used;ride.distance+=used;left-=used;
  if(ride.progress<ride.edge.length-1e-6)break;
  if(ride.route&&ride.routeIndex===ride.route.edges.length-1&&ride.to===ride.route.nodes.at(-1)&&ride.edge===ride.route.edges[ride.routeIndex]){ride.completed=true;ride.speed=0;left=0;break}
  const node=ride.to,candidate=selectNext(graph,node,ride.edge,ride.turn,ride.route,ride.routeIndex+1,ride.assist);
  if(!candidate){ride.speed=0;ride.stop=true;left=0;break}
  const target=ride.route?.edges[ride.routeIndex+1];if(candidate===target)ride.routeIndex++;
  else if(ride.route){const idx=ride.route.edges.findIndex((e,i)=>i>ride.routeIndex&&e===candidate&&ride.route.nodes[i]===node);if(idx>=0)ride.routeIndex=idx;}
  ride.edge=candidate;ride.from=node;ride.to=candidate.ai===node?candidate.bi:candidate.ai;ride.progress=0;
 }
 ride.position=positionRide(ride);ride.heading=direction(ride.edge,ride.from);
 return ride;
}
export function reverseRide(graph,ride){
 if(ride.speed>.2||!edgeAllowed(ride.edge,ride.to))return false;
 [ride.from,ride.to]=[ride.to,ride.from];ride.progress=ride.edge.length-ride.progress;ride.heading=direction(ride.edge,ride.from);ride.assist=false;return true;
}
