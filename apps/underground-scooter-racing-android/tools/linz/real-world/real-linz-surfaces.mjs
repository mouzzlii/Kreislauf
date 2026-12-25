/** Actual mapped planar surface polygons. EPSG31255 metres; near-rendered DGM10m triangle
 * interpolation preserves the terrain under each PBR polygon. No collision/drive changes. */
const EPS=1e-8;
export const classifySurface=s=>/^(sett|paving_stones|cobblestone|unhewn_cobblestone|bricks)$/.test(s)?'sett':s==='asphalt'?'road':/^(concrete|concrete:plates|concrete:lanes)$/.test(s)?'path':null;
const ringPoints=r=>{if(!Array.isArray(r)||r.length<3||!r.every(p=>Array.isArray(p)&&p.slice(0,2).every(Number.isFinite)))return null;const p=r.map(a=>[+a[0],+a[1]]);if(p.length>3&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();return p;};
function bounds(p){let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;for(const [x,z] of p){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);}return{minX,maxX,minZ,maxZ};}
function intersects(a,b){return a.minX<b.maxX+EPS&&a.maxX>b.minX-EPS&&a.minZ<b.maxZ+EPS&&a.maxZ>b.minZ-EPS;}
function clip(poly,d){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=d(a),db=d(b),ina=da>=-EPS,inb=db>=-EPS;if(ina)out.push(a);if(ina!==inb){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return out;}
function rectClip(poly,b){for(const d of [p=>p[0]-b.minX,p=>b.maxX-p[0],p=>p[1]-b.minZ,p=>b.maxZ-p[1]]){poly=clip(poly,d);if(poly.length<3)return [];}return poly;}
function cross(a,b,c){return(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);}
function ringContains(r,p){let inside=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[j],b=r[i];if(Math.abs(cross(a,b,p))<EPS&&p[0]>=Math.min(a[0],b[0])-EPS&&p[0]<=Math.max(a[0],b[0])+EPS&&p[1]>=Math.min(a[1],b[1])-EPS&&p[1]<=Math.max(a[1],b[1])+EPS)return true;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
const covered=(p,x)=>x[0]>=p.bounds.minX-EPS&&x[0]<=p.bounds.maxX+EPS&&x[1]>=p.bounds.minZ-EPS&&x[1]<=p.bounds.maxZ+EPS&&ringContains(p.outer,x)&&!p.holes.some(h=>ringContains(h,x));
function supported(a){const t=a.tags||{},truth=v=>v!==undefined&&v!==null&&v!==false&&v!==0&&!['','no','false','0'].includes(String(v).toLowerCase());return !truth(t.bridge)&&!truth(t.tunnel)&&!truth(t.covered)&&!truth(t.indoor)&&!truth(t.water)&&!(Number(t.layer)||0);}
export function prepareStreetSurfaces(THREE,dataset,origin,chunkSize){
 const index=new Map(),stats={sourceAreas:dataset?.areas?.length||0,renderAreas:0,renderPolygons:0,holes:0,unknownMaterial:0,invalid:0,sourceSqMeters:0};
 if(!dataset||dataset.version!==1||!Array.isArray(dataset.areas))return {index,stats,containsAll:()=>false};
 if(dataset.origin?.crs!=='EPSG:31255'||dataset.origin.xPositive!=='east'||dataset.origin.zPositive!=='south'||Math.abs(dataset.origin.easting-origin.easting)>EPS||Math.abs(dataset.origin.northing-origin.northing)>EPS)throw Error('Surface origin mismatch');
 for(const a of dataset.areas){const material=classifySurface(a.surface||'');if(!material||!supported(a)){stats.unknownMaterial++;continue;}let rendered=false;
  for(const p of a.polygons||[]){const outer=ringPoints(p.outer),holes=(p.holes||[]).map(ringPoints);if(!outer||holes.some(h=>!h)){stats.invalid++;continue;}
   let triangles;try{const rings=[outer,...holes],all=rings.flat();triangles=THREE.ShapeUtils.triangulateShape(outer.map(p=>new THREE.Vector2(...p)),holes.map(r=>r.map(p=>new THREE.Vector2(...p)))).map(t=>t.map(i=>all[i]));}catch{stats.invalid++;continue;}
   if(!triangles.length){stats.invalid++;continue;}const b=bounds(outer),poly={osmId:a.osmId,material,surface:a.surface,outer,holes,bounds:b,triangles,kind:a.kind};
   for(let x=Math.floor(b.minX/chunkSize);x<=Math.floor(b.maxX/chunkSize);x++)for(let z=Math.floor(b.minZ/chunkSize);z<=Math.floor(b.maxZ/chunkSize);z++){const k=x+','+z;if(!index.has(k))index.set(k,[]);index.get(k).push(poly);}
   stats.renderPolygons++;stats.holes+=holes.length;rendered=true;
  }if(rendered){stats.renderAreas++;stats.sourceSqMeters+=Number(a.areaSqMeters)||0;}
 }
 function containsAll(points){if(!points.length)return false;const k=Math.floor(points[0][0]/chunkSize)+','+Math.floor(points[0][1]/chunkSize);return(index.get(k)||[]).some(p=>points.every(q=>covered(p,q)));}
 return {index,stats,containsAll};
}
// Clip each source triangle to the exact DGM10m cells and their NW-SW-NE / SW-SE-NE
// diagonal to prevent mesh floating/intersection on slopes. Shared edges remain source-aligned.
export function buildStreetSurfaceArrays(index,k,hf,chunkSize){
 const [ix,iz]=k.split(',').map(Number),rect={minX:ix*chunkSize,maxX:(ix+1)*chunkSize,minZ:iz*chunkSize,maxZ:(iz+1)*chunkSize},out=new Map(),step=hf.step;
 for(const p of index.get(k)||[]){let arr=out.get(p.material);if(!arr){arr=[];out.set(p.material,arr);}const level=(p.kind==='highway:pedestrian'||p.kind==='place:square') ? .045 : (p.kind.startsWith('area:') ? .035 : .028);
  for(const triangle of p.triangles){if(!intersects(bounds(triangle),rect))continue;const part=rectClip(triangle,rect);if(part.length<3)continue;const b=bounds(part),c0=Math.max(0,Math.floor((b.minX-hf.bounds.minX)/step)),c1=Math.min(hf.cols-2,Math.floor((b.maxX-hf.bounds.minX)/step)),r0=Math.max(0,Math.floor((b.minZ-hf.bounds.minZ)/step)),r1=Math.min(hf.rows-2,Math.floor((b.maxZ-hf.bounds.minZ)/step));
   for(let c=c0;c<=c1;c++)for(let r=r0;r<=r1;r++){const x0=hf.bounds.minX+c*step,z0=hf.bounds.minZ+r*step,cell=rectClip(part,{minX:x0,maxX:x0+step,minZ:z0,maxZ:z0+step});if(cell.length<3)continue;const A=hf.sampleY(x0,z0),B=hf.sampleY(x0+step,z0),D=hf.sampleY(x0,z0+step),E=hf.sampleY(x0+step,z0+step);if([A,B,D,E].some(v=>v===null||!Number.isFinite(v)))continue;
    for(const lower of [false,true]){const cut=clip(cell,q=> (lower?1:-1)*((q[0]-x0+q[1]-z0)-step));if(cut.length<3)continue;const yy=q=>{const u=(q[0]-x0)/step,v=(q[1]-z0)/step;return level+(lower?E+(D-E)*(1-u)+(B-E)*(1-v):A+(B-A)*u+(D-A)*v);};
     for(let i=1;i<cut.length-1;i++){let a=cut[0],b=cut[i],d=cut[i+1];const signed=cross(a,b,d);if(Math.abs(signed)<EPS)continue;if(signed>0)[b,d]=[d,b];for(const q of [a,b,d])arr.push(q[0],yy(q),q[1]);}
    }
   }
  }
 }
 return out;
}
