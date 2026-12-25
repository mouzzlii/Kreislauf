import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const threePath=process.argv[2];if(!threePath)throw Error('pass path to installed three/build/three.module.js');const THREE=await import(pathToFileURL(path.resolve(threePath)));
const src=process.argv[3];if(!src)throw Error('pass real-world path as 2nd argument');
const {createHeightfield}=await import(pathToFileURL(path.resolve(src,'real-linz-heightfield.mjs')));
const {prepareStreetSurfaces,buildStreetSurfaceArrays}=await import(pathToFileURL(path.resolve(src,'real-linz-surfaces.mjs')));
const d=JSON.parse(fs.readFileSync('slice-source.json')),g=d.dgm.grid,o=d.origin;
const raw=Buffer.from(g.float32LEBase64,'base64'),sample=(x,z)=>{const a=(x-g.firstSampleX)/g.stepMeters,b=(z-g.firstSampleZ)/g.stepMeters,c=Math.floor(a),r=Math.floor(b),u=a-c,v=b-r,h=(i,j)=>raw.readFloatLE((j*g.cols+i)*4)-248;return u+v<=1?h(c,r)*(1-u-v)+h(c+1,r)*u+h(c,r+1)*v:h(c+1,r+1)*(u+v-1)+h(c,r+1)*(1-u)+h(c+1,r)*(1-v)}
const groups=new Map();
const get=(key,mat)=>{if(!groups.has(key))groups.set(key,{key,mat,p:[],n:[],uv:[],i:[]});return groups.get(key)};
function addGeo(b,p,n,uv,ix,uv1=null){const k=b.p.length/3;for(let i=0;i<p.length;i+=3)b.p.push(p[i]-o[0],p[i+1],p[i+2]-o[2]);for(const v of n)b.n.push(v);for(const v of uv)b.uv.push(v);if(uv1){b.uv1??=[];for(const v of uv1)b.uv1.push(v)}for(const i of ix)b.i.push(i+k)}
for(const obj of d.buildings){
 try{
 const shape=new THREE.Shape(obj.polygon[0].map(p=>new THREE.Vector2(p[0],-p[1])));
 for(const hole of obj.polygon.slice(1))shape.holes.push(new THREE.Path(hole.map(p=>new THREE.Vector2(p[0],-p[1]))));
 const geo=new THREE.ExtrudeGeometry(shape,{depth:obj.height,bevelEnabled:false,steps:1});geo.rotateX(-Math.PI/2);
 const p=Array.from(geo.attributes.position.array),n=Array.from(geo.attributes.normal.array),base=Number.isFinite(obj.groundY)?obj.groundY:Math.min(...obj.polygon[0].map(v=>sample(...v)));
 if(!Number.isFinite(base))continue;
 for(let i=1;i<p.length;i+=3)p[i]+=base;
 for(let f=0;f<p.length/9;f++){const idx=f*9,isRoof=Math.abs(n[idx+1])>.65,key=isRoof?'roof':'shell',b=get(key,{kind:key});const ps=p.slice(idx,idx+9),ns=n.slice(idx,idx+9),uv=[];for(let j=0;j<9;j+=3)uv.push(isRoof?ps[j]/4:(Math.abs(ns[j])>.7?ps[j+2]:ps[j])/3,isRoof?ps[j+2]/4:ps[j+1]/3);addGeo(b,ps,ns,uv,[0,1,2])}
 geo.dispose();
 }catch(e){console.warn('building omitted',obj.sourceId,e.message)}
}
const atlasUse=new Set();
for(const obj of d.textured)for(const m of obj.meshes){const prefix=obj.sourceId==='Dreifaltigkeitssaeule_0'?'monument_':'';const k=prefix+(Number.isInteger(m.atlas)?'atlas'+m.atlas:'plain'+(m.sourceDiffuseColor||[.65,.64,.59]).join(','));const b=get(k,Number.isInteger(m.atlas)?{kind:'photo',atlas:m.atlas}:{kind:'plain',rgb:m.sourceDiffuseColor||[.65,.64,.59]});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(m.positions,3));geo.setIndex(m.indices);geo.computeVertexNormals();const uv=m.uvs?.length===m.positions.length/3*2?m.uvs.map((v,i)=>i%2?1-v:v):new Array(m.positions.length/3*2).fill(0);
 addGeo(b,m.positions,Array.from(geo.attributes.normal.array),uv,m.indices);geo.dispose();if(m.atlas!==null)atlasUse.add(m.atlas)
}
const gMinX=g.firstSampleX+Math.floor((d.bounds.minX-g.firstSampleX)/10)*10,gMinZ=g.firstSampleZ+Math.floor((d.bounds.minZ-g.firstSampleZ)/10)*10;
const Nx=Math.ceil((d.bounds.maxX-gMinX)/10),Nz=Math.ceil((d.bounds.maxZ-gMinZ)/10);const q=get('terrain',{kind:'terrain'}),pos=[],norm=[],uv=[],ids=[];
for(let z=0;z<=Nz;z++)for(let x=0;x<=Nx;x++){const wx=gMinX+10*x,wz=gMinZ+10*z;pos.push(wx,sample(wx,wz),wz);const dx=(sample(wx+10,wz)-sample(wx-10,wz))/20,dz=(sample(wx,wz+10)-sample(wx,wz-10))/20,L=Math.hypot(dx,1,dz);norm.push(-dx/L,1/L,-dz/L);uv.push(x/Nx,z/Nz)}
for(let z=0;z<Nz;z++)for(let x=0;x<Nx;x++){const a=z*(Nx+1)+x,b=a+1,c=a+Nx+1,e=c+1;ids.push(a,c,b,c,e,b)}addGeo(q,pos,norm,uv,ids);
// Keep visible registered pavement in exact polygons or explicit-width derived areas.
const rect={minX:gMinX,maxX:gMinX+10*Nx,minZ:gMinZ,maxZ:gMinZ+10*Nz};
const hf=createHeightfield(d.dgm),chunk=128;
function clip(poly,d){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=d(a),db=d(b),ina=da>=-1e-8,inb=db>=-1e-8;if(ina)out.push(a);if(ina!==inb){const t=da/(da-db);out.push(a.map((x,j)=>x+(b[j]-x)*t))}}return out}
function trim(poly){for(const f of [v=>v[0]-rect.minX,v=>rect.maxX-v[0],v=>v[2]-rect.minZ,v=>rect.maxZ-v[2]]){poly=clip(poly,f);if(poly.length<3)return []}return poly}
function pave(subset,kind){const dataset={...d.surfaces,areas:subset};const prepared=prepareStreetSurfaces(THREE,dataset,d.surfaces.origin,chunk);let count=0,sqM=0;
 for(let cx=Math.floor(rect.minX/chunk);cx<=Math.floor(rect.maxX/chunk);cx++)for(let cz=Math.floor(rect.minZ/chunk);cz<=Math.floor(rect.maxZ/chunk);cz++){
  for(const [material,arr] of buildStreetSurfaceArrays(prepared.index,cx+','+cz,hf,chunk)){const group=get('surface_'+material,{kind:'surface',surface:material});
   const scale={sett:2.5,road:2.08,path:1.8}[material];
   for(let i=0;i<arr.length;i+=9){const pu=trim([arr.slice(i,i+3),arr.slice(i+3,i+6),arr.slice(i+6,i+9)]);
    for(let j=1;j+1<pu.length;j++){const a=pu[0],b=pu[j],c=pu[j+1];const ar=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))*.5;if(ar<1e-8)continue;
     const xyz=[...a,...b,...c],nn=[],uv=[],uv1=[];
     for(const q of [a,b,c]){nn.push(...hf.normal(q[0],q[2]));uv.push((q[0]-rect.minX)/(rect.maxX-rect.minX),(q[2]-rect.minZ)/(rect.maxZ-rect.minZ));uv1.push(q[0]/scale,q[2]/scale)}
     addGeo(group,xyz,nn,uv,[0,1,2],uv1);count++;sqM+=ar;
    }
   }
  }
 }
 return {kind,triangleCount:count,clippedSqMetres:sqM,preparedSourceStats:prepared.stats}
}
const surfaceEvidence=[pave(d.surfaces.areas.filter(a=>a.kind!=='derived:tagged-width'),'exact-mapped-polygons'),pave(d.surfaces.areas.filter(a=>a.kind==='derived:tagged-width'),'derived-explicit-width-buffers')];
const mon=d.textured.find(b=>b.sourceId==='Dreifaltigkeitssaeule_0');if(!mon)throw Error('Official Dreifaltigkeitssaeule_0 missing');
const monPoly=mon.footprints[0];const mp=monPoly[0],shape=new THREE.Shape(mp.map(p=>new THREE.Vector2(p[0],-p[1])));
for(const hole of monPoly.slice(1))shape.holes.push(new THREE.Path(hole.map(p=>new THREE.Vector2(p[0],-p[1]))));
const proxyBase=Math.min(...mp.map(p=>sample(...p)),mon.boundsXYZ[1])-.5,proxyTop=mon.boundsXYZ[4],proxy=new THREE.ExtrudeGeometry(shape,{depth:proxyTop-proxyBase,bevelEnabled:false,steps:1});proxy.rotateX(-Math.PI/2);
const pp=Array.from(proxy.attributes.position.array),pn=Array.from(proxy.attributes.normal.array),pu=Array.from(proxy.attributes.uv.array);
for(let i=1;i<pp.length;i+=3)pp[i]+=proxyBase;addGeo(get('monument_collision',{kind:'collision-only'}),pp,pn,pu,Array.from({length:pp.length/3},(_,i)=>i));proxy.dispose();
const monument={sourceId:mon.sourceId,originalParts:mon.sourcePartIds?.length,actualTriangles:mon.meshes.reduce((z,m)=>z+m.indices.length/3,0),sourceBounds:mon.boundsXYZ,localCenter:[(mon.boundsXYZ[0]+mon.boundsXYZ[3])/2-o[0],mon.boundsXYZ[1],(mon.boundsXYZ[2]+mon.boundsXYZ[5])/2-o[2]],collisionBasis:'conservative projection of exact official source mesh; visual detail excluded from physics',localCollisionPolygon:mp.map(p=>[p[0]-o[0],p[1]-o[2]])};
const result={surfaceEvidence,monument,origin:o,terrainBounds:{minX:gMinX,maxX:gMinX+10*Nx,minZ:gMinZ,maxZ:gMinZ+10*Nz},spawn:[d.spawn[0]-o[0],sample(...d.spawn),d.spawn[1]-o[2]],groups:[...groups.values()],atlasUse:[...atlasUse],textured:d.textured.length,massing:d.buildings.length};
fs.writeFileSync('geometry.json',JSON.stringify(result));console.log(JSON.stringify({meshes:groups.size,triangles:[...groups.values()].reduce((s,g)=>s+g.i.length/3,0),textureAtlases:atlasUse.size,spawn:result.spawn}));
