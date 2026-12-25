/** Rendering policy only: CC BY city geometry and ODbL footprint massing remain separate source datasets. */
import {CHUNK,clamp,projectSegment,routeThrough} from './real-linz-core.mjs';
export const buildingKey=(tile,id)=>String(tile??'')+'|'+String(id??'');
export const chunkKey=(x,z)=>Math.floor(x/CHUNK)+','+Math.floor(z/CHUNK);
export function bboxRing(ring){
 if(!Array.isArray(ring)||ring.length<3||!ring.every(p=>Number.isFinite(p?.[0])&&Number.isFinite(p?.[1])))return null;
 let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
 for(const [x,z] of ring){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)}
 return {minX,minZ,maxX,maxZ};
}
export function footprintBoundsEN(tile){
 const b=tile?.boundsEN,o=tile?.originENH;
 if(!Array.isArray(b)||b.length!==4||!Array.isArray(o)||o.length<2||![...b,...o.slice(0,2)].every(Number.isFinite))return null;
 return {minX:b[0]-o[0],maxX:b[2]-o[0],minZ:o[1]-b[3],maxZ:o[1]-b[1]};
}
export function overlaps(a,b){return a.minX<=b.maxX&&a.maxX>=b.minX&&a.minZ<=b.maxZ&&a.maxZ>=b.minZ}
function pointInRing(x,z,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,zi]=ring[i],[xj,zj]=ring[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside}
 return inside;
}
function segmentsIntersect(a,b,c,d){
 const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
 const p=cross(a,b,c),q=cross(a,b,d),r=cross(c,d,a),s=cross(c,d,b);
 if(Math.max(a[0],b[0])+.001<Math.min(c[0],d[0])||Math.max(c[0],d[0])+.001<Math.min(a[0],b[0])||Math.max(a[1],b[1])+.001<Math.min(c[1],d[1])||Math.max(c[1],d[1])+.001<Math.min(a[1],b[1]))return false;
 return p*q<=0&&r*s<=0;
}
function pointSegment(p,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],q=dx*dx+dz*dz;
 const t=q?clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/q,0,1):0;
 return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t);
}
/** Conservative flat-mode ring barrier: check intersecting and nearby playable centerlines. */
export function conflictingEdges(graph,ring,margin=.85){
 const box=bboxRing(ring);if(!box)return null;
 const {minX,minZ,maxX,maxZ}=box,es=new Set();
 for(let x=Math.floor((minX-margin)/CHUNK);x<=Math.floor((maxX+margin)/CHUNK);x++)for(let z=Math.floor((minZ-margin)/CHUNK);z<=Math.floor((maxZ+margin)/CHUNK);z++)for(const e of graph.chunks.get(x+','+z)||[]){if(e.playable&&Math.max(e.a.x,e.b.x)>=minX-margin&&Math.min(e.a.x,e.b.x)<=maxX+margin&&Math.max(e.a.z,e.b.z)>=minZ-margin&&Math.min(e.a.z,e.b.z)<=maxZ+margin)es.add(e);}
 const conflicts=new Set();for(const e of es){
  if(pointInRing(e.a.x,e.a.z,ring)||pointInRing(e.b.x,e.b.z,ring)){conflicts.add(e);continue}
  const a=[e.a.x,e.a.z],b=[e.b.x,e.b.z];
  for(let i=0;i<ring.length;i++){const c=ring[i],d=ring[(i+1)%ring.length];if(projectSegment(e,c[0],c[1]).d<margin||pointSegment(a,c,d)<margin||pointSegment(b,c,d)<margin||segmentsIntersect(c,d,a,b)){conflicts.add(e);break}}
 }
 return conflicts;
}
export function clearFootprint(graph,ring,margin=.85){const conflicts=conflictingEdges(graph,ring,margin);return !!conflicts&&conflicts.size===0;}
function hullOfMesh(b){const byKey=new Map();for(const m of b.meshes||[]){for(let i=0;i<(m.positions||[]).length;i+=3){const p=[m.positions[i],m.positions[i+2]];if(p.every(Number.isFinite))byKey.set(p.join(','),p)}}const points=[...byKey.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(points.length<3)return null;const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const lower=[],upper=[];for(const p of points){while(lower.length>=2&&cross(lower.at(-2),lower.at(-1),p)<=0)lower.pop();lower.push(p)}for(const p of points.reverse()){while(upper.length>=2&&cross(upper.at(-2),upper.at(-1),p)<=0)upper.pop();upper.push(p)}return lower.slice(0,-1).concat(upper.slice(0,-1))}

function projectedCoverage(building){
 const tris=[];for(const m of building.meshes||[]){for(let i=0;i<(m.indices||[]).length;i+=3){const p=m.indices.slice(i,i+3).map(j=>[m.positions[3*j],m.positions[3*j+2]]);if(p.length===3&&p.every(q=>q.every(Number.isFinite))){const a=Math.abs((p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]));if(a>.02)tris.push({ring:p,bbox:bboxRing(p)})}}}return tris;
}
function projectedOverlapRatio(ring,triangles){
 const bbox=bboxRing(ring);if(!bbox)return 0;const local=triangles.filter(t=>overlaps(bbox,t.bbox));if(!local.length)return 0;
 const pts=[];let x=0,z=0;
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];pts.push(a,[(a[0]+b[0])/2,(a[1]+b[1])/2]);x+=a[0];z+=a[1]}
 const center=[x/ring.length,z/ring.length];if(pointInRing(...center,ring))pts.push(center);
 return pts.filter(([x,z])=>local.some(t=>pointInRing(x,z,t.ring)||t.ring.some((a,i)=>pointSegment([x,z],a,t.ring[(i+1)%3])<.1))).length/pts.length;
}
function actualOrSchematicHeight(b){
 if(Number.isFinite(b.heightM)&&b.heightM>0&&b.heightM<160)return {height:clamp(b.heightM,1.5,160),basis:'sourceHeight'};
 if(Number.isFinite(b.levelsTagged)&&b.levelsTagged>0&&b.levelsTagged<50)return {height:clamp(b.levelsTagged*3.1,2.4,140),basis:'sourceLevelsEstimated'};
 if(Number.isFinite(b.renderHeightM))return {height:clamp(b.renderHeightM,2,90),basis:b.renderHeightBasis||'schematicDefault'};
 return {height:['garage','garages','shed','kiosk','hut','service','roof','carport'].includes(b.building)?3.2:['industrial','warehouse','retail','commercial'].includes(b.building)?7.5:7,basis:'schematicDefault'};
}
// Only official and photo-source footprints participate in the OSM masking
// decision. Precompute unchanged boxes once, instead of scanning the growing
// (all-city 50k+ OSM) render index and recalculating the same polygons per query.
function visibleFootprintIndex(index,textureIndex){
 const footprints=new Map(),add=(k,polygon)=>{const box=bboxRing(polygon[0]);if(!box)return;if(!footprints.has(k))footprints.set(k,[]);footprints.get(k).push({polygon,box});};
 for(const [k,records] of index)for(const b of records)if(b.kind==='official')add(k,b.polygon);
 for(const [k,records] of textureIndex)for(const b of records)for(const polygon of b.footprints||[])add(k,polygon);
 return footprints;
}
function polygonOverlapsVisible(visible,polygon,box){
 const ring=polygon[0],pts=[],center=[0,0];for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];center[0]+=a[0];center[1]+=a[1];pts.push(a,[(a[0]+b[0])/2,(a[1]+b[1])/2])}
 center[0]/=ring.length;center[1]/=ring.length;if(pointInRing(center[0],center[1],ring))pts.push(center);
 const candidates=[];
 for(let ix=Math.floor((box.minX-5)/CHUNK)-1;ix<=Math.floor((box.maxX+5)/CHUNK)+1;ix++)for(let iz=Math.floor((box.minZ-5)/CHUNK)-1;iz<=Math.floor((box.maxZ+5)/CHUNK)+1;iz++){
  const k=ix+','+iz;for(const b of visible.get(k)||[])if(overlaps(b.box,box))candidates.push(b.polygon);
 }
 if(!candidates.length)return false;
 return pts.filter(([x,z])=>candidates.some(p=>pointInRing(x,z,p[0])&&!p.slice(1).some(h=>pointInRing(x,z,h))||p[0].some((a,i)=>pointSegment([x,z],a,p[0][(i+1)%p[0].length])<.3))).length/pts.length>.70;
}
export function buildBuildingIndex(graph,official,osm,photo,routeAnchorSets=[],options={}){
 const index=new Map(),textureIndex=new Map(),masks=[],officialRecords=new Map(),replacement=new Set(),stats={official:0,osm:0,textured:0,osmMasked:0,omitted:0,texturedOmitted:0,officialReplaced:0,textureOverlapSuppressed:0,texturedOmittedIds:[],texturedRenderedIds:[],closedForPhoto:0,closedPhotoEdgeIds:[],osmHeightTagged:0,osmHeightEstimated:0,freeDrive:!!options.freeDrive,osmSourceRecords:osm?.buildings?.length||0};
 function put(map,k,value){if(!map.has(k))map.set(k,[]);map.get(k).push(value)}
 for(const tile of official||[]){
  if(tile.kind!=='visual-building-lod1-footprint-extrusion'||!Array.isArray(tile.buildings))continue;
  const mask=footprintBoundsEN(tile);if(mask)masks.push(mask);
  for(const b of tile.buildings){const k=buildingKey(tile.tile,b.sourceId);officialRecords.set(k,b)}
 }
 // Texture replacement is permitted only with valid geometry and road-clear footprint.
 for(const b of photo?.buildings||[]){
  if(!Array.isArray(b.meshes)||!b.meshes.length||!Array.isArray(b.boundsXYZ)||b.boundsXYZ.length!==6||!b.boundsXYZ.every(Number.isFinite))continue;
  const bounds={minX:b.boundsXYZ[0],minZ:b.boundsXYZ[2],maxX:b.boundsXYZ[3],maxZ:b.boundsXYZ[5]};
  const id=buildingKey(b.tile,b.sourceId),found=officialRecords.get(id),matches=[],visualOverlaps=[],projection=projectedCoverage(b);
  for(const [k,v] of officialRecords){
   if(b.tile&&!k.startsWith(b.tile+'|'))continue;
   const sourceId=v.sourceId,match=sourceId===b.sourceId||b.sourcePartIds?.includes(sourceId);
   if(match&&v.footprints?.some(p=>{const box=bboxRing(p[0]);return box&&overlaps(box,bounds)}))matches.push([k,v]);
   else if(v.footprints?.length&&v.footprints.every(p=>{const box=bboxRing(p[0]);return box&&overlaps(box,bounds)&&projectedOverlapRatio(p[0],projection)>.83;}))visualOverlaps.push(k);
  }
  if(found&&!matches.some(([k])=>k===id))matches.push([id,found]);
  const syntheticBounds=[[bounds.minX,bounds.minZ],[bounds.maxX,bounds.minZ],[bounds.maxX,bounds.maxZ],[bounds.minX,bounds.maxZ]];
  const matchingFootprints=matches.flatMap(([,v])=>v.footprints||[]);
  const hull=hullOfMesh(b);
  // Source-derived mesh envelope is conservative additional clearance for overhangs.
  const rings=(b.footprints?.length?b.footprints:matchingFootprints.length?matchingFootprints:[[hull||syntheticBounds]]).map(p=>p[0]);
  if(hull&&!b.footprints?.length&&matchingFootprints.length)rings.push(hull);
  const good=b.meshes.filter(m=>Array.isArray(m.positions)&&m.positions.length>=9&&m.positions.length%3===0&&m.positions.every(Number.isFinite)&&Array.isArray(m.indices)&&m.indices.length%3===0&&m.indices.every(i=>Number.isInteger(i)&&i>=0&&i<m.positions.length/3)&&(m.atlas===null||Number.isInteger(m.atlas)&&Array.isArray(m.uvs)&&m.uvs.length===m.positions.length/3*2&&m.uvs.every(Number.isFinite)));
  if(!good.length||!good.some(m=>Number.isInteger(m.atlas)))continue;
  const conflicts=new Set();let invalid=false;for(const ring of rings){const hits=conflictingEdges(graph,ring);if(!hits){invalid=true;break}for(const hit of hits)conflicts.add(hit)}
  if(invalid){stats.texturedOmitted++;stats.texturedOmittedIds.push(b.sourceId);continue}
  if(conflicts.size&&!options.freeDrive){
   if(!routeAnchorSets.length){stats.texturedOmitted++;stats.texturedOmittedIds.push(b.sourceId);continue}
   for(const e of conflicts){e.playable=false;e.a.edges=e.a.edges.filter(x=>x!==e);e.b.edges=e.b.edges.filter(x=>x!==e)}
   const remains=routeAnchorSets.every(set=>{const r=routeThrough(graph,set);return !!r&&r.edges.length>1});
   if(!remains){for(const e of conflicts){e.playable=true;e.a.edges.push(e);e.b.edges.push(e)}stats.texturedOmitted++;stats.texturedOmittedIds.push(b.sourceId);continue}
   stats.closedForPhoto+=conflicts.size;stats.closedPhotoEdgeIds.push(...[...conflicts].map(e=>e.id));
  }
  for(const [k] of matches)replacement.add(k);for(const k of visualOverlaps){if(!replacement.has(k))stats.textureOverlapSuppressed++;replacement.add(k)}stats.texturedRenderedIds.push(b.sourceId);
  const x=(bounds.minX+bounds.maxX)/2,z=(bounds.minZ+bounds.maxZ)/2;
  put(textureIndex,chunkKey(x,z),{...b,footprints:b.footprints?.length?b.footprints:rings.map(r=>[r]),meshes:good,baseY:Number.isFinite(b.groundY)?b.groundY:Number.isFinite(found?.groundY)?found.groundY:matches.length?Math.min(...matches.map(([,v])=>v.groundY)):b.boundsXYZ[1]});stats.textured++;
 }
 for(const tile of official||[]){
  if(tile.kind!=='visual-building-lod1-footprint-extrusion')continue;
  for(const b of tile.buildings||[]){
   if(replacement.has(buildingKey(tile.tile,b.sourceId))){stats.officialReplaced++;continue}
   const height=Number(b.roofY)-Number(b.groundY);if(!Number.isFinite(height)||height<=0)continue;
   for(const polygon of b.footprints||[]){const box=bboxRing(polygon[0]);if(!box||!options.freeDrive&&!clearFootprint(graph,polygon[0])){stats.omitted++;continue}
    const k=chunkKey((box.minX+box.maxX)/2,(box.minZ+box.maxZ)/2);put(index,k,{polygon,height,groundY:Number(b.groundY),kind:'official',sourceId:b.sourceId});stats.official++;
   }
  }
 }
 const visible=options.freeDrive?visibleFootprintIndex(index,textureIndex):null;
 for(const b of osm?.buildings||[]){
  const h=actualOrSchematicHeight(b),height=h.height;if(!Number.isFinite(height))continue;
  for(const polygon of b.polygons||[]){const box=bboxRing(polygon[0]);if(!box)continue;
   if(options.freeDrive?polygonOverlapsVisible(visible,polygon,box):masks.some(mask=>overlaps(mask,box))){stats.osmMasked++;continue}
   if(!options.freeDrive&&!clearFootprint(graph,polygon[0])){stats.omitted++;continue}
   const k=chunkKey((box.minX+box.maxX)/2,(box.minZ+box.maxZ)/2);put(index,k,{polygon,height,kind:'osm',sourceId:b.id,heightBasis:h.basis});stats.osm++;
   if(h.basis==='sourceHeight')stats.osmHeightTagged++;else stats.osmHeightEstimated++;
  }
 }
 graph.edges=graph.edges.filter(e=>e.playable);return {index,textureIndex,masks,stats};
}
