/** Actual DGM terrain renderer (Land OÖ/DORIS, CC BY 4.0).
 * Optional independent visual layer, NEVER enable over flat buildings/roads.
 * Horizontal EPSG:31255; vertical EPSG:5778; metre scale. */
const finite=Number.isFinite;
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
function b64bytes(s){
 if(typeof s!=='string')throw new Error('DGM Float32 LE sample payload missing');
 if(typeof Buffer!=='undefined')return new Uint8Array(Buffer.from(s,'base64'));
 const raw=atob(s),a=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);return a;
}
function validGrid(d){const g=d?.grid,o=d?.origin;if(d?.version!==1||d.kind!=='official-dgm10m-terrain-raster'||o?.crs!=='EPSG:31255'||o?.verticalCRS!=='EPSG:5778'||o.xPositive!=='east'||o.zPositive!=='south'||o.yPositive!=='up'||![o.easting,o.northing,o.elevation].every(finite)||!Number.isInteger(g?.cols)||!Number.isInteger(g?.rows)||g.cols<2||g.rows<2||g.cols*g.rows>8000000||![g.stepMeters,g.firstSampleX,g.firstSampleZ,g.lastSampleX,g.lastSampleZ].every(finite)||g.stepMeters<=0||Math.abs(g.lastSampleX-g.firstSampleX-(g.cols-1)*g.stepMeters)>1e-5||Math.abs(g.lastSampleZ-g.firstSampleZ-(g.rows-1)*g.stepMeters)>1e-5||g.rowDirection!=='northToSouth')throw new Error('Invalid DGM metric pixel-center grid');return [g,o]}
export function createHeightfield(dataset,{samples}={}){
 const [g,o]=validGrid(dataset);const cols=g.cols,rows=g.rows,n=cols*rows,s=g.stepMeters;
 if(!samples){const bytes=b64bytes(g.float32LEBase64);if(bytes.byteLength!==n*4)throw Error('DGM byte count mismatch');const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);samples=new Float32Array(n);for(let i=0;i<n;i++)samples[i]=dv.getFloat32(i*4,true)}
 if(!(samples instanceof Float32Array)||samples.length!==n)throw Error('Expected exact Float32 sample count');
 const minX=g.firstSampleX,maxX=g.lastSampleX,minZ=g.firstSampleZ,maxZ=g.lastSampleZ,nd=finite(g.noDataValue)?Math.fround(g.noDataValue):null;
 const sampleAtIndex=(c,r)=>{if(!Number.isInteger(c)||!Number.isInteger(r)||c<0||c>=cols||r<0||r>=rows)return null;const h=samples[r*cols+c];return finite(h)&&h!==nd?h:null};
 const contains=(x,z)=>finite(x)&&finite(z)&&x>=minX-1e-8&&x<=maxX+1e-8&&z>=minZ-1e-8&&z<=maxZ+1e-8;
 function sampleAbsolute(x,z){if(!contains(x,z))return null;const qx=clamp((x-minX)/s,0,cols-1),qz=clamp((z-minZ)/s,0,rows-1),c=Math.min(cols-2,Math.floor(qx)),r=Math.min(rows-2,Math.floor(qz)),u=qx-c,v=qz-r,a=sampleAtIndex(c,r),b=sampleAtIndex(c+1,r),d=sampleAtIndex(c,r+1),e=sampleAtIndex(c+1,r+1);if([a,b,d,e].some(h=>h===null))return null;return (a*(1-u)+b*u)*(1-v)+(d*(1-u)+e*u)*v}
 const sampleY=(x,z)=>{const h=sampleAbsolute(x,z);return h===null?null:h-o.elevation};
 function normal(x,z){if(!contains(x,z))return null;const l=sampleY(Math.max(minX,x-s),z),r=sampleY(Math.min(maxX,x+s),z),n=sampleY(x,Math.max(minZ,z-s)),b=sampleY(x,Math.min(maxZ,z+s));if([l,r,n,b].some(h=>h===null))return null;const dx=(r-l)/(Math.min(maxX,x+s)-Math.max(minX,x-s)),dz=(b-n)/(Math.min(maxZ,z+s)-Math.max(minZ,z-s)),len=Math.hypot(dx,1,dz);return [-dx/len,1/len,-dz/len]}
 function featureGround(feature,x,z){const t=feature?.tags||feature?.way?.tags||feature?.way||feature||{},truth=v=>v!==undefined&&v!==null&&v!==false&&v!==0&&!['','no','false','0'].includes(String(v).toLowerCase());const layer=+(t.layer??0);const special=truth(t.bridge)||truth(t.tunnel)||truth(t.covered)||truth(t.indoor)||truth(t.water)||t.natural==='water'||(t.man_made==='pier'||t.man_made==='bridge')||(finite(layer)&&layer!==0);const h=sampleAbsolute(x,z);if(h===null)return{status:'outside-or-no-data',y:null,physical:false};if(special)return{status:'special-surface-needs-survey',y:null,physical:false,terrainAbsolute:h};return{status:'bare-earth-visual-candidate',y:h-o.elevation,terrainAbsolute:h,physical:false}}
 // Densify only visual road/ground lines. A caller can supply a source polygon
 // mask (point/segment) that excludes bridges/water/other special surfaces. Unlike
 // physics, this returns candidates and NEVER marks heights measured road deck.
 function sampleSurfacePolyline(points,feature,{maxSegmentMeters=s/2,excludedPoint,excludedSegment,maxPoints=100000}={}){
  if(!Array.isArray(points)||points.length<2||!finite(maxSegmentMeters)||maxSegmentMeters<=0||!Number.isInteger(maxPoints)||maxPoints<2)return{status:'invalid-polyline',points:[],physical:false};
  const out=[];for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1];if(!Array.isArray(a)||!Array.isArray(b)||![a[0],a[1],b[0],b[1]].every(finite))return{status:'invalid-polyline',points:[],physical:false};if(excludedSegment?.(a,b))return{status:'special-surface-needs-survey',points:[],physical:false};const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/maxSegmentMeters));if(out.length+count+1>maxPoints)return{status:'polyline-budget-exceeded',points:[],physical:false};for(let j=i?1:0;j<=count;j++){const t=j/count,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(excludedPoint?.(x,z))return{status:'special-surface-needs-survey',points:[],physical:false};const y=featureGround(feature,x,z);if(y.status!=='bare-earth-visual-candidate')return{status:y.status,points:[],physical:false};out.push([x,y.y,z])}}
  return{status:'bare-earth-visual-candidate',points:out,physical:false,source:dataset.source.attribution};
 }
 return Object.freeze({dataset,cols,rows,step:s,origin:Object.freeze({...o}),bounds:Object.freeze({minX,maxX,minZ,maxZ}),sampleAtIndex,contains,sampleAbsolute,sampleY,normal,featureGround,sampleSurfacePolyline,source:dataset.source});
}
// Clip a texture source to the metric chunk rectangle. Canvas row-zero is north.
export function orthoCrop(source,rect){const b=source?.bounds;if(!b||![b.minX,b.maxX,b.minZ,b.maxZ,rect?.minX,rect?.maxX,rect?.minZ,rect?.maxZ].every(finite)||b.maxX<=b.minX||b.maxZ<=b.minZ||rect.maxX<=rect.minX||rect.maxZ<=rect.minZ)return null;const minX=Math.max(b.minX,rect.minX),maxX=Math.min(b.maxX,rect.maxX),minZ=Math.max(b.minZ,rect.minZ),maxZ=Math.min(b.maxZ,rect.maxZ);if(maxX<=minX||maxZ<=minZ)return null;return {src:[(minX-b.minX)/(b.maxX-b.minX),(minZ-b.minZ)/(b.maxZ-b.minZ),(maxX-minX)/(b.maxX-b.minX),(maxZ-minZ)/(b.maxZ-b.minZ)],dst:[(minX-rect.minX)/(rect.maxX-rect.minX),(minZ-rect.minZ)/(rect.maxZ-rect.minZ),(maxX-minX)/(rect.maxX-rect.minX),(maxZ-minZ)/(rect.maxZ-rect.minZ)]}}
export function makeChunkTexture(THREE,sources,rect,{size=256,canvasFactory=()=>document.createElement('canvas'),fallback='#809276'}={}){
 const canvas=canvasFactory();canvas.width=canvas.height=size;const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('2D canvas unavailable');ctx.fillStyle=fallback;ctx.fillRect(0,0,size,size);let count=0;
 // Input ordering is deliberate: overview first then detail (north-up, no reprojection).
 for(const source of sources){const img=source.image,q=orthoCrop(source,rect);if(!img||!q)continue;const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h)continue;const [sx,sy,sw,sh]=q.src,[dx,dy,dw,dh]=q.dst;ctx.drawImage(img,sx*w,sy*h,sw*w,sh*h,dx*size,dy*size,dw*size,dh*size);count++}
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.flipY=true;tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.anisotropy=4;tex.userData={sources:count,bounds:rect};return tex;
}
export async function decodeOrthoSources(groundData){const all=[...(groundData?.overview?[groundData.overview]:[]),...(groundData?.tiles||[])];const result=await Promise.all(all.map(s=>new Promise(resolve=>{if(typeof s.dataUrl!=='string'||!/^data:image\/(?:jpeg|png|webp);base64,/.test(s.dataUrl))return resolve(null);const img=new Image();img.onload=()=>resolve({...s,image:img});img.onerror=()=>resolve(null);img.src=s.dataUrl})));return result.filter(Boolean)}
function axis(lo,hi,stride){const out=[];for(let i=lo;i<hi;i+=stride)out.push(i);out.push(hi);return out}
/** Stitch every chunk perimeter at original 10m sample positions even if its interior
 * is coarser. Shared vertices + normals match across unequal LOD and edge chunks. */
export function makeTerrainChunkGeometry(THREE,hf,cx,cz,{chunkCells=32,stride=1}={}){
 if(!Number.isInteger(cx)||!Number.isInteger(cz)||!Number.isInteger(chunkCells)||chunkCells<4||chunkCells>128||![1,2,4,8].includes(stride)||chunkCells%stride)throw Error('Invalid terrain chunk spec');
 const loC=cx*chunkCells,loR=cz*chunkCells,hiC=Math.min(hf.cols-1,loC+chunkCells),hiR=Math.min(hf.rows-1,loR+chunkCells);if(loC<0||loR<0||hiC<=loC||hiR<=loR)return null;
 const s=hf.step,rect={minX:hf.bounds.minX+loC*s,maxX:hf.bounds.minX+hiC*s,minZ:hf.bounds.minZ+loR*s,maxZ:hf.bounds.minZ+hiR*s},centerX=(rect.minX+rect.maxX)/2,centerZ=(rect.minZ+rect.maxZ)/2;
 const pos=[],norm=[],uv=[],indices=[],verts=new Map();let omitted=0;
 function index(c,r){const k=c+','+r;if(verts.has(k))return verts.get(k);const x=hf.bounds.minX+c*s,z=hf.bounds.minZ+r*s,h=hf.sampleY(x,z),normal=hf.normal(x,z);if(h===null||!normal){verts.set(k,-1);return -1}const i=pos.length/3;pos.push(x-centerX,h,z-centerZ);norm.push(...normal);uv.push((x-rect.minX)/(rect.maxX-rect.minX),1-(z-rect.minZ)/(rect.maxZ-rect.minZ));verts.set(k,i);return i}
 function tri(a,b,c){if(a<0||b<0||c<0){omitted++;return}indices.push(a,b,c)}
 const xs=axis(loC,hiC,stride),zs=axis(loR,hiR,stride);
 for(let r=0;r<zs.length-1;r++)for(let c=0;c<xs.length-1;c++){
  const a=xs[c],b=xs[c+1],n=zs[r],d=zs[r+1],NW=index(a,n),NE=index(b,n),SW=index(a,d),SE=index(b,d);
  // CCW from above: NW -> SW -> SE -> NE.
  const edge=(a===loC||b===hiC||n===loR||d===hiR)&&((b-a)>1||(d-n)>1);
  if(!edge){tri(NW,SW,NE);tri(SW,SE,NE);continue}
  const ring=[NW];if(a===loC)for(let t=n+1;t<d;t++)ring.push(index(a,t));ring.push(SW);if(d===hiR)for(let t=a+1;t<b;t++)ring.push(index(t,d));ring.push(SE);if(b===hiC)for(let t=d-1;t>n;t--)ring.push(index(b,t));ring.push(NE);if(n===loR)for(let t=b-1;t>a;t--)ring.push(index(t,n));
  const mid=index((a+b)/2,(n+d)/2);for(let i=0;i<ring.length;i++)tri(mid,ring[i],ring[(i+1)%ring.length]);
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeBoundingSphere();geometry.userData={rect,cx,cz,stride,sourceStepMeters:s,omittedTriangles:omitted,visualOnly:true};return {geometry,x:centerX,z:centerZ,rect,triangles:indices.length/3,vertices:pos.length/3};
}
/** Chunked visual-only terrain. Explicit opt-in; caller must use an isolated group or
 * fully align all other assets first. No interference with existing flat world. */
export function createTerrainStream(THREE,hf,{sources=[],chunkCells=32,radius=4,nearRadius=1,midRadius=2,textureSizeByStride={1:512,2:256,4:128,8:128},canvasFactory,unlit=true,materialFactory=null}={}){
 if(!Number.isInteger(radius)||radius<0||radius>8)throw Error('Invalid terrain stream radius');const group=new THREE.Group(),chunks=new Map();group.name='Linz DGM terrain (visual only)';group.userData={visualOnly:true,physical:false,source:hf.source};
 let lastCx=null,lastCz=null;
 const remove=(k,c)=>{group.remove(c.mesh);c.mesh.geometry.dispose();c.mesh.material.map?.dispose();c.mesh.material.dispose();chunks.delete(k)};
 function update(x,z){if(!hf.contains(x,z))return false;const span=hf.step*chunkCells,maxC=Math.ceil((hf.cols-1)/chunkCells)-1,maxR=Math.ceil((hf.rows-1)/chunkCells)-1,cx=Math.min(maxC,Math.floor((x-hf.bounds.minX)/span)),cz=Math.min(maxR,Math.floor((z-hf.bounds.minZ)/span));
  if(cx===lastCx&&cz===lastCz)return true;
  const wanted=new Map();
  for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++){const a=cx+dx,b=cz+dz;if(a<0||a>maxC||b<0||b>maxR)continue;const d=Math.max(Math.abs(dx),Math.abs(dz)),stride=d<=nearRadius?1:d<=midRadius?2:d<=midRadius+1?4:8;wanted.set(a+','+b,{a,b,stride})}
  for(const [k,c] of chunks)if(!wanted.has(k)||wanted.get(k).stride!==c.stride)remove(k,c);
  for(const [k,t] of wanted){if(chunks.has(k))continue;const m=makeTerrainChunkGeometry(THREE,hf,t.a,t.b,{chunkCells,stride:t.stride});if(!m)continue;const textureSize=typeof textureSizeByStride==='function'?textureSizeByStride(t.stride,m.rect,sources):textureSizeByStride[t.stride]||128;const map=sources.length?makeChunkTexture(THREE,sources,m.rect,{size:textureSize,...(canvasFactory?{canvasFactory}:{})}):null;const opts={map,color:map?0xffffff:0x91a386,side:THREE.FrontSide};const material=materialFactory?materialFactory(map):unlit?new THREE.MeshBasicMaterial(opts):new THREE.MeshStandardMaterial({...opts,roughness:.99,metalness:0});const mesh=new THREE.Mesh(m.geometry,material);mesh.position.set(m.x,0,m.z);mesh.receiveShadow=true;mesh.userData={terrain:true,visualOnly:true,rect:m.rect,stride:t.stride};group.add(mesh);chunks.set(k,{mesh,stride:t.stride,triangles:m.triangles,vertices:m.vertices})}
  lastCx=cx;lastCz=cz;return true;
 }
 function stats(){let triangles=0,vertices=0,texturePixels=0;for(const c of chunks.values()){triangles+=c.triangles;vertices+=c.vertices;const im=c.mesh.material.map?.image;if(im)texturePixels+=im.width*im.height}return{chunks:chunks.size,triangles,vertices,texturePixels,physical:false}}
 function dispose(){for(const [k,c] of chunks)remove(k,c);lastCx=null;lastCz=null;}
 return{group,update,stats,dispose};
}

/** Optional actual mapped bridge-outline exclusion. It identifies *horizontal* overlap
 * with source OSM areas only; contains neither bridge deck elevation nor road width.
 * Useful as extra visual conformance exclusion even when an OSM road lacks bridge tags. */
export function createBridgeOutlineMask(data,origin){
 if(data?.version!==1||!Array.isArray(data?.areas)||data.origin?.crs!=='EPSG:31255'||data.origin.xPositive!=='east'||data.origin.zPositive!=='south'||(origin&&(Math.abs(data.origin.easting-origin.easting)>1e-6||Math.abs(data.origin.northing-origin.northing)>1e-6)))throw Error('Bridge outline coordinate frame mismatch');
 const polys=[];const eps=1e-7;
 for(const a of data.areas){for(const p of a.polygons||[]){const outer=p.outer?.points,holes=(p.holes||[]).map(h=>h.points);if(!Array.isArray(outer)||outer.length<3||![outer,...holes].every(r=>Array.isArray(r)&&r.length>=3&&r.every(v=>Array.isArray(v)&&v.length>=2&&v.slice(0,2).every(finite))))continue;let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;for(const [x,z] of outer){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)}polys.push({id:a.osmId,name:a.name,outer,holes,minX,maxX,minZ,maxZ})}}
 const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const on=(a,b,p)=>Math.abs(orient(a,b,p))<=eps&&p[0]>=Math.min(a[0],b[0])-eps&&p[0]<=Math.max(a[0],b[0])+eps&&p[1]>=Math.min(a[1],b[1])-eps&&p[1]<=Math.max(a[1],b[1])+eps;
 function ringStatus(r,q){let inside=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[j],b=r[i];if(on(a,b,q))return 2;if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside?1:0}
 function covers(p,q){if(q[0]<p.minX-eps||q[0]>p.maxX+eps||q[1]<p.minZ-eps||q[1]>p.maxZ+eps)return false;const a=ringStatus(p.outer,q);if(a!==1)return a===2;return !p.holes.some(h=>ringStatus(h,q)===1)}
 function cross(a,b,c,d){const A=orient(a,b,c),B=orient(a,b,d),C=orient(c,d,a),D=orient(c,d,b);return(A*B<0&&C*D<0)||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b)}
 function ringCross(r,a,b){for(let i=0,j=r.length-1;i<r.length;j=i++)if(cross(a,b,r[j],r[i]))return true;return false}
 const pointIds=(x,z)=>{if(!finite(x)||!finite(z))return[];return [...new Set(polys.filter(p=>covers(p,[x,z])).map(p=>p.id))]};
 function segmentIds(a,b){if(!Array.isArray(a)||!Array.isArray(b)||![a[0],a[1],b[0],b[1]].every(finite))return[];const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),z0=Math.min(a[1],b[1]),z1=Math.max(a[1],b[1]);return [...new Set(polys.filter(p=>p.minX<=x1+eps&&p.maxX>=x0-eps&&p.minZ<=z1+eps&&p.maxZ>=z0-eps&&(covers(p,a)||covers(p,b)||ringCross(p.outer,a,b)||p.holes.some(h=>ringCross(h,a,b)))).map(p=>p.id))]}
 return{pointIds,segmentIds,excludedPoint:(x,z)=>pointIds(x,z).length>0,excludedSegment:(a,b)=>segmentIds(a,b).length>0,polygonCount:polys.length,source:data.source,physical:false};
}
