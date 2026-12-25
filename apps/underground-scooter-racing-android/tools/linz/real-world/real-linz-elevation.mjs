/** Measured DGM ground with separately labelled estimated bridge decks.
 * No measured road/deck heights are available: vertical at-grade interpolation
 * is a game surface, and deck profiles are estimated from mapped abutment ends.
 */
import {createHeightfield} from './real-linz-heightfield.mjs';
import {CHUNK,clamp,projectSegment} from './real-linz-core.mjs';
const finite=Number.isFinite;
export function createGameElevation(data,graph){
 const hf=createHeightfield(data),s=hf.step;
 const ground=(x,z)=>{
  if(!hf.contains(x,z))return null;
  const u=clamp((x-hf.bounds.minX)/s,0,hf.cols-1),v=clamp((z-hf.bounds.minZ)/s,0,hf.rows-1);
  const c=Math.min(hf.cols-2,Math.floor(u)),r=Math.min(hf.rows-2,Math.floor(v)),a=u-c,b=v-r;
  const A=hf.sampleAtIndex(c,r),B=hf.sampleAtIndex(c+1,r),C=hf.sampleAtIndex(c,r+1),D=hf.sampleAtIndex(c+1,r+1);
  if([A,B,C,D].some(h=>h===null))return null;
  // Same diagonal as the renderer. Bilinear would put wheels above/below triangles.
  return (a+b<=1?A+(B-A)*a+(C-A)*b:D+(C-D)*(1-a)+(B-D)*(1-b))-hf.origin.elevation;
 };
 const bridgeEdges=graph.drawable.filter(e=>e.way.bridge&&!e.way.tunnel),adj=new Map(),profiles=new Map(),buckets=new Map();
 for(const e of bridgeEdges){for(const i of [e.ai,e.bi]){if(!adj.has(i))adj.set(i,[]);adj.get(i).push(e)}}
 const remaining=new Set(adj.keys());
 let components=0,unanchored=0;
 while(remaining.size){
  const first=remaining.values().next().value,stack=[first],nodes=[],edges=new Set();remaining.delete(first);
  while(stack.length){const i=stack.pop();nodes.push(i);for(const e of adj.get(i)){edges.add(e);const j=e.ai===i?e.bi:e.ai;if(remaining.delete(j))stack.push(j)}}
  const anchors=nodes.filter(i=>adj.get(i).length===1||graph.nodes[i].edges.some(e=>!e.way.bridge&&!e.way.tunnel));
  if(!anchors.length){anchors.push(...nodes.filter(i=>i===first));unanchored++}
  const heights=new Map();
  // Distances over the connected bridge component, not Euclidean shortcuts over water.
  const distances=anchors.map(start=>{const d=new Map([[start,0]]),todo=[[start,0]];while(todo.length){todo.sort((a,b)=>b[1]-a[1]);const [i,dist]=todo.pop();if(dist!==d.get(i))continue;for(const e of adj.get(i)){const n=e.ai===i?e.bi:e.ai,v=dist+e.length;if(v<(d.get(n)??Infinity)){d.set(n,v);todo.push([n,v])}}}return d});
  const anchorYs=anchors.map(i=>ground(graph.nodes[i].x,graph.nodes[i].z));
  for(const i of nodes){
   const ai=anchors.indexOf(i),n=graph.nodes[i],g=ground(n.x,n.z);
   if(ai>=0){heights.set(i,g);continue}
   let acc=0,w=0;for(let j=0;j<anchors.length;j++){const h=anchorYs[j],d=distances[j].get(i);if(!finite(h)||!finite(d))continue;const weight=1/Math.max(.01,d)**2;acc+=h*weight;w+=weight}
   heights.set(i,w?acc/w:g);
  }
  for(const e of edges){const a=heights.get(e.ai),b=heights.get(e.bi);if(!finite(a)||!finite(b))continue;profiles.set(e.id,{a,b});let margin=Math.max(15,e.width/2+2);for(let ix=Math.floor((Math.min(e.a.x,e.b.x)-margin)/CHUNK);ix<=Math.floor((Math.max(e.a.x,e.b.x)+margin)/CHUNK);ix++)for(let iz=Math.floor((Math.min(e.a.z,e.b.z)-margin)/CHUNK);iz<=Math.floor((Math.max(e.a.z,e.b.z)+margin)/CHUNK);iz++){const k=ix+','+iz;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(e)}}
  components++;
 }
 function deckY(e,x,z){const p=profiles.get(e.id),g=ground(x,z);if(!p||g===null)return null;const t=projectSegment(e,x,z).t;return Math.max(g+.05,p.a+(p.b-p.a)*t+.12);}
 function nearestBridge(x,z,{playableOnly=false,wide=false}={}){
  let best=null,dist=Infinity;
  for(const e of buckets.get(graph.key(x,z))||[]){
   if(playableOnly&&(!e.playable||e.tram))continue;
   const p=projectSegment(e,x,z),d=p.d,limit=wide?Math.max(14,e.width):e.width/2;
   if(d<=limit&&d<dist){best=e;dist=d}
  }return best?{edge:best,d:dist}:null
 }
 function surface(x,z){const g=ground(x,z);if(g===null)return{kind:'outside',y:null};const bridge=nearestBridge(x,z,{playableOnly:true});if(bridge)return{kind:'estimated-bridge',y:deckY(bridge.edge,x,z),edgeId:bridge.edge.id};return{kind:'dgm-ground',y:g}}
 const at=(x,z)=>surface(x,z).y;
 const edgeY=(e,x,z)=>e.way.bridge?deckY(e,x,z):ground(x,z);
 const buildingBase=(polygon,sourceGround)=>finite(sourceGround)?sourceGround:Math.min(...polygon[0].map(([x,z])=>ground(x,z)).filter(finite));
 // Limit vertical discontinuities at bridge edges / steep banks, preserving independent steering.
 function blockedSlope(a,b){const ya=at(a.x,a.z),yb=at(b.x,b.z),dist=Math.hypot(a.x-b.x,a.z-b.z);return !finite(ya)||!finite(yb)||Math.abs(yb-ya)>.16+dist*.85}
 const fullCoverage=hf.contains(graph.bounds.minX,graph.bounds.minZ)&&hf.contains(graph.bounds.maxX,graph.bounds.maxZ);
 return {hf,ground,at,surface,edgeY,deckY,nearestBridge,buildingBase,blockedSlope,stats:{source:'Land Oberösterreich, DORIS DGM10m',dimensions:[hf.cols,hf.rows],sourceStepMeters:s,fullCoverage,bridgeMode:'estimated-deck',bridgeEdges:profiles.size,bridgeComponents:components,unanchoredBridgeComponents:unanchored}};
}
