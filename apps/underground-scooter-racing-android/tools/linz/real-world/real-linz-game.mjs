import * as THREE from 'three';
import {buildGraph,routeThrough,routeBetween,resolveAnchor,nearestNode,edgeAllowed,projectSegment,createRide,tickRide,reverseRide,positionRide,angleDiff,CHUNK,clamp} from './real-linz-core.mjs';
import {prepareRealFixtures,createFixtureRenderer} from './real-linz-fixtures.mjs';
import {buildBuildingIndex} from './real-linz-buildings.mjs';
import {createSponsorTourViewer} from './sponsor-tour-viewer.mjs';
import {createLinzTrams,tramClearance} from './real-linz-tram.mjs';
import {activeSponsorPlacements,createSponsorBillboards,createSponsorInfoPanel,EMPTY_SPONSOR_MANIFEST} from './sponsor-placements.mjs';
const $=id=>document.getElementById(id);
const input={left:false,right:false,throttle:false,brake:false};let graph,route,ride,scene,renderer,camera,rider,sponsorManifest=EMPTY_SPONSOR_MANIFEST,sponsorSlots=[],sponsorBoardCount=0,sponsorPanelId=null,ready=false,active=false,mapFull=false,buildingData,osmBuildingData,photoData,groundData,pbrData,treeData,fixtureData,publicBoardsData,streetPhotoData,treeTextureData,treeMaterialLoaded=0,streetPhotos=[],nearPhotoEntry=null,photoModalWasActive=false,realFixtureIndex,fixtureRenderer;
const chunks=new Map(),tramStopIndex=new Map(),routeEdges=new Set(),surfaceMaterials=new Map(),photoMaterials=new Map(),aerialTiles=[];let buildingIndex=new Map(),textureIndex=new Map(),buildingStats={},buildingCount=0,omittedBuildings=0,photoAtlasesLoaded=0,aerialLoaded=0,photoRendered=0;
const sticks={drive:{x:0,y:0,pointer:null},look:{x:0,y:0,pointer:null}};let reverseHold=0,reverseEngaged=false,stickLayout='drive-left';
const goalNames=['solarCity','Ebelsberg','Kleinmünchen','Hauptplatz','Urfahr'];const locationNames={route:goalNames,hauptplatz:['Hauptplatz','Urfahr'],urfahr:['Urfahr','Hauptplatz'],aec:['Ars Electronica Center','Hauptplatz']};let mode='route',activeNames=goalNames,anchors=[],routeTotal=0,frame=0,last=0,initialRoute=null,lastRerouteEdge=-1,waterData=null,waterPolygonCount=0,tramSystem=null,tramWarning=false;
const material=new Map();
const key=(x,z)=>Math.floor(x/CHUNK)+','+Math.floor(z/CHUNK);
function colorMat(color){if(!material.has(color))material.set(color,new THREE.MeshStandardMaterial({color,roughness:.89,metalness:.01,side:THREE.DoubleSide}));return material.get(color)}
function clipLine(a,b,x0,z0,x1,z1){
 let t0=0,t1=1;const dx=b.x-a.x,dz=b.z-a.z;
 for(const [p,q] of [[-dx,a.x-x0],[dx,x1-a.x],[-dz,a.z-z0],[dz,z1-a.z]]){if(!p){if(q<0)return null;continue}const r=q/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r);if(t0>t1)return null}
 return [{x:a.x+dx*t0,z:a.z+dz*t0},{x:a.x+dx*t1,z:a.z+dz*t1}]
}
function yEdge(e){return e.way.bridge?0.12:0.03+(Number(e.way.layer)||0)*.025}
function strip(arr,a,b,width,y,offset=0){
 const len=Math.hypot(b.x-a.x,b.z-a.z);if(len<.04)return;const px=(b.z-a.z)/len,pz=-(b.x-a.x)/len,h=width/2;
 const l=[a.x+px*(offset+h),y,a.z+pz*(offset+h)],r=[a.x+px*(offset-h),y,a.z+pz*(offset-h)],l2=[b.x+px*(offset+h),y,b.z+pz*(offset+h)],r2=[b.x+px*(offset-h),y,b.z+pz*(offset-h)];arr.push(...l,...r,...l2,...r,...r2,...l2)
}
function disk(arr,x,z,r,y){for(let i=0;i<8;i++){const a=i*Math.PI/4,b=(i+1)*Math.PI/4;arr.push(x,y,z,x+Math.cos(a)*r,y,z+Math.sin(a)*r,x+Math.cos(b)*r,y,z+Math.sin(b)*r)}}
function mesh(arr,mat,uvScale=0){if(!arr.length)return null;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));if(uvScale){const uv=[];for(let i=0;i<arr.length;i+=3)uv.push(arr[i]/uvScale,arr[i+2]/uvScale);geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));}geo.computeVertexNormals();return new THREE.Mesh(geo,mat)}
function findLocationAnchor(name){
 if(name!=='Ars Electronica Center')return resolveAnchor(graph.data,graph,name);
 const b=photoData?.buildings?.find(v=>v.sourceId==='AEC');if(!b||!Array.isArray(b.centerXZ))return -1;
 return nearestNode(graph,b.centerXZ[0],b.centerXZ[1],(n,i)=>n.edges.some(e=>edgeAllowed(e,i))).index;
}
function buildingIndexPrepare(){
 const result=buildBuildingIndex(graph,buildingData,osmBuildingData,photoData,Object.values(locationNames).map(names=>names.map(findLocationAnchor)).filter(set=>set.every(i=>i>=0)));
 buildingIndex=result.index;textureIndex=result.textureIndex;buildingStats=result.stats;
 buildingCount=buildingStats.official+buildingStats.osm+buildingStats.textured;omittedBuildings=buildingStats.omitted+buildingStats.texturedOmitted;
 const box=$('attrib');
 if(buildingStats.official||buildingStats.textured){box.append(' · Datenquelle: ');const a=document.createElement('a');a.href='https://3d.linz.at/';a.target='_blank';a.rel='noopener noreferrer';a.textContent='3d.linz.at';box.append(a,' (');const license=document.createElement('a');license.href='https://creativecommons.org/licenses/by/4.0/';license.target='_blank';license.rel='noopener noreferrer';license.textContent='CC BY 4.0';box.append(license,')');}
 if(buildingStats.osm)box.append(' · übrige OSM-Körper: Höhen schematisch');
}
async function loadTexture(uri,srgb=true,repeat=false){
 if(typeof uri!=='string'||!/^data:image\/(?:jpeg|png|webp);base64,/.test(uri))return null;
 return new Promise(resolve=>new THREE.TextureLoader().load(uri,tex=>{if(srgb)tex.colorSpace=THREE.SRGBColorSpace;if(repeat){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||4)}resolve(tex)},undefined,()=>resolve(null)));
}
async function loadLocalImages(){
 await Promise.all((photoData?.atlases||[]).map(async (a,i)=>{const tex=await loadTexture(a.dataUrl);if(tex){tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());photoMaterials.set(i,new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.92,metalness:0,side:THREE.DoubleSide}));photoAtlasesLoaded++;}return tex}));
 photoRendered=[...textureIndex.values()].flat().filter(b=>b.meshes.some(m=>photoMaterials.has(m.atlas))).length;
 for(const [name,files,scale] of [['road',['asphalt.jpg'],3],['path',['paving-diff.jpg','paving-normal.jpg','paving-rough.jpg'],1.8],['border',['paving-diff.jpg','paving-normal.jpg','paving-rough.jpg'],1.8],['wall',['wall-diff.jpg','wall-normal.jpg','wall-rough.jpg'],3],['roof',['roof-diff.jpg','roof-normal.jpg','roof-rough.jpg'],2]]){
  const [map,normalMap,roughnessMap]=await Promise.all(files.map((file,i)=>loadTexture(pbrData?.[file],i===0,true)));
  if(map){const mat=new THREE.MeshStandardMaterial({map,color:name==='road'?0xc5c5c5:name==='roof'?0xb3b6b5:0xe9e9e9,normalMap:normalMap||null,roughnessMap:roughnessMap||null,roughness:.93,metalness:0,side:THREE.DoubleSide});surfaceMaterials.set(name,{mat,scale});}
 }
 // No elevation correction: imagery lies just under vector roads and water.
 const allGround=[...(groundData?.overview?[groundData.overview]:[]),...(groundData?.tiles||[])].sort((a,b)=>(a.role==='overview'||a===groundData?.overview?0:1)-(b.role==='overview'||b===groundData?.overview?0:1));
 for(const tile of allGround){
  const b=tile.bounds;if(!b||![b.minX,b.maxX,b.minZ,b.maxZ].every(Number.isFinite)||b.maxX<=b.minX||b.maxZ<=b.minZ)continue;
  const tex=await loadTexture(tile.dataUrl);if(!tex)continue;
  const mat=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide});
  const geo=new THREE.PlaneGeometry(b.maxX-b.minX,b.maxZ-b.minZ);geo.rotateX(-Math.PI/2);
  const surface=new THREE.Mesh(geo,mat);const isOverview=tile.role==='overview'||tile===groundData?.overview;surface.position.set((b.minX+b.maxX)/2,isOverview?-.034:-.026,(b.minZ+b.maxZ)/2);scene.add(surface);aerialTiles.push({bounds:b,image:tex.image});aerialLoaded++;
 }
 if(aerialLoaded){$('attrib').append(' · Orthofotos: Stadt Linz 2023');if(allGround.some(t=>t.role==='overview'||t===groundData?.overview))$('attrib').append(' / basemap.at');}
 const sourceBox=$('sourceDetails');if(sourceBox){sourceBox.replaceChildren();const lines=[['Straßen, Gebäudegrundrisse, Wasser: © OpenStreetMap-Mitwirkende (ODbL), BBBike','https://www.openstreetmap.org/copyright'],['Datenquelle: 3d.linz.at · Gebäudedaten/Fototexturen (CC BY 4.0)','https://3d.linz.at/'],...(aerialLoaded?[['Datenquelle: Stadt Linz, Orthofotos 2023 · CC BY 4.0','https://www.linz.at/stadtentwicklung/stadtplan.php']]:[]),...(allGround.some(t=>t.role==='overview'||t===groundData?.overview)?[['Datenquelle: basemap.at · Orthofotoübersicht · CC BY 4.0','https://basemap.at/']]:[]),['Datenquelle: Stadt Linz, Baumkataster OGD (01.07.2026) · CC BY 4.0','https://data.linz.gv.at/katalog/umwelt/baumkataster/'],['Kartierte Möbel, Schilder und Werbeflächen: OpenStreetMap-Mitwirkende · ODbL','https://www.openstreetmap.org/copyright'],...(publicBoardsData?[['Datenquelle: webgis.linz.at · Stadt Linz, Öffentliche Plakatflächen (CC BY 4.0)','https://webgis.linz.at/']]:[]),...(streetPhotos.length?[['Original-Straßenfotos: Panoramax · CC BY-SA 4.0, Autoren im Bilddialog','https://panoramax.xyz/']]:[]),['Oberflächenmaterialien: Poly Haven · CC0','https://polyhaven.com/license']];
  for(const [label,url] of lines){const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';const div=document.createElement('div');div.append(a);sourceBox.append(div)}
 }
 const [barkTexture,broadleafTexture,coniferTexture]=await Promise.all([loadTexture(treeTextureData?.['bark-platanus.jpg'],true,true),loadTexture(treeTextureData?.['broadleaf-card.png']),loadTexture(treeTextureData?.['conifer-card.png'])]);
 treeMaterialLoaded=+!!barkTexture+ +!!broadleafTexture+ +!!coniferTexture;fixtureRenderer=realFixtureIndex?createFixtureRenderer(THREE,realFixtureIndex,{bark:barkTexture,broadleaf:broadleafTexture,conifer:coniferTexture}):null;
 if(surfaceMaterials.size){const a=document.createElement('a');a.href='https://polyhaven.com/license';a.rel='noopener noreferrer';a.target='_blank';a.textContent='Poly Haven CC0';$('attrib').append(' · Material: ',a);}
}
function prepareTramStops(data){
 for(const stop of data.tramStops||[]){if(!Number.isFinite(stop.x)||!Number.isFinite(stop.z)||Number(stop.layer)<0)continue;const k=key(stop.x,stop.z);if(!tramStopIndex.has(k))tramStopIndex.set(k,[]);tramStopIndex.get(k).push(stop)}
}
function drawTramStops(group,k){
 const stops=tramStopIndex.get(k)||[];if(!stops.length)return;
 const poleGeo=new THREE.BoxGeometry(.11,2.1,.11),signGeo=new THREE.BoxGeometry(.65,.39,.08);
 const poles=new THREE.InstancedMesh(poleGeo,colorMat(0x9ca5a1),stops.length),signs=new THREE.InstancedMesh(signGeo,colorMat(0xf19a49),stops.length);
 const m=new THREE.Matrix4();for(let i=0;i<stops.length;i++){const {x,z}=stops[i];m.makeTranslation(x,1.05,z);poles.setMatrixAt(i,m);m.makeTranslation(x,2.04,z);signs.setMatrixAt(i,m)}group.add(poles,signs);
}
function buildBuildings(group,k){
 const buffers=new Map();function use(kind){if(!buffers.has(kind))buffers.set(kind,{coords:[],normals:[],uv:[]});return buffers.get(kind)}
 for(const {polygon,height,kind} of buildingIndex.get(k)||[]){
  try{const first=polygon[0],shape=new THREE.Shape(first.map(p=>new THREE.Vector2(p[0],-p[1])));
   for(const hole of polygon.slice(1))if(hole.length>2)shape.holes.push(new THREE.Path(hole.map(p=>new THREE.Vector2(p[0],-p[1]))));
   const geo=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1});geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,n=geo.attributes.normal;
   for(let i=0;i<pos.count;i++){
    const isRoof=Math.abs(n.getY(i))>.65,name=(kind==='osm'?'osm-':'official-')+(isRoof?'roof':'wall'),b=use(name);
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
    b.coords.push(x,y,z);b.normals.push(nx,ny,nz);
    if(isRoof)b.uv.push(x/2,z/2);else b.uv.push((Math.abs(nx)>.7?z:x)/3,y/3);
   }geo.dispose();
  }catch{ /* invalid source polygon omitted; no placeholder */ }
 }
 for(const [name,b] of buffers){if(!b.coords.length)continue;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(b.coords,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.normals,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));const type=name.endsWith('roof')?'roof':'wall',isOsm=name.startsWith('osm');
  const mat=isOsm?colorMat(type==='roof'?0x99978c:0xc2c0b7):(surfaceMaterials.get(type)?.mat||colorMat(type==='roof'?0x92908a:0xb7b9b1));group.add(new THREE.Mesh(geo,mat));}
 const photoBuffers=new Map();
 for(const b of textureIndex.get(k)||[])for(const m of b.meshes){
   const atlas=Number.isInteger(m.atlas)&&photoMaterials.has(m.atlas)?m.atlas:null;
   if(!photoBuffers.has(atlas))photoBuffers.set(atlas,{pos:[],uv:[],idx:[]});const v=photoBuffers.get(atlas),offset=v.pos.length/3;
   for(let i=0;i<m.positions.length;i+=3)v.pos.push(m.positions[i],m.positions[i+1]-b.baseY,m.positions[i+2]);
   if(Array.isArray(m.uvs)&&m.uvs.length===m.positions.length/3*2){for(const uv of m.uvs)v.uv.push(uv);}else for(let i=0;i<m.positions.length;i+=3)v.uv.push(0,0);
   for(const i of m.indices)v.idx.push(i+offset);
 }
 for(const [atlas,v] of photoBuffers){if(!v.pos.length)continue;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v.pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(v.uv,2));geo.setIndex(v.idx);geo.computeVertexNormals();group.add(new THREE.Mesh(geo,photoMaterials.get(atlas)||colorMat(0xb7b9b1)));}
}
function disposeChunk(g){g.traverse(obj=>{if(obj.geometry)obj.geometry.dispose();if(obj.isInstancedMesh)obj.dispose?.()})}
function prepareFixtures(){
 realFixtureIndex=prepareRealFixtures(graph,treeData,fixtureData,buildingIndex,publicBoardsData);
 const box=$('attrib');box.append(' · Bäume: ');const a=document.createElement('a');a.href='https://data.linz.gv.at/katalog/umwelt/baumkataster/';a.rel='noopener noreferrer';a.target='_blank';a.textContent='Baumkataster Linz';box.append(a);
 if(realFixtureIndex.stats.publicBoardSource){box.append(' · Datenquelle: ');const b=document.createElement('a');b.href='https://webgis.linz.at/';b.textContent='webgis.linz.at';b.target='_blank';b.rel='noopener noreferrer';box.append(b)}
}
function createChunk(k){
 const [ix,iz]=k.split(',').map(Number),x0=ix*CHUNK,z0=iz*CHUNK,x1=x0+CHUNK,z1=z0+CHUNK;
 const group=new THREE.Group(),arrays={border:[],road:[],path:[],rails:[],center:[],guide:[],bridge:[]},processed=new Set();
 for(const e of graph.chunks.get(k)||[]){
  const seg=clipLine(e.a,e.b,x0,z0,x1,z1);if(!seg)continue;const [a,b]=seg,y=yEdge(e);
  if(e.tram){strip(arrays.rails,a,b,.10,y+.05,-.72);strip(arrays.rails,a,b,.10,y+.05,.72);continue}
  const w=e.width,path=e.way.kind==='path';
  strip(arrays.border,a,b,w+(path?.35:1.05),y-.005);strip(path?arrays.path:arrays.road,a,b,w,y+.005);
  if(w>6)strip(arrays.center,a,b,.10,y+.018);
  if(e.way.bridge){strip(arrays.bridge,a,b,.18,y+.04,-w/2);strip(arrays.bridge,a,b,.18,y+.04,w/2)}
  if(routeEdges.has(e.id))strip(arrays.guide,a,b,.30,y+.06);
  for(const [n,idx] of [[e.a,e.ai],[e.b,e.bi]]){
   if(key(n.x,n.z)!==k||processed.has(idx))continue;processed.add(idx);disk(path?arrays.path:arrays.road,n.x,n.z,w/2,y+.006)
  }
 }
 for(const [name,color] of Object.entries({border:0x9ca5a1,road:0x404a50,path:0xb6b0a1,rails:0xe9e5d7,center:0xc9c9b0,guide:0x3ce2c4,bridge:0xbbc5c6})){const surface=surfaceMaterials.get(name);const m=mesh(arrays[name],surface?.mat||colorMat(color),surface?.scale||0);if(m){if(name==='guide'){m.userData.guide=true;m.visible=ride?.assist!==false;}group.add(m)}}
 buildBuildings(group,k);drawTramStops(group,k);group.userData.fixtureInstances=fixtureRenderer?.renderChunk(group,k)||0;scene.add(group);return group;
}
function streamChunks(x,z){
 const cx=Math.floor(x/CHUNK),cz=Math.floor(z/CHUNK),needed=new Set();
 for(let i=cx-2;i<=cx+2;i++)for(let j=cz-2;j<=cz+2;j++){const k=i+','+j;if(graph.chunks.has(k)||buildingIndex.has(k)||textureIndex.has(k)||tramStopIndex.has(k)||realFixtureIndex?.trees.has(k)||realFixtureIndex?.fixtures.has(k))needed.add(k)}
 for(const k of needed)if(!chunks.has(k))chunks.set(k,createChunk(k));
 for(const [k,g] of chunks){if(needed.has(k))continue;scene.remove(g);disposeChunk(g);chunks.delete(k)}
}
function makeScooter(){
 const g=new THREE.Group();const body=colorMat(0x151f25),teal=colorMat(0x35d5b9),silver=colorMat(0xdce9e7),skin=colorMat(0xc9a88c),black=colorMat(0x202730);
 function box(x,y,z,w,h,d,m){const obj=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);obj.position.set(x,y,z);g.add(obj);return obj}
 function sphere(x,y,z,r,m){const obj=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),m);obj.position.set(x,y,z);g.add(obj)}
 for(const z of [-.6,.6]){const tyre=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.14,16),black);tyre.rotation.z=Math.PI/2;tyre.position.set(0,.25,z);g.add(tyre);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.125,.125,.15,10),silver);hub.rotation.z=Math.PI/2;hub.position.copy(tyre.position);g.add(hub)}
 box(0,.33,0,.33,.13,1.05,teal);const stem=box(0,.86,.54,.07,1.08,.07,silver);stem.rotation.x=-.11;box(0,1.4,.48,.65,.075,.075,body);
 box(0,1.02,-.16,.35,.64,.24,body);box(-.12,.62,-.13,.14,.53,.15,black);box(.12,.62,-.13,.14,.53,.15,black);
 const torso=box(0,1.43,-.14,.42,.48,.23,teal);torso.rotation.x=.12;
 sphere(0,1.79,-.08,.18,black);sphere(0,1.74,.01,.12,skin);
 for(const side of [-1,1]){const arm=box(side*.22,1.42,.15,.115,.12,.43,body);arm.rotation.y=side*.28}
 return g;
}
function drawWater(){
 const vertices=[];for(const area of waterData?.areas||[]){for(const poly of area.polygons||[]){
  const points=r=>{const a=(r?.points||[]).filter(v=>Number.isFinite(v[0])&&Number.isFinite(v[1]));if(a.length>1&&a[0][0]===a.at(-1)[0]&&a[0][1]===a.at(-1)[1])a.pop();return a.map(p=>new THREE.Vector2(p[0],p[1]))};
  const outer=points(poly.outer),holes=(poly.holes||[]).map(points).filter(h=>h.length>=3);if(outer.length<3)continue;
  try{const triangles=THREE.ShapeUtils.triangulateShape(outer,holes),all=[...outer,...holes.flat()];if(!triangles.length)continue;
   for(const t of triangles)for(const i of t)vertices.push(all[i].x,-.018,all[i].y);waterPolygonCount++;
  }catch{ /* bad source polygon omitted */ }
 }}
 const m=mesh(vertices,new THREE.MeshStandardMaterial({color:0x427e98,roughness:.36,metalness:.13,side:THREE.DoubleSide}));if(m)scene.add(m);
}
function initScene(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc8db);scene.fog=new THREE.Fog(0x9fc8db,115,850);
 camera=new THREE.PerspectiveCamera(63,innerWidth/innerHeight,.1,1400);
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;
 $('view').append(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xe4f6ff,0xa0a792,2.4));
 const sun=new THREE.DirectionalLight(0xffedc4,2.2);sun.position.set(-80,120,-100);scene.add(sun);
 const b=graph.bounds,w=b.maxX-b.minX+2000,h=b.maxZ-b.minZ+2000;
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(w,h),colorMat(0x869b83));ground.rotation.x=-Math.PI/2;ground.position.set((b.minX+b.maxX)/2,-.04,(b.minZ+b.maxZ)/2);scene.add(ground);drawWater();
 rider=makeScooter();scene.add(rider);tramSystem=createLinzTrams(THREE,scene,graph.data,graph);sponsorSlots=activeSponsorPlacements(sponsorManifest,new Date(),{bounds:graph.bounds});sponsorBoardCount=createSponsorBillboards(THREE,scene,sponsorManifest,{bounds:graph.bounds}).count;window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
}
let mapCache=null,mapCacheRoute=null;
function mapDraw(){
 const c=$('map'),ctx=c.getContext('2d'),W=c.width,H=c.height,p=ride.position;
 ctx.fillStyle='#12272a';ctx.fillRect(0,0,W,H);const b=graph.bounds;
 const size=mapFull?Math.max(b.maxX-b.minX,b.maxZ-b.minZ)*1.12:440;
 const centerX=mapFull?(b.maxX+b.minX)/2:p.x,centerZ=mapFull?(b.maxZ+b.minZ)/2:p.z;
 const to=(x,z)=>[(x-centerX)*W/size+W/2,(z-centerZ)*H/size+H/2];
 if(!mapFull||!mapCache||mapCacheRoute!==route){for(const {bounds,image} of aerialTiles){const tl=to(bounds.minX,bounds.minZ),br=to(bounds.maxX,bounds.maxZ);if(br[0]<0||br[1]<0||tl[0]>W||tl[1]>H)continue;ctx.globalAlpha=.78;ctx.drawImage(image,tl[0],tl[1],br[0]-tl[0],br[1]-tl[1]);ctx.globalAlpha=1;}}
 let es;if(mapFull&&mapCache&&mapCacheRoute===route){ctx.drawImage(mapCache,0,0);es=[]}else if(mapFull)es=graph.drawable;else{const set=new Set();for(let x=Math.floor((p.x-size/2)/CHUNK);x<=Math.floor((p.x+size/2)/CHUNK);x++)for(let z=Math.floor((p.z-size/2)/CHUNK);z<=Math.floor((p.z+size/2)/CHUNK);z++)for(const e of graph.chunks.get(x+','+z)||[])set.add(e);es=[...set]}
 for(const kind of ['road','tram','route']){ctx.beginPath();for(const e of es){if(kind==='route'&&!routeEdges.has(e.id)||kind==='tram'&&!e.tram||kind==='road'&&e.tram)continue;const a=to(e.a.x,e.a.z),b=to(e.b.x,e.b.z);ctx.moveTo(...a);ctx.lineTo(...b)}ctx.strokeStyle=kind==='road'?'#55757b':kind==='tram'?'#dca895':'#42e4c4';ctx.lineWidth=kind==='route'?2.8:kind==='tram'?1:1.4;ctx.stroke()}
 if(mapFull&&es.length){mapCache=document.createElement('canvas');mapCache.width=W;mapCache.height=H;mapCache.getContext('2d').drawImage(c,0,0);mapCacheRoute=route;}
 if(!mapFull&&realFixtureIndex){
  for(let ix=Math.floor((p.x-size/2)/CHUNK);ix<=Math.floor((p.x+size/2)/CHUNK);ix++)for(let iz=Math.floor((p.z-size/2)/CHUNK);iz<=Math.floor((p.z+size/2)/CHUNK);iz++){
   const k=ix+','+iz;ctx.fillStyle='#78bd78';for(const tree of realFixtureIndex.trees.get(k)||[]){const a=to(tree.x,tree.z);ctx.fillRect(a[0],a[1],1.2,1.2);}
   for(const item of [...(realFixtureIndex.referencePoints.get(k)||[]),...(realFixtureIndex.fixtures.get(k)||[])]){
    if(!['traffic-sign','traffic-signal','landmark','named-shop','advertising-board','advertising-billboard','advertising-column','advertising-other','public-noticeboard','board','column','poster-box','totem'].includes(item.kind))continue;
    const a=to(item.x,item.z);ctx.fillStyle=item.kind.startsWith('traffic')?'#e7d4a0':item.kind==='named-shop'?'#9cc7ed':item.kind==='landmark'?'#f3c775':'#edc0df';
    ctx.fillRect(a[0]-1,a[1]-1,2.1,2.1);
   }
  }
 }
 const [px,pz]=to(p.x,p.z);ctx.save();ctx.translate(px,pz);ctx.rotate(-ride.heading);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(-5,-5);ctx.lineTo(5,-5);ctx.closePath();ctx.fill();ctx.restore();
 ctx.fillStyle='#d5f3ed';ctx.font='bold 11px system-ui';ctx.fillText('N ↑',6,12);
 if(mapFull){ctx.fillStyle='#d5f3ed';ctx.font='bold 9px system-ui';for(let i=0;i<anchors.length;i++){const n=graph.nodes[anchors[i]],p=to(n.x,n.z);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(...p,2.5,0,Math.PI*2);ctx.fill();ctx.fillText(activeNames[i],p[0]+4,p[1])}}
}
function updateSponsorPanel(){
 const p=ride.position,near=sponsorSlots.find(s=>s.kind==='sponsor'&&Math.hypot(s.x-p.x,s.z-p.z)<15),id=near?.id||null;
 if(id===sponsorPanelId)return;sponsorPanelId=id;const host=$('sponsorInfo');host.replaceChildren();host.hidden=!id;
 if(!id)return;const panel=createSponsorInfoPanel(sponsorManifest,id,{bounds:graph.bounds,openExternal:url=>window.open(url,'_blank','noopener,noreferrer'),showTour:scenes=>{const running=active;release();active=false;const viewer=createSponsorTourViewer(THREE,scenes,{onClose:()=>{active=running;last=0;window.focus()}});if(!viewer)active=running;}});
 if(panel)host.append(panel);else host.hidden=true;
}
function readStreetPhotos(data){
 return (data?.photos||[]).filter(p=>p&&p.asset&&typeof p.asset.dataUrl==='string'&&/^data:image\/(?:jpeg|png|webp);base64,/.test(p.asset.dataUrl)&&p.asset.dataUrl.length<2500000&&Number.isFinite(p.location?.x)&&Number.isFinite(p.location?.z)&&typeof p.creator==='string'&&typeof p.license==='string'&&p.license.includes('BY-SA')).slice(0,8)
}
function updateNearbyPhoto(){
 const btn=$('nearPhoto');if(!btn)return;nearPhotoEntry=null;let d=60;for(const photo of streetPhotos){const dist=Math.hypot(photo.location.x-ride.position.x,photo.location.z-ride.position.z);if(dist<d){d=dist;nearPhotoEntry=photo}}
 btn.hidden=!nearPhotoEntry;if(nearPhotoEntry)btn.textContent='Originalfoto · '+Math.round(d)+' m';
}
function displayStreetPhoto(photo){
 if(!photo)return;const modal=$('photoModal'),image=$('photoImage'),title=$('photoTitle'),meta=$('photoMeta'),source=$('photoSource'),license=$('photoLicense');
 title.textContent=photo.label||photo.location.nearestWay||'Originalaufnahme';
 image.src=photo.asset.dataUrl;image.alt='Originale Straßenaufnahme '+(photo.label||'Linz');
 const direction=Number.isFinite(photo.headingDegrees)?Math.round(photo.headingDegrees)+'°':'unbekannt';
 meta.textContent=(photo.attribution||('© Panoramax / '+photo.creator))+' · '+String(photo.capturedAt||'Datum unbekannt').slice(0,10)+' · Blickrichtung '+direction+' · kein 360°-Panorama';
 source.href=/^https:\/\//.test(photo.sourceItemUrl||'')?photo.sourceItemUrl:'https://panoramax.xyz/';source.textContent='Originalquelle';
 license.href=/^https:\/\//.test(photo.licenseUrl||'')?photo.licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/';license.textContent=photo.license;
 const select=$('photoPick');select.value=photo.id;modal.hidden=false;
}
function openStreetPhoto(photo){
 if(!streetPhotos.length)return;photoModalWasActive=active;release();active=false;
 displayStreetPhoto(photo||streetPhotos[0]);$('photoClose').focus();
}
function closeStreetPhoto(){const modal=$('photoModal');if(modal.hidden)return;modal.hidden=true;$('photoImage').removeAttribute('src');active=photoModalWasActive;last=0;window.focus();}
function bindStreetPhotos(){
 const choose=$('photoPick');choose.replaceChildren();for(const photo of streetPhotos){const opt=document.createElement('option');opt.value=photo.id;opt.textContent=photo.label||photo.location.nearestWay;choose.append(opt)}
 $('photoSamples').hidden=!streetPhotos.length;$('photoSamples').onclick=()=>openStreetPhoto(streetPhotos[0]);
 $('nearPhoto').onclick=()=>openStreetPhoto(nearPhotoEntry);$('photoClose').onclick=closeStreetPhoto;choose.onchange=()=>displayStreetPhoto(streetPhotos.find(p=>p.id===choose.value));
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('photoModal').hidden){e.preventDefault();closeStreetPhoto()}});
}
function updateNearbyFixture(){
 const out=$('nearbyFixture');if(!out||!realFixtureIndex)return;
 const p=ride.position,cx=Math.floor(p.x/CHUNK),cz=Math.floor(p.z/CHUNK);let best=null,bestDist=24;
 for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){
  const k=i+','+j;for(const f of [...(realFixtureIndex.referencePoints.get(k)||[]),...(realFixtureIndex.fixtures.get(k)||[])]){
   let name=null,kind=f.kind;
   if(kind==='public-noticeboard')name=f.name||f.label||f.title||'Öffentliche Plakatfläche';
   else if(kind==='traffic-sign'){const tag=f.tags?.traffic_sign;name=tag==='city_limit'?'Ortstafel':tag==='maxspeed'?'Geschwindigkeitszeichen'+(/^[0-9]{1,3}$/.test(f.tags?.maxspeed||'')?' '+f.tags.maxspeed+' km/h':''):tag==='give_way'?'Vorrang geben':tag==='stop'?'Halt':tag==='AT:52.2'?'Einfahrt verboten':'Verkehrszeichen (Karteneintrag)';}
   else if(kind==='traffic-signal')name='Ampel / Querungsreferenz';
   else if(kind==='landmark'||kind==='named-shop')name=f.tags?.name;
   else if(['board','column','poster-box','totem','advertising-billboard','advertising-other','advertising-column'].includes(kind))name='Kartierte Werbefläche';
   if(!name)continue;const d=Math.hypot(p.x-f.x,p.z-f.z);if(d<bestDist){bestDist=d;best=name;}
  }
 }
 out.textContent=best?'Karteneintrag: '+best+' · '+Math.round(bestDist)+' m':'';
}
function updateHUD(){
 $('speed').textContent=Math.round(ride.speed*3.6);$('distance').textContent=(ride.distance/1000).toFixed(2);
 const roadName=ride.edge.way.name||({cycleway:'Radweg',path:'Weg',service:'Zufahrt',residential:'Nebenstraße',footway:'Fußweg'}[ride.edge.way.highway]||'Straße');
 const elem=$('road');elem.firstChild.nodeValue=roadName;
 let remaining=Math.max(0,ride.edge.length-ride.progress);const next=route.edges[ride.routeIndex+1];
 $('nav').textContent=ride.completed?'Ziel erreicht!':tramWarning?'Bim kreuzt · warten':ride.stop?'Ende des befahrbaren Wegs · Wenden':next&&next.way.name!==roadName?'Route: '+(next.way.name||'weiter')+' · '+Math.round(remaining)+' m':'Nächster Abschnitt · '+Math.round(remaining)+' m';
 let routeDistance=0;for(let i=0;i<ride.routeIndex;i++)routeDistance+=route.edges[i].length;
 const progress=ride.completed?1:clamp((routeDistance+ride.progress)/Math.max(route.distance,1),0,1);$('progressBar').style.width=(progress*100)+'%';
 $('stage').textContent=(progress*100).toFixed(0)+' % · '+(route.distance/1000).toFixed(1)+' km Route';
 $('assist').textContent='Route: '+(ride.assist?'AN':'AUS');$('assist').setAttribute('aria-pressed',String(ride.assist));
 $('mapLabel').textContent=mapFull?'gesamte Route':'nächste 440 m';
 $('toast').classList.toggle('show',ride.completed);if(ride.completed)$('toast').textContent=activeNames.at(-1).toUpperCase()+' ERREICHT ✓';
 if(frame%5===0){mapDraw();updateSponsorPanel();updateNearbyFixture();updateNearbyPhoto();}
}
let cameraHeading=0,lookYaw=0,lookPitch=.42,lookPointer=null,lookX=0,lookY=0;function render(dt){
 const p=ride.position;streamChunks(p.x,p.z);
 rider.position.set(p.x,.08,p.z);rider.rotation.y=ride.heading;
 lookYaw=angleDiff(lookYaw-sticks.look.x*dt*2.35,0);lookPitch=clamp(lookPitch+sticks.look.y*dt*.95,.04,1.05);cameraHeading+=angleDiff(ride.heading+lookYaw,cameraHeading)*Math.min(1,dt*4);
 const sin=Math.sin(cameraHeading),cos=Math.cos(cameraHeading),distance=8.7*Math.cos(lookPitch),target=new THREE.Vector3(p.x-sin*distance,1.5+8.7*Math.sin(lookPitch),p.z-cos*distance);
 camera.position.lerp(target,Math.min(1,dt*7));camera.lookAt(p.x+sin*(Math.abs(lookYaw)>.1?1.2:7),1.25,p.z+cos*(Math.abs(lookYaw)>.1?1.2:7));
 renderer.render(scene,camera);window.__LINZ_CONTROLS__={drive:{x:sticks.drive.x,y:sticks.drive.y,active:sticks.drive.pointer!==null},look:{x:sticks.look.x,y:sticks.look.y,active:sticks.look.pointer!==null},lookYaw,lookPitch,cameraHeading,stickLayout,speed:ride.speed,x:ride.position.x,z:ride.position.z,reverseEngaged};
}
function loop(t){requestAnimationFrame(loop);const dt=last?Math.min(.1,(t-last)/1000):.016;last=t;if(!active)return;
 const poses=tramSystem?.update(dt,ride.position)||[];
 const probe={x:ride.position.x+Math.sin(ride.heading)*Math.max(1,ride.speed*dt+1),z:ride.position.z+Math.cos(ride.heading)*Math.max(1,ride.speed*dt+1)};
 tramWarning=!tramClearance(probe,poses,.8)&&tramClearance(ride.position,poses,.35);
 const driveX=clamp(sticks.drive.x+(input.right?1:0)-(input.left?1:0),-1,1);
 let throttle=Math.max(+input.throttle,-sticks.drive.y,0),brake=Math.max(+input.brake,sticks.drive.y,0);
 if(sticks.drive.y>.22||input.brake){
  if(ride.speed<.18&&!reverseEngaged){reverseHold+=dt;if(reverseHold>.4){reverseEngaged=reverseRide(graph,ride);reverseHold=reverseEngaged?0:-2;}}
  if(reverseEngaged){throttle=Math.max(+input.brake,sticks.drive.y);brake=0}
 }else{reverseHold=0;reverseEngaged=false}
 if(tramWarning){ride.speed=0}else tickRide(graph,ride,{steer:driveX,throttle,brake},dt);
 updateRouteAfterDeviation();render(dt);if(frame++%3===0)updateHUD();
}
function setRoute(next){
 route=next;routeEdges.clear();for(const e of route.edges)routeEdges.add(e.id);
 for(const [k,g] of chunks){scene.remove(g);disposeChunk(g)}chunks.clear();
}
function updateRouteAfterDeviation(){
 if(ride.completed||ride.route.edges[ride.routeIndex]===ride.edge&&ride.route.nodes[ride.routeIndex]===ride.from||lastRerouteEdge===ride.edge.id)return;
 lastRerouteEdge=ride.edge.id;
 const onward=routeBetween(graph,ride.to,anchors.at(-1));if(!onward)return;
 const newRoute={nodes:[ride.from,...onward.nodes],edges:[ride.edge,...onward.edges],distance:ride.edge.length+onward.distance};
 setRoute(newRoute);ride.route=newRoute;ride.routeIndex=0;
}
function reset(){if(initialRoute&&route!==initialRoute)setRoute(initialRoute);lastRerouteEdge=-1;ride=createRide(graph,anchors[0],route);lookYaw=0;lookPitch=.42;reverseHold=0;reverseEngaged=false;
 if(mode==='hauptplatz'||mode==='aec'){
  const targets=(photoData?.buildings||[]).filter(b=>mode==='aec'?b.sourceId==='AEC':b.sourceId!=='AEC');
  const target=targets.sort((a,b)=>Math.hypot(a.centerXZ[0]-ride.position.x,a.centerXZ[1]-ride.position.z)-Math.hypot(b.centerXZ[0]-ride.position.x,b.centerXZ[1]-ride.position.z))[0];
  if(target)lookYaw=angleDiff(Math.atan2(target.centerXZ[0]-ride.position.x,target.centerXZ[1]-ride.position.z),ride.heading);
 }
 cameraHeading=ride.heading+lookYaw;const d=8.7*Math.cos(lookPitch);camera.position.set(ride.position.x-Math.sin(cameraHeading)*d,1.5+8.7*Math.sin(lookPitch),ride.position.z-Math.cos(cameraHeading)*d);$('toast').classList.remove('show');updateHUD();render(.016);}
function switchLocation(nextMode){
 if(!locationNames[nextMode]||nextMode===mode)return true;
 const chosen=locationNames[nextMode],nextAnchors=chosen.map(findLocationAnchor),next=routeThrough(graph,nextAnchors);
 if(!next||next.edges.length<2)return false;
 mode=nextMode;activeNames=chosen;anchors=nextAnchors;initialRoute=next;setRoute(next);reset();
 window.__LINZ_READY__.mode=mode;window.__LINZ_READY__.spawn=mode==='route'?'solarCity':chosen[0];return true;
}
function resetStick(name){const v=sticks[name],old=v.pointer;v.x=v.y=0;v.pointer=null;const stick=document.querySelector('[data-stick="'+name+'"]');if(stick){if(old!==null&&stick.hasPointerCapture?.(old)){try{stick.releasePointerCapture(old)}catch{}}stick.style.setProperty('--dx','0px');stick.style.setProperty('--dy','0px');stick.classList.remove('active')}}
function release(){for(const k of Object.keys(input))input[k]=false;for(const name of Object.keys(sticks))resetStick(name);const oldLook=lookPointer;lookPointer=null;const view=renderer?.domElement;if(oldLook!==null&&view?.hasPointerCapture?.(oldLook)){try{view.releasePointerCapture(oldLook)}catch{}}reverseHold=0;reverseEngaged=false}
function applyStickLayout(layout,persist=true){
 if(!['drive-left','drive-right'].includes(layout))return;
 release();stickLayout=layout;
 const left=$('leftStick'),right=$('rightStick');
 for(const [el,role] of [[left,layout==='drive-left'?'drive':'look'],[right,layout==='drive-left'?'look':'drive']]){
  el.dataset.stick=role;el.querySelector('b').textContent=role==='drive'?'FAHREN':'UMSEHEN';
  el.setAttribute('aria-label',role==='drive'?'Fahr-Joystick: vorwärts, bremsen, rückwärts, links, rechts':'Kamera-Joystick: frei umsehen und neigen');
 }
 $('layoutSelect').value=layout;$('swapSticks').textContent=layout==='drive-left'?'Sticks L/R':'Sticks R/L';$('swapSticks').setAttribute('aria-label','Joystick-Seiten tauschen');
 if(persist){try{localStorage.setItem('usr-real-linz-stick-layout-v1',layout)}catch{}if(parent!==window)parent.postMessage({type:'usr-real-linz-stick-layout',layout},'*')}
}
function bindStick(stick){
 function move(e){const name=stick.dataset.stick,v=sticks[name],r=stick.getBoundingClientRect(),rx=(e.clientX-r.left-r.width/2)/(r.width*.37),ry=(e.clientY-r.top-r.height/2)/(r.height*.37),length=Math.hypot(rx,ry),d=length<.14?0:Math.min(1,(length-.14)/.86);
  v.x=length?rx/length*d:0;v.y=length?ry/length*d:0;stick.style.setProperty('--dx',(v.x*r.width*.37)+'px');stick.style.setProperty('--dy',(v.y*r.height*.37)+'px');}
 stick.addEventListener('pointerdown',e=>{const v=sticks[stick.dataset.stick];if(v.pointer!==null)return;e.preventDefault();v.pointer=e.pointerId;stick.setPointerCapture(e.pointerId);stick.classList.add('active');$('tip').textContent='';move(e)});
 stick.addEventListener('pointermove',e=>{if(e.pointerId===sticks[stick.dataset.stick].pointer){e.preventDefault();move(e)}});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(e.pointerId===sticks[stick.dataset.stick].pointer)resetStick(stick.dataset.stick)});
}
function bind(){
 try{applyStickLayout(localStorage.getItem('usr-real-linz-stick-layout-v1')||'drive-left',false)}catch{};if(parent!==window)parent.postMessage({type:'usr-real-linz-stick-layout-request'},'*');$('swapSticks').onclick=()=>applyStickLayout(stickLayout==='drive-left'?'drive-right':'drive-left');$('layoutSelect').onchange=()=>applyStickLayout($('layoutSelect').value);
 const keymap={arrowup:'throttle',w:'throttle',arrowdown:'brake',s:'brake',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
 window.addEventListener('keydown',e=>{const k=keymap[e.key.toLowerCase()];if(k&&active){input[k]=true;$('tip').textContent='';e.preventDefault()}});window.addEventListener('keyup',e=>{const k=keymap[e.key.toLowerCase()];if(k)input[k]=false});
 window.addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});window.addEventListener('pagehide',release);window.addEventListener('resize',release);window.addEventListener('orientationchange',release);
 for(const stick of document.querySelectorAll('[data-stick]'))bindStick(stick);
 const view=renderer.domElement;
 view.addEventListener('pointerdown',e=>{if(lookPointer!==null)return;lookPointer=e.pointerId;lookX=e.clientX;lookY=e.clientY;view.setPointerCapture(e.pointerId)});
 view.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer)return;const dx=e.clientX-lookX,dy=e.clientY-lookY;lookX=e.clientX;lookY=e.clientY;lookYaw=angleDiff(lookYaw-dx*.008,0);lookPitch=clamp(lookPitch+dy*.004,.04,1.05);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,e=>{if(e.pointerId===lookPointer)lookPointer=null});
 $('centerLook').onclick=()=>{lookYaw=0;lookPitch=.42};
 $('restart').onclick=()=>{release();reset()};$('assist').onclick=()=>{ride.assist=!ride.assist;for(const group of chunks.values())for(const child of group.children)if(child.userData.guide)child.visible=ride.assist;updateHUD()};$('reverse').onclick=()=>{if(!reverseRide(graph,ride)){$('tip').textContent='Zum Wenden anhalten – nur auf Wegen ohne Einbahnregelung.';setTimeout(()=>$('tip').textContent='',3500)}};
 $('mapToggle').onclick=()=>{mapFull=!mapFull;mapDraw();updateHUD()};$('exit').onclick=()=>{release();if(parent!==window){parent.postMessage({type:'usr-real-linz-exit'},'*');active=false}else{active=false;$('loading').style.display='grid';$('loadText').textContent='Fahrt pausiert.'}};
 $('launch').onclick=()=>{if(!ready)return;if(!switchLocation($('location').value)){$('loadText').textContent='Dieser Start ist noch nicht auf befahrbaren Wegen erreichbar.';return}active=true;$('loading').style.display='none';window.focus();if(renderer.domElement)renderer.domElement.focus();};
 window.addEventListener('message',e=>{if(e.source!==parent)return;if(e.data?.type==='usr-real-linz-stick-layout-state'){if(e.data.layout!==stickLayout)applyStickLayout(e.data.layout,false);return}if(e.data?.type==='usr-linz-pause'){release();active=false}if(e.data?.type==='usr-linz-resume'&&ready){active=true;window.focus()}});
}
async function start(){
 try{
 const data=JSON.parse($('data').textContent);graph=buildGraph(data);buildingData=JSON.parse($('buildings').textContent||'null');osmBuildingData=JSON.parse($('osmBuildings').textContent||'null');photoData=JSON.parse($('photoBuildings').textContent||'null');groundData=JSON.parse($('groundData').textContent||'null');pbrData=JSON.parse($('pbrData').textContent||'null');treeData=JSON.parse($('treeData').textContent||'null');fixtureData=JSON.parse($('fixtureData').textContent||'null');publicBoardsData=JSON.parse($('publicBoardsData').textContent||'null');streetPhotoData=JSON.parse($('streetPhotoData').textContent||'null');treeTextureData=JSON.parse($('treeTextureData').textContent||'null');streetPhotos=readStreetPhotos(streetPhotoData);sponsorManifest=JSON.parse($('sponsors').textContent||'null')||EMPTY_SPONSOR_MANIFEST;waterData=JSON.parse($('water').textContent||'null');
 anchors=goalNames.map(name=>resolveAnchor(data,graph,name));
 if(anchors[0]<0||anchors.at(-1)<0)throw Error('Die verifizierten Start-/Zielknoten fehlen.');
 const valid=anchors.filter(i=>i>=0);buildingIndexPrepare();prepareFixtures();route=routeThrough(graph,valid);
 if(!route||route.edges.length<2)throw Error('Keine durchgehende befahrbare Verbindung von solarCity bis Urfahr gefunden.');
 initialRoute=route;routeTotal=route.distance;for(const e of route.edges)routeEdges.add(e.id);prepareTramStops(data);
 initScene();await loadLocalImages();bind();bindStreetPhotos();reset();ready=true;window.__LINZ_READY__={nodes:graph.nodes.length,segments:graph.edges.length,routeKm:route.distance/1000,anchors:valid.length,drawables:graph.drawable.length,tramStops:[...tramStopIndex.values()].reduce((s,a)=>s+a.length,0),buildings:buildingCount,omittedBuildings,waterPolygons:waterPolygonCount,tramRuns:tramSystem?.runs.length||0,tramUnits:tramSystem?.trains.length||0,sponsorBoards:sponsorBoardCount,buildingStats,fixtureStats:realFixtureIndex?.stats,streetPhotoCount:streetPhotos.length,treeMaterialCount:treeMaterialLoaded,loadedFixtureInstances:[...chunks.values()].reduce((s,c)=>s+(c.userData.fixtureInstances||0),0),photoAtlasesLoaded,photoRendered,aerialLoaded,mode,spawn:'solarCity',renderer:renderer.info.render};
 $('loadText').textContent='Echte Linzer Wege · '+(route.distance/1000).toFixed(1)+' km Route. '+photoRendered+' Gebäude mit originalen Linzer Foto-Fassaden, '+buildingStats.official+' amtliche Gebäudekörper und '+buildingStats.osm+' OSM-Körper (überwiegend geschätzte Höhen). '+aerialLoaded+' echte Luftbildkacheln. '+(realFixtureIndex?.stats.treeRendered||0).toLocaleString('de-AT')+' Bäume an echten Standorten, '+(realFixtureIndex?.stats.fixtureSource||0).toLocaleString('de-AT')+' kartierte Stadtobjekte; Schilderpositionen teils Referenzknoten, Werbeinhalte und unbekannte Abmessungen schematisch. Flaches Gelände; freie Abbiegemöglichkeiten, kein vollständiger Fotorealismus.';
 $('location').hidden=false;$('layoutSelect').hidden=false;$('launch').hidden=false;requestAnimationFrame(loop);
 }catch(e){window.__LINZ_ERROR__=String(e?.stack||e);$('loadText').textContent='Stadtstrecke konnte nicht geladen werden: '+e.message;console.error(e)}
}
start();
