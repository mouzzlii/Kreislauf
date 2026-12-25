import * as THREE from 'three';
import {DEFAULT_CAMERA_MODE,validCameraMode,createAdaptiveCamera,resetAdaptiveCamera,lockDriveReference,manualCameraDelta,stepAdaptiveCamera,adaptiveLens} from './real-linz-adaptive-camera.mjs';
import {DEFAULT_VIEW_MODE,DEFAULT_HUD_MODE,validViewMode,validHudMode,viewFov,neutralPitch,limitViewPitch,rotateView,firstPersonPose,chasePose} from './real-linz-view.mjs';
import {makeDetailedScooter} from './real-linz-scooter.mjs';
import {advanceDirectionalRide,normalizedStick,DIRECTION_LIMITS} from './real-linz-direction-drive.mjs';
import {cameraBuildingHit,cameraClearDistance,cameraResetHeading,cameraPositionSafe} from './real-linz-camera.mjs';
import {buildGraph,routeThrough,routeBetween,resolveAnchor,nearestNode,edgeAllowed,projectSegment,createRide,tickRide,reverseRide,positionRide,angleDiff,CHUNK,clamp} from './real-linz-core.mjs';
import {buildFreeCollisionWorld,createFreeRide,advanceFreeRide,nearestRoad,freeTurnAround,PLAYER_RADIUS,planClearGuide} from './real-linz-free-drive.mjs';
import {VISUAL_LIMITS,createAerialMaterial,createSchematicFacadeMaterial,setupDaylight} from './real-linz-visuals.mjs';
import {prepareRealFixtures,createFixtureRenderer} from './real-linz-fixtures.mjs';
import {createGameElevation} from './real-linz-elevation.mjs';
import {prepareStreetSurfaces,buildStreetSurfaceArrays,classifySurface} from './real-linz-surfaces.mjs';
import {createTerrainStream} from './real-linz-heightfield.mjs';
import {buildBuildingIndex} from './real-linz-buildings.mjs';
import {createSponsorTourViewer} from './sponsor-tour-viewer.mjs';
import {createLinzTrams,tramClearance} from './real-linz-tram.mjs';
import {activeSponsorPlacements,createSponsorBillboards,createSponsorInfoPanel,EMPTY_SPONSOR_MANIFEST} from './sponsor-placements.mjs';
const $=id=>document.getElementById(id);
const input={left:false,right:false,throttle:false,brake:false};let graph,route,ride,scene,renderer,camera,rider,sponsorManifest=EMPTY_SPONSOR_MANIFEST,sponsorSlots=[],sponsorBoardCount=0,sponsorPanelId=null,ready=false,active=false,mapFull=false,buildingData,osmBuildingData,photoData,groundData,pbrData,treeData,fixtureData,publicBoardsData,streetPhotoData,treeTextureData,treeMaterialLoaded=0,streetPhotos=[],nearPhotoEntry=null,photoModalWasActive=false,realFixtureIndex,fixtureRenderer,freeWorld;
const chunks=new Map(),tramStopIndex=new Map(),routeEdges=new Set(),surfaceMaterials=new Map(),photoMaterials=new Map(),aerialTiles=[];let buildingIndex=new Map(),textureIndex=new Map(),buildingStats={},buildingCount=0,omittedBuildings=0,photoAtlasesLoaded=0,aerialLoaded=0,photoRendered=0;
const sticks={drive:{x:0,y:0,pointer:null},look:{x:0,y:0,pointer:null}};let reverseHold=0,reverseEngaged=false,stickLayout='drive-left',driveMode='direction';
const goalNames=['solarCity','Ebelsberg','Kleinmünchen','Hauptplatz','Urfahr'];const locationNames={route:goalNames,monument:['Dreifaltigkeitssäule','Urfahr'],hauptplatz:['Hauptplatz','Urfahr'],urfahr:['Urfahr','Hauptplatz'],aec:['Ars Electronica Center','Hauptplatz'],landstrasse:['Landstraße','Hauptplatz']};let mode='route',activeNames=goalNames,anchors=[],routeTotal=0,frame=0,last=0,initialRoute=null,lastRerouteEdge=-1,waterData=null,bridgeData=null,waterPolygonCount=0,bridgePolygonCount=0,tramSystem=null,tramWarning=false;
let elevation,terrainStream;
let nativeGroundRects=[],streetSurfaceIndex;
function onNativePhoto(points){return streetSurfaceIndex?.containsAll(points)||nativeGroundRects.some(b=>points.every(([x,z])=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ));}
const material=new Map(),facadeMaterials=new Map();let daylight=null,fallbackGround=null,shadowDirty=true,visualAssetsLoaded=0;
const key=(x,z)=>Math.floor(x/CHUNK)+','+Math.floor(z/CHUNK);
function colorMat(color){if(!material.has(color))material.set(color,new THREE.MeshStandardMaterial({color,roughness:.89,metalness:.01,side:THREE.DoubleSide}));return material.get(color)}
function clipLine(a,b,x0,z0,x1,z1){
 let t0=0,t1=1;const dx=b.x-a.x,dz=b.z-a.z;
 for(const [p,q] of [[-dx,a.x-x0],[dx,x1-a.x],[-dz,a.z-z0],[dz,z1-a.z]]){if(!p){if(q<0)return null;continue}const r=q/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r);if(t0>t1)return null}
 return [{x:a.x+dx*t0,z:a.z+dz*t0},{x:a.x+dx*t1,z:a.z+dz*t1}]
}
function yEdge(e){return e.way.bridge?0.03:0.03+(Number(e.way.layer)||0)*.025}
function strip(arr,a,b,width,y,offset=0,edge=null,nativeMask=false){
 const full=Math.hypot(b.x-a.x,b.z-a.z);
 if(full>2.5){const n=Math.ceil(full/2.5);for(let i=0;i<n;i++){const p=t=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});strip(arr,p(i/n),p((i+1)/n),width,y,offset,edge,nativeMask);}return}
 if(width>2.5){const n=Math.ceil(width/2.5),w=width/n;for(let i=0;i<n;i++)strip(arr,a,b,w,y,offset-width/2+(i+.5)*w,edge,nativeMask);return}
 const len=Math.hypot(b.x-a.x,b.z-a.z);if(len<.04)return;const px=(b.z-a.z)/len,pz=-(b.x-a.x)/len,h=width/2;
 const l=[a.x+px*(offset+h),y,a.z+pz*(offset+h)],r=[a.x+px*(offset-h),y,a.z+pz*(offset-h)],l2=[b.x+px*(offset+h),y,b.z+pz*(offset+h)],r2=[b.x+px*(offset-h),y,b.z+pz*(offset-h)];if(nativeMask&&onNativePhoto([l,r,l2,r2].map(v=>[v[0],v[2]])))return;for(const v of [l,r,l2,r,r2,l2]){const base=edge?elevation.edgeY(edge,v[0],v[2]):elevation.ground(v[0],v[2]);arr.push(v[0],(base??0)+v[1]+.025,v[2])}
}
function disk(arr,x,z,r,y,edge,nativeMask=false){for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8,points=[[x,z],[x+Math.cos(a)*r,z+Math.sin(a)*r],[x+Math.cos(b)*r,z+Math.sin(b)*r]];if(nativeMask&&onNativePhoto(points))continue;for(const [px,pz] of points)arr.push(px,(elevation.edgeY(edge,px,pz)??0)+y+.025,pz)}}
function mesh(arr,mat,uvScale=0){if(!arr.length)return null;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));if(uvScale){const uv=[];for(let i=0;i<arr.length;i+=3)uv.push(arr[i]/uvScale,arr[i+2]/uvScale);geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));}geo.computeVertexNormals();return new THREE.Mesh(geo,mat)}
function findLocationAnchor(name){
 if(name==='Dreifaltigkeitssäule'){const i=graph.nodes.findIndex(n=>String(n.id)==='1079734529');return i>=0&&graph.nodes[i].edges.some(e=>edgeAllowed(e,i))?i:resolveAnchor(graph.data,graph,'Hauptplatz')}
 if(name!=='Ars Electronica Center'&&name!=='Landstraße')return resolveAnchor(graph.data,graph,name);
 const b=photoData?.buildings?.find(v=>name==='Ars Electronica Center'?v.sourceId==='AEC':v.sourceId==='g_8.30_330_0');if(!b||!Array.isArray(b.centerXZ))return resolveAnchor(graph.data,graph,name);
 return nearestNode(graph,b.centerXZ[0],b.centerXZ[1],(n,i)=>n.edges.some(e=>edgeAllowed(e,i))).index;
}
function buildingIndexPrepare(){
 const result=buildBuildingIndex(graph,buildingData,osmBuildingData,photoData,Object.values(locationNames).map(names=>names.map(findLocationAnchor)).filter(set=>set.every(i=>i>=0)),{freeDrive:true});
 buildingIndex=result.index;textureIndex=result.textureIndex;buildingStats=result.stats;
 buildingCount=buildingStats.official+buildingStats.osm+buildingStats.textured;omittedBuildings=buildingStats.omitted+buildingStats.texturedOmitted;
 const box=$('attrib');
 if(buildingStats.official||buildingStats.textured){box.append(' · Datenquelle: ');const a=document.createElement('a');a.href='https://3d.linz.at/';a.target='_blank';a.rel='noopener noreferrer';a.textContent='3d.linz.at';box.append(a,' (');const license=document.createElement('a');license.href='https://creativecommons.org/licenses/by/4.0/';license.target='_blank';license.rel='noopener noreferrer';license.textContent='CC BY 4.0';box.append(license,')');}
 if(buildingStats.osm)box.append(' · übrige OSM-Körper: Höhen schematisch');
}
async function loadTexture(uri,srgb=true,repeat=false){
 if(typeof uri!=='string'||!/^data:image\/(?:jpeg|png|webp);base64,/.test(uri))return null;
 return new Promise(resolve=>new THREE.TextureLoader().load(uri,tex=>{if(srgb)tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||4);if(repeat){tex.wrapS=tex.wrapT=THREE.RepeatWrapping}resolve(tex)},undefined,()=>resolve(null)));
}
async function loadLocalImages(){
 await Promise.all((photoData?.atlases||[]).map(async (a,i)=>{const tex=await loadTexture(a.dataUrl);if(tex){tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());photoMaterials.set(i,new THREE.MeshLambertMaterial({map:tex,color:0xffffff,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.13,side:THREE.DoubleSide}));photoAtlasesLoaded++;}return tex}));
 photoRendered=[...textureIndex.values()].flat().filter(b=>b.meshes.some(m=>photoMaterials.has(m.atlas))).length;
 for(const [name,files,scale] of [['road',pbrData?.['road-clean.jpg']?['road-clean.jpg','road-clean-normal.jpg','road-clean-rough.jpg']:['asphalt.jpg'],pbrData?.['road-clean.jpg']?2.08:3],['path',['paving-diff.jpg','paving-normal.jpg','paving-rough.jpg'],1.8],['border',['paving-diff.jpg','paving-normal.jpg','paving-rough.jpg'],1.8],['wall',['wall-diff.jpg','wall-normal.jpg','wall-rough.jpg'],3],['roof',['roof-diff.jpg','roof-normal.jpg','roof-rough.jpg'],2]]){
  if(name==='border'&&surfaceMaterials.has('path')){surfaceMaterials.set('border',surfaceMaterials.get('path'));continue}
 const [map,normalMap,roughnessMap]=await Promise.all(files.map((file,i)=>loadTexture(pbrData?.[file],i===0,true)));
  if(map){const mat=new THREE.MeshStandardMaterial({map,color:name==='road'?0xe6e6e6:name==='roof'?0xb3b6b5:0xe9e9e9,normalMap:normalMap||null,roughnessMap:roughnessMap||null,roughness:.93,metalness:0,side:THREE.DoubleSide});if(normalMap)mat.normalScale.set(name==='road'?.36:.48,name==='road'?.36:.48);surfaceMaterials.set(name,{mat,scale});}
 }
 const [settDiff,settNormal,settRough,settAO]=await Promise.all(['sett-diff.jpg','sett-normal.jpg','sett-rough.jpg','sett-ao.jpg'].map((f,i)=>loadTexture(pbrData?.[f],i===0,true)));
 if(settDiff){if(settAO)settAO.channel=0;const mat=new THREE.MeshStandardMaterial({map:settDiff,normalMap:settNormal||null,roughnessMap:settRough||null,aoMap:settAO||null,aoMapIntensity:.7,color:0xffffff,roughness:.94,metalness:0,side:THREE.FrontSide});mat.normalScale.set(.66,.66);surfaceMaterials.set('sett',{mat,scale:2.5});}
 // Licensed photographic pure sky (generic), actual scanned detail map and generic clean plaster.
 const [sky,groundDetail,plaster,plasterNormal]=await Promise.all([
  loadTexture(pbrData?.['sky-photo.jpg']),loadTexture(pbrData?.['grass-detail.jpg'],true,true),loadTexture(pbrData?.['clean-plaster.jpg'],true,true),loadTexture(pbrData?.['clean-plaster-normal.jpg'],false,true)
 ]);
 visualAssetsLoaded=[sky,groundDetail,plaster,plasterNormal].filter(Boolean).length;
 if(sky){sky.mapping=THREE.EquirectangularReflectionMapping;scene.background=sky;scene.backgroundIntensity=1.05;}
 if(groundDetail){surfaceMaterials.set('unpaved',{mat:new THREE.MeshStandardMaterial({map:groundDetail,color:0xbbbaa1,roughness:1,metalness:0,side:THREE.DoubleSide}),scale:1.35});}
 if(plaster){facadeMaterials.set('high',createSchematicFacadeMaterial(THREE,plaster,plasterNormal));facadeMaterials.set('low',createSchematicFacadeMaterial(THREE,plaster,plasterNormal,{windows:false}));}
 // No elevation correction: distinct, sufficiently separated depth planes preserve orthophotos
 // when the camera rotates; ground is NOT a second opaque coplanar surface.
 const allGround=[...(groundData?.overview?[groundData.overview]:[]),...(groundData?.tiles||[])].sort((a,b)=>(a.role==='overview'||a===groundData?.overview?0:1)-(b.role==='overview'||b===groundData?.overview?0:1));
 for(const tile of allGround){
  const b=tile.bounds;if(!b||![b.minX,b.maxX,b.minZ,b.maxZ].every(Number.isFinite)||b.maxX<=b.minX||b.maxZ<=b.minZ)continue;
  const tex=await loadTexture(tile.dataUrl);if(!tex)continue;
  aerialTiles.push({bounds:b,image:tex.image,role:tile.role});tex.dispose();aerialLoaded++;
 }
 nativeGroundRects=aerialTiles.filter(t=>t.role==='detail-native').map(t=>t.bounds);
 terrainStream=createTerrainStream(THREE,elevation.hf,{sources:aerialTiles,radius:3,nearRadius:2,midRadius:2,unlit:false,textureSizeByStride:(stride,rect,sources)=>stride===1?(sources.some(t=>t.role==='detail-native'&&t.bounds.minX<rect.maxX&&t.bounds.maxX>rect.minX&&t.bounds.minZ<rect.maxZ&&t.bounds.maxZ>rect.minZ)?1024:512):stride===2?256:192,materialFactory:map=>createAerialMaterial(THREE,map,groundDetail,surfaceMaterials.get('road')?.mat.map)});scene.add(terrainStream.group);
 $('attrib').append(' · DGM10m: Land Oberösterreich, DORIS (CC BY 4.0)');
 if(aerialLoaded){$('attrib').append(' · Orthofotos: Stadt Linz 2023');if(allGround.some(t=>t.role==='overview'||t===groundData?.overview))$('attrib').append(' / basemap.at');}
 const sourceBox=$('sourceDetails');if(sourceBox){sourceBox.replaceChildren();const lines=[['Datenquelle: Land Oberösterreich, DORIS – DGM10m (CC BY 4.0); Gelände real, Brückendecks geschätzt','https://www.data.gv.at/katalog/dataset/c37b02d1-501f-4001-8f67-891094a4cb7b'],['Straßen, Gebäudegrundrisse, Wasser: © OpenStreetMap-Mitwirkende (ODbL), BBBike','https://www.openstreetmap.org/copyright'],['Datenquelle: 3d.linz.at · Gebäudedaten/Fototexturen (CC BY 4.0)','https://3d.linz.at/'],...(aerialLoaded?[['Datenquelle: Stadt Linz, Orthofotos 2023 · CC BY 4.0','https://www.linz.at/stadtentwicklung/stadtplan.php']]:[]),...(allGround.some(t=>t.role==='overview'||t===groundData?.overview)?[['Datenquelle: basemap.at · Orthofotoübersicht · CC BY 4.0','https://basemap.at/']]:[]),['Datenquelle: Stadt Linz, Baumkataster OGD (01.07.2026) · CC BY 4.0','https://data.linz.gv.at/katalog/umwelt/baumkataster/'],['Kartierte Möbel, Schilder und Werbeflächen: OpenStreetMap-Mitwirkende · ODbL','https://www.openstreetmap.org/copyright'],...(publicBoardsData?[['Datenquelle: webgis.linz.at · Stadt Linz, Öffentliche Plakatflächen (CC BY 4.0)','https://webgis.linz.at/']]:[]),...(streetPhotos.length?[['Original-Straßenfotos: Panoramax · CC BY-SA 4.0, Autoren im Bilddialog','https://panoramax.xyz/']]:[]),['Pflaster- und Asphaltflächen: kartierte OSM-Flächen (ODbL), generische Poly Haven CC0-Fotomaterialien; Oberflächenmaterialien/Fotohimmel: Poly Haven · CC0; generisches Laub, Fenster und Licht; keine Originalfassaden ohne belegte CityGML-Texturen','https://polyhaven.com/license']];
  for(const [label,url] of lines){const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';const div=document.createElement('div');div.append(a);sourceBox.append(div)}
 }
 const [barkTexture,broadleafTexture,coniferTexture]=await Promise.all([loadTexture(treeTextureData?.['bark-platanus.jpg'],true,true),loadTexture(treeTextureData?.['broadleaf-card.png']),loadTexture(treeTextureData?.['conifer-card.png'])]);
 treeMaterialLoaded=+!!barkTexture+ +!!broadleafTexture+ +!!coniferTexture;fixtureRenderer=realFixtureIndex?createFixtureRenderer(THREE,realFixtureIndex,{bark:barkTexture,broadleaf:broadleafTexture,conifer:coniferTexture,elevationAt:elevation.ground}):null;
 if(surfaceMaterials.size){const a=document.createElement('a');a.href='https://polyhaven.com/license';a.rel='noopener noreferrer';a.target='_blank';a.textContent='Poly Haven CC0';$('attrib').append(' · Material: ',a);}
}
function prepareTramStops(data){
 for(const stop of data.tramStops||[]){if(!Number.isFinite(stop.x)||!Number.isFinite(stop.z)||Number(stop.layer)<0)continue;const k=key(stop.x,stop.z);if(!tramStopIndex.has(k))tramStopIndex.set(k,[]);tramStopIndex.get(k).push(stop)}
}
function drawTramStops(group,k){
 const stops=tramStopIndex.get(k)||[];if(!stops.length)return;
 const poleGeo=new THREE.BoxGeometry(.11,2.1,.11),signGeo=new THREE.BoxGeometry(.65,.39,.08);
 const poles=new THREE.InstancedMesh(poleGeo,colorMat(0x9ca5a1),stops.length),signs=new THREE.InstancedMesh(signGeo,colorMat(0xf19a49),stops.length);
 const m=new THREE.Matrix4();for(let i=0;i<stops.length;i++){const {x,z}=stops[i];m.makeTranslation(x,(elevation.at(x,z)??0)+1.05,z);poles.setMatrixAt(i,m);m.makeTranslation(x,(elevation.at(x,z)??0)+2.04,z);signs.setMatrixAt(i,m)}group.add(poles,signs);
}
function buildBuildings(group,k){
 const buffers=new Map();function use(kind){if(!buffers.has(kind))buffers.set(kind,{coords:[],normals:[],uv:[],colors:[]});return buffers.get(kind)}
 const neutralFacadePalette=[0xddd8cd,0xcacdd0,0xe6dfd0,0xd7d5c6,0xc4c6bf,0xe9e5d9,0xcbd8d3,0xdccac1];
 for(const {polygon,height,kind,groundY} of buildingIndex.get(k)||[]){
  try{const first=polygon[0],shape=new THREE.Shape(first.map(p=>new THREE.Vector2(p[0],-p[1])));
   for(const hole of polygon.slice(1))if(hole.length>2)shape.holes.push(new THREE.Path(hole.map(p=>new THREE.Vector2(p[0],-p[1]))));
   const geo=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1});geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,n=geo.attributes.normal;
   const base=elevation.buildingBase(polygon,groundY);if(!Number.isFinite(base)){geo.dispose();continue}
   const facadeTint=new THREE.Color(neutralFacadePalette[Math.abs(Math.trunc(first[0][0]*31+first[0][1]*17))%neutralFacadePalette.length]);
   for(let i=0;i<pos.count;i++){
    const isRoof=Math.abs(n.getY(i))>.65,name=(kind==='osm'?'osm-':'official-')+(isRoof?'roof':height>=4?'wall-high':'wall-low'),b=use(name);
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
    b.coords.push(x,y+base,z);b.normals.push(nx,ny,nz);b.colors.push(facadeTint.r,facadeTint.g,facadeTint.b);
    if(isRoof)b.uv.push(x/2,z/2);else b.uv.push((Math.abs(nx)>.7?z:x)/3,y/3);
   }geo.dispose();
  }catch{ /* invalid source polygon omitted; no placeholder */ }
 }
 for(const [name,b] of buffers){if(!b.coords.length)continue;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(b.coords,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.normals,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(b.colors,3));const type=name.endsWith('roof')?'roof':'wall',isOsm=name.startsWith('osm');
  const mat=(type==='wall'?facadeMaterials.get(name.endsWith('-low')?'low':'high'):null)||(isOsm?colorMat(type==='roof'?0x99978c:0xc2c0b7):(surfaceMaterials.get(type)?.mat||colorMat(type==='roof'?0x92908a:0xb7b9b1)));const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;group.add(m);}
 const photoBuffers=new Map();
 for(const b of textureIndex.get(k)||[])for(const m of b.meshes){
   const atlas=Number.isInteger(m.atlas)&&photoMaterials.has(m.atlas)?m.atlas:null;
   const sourceColor=Array.isArray(m.sourceDiffuseColor)&&m.sourceDiffuseColor.length===3&&m.sourceDiffuseColor.every(n=>Number.isFinite(n))?m.sourceDiffuseColor.map(n=>Math.round(clamp(n,0,1)*255)):null;
   const color=sourceColor?(sourceColor[0]<<16)|(sourceColor[1]<<8)|sourceColor[2]:0xb7b9b1;
   const groupKey=atlas===null?'source:'+color:'atlas:'+atlas;
   if(!photoBuffers.has(groupKey))photoBuffers.set(groupKey,{pos:[],uv:[],idx:[],atlas,color});const v=photoBuffers.get(groupKey),offset=v.pos.length/3;
   for(let i=0;i<m.positions.length;i+=3)v.pos.push(m.positions[i],m.positions[i+1],m.positions[i+2]);
   if(Array.isArray(m.uvs)&&m.uvs.length===m.positions.length/3*2){for(const uv of m.uvs)v.uv.push(uv);}else for(let i=0;i<m.positions.length;i+=3)v.uv.push(0,0);
   for(const i of m.indices)v.idx.push(i+offset);
 }
 for(const [,v] of photoBuffers){if(!v.pos.length)continue;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v.pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(v.uv,2));geo.setIndex(v.idx);geo.computeVertexNormals();const m=new THREE.Mesh(geo,photoMaterials.get(v.atlas)||colorMat(v.color));m.castShadow=true;m.receiveShadow=true;group.add(m);}
}
function disposeChunk(g){g.traverse(obj=>{if(obj.geometry)obj.geometry.dispose();if(obj.isInstancedMesh)obj.dispose?.()})}
function prepareFixtures(){
 realFixtureIndex=prepareRealFixtures(graph,treeData,fixtureData,buildingIndex,publicBoardsData);
 const box=$('attrib');box.append(' · Bäume: ');const a=document.createElement('a');a.href='https://data.linz.gv.at/katalog/umwelt/baumkataster/';a.rel='noopener noreferrer';a.target='_blank';a.textContent='Baumkataster Linz';box.append(a);
 if(realFixtureIndex.stats.publicBoardSource){box.append(' · Datenquelle: ');const b=document.createElement('a');b.href='https://webgis.linz.at/';b.textContent='webgis.linz.at';b.target='_blank';b.rel='noopener noreferrer';box.append(b)}
}
function setFixtureDetail(group,k,detail,viewer=null){
 if(group.userData.fixtureDetail===detail)return;
 if(group.userData.fixtureGroup){group.remove(group.userData.fixtureGroup);disposeChunk(group.userData.fixtureGroup)}
 const child=new THREE.Group();group.add(child);group.userData.fixtureGroup=child;group.userData.fixtureDetail=detail;group.userData.fixtureInstances=fixtureRenderer?.renderChunk(child,k,detail,viewer)||0;shadowDirty=true;
}
function createChunk(k,detail='far',viewer=null){
 const [ix,iz]=k.split(',').map(Number),x0=ix*CHUNK,z0=iz*CHUNK,x1=x0+CHUNK,z1=z0+CHUNK;
 const group=new THREE.Group(),arrays={border:[],road:[],path:[],sett:[],unpaved:[],rails:[],center:[],guide:[],bridge:[]},processed=new Set();
 for(const e of graph.chunks.get(k)||[]){
  const seg=clipLine(e.a,e.b,x0,z0,x1,z1);if(!seg)continue;const [a,b]=seg,y=yEdge(e);
  if(e.tram){const halfGauge=(Number(e.way.tags?.gauge)||900)/2000;strip(arrays.rails,a,b,.065,y+.05,-halfGauge,e);strip(arrays.rails,a,b,.065,y+.05,halfGauge,e);continue}
  const w=e.width,path=e.way.kind==='path',surface=String(e.way.tags?.surface||'').toLowerCase(),pedestrian=path||e.way.highway==='pedestrian';
  const surfaceKind=classifySurface(surface)||(/^(grass|ground|earth|dirt|unpaved|compacted|fine_gravel|gravel|sand)$/.test(surface)?'unpaved':surface==='asphalt'?'road':pedestrian?'path':'road');
  const nativeMask=!e.way.bridge;
  strip(arrays.border,a,b,w+(pedestrian?.28:1.05),y-.005,0,e,nativeMask);strip(arrays[surfaceKind],a,b,w,y+.005,0,e,nativeMask);
  if(e.way.tags?.lane_markings==='yes'&&w>6&&!pedestrian&&surfaceKind==='road'&&Number(e.way.lanes)>=2)strip(arrays.center,a,b,.075,y+.018,0,e,nativeMask);
  if(e.way.bridge){strip(arrays.bridge,a,b,.18,y+.04,-w/2,e);strip(arrays.bridge,a,b,.18,y+.04,w/2,e)}
  if(routeEdges.has(e.id))strip(arrays.guide,a,b,.30,y+.06,0,e);
  for(const [n,idx] of [[e.a,e.ai],[e.b,e.bi]]){
   if(key(n.x,n.z)!==k||processed.has(idx))continue;processed.add(idx);disk(arrays[surfaceKind],n.x,n.z,w/2,y+.006,e,nativeMask)
  }
 }
 for(const [name,color] of Object.entries({border:0x9ca5a1,road:0x404a50,path:0xb6b0a1,sett:0x99978c,unpaved:0x938974,rails:0x606465,center:0xc9c9b0,guide:0x3ce2c4,bridge:0xbbc5c6})){const surface=surfaceMaterials.get(name);const m=mesh(arrays[name],surface?.mat||colorMat(color),surface?.scale||0);if(m){if(name==='guide'){m.userData.guide=true;m.visible=ride?.assist!==false;}else m.receiveShadow=true;group.add(m)}}
 if(streetSurfaceIndex){for(const [type,vertices] of buildStreetSurfaceArrays(streetSurfaceIndex.index,k,elevation.hf,CHUNK)){const surface=surfaceMaterials.get(type);if(!surface)continue;const m=mesh(vertices,surface.mat,surface.scale);if(m){m.receiveShadow=true;m.userData.actualSurface=true;group.add(m);}}}
 buildBuildings(group,k);drawTramStops(group,k);setFixtureDetail(group,k,detail,viewer);scene.add(group);shadowDirty=true;return group;
}
let lastSceneChunkX=null,lastSceneChunkZ=null;
function streamChunks(x,z){
 const cx=Math.floor(x/CHUNK),cz=Math.floor(z/CHUNK);if(cx===lastSceneChunkX&&cz===lastSceneChunkZ)return;const needed=new Set();
 for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){const k=i+','+j;if(streetSurfaceIndex?.index.has(k)||graph.chunks.has(k)||buildingIndex.has(k)||textureIndex.has(k)||tramStopIndex.has(k)||realFixtureIndex?.trees.has(k)||realFixtureIndex?.fixtures.has(k))needed.add(k)}
 for(const k of needed){const [ix,iz]=k.split(',').map(Number),detail=Math.max(Math.abs(ix-cx),Math.abs(iz-cz))<=VISUAL_LIMITS.highDetailNearChunks?'near':'far';if(!chunks.has(k))chunks.set(k,createChunk(k,detail,{x,z}));else setFixtureDetail(chunks.get(k),k,detail,{x,z});}
 for(const [k,g] of chunks){if(needed.has(k))continue;scene.remove(g);disposeChunk(g);chunks.delete(k);shadowDirty=true;}
 lastSceneChunkX=cx;lastSceneChunkZ=cz;
}
function makeScooter(){return makeDetailedScooter(THREE)}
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
function drawBridgeOutlines(){
 const vertices=[];for(const area of bridgeData?.areas||[])for(const poly of area.polygons||[]){
  const points=r=>{const a=(r?.points||[]).filter(v=>Number.isFinite(v[0])&&Number.isFinite(v[1]));if(a.length>1&&a[0][0]===a.at(-1)[0]&&a[0][1]===a.at(-1)[1])a.pop();return a.map(p=>new THREE.Vector2(p[0],p[1]))};
  const outer=points(poly.outer),holes=(poly.holes||[]).map(points).filter(h=>h.length>=3);if(outer.length<3)continue;
  try{const triangles=THREE.ShapeUtils.triangulateShape(outer,holes),all=[...outer,...holes.flat()];if(!triangles.length)continue;for(const t of triangles)for(const i of t){const x=all[i].x,z=all[i].y,near=elevation.nearestBridge(x,z,{wide:true});vertices.push(x,(near?elevation.deckY(near.edge,x,z):elevation.ground(x,z))+.01,z)};bridgePolygonCount++}catch{}
 }
 const m=mesh(vertices,colorMat(0x9ca5a7));if(m){m.receiveShadow=true;scene.add(m)}
}
function initScene(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0xa6c2d5);scene.fog=new THREE.Fog(0xa6c2d5,115,550);
 camera=new THREE.PerspectiveCamera(63,innerWidth/innerHeight,.15,1000);
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;
 $('view').append(renderer.domElement);
 daylight=setupDaylight(THREE,scene,renderer);
 const b=graph.bounds,w=b.maxX-b.minX+2000,h=b.maxZ-b.minZ+2000;
 waterPolygonCount=(waterData?.areas||[]).reduce((n,a)=>n+(a.polygons||[]).length,0);drawBridgeOutlines();
 rider=makeScooter();cockpit=makeDetailedScooter(THREE,{cockpitOnly:true});scene.add(rider,cockpit);cockpit.visible=false;tramSystem=createLinzTrams(THREE,scene,graph.data,graph,{elevationAt:(x,z)=>{const near=elevation.nearestBridge(x,z);return near?elevation.deckY(near.edge,x,z):elevation.ground(x,z)}});sponsorSlots=activeSponsorPlacements(sponsorManifest,new Date(),{bounds:graph.bounds});sponsorBoardCount=createSponsorBillboards(THREE,scene,sponsorManifest,{bounds:graph.bounds,elevationAt:elevation.ground}).count;window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;refreshCameraLens();renderer.setSize(innerWidth,innerHeight)});
}
let mapCache=null,mapCacheRoute=null,lastMapState=null;
function mapDraw(){
 const c=$('map'),ctx=c.getContext('2d'),W=c.width,H=c.height,p=ride.position;
 if(hudMode==='compact'&&!hudMapOpen)return;
 const state=[p.x,p.z,ride.heading,mapFull,ride.assist,route,W,H];if(lastMapState&&state.every((v,i)=>v===lastMapState[i]))return;lastMapState=state;
 ctx.fillStyle='#12272a';ctx.fillRect(0,0,W,H);const b=graph.bounds;
 const size=mapFull?Math.max(b.maxX-b.minX,b.maxZ-b.minZ)*1.12:440;
 const centerX=mapFull?(b.maxX+b.minX)/2:p.x,centerZ=mapFull?(b.maxZ+b.minZ)/2:p.z;
 const to=(x,z)=>[(x-centerX)*W/size+W/2,(z-centerZ)*H/size+H/2];
 if(!mapFull||!mapCache||mapCacheRoute!==route){for(const {bounds,image} of aerialTiles){const tl=to(bounds.minX,bounds.minZ),br=to(bounds.maxX,bounds.maxZ);if(br[0]<0||br[1]<0||tl[0]>W||tl[1]>H)continue;ctx.globalAlpha=.78;ctx.drawImage(image,tl[0],tl[1],br[0]-tl[0],br[1]-tl[1]);ctx.globalAlpha=1;}}
 let es;if(mapFull&&mapCache&&mapCacheRoute===route){ctx.drawImage(mapCache,0,0);es=[]}else if(mapFull)es=graph.drawable;else{const set=new Set();for(let x=Math.floor((p.x-size/2)/CHUNK);x<=Math.floor((p.x+size/2)/CHUNK);x++)for(let z=Math.floor((p.z-size/2)/CHUNK);z<=Math.floor((p.z+size/2)/CHUNK);z++)for(const e of graph.chunks.get(x+','+z)||[])set.add(e);es=[...set]}
 for(const kind of ['road','tram','route']){ctx.beginPath();for(const e of es){if(kind==='route'&&(!ride.assist||!routeEdges.has(e.id))||kind==='tram'&&!e.tram||kind==='road'&&e.tram)continue;const a=to(e.a.x,e.a.z),b=to(e.b.x,e.b.z);ctx.moveTo(...a);ctx.lineTo(...b)}ctx.strokeStyle=kind==='road'?'#55757b':kind==='tram'?'#dca895':'#42e4c4';ctx.lineWidth=kind==='route'?2.8:kind==='tram'?1:1.4;ctx.stroke()}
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
let lastHudRoad=null,lastNearby=null;
function updateHUD(){
 $('speed').textContent=Math.round(Math.abs(ride.speed)*3.6);$('distance').textContent=(ride.distance/1000).toFixed(2);
 const pos=ride.position;if(!lastHudRoad||lastHudRoad.x!==pos.x||lastHudRoad.z!==pos.z)lastHudRoad={x:pos.x,z:pos.z,near:nearestRoad(graph,pos.x,pos.z,32)};const near=lastHudRoad.near,e=near?.edge;
 const onRoad=e&&near.d<=Math.max(3,e.width/2+1.5);
 const roadName=onRoad?(e.way.name||({cycleway:'Radweg',path:'Weg',service:'Zufahrt',residential:'Nebenstraße',footway:'Fußweg'}[e.way.highway]||'Straße')):'Freie Fahrt · Linz';
 const elem=$('road');elem.firstChild.nodeValue=roadName;
 const goalDistance=Math.hypot(ride.position.x-ride.goal.x,ride.position.z-ride.goal.z);
 const hit=ride.collision?.type;
 const escapeHint=driveMode==='direction'?' · andere Richtung wählen':' · lenken oder rückwärts';
 const messages={building:'Gebäude'+escapeHint, 'building-photo':'Gebäude'+escapeHint,tree:'Baumstamm'+escapeHint,fixture:'Stadtobjekt'+escapeHint,water:'Wasser · benutze eine echte Brücke',slope:'Steile Böschung · ebene Strecke suchen',boundary:'Kartengrenze',tram:'Bim kreuzt · warten'};
 $('nav').textContent=hit?(messages[hit]||'Hindernis'):(ride.speed<-.08?'Rückwärts · freie Lenkung':ride.assist?'Luftlinie zum Ziel '+(goalDistance/1000).toFixed(2)+' km · selbst lenken'+(route.physicalConflictCount?' · Kartenreferenz, Hindernisse beachten':''):(driveMode==='direction'?'Stick frei in Fahrtrichtung ziehen':'Selbst lenken · freies Fahren'));
 const startDistance=Math.hypot(ride.spawn.x-ride.goal.x,ride.spawn.z-ride.goal.z);
 const progress=ride.completed?1:clamp(1-goalDistance/Math.max(startDistance,1),0,1);$('progressBar').style.width=(ride.assist?progress*100:0)+'%';
 $('stage').textContent=ride.assist?(goalDistance/1000).toFixed(1)+' km zum Ziel (Luftlinie)':'Freies Fahren · '+(ride.distance/1000).toFixed(2)+' km';
 $('assist').textContent='GPS: '+(ride.assist?'AN':'AUS');$('assist').setAttribute('aria-pressed',String(ride.assist));$('assist').setAttribute('aria-label','Kartenroute anzeigen oder ausblenden; fährt nicht automatisch');
 $('mapLabel').textContent=mapFull?'gesamte Karte':'nächste 440 m';
 $('toast').classList.toggle('show',ride.completed);if(ride.completed)$('toast').textContent=activeNames.at(-1).toUpperCase()+' ERREICHT ✓';
 if(frame%5===0){mapDraw();const p=ride.position;if(!lastNearby||lastNearby.x!==p.x||lastNearby.z!==p.z){lastNearby={x:p.x,z:p.z};updateSponsorPanel();updateNearbyFixture();updateNearbyPhoto();}}
}
let cameraHeading=0,lookYaw=0,lookPitch=neutralPitch(DEFAULT_VIEW_MODE),lookPointer=null,lookX=0,lookY=0,cockpit=null,viewMode=DEFAULT_VIEW_MODE,hudMode=DEFAULT_HUD_MODE,hudMapOpen=false,cameraSnapPending=true,cameraMode=DEFAULT_CAMERA_MODE;
const adaptiveCamera=createAdaptiveCamera();
function refreshCameraLens(){if(!camera)return;camera.fov=adaptiveLens(adaptiveCamera,viewMode,viewFov(viewMode,camera.aspect)).fov;camera.near=viewMode==='first'?.07:.15;camera.updateProjectionMatrix()}
function syncHudMap(){
 const ui=document.querySelector('.ui');ui.classList.toggle('hud-compact',hudMode==='compact');ui.classList.toggle('hud-map-open',hudMapOpen);
 $('mapToggle').setAttribute('aria-pressed',String(hudMode==='compact'?hudMapOpen:mapFull));
}
function sendViewPrefs(){if(parent!==window)parent.postMessage({type:'usr-real-linz-view-prefs',viewMode,hudMode,cameraMode},'*')}
function saveViewPrefs(){try{localStorage.setItem('usr-real-linz-view-mode-v1',viewMode);localStorage.setItem('usr-real-linz-hud-mode-v1',hudMode);localStorage.setItem('usr-real-linz-camera-mode-v1',cameraMode)}catch{}sendViewPrefs()}
function applyViewMode(value,persist=true){
 if(!validViewMode(value))return;const changed=viewMode!==value;viewMode=value;
 if(changed){lookPitch=neutralPitch(viewMode);cameraSnapPending=true}
 $('viewSelect').value=viewMode;$('viewToggle').textContent=viewMode==='first'?'Außenansicht':'Ich-Ansicht';
 $('viewToggle').setAttribute('aria-pressed',String(viewMode==='first'));$('viewToggle').title=viewMode==='first'?'Zur Außenansicht wechseln':'Zur Ich-Perspektive wechseln';
 refreshCameraLens();if(persist)saveViewPrefs();
}
function applyHudMode(value,persist=true){
 if(!validHudMode(value))return;hudMode=value;hudMapOpen=value==='full';mapFull=false;
 $('hudSelect').value=hudMode;$('hudToggle').textContent=hudMode==='compact'?'HUD +':'HUD −';
 $('hudToggle').setAttribute('aria-pressed',String(hudMode==='full'));$('hudToggle').title=hudMode==='compact'?'Vollständige Fahranzeige einblenden':'Fahranzeige reduzieren';
 syncHudMap();if(persist)saveViewPrefs();
}
function applyCameraMode(value,persist=true){
 if(!validCameraMode(value))return;cameraMode=value;adaptiveCamera.manualHold=0;adaptiveCamera.following=false;
 $('cameraModeSelect').value=cameraMode;if(persist)saveViewPrefs();
}
function bindViewPreferences(){
 let view=DEFAULT_VIEW_MODE,hud=DEFAULT_HUD_MODE,cam=DEFAULT_CAMERA_MODE;
 try{view=localStorage.getItem('usr-real-linz-view-mode-v1')||view;hud=localStorage.getItem('usr-real-linz-hud-mode-v1')||hud;cam=localStorage.getItem('usr-real-linz-camera-mode-v1')||cam}catch{}
 applyViewMode(validViewMode(view)?view:DEFAULT_VIEW_MODE,false);applyHudMode(validHudMode(hud)?hud:DEFAULT_HUD_MODE,false);applyCameraMode(validCameraMode(cam)?cam:DEFAULT_CAMERA_MODE,false);
 $('cameraModeSelect').onchange=()=>applyCameraMode($('cameraModeSelect').value);
 $('viewToggle').onclick=()=>applyViewMode(viewMode==='first'?'third':'first');
 $('hudToggle').onclick=()=>applyHudMode(hudMode==='compact'?'full':'compact');
 $('viewSelect').onchange=()=>applyViewMode($('viewSelect').value);$('hudSelect').onchange=()=>applyHudMode($('hudSelect').value);
 window.addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='usr-real-linz-view-prefs-state')return;
  if(validViewMode(e.data.viewMode)&&e.data.viewMode!==viewMode)applyViewMode(e.data.viewMode,false);
  if(validHudMode(e.data.hudMode)&&e.data.hudMode!==hudMode)applyHudMode(e.data.hudMode,false);
  if(validCameraMode(e.data.cameraMode)&&e.data.cameraMode!==cameraMode)applyCameraMode(e.data.cameraMode,false)});
 if(parent!==window)parent.postMessage({type:'usr-real-linz-view-prefs-request'},'*');
}
function render(dt,snapCamera=false){
 const p=ride.position;streamChunks(p.x,p.z);terrainStream.update(p.x,p.z);
 const surf=elevation.surface(p.x,p.z),gy=surf.y??0;
 rider.position.set(p.x,gy+.02,p.z);rider.rotation.set(0,ride.heading,0,'YXZ');
 // Pitch along actual road/ground profile, keeping wheels tangent (body still independently steered).
 const hs=Math.sin(ride.heading),hc=Math.cos(ride.heading),front=elevation.at(p.x+hs*.5,p.z+hc*.5),rear=elevation.at(p.x-hs*.5,p.z-hc*.5);
 if(Number.isFinite(front)&&Number.isFinite(rear)&&Math.abs(front-rear)<.75)rider.rotation.x=-Math.atan2(front-rear,1);
 const rotated=stepAdaptiveCamera(adaptiveCamera,{cameraHeading,lookYaw,lookPitch},{bodyHeading:ride.heading,speed:ride.speed,mode:cameraMode,view:viewMode,manualActive:sticks.look.pointer!==null||lookPointer!==null,yaw:-sticks.look.x*dt*2.35,pitch:sticks.look.y*dt*.95,dt});
 const lens=adaptiveLens(adaptiveCamera,viewMode,viewFov(viewMode,camera.aspect));
 if(Math.abs(camera.fov-lens.fov)>.02){camera.fov=lens.fov;camera.updateProjectionMatrix();}
 ({cameraHeading,lookYaw,lookPitch}=rotated);
 rider.visible=viewMode==='third';cockpit.visible=viewMode==='first';
 if(cockpit.visible){cockpit.position.copy(rider.position);cockpit.rotation.copy(rider.rotation);
  firstPersonPose(camera,freeWorld,elevation,p,ride.heading,gy,cameraHeading,lookPitch);
 }else chasePose(THREE,camera,freeWorld,elevation,p,gy,cameraHeading,lookPitch,0,dt,snapCamera||cameraSnapPending,lens);
 cameraSnapPending=false;
 daylight?.update(p.x,p.z,shadowDirty,gy);shadowDirty=false;renderer.render(scene,camera);window.__LINZ_CONTROLS__={drive:{x:sticks.drive.x,y:sticks.drive.y,active:sticks.drive.pointer!==null},look:{x:sticks.look.x,y:sticks.look.y,active:sticks.look.pointer!==null},lookYaw,lookPitch,cameraHeading,stickLayout,driveMode,viewMode,hudMode,cameraMode,cameraFollowing:adaptiveCamera.following,cameraManualHold:adaptiveCamera.manualHold,driveReference:adaptiveCamera.driveBasis,desiredHeading:ride.desiredHeading??null,targetSpeed:ride.targetSpeed??null,inputMagnitude:ride.inputMagnitude??null,cockpitVisible:cockpit.visible,firstPersonFov:camera.fov,speed:ride.speed,heading:ride.heading,x:ride.position.x,z:ride.position.z,reverseEngaged:ride.speed<-.08,freeDrive:true,guide:ride.assist,collisionType:ride.collision?.type||null,simulationSteps:ride.totalSteps,groundY:gy,riderY:rider.position.y,cameraY:camera.position.y,cameraX:camera.position.x,cameraZ:camera.position.z,cameraWallClear:!cameraBuildingHit(freeWorld,camera.position.x,camera.position.z),cameraDistance:Math.hypot(camera.position.x-p.x,camera.position.z-p.z),elevationAbsolute:gy+elevation.hf.origin.elevation,surfaceKind:surf.kind};
}
function loop(t){requestAnimationFrame(loop);const dt=last?Math.min(.1,(t-last)/1000):.016;last=t;if(!active)return;
 const poses=tramSystem?.update(dt,ride.position)||[];
 const driveX=clamp(sticks.drive.x+(input.right?1:0)-(input.left?1:0),-1,1);
 const driveY=clamp(sticks.drive.y+(input.brake?1:0)-(input.throttle?1:0),-1,1);
 const obstacle=(x,z,r)=>elevation.blockedSlope(ride.position,{x,z})?{type:'slope'}:tramClearance({x,z},poses,r+.08)?null:{type:'tram'};
 if(driveMode==='direction'){
  const n=Math.max(1,Math.hypot(driveX,driveY));
  const driveReference=lockDriveReference(adaptiveCamera,cameraHeading,Math.hypot(driveX,driveY));
  advanceDirectionalRide(ride,freeWorld,{x:driveX/n,y:driveY/n},driveReference,dt,obstacle);
 }else{
  const throttle=Math.max(+input.throttle,-sticks.drive.y,0),brake=Math.max(+input.brake,sticks.drive.y,0);
  advanceFreeRide(ride,freeWorld,{steer:driveX,throttle,brake},dt,obstacle);
 }
 render(dt);if(frame++%3===0)updateHUD();
}
function setRoute(next){
 route=next;routeEdges.clear();for(const e of route.edges)(!route.conflictEdgeIds?.includes(e.id))&&routeEdges.add(e.id);
 for(const [k,g] of chunks){scene.remove(g);disposeChunk(g)}chunks.clear();lastSceneChunkX=null;lastSceneChunkZ=null;lastMapState=null;lastNearby=null;
}
function reset(){resetAdaptiveCamera(adaptiveCamera);if(initialRoute&&route!==initialRoute)setRoute(initialRoute);lastRerouteEdge=-1;ride=createFreeRide(graph,freeWorld,route,anchors[0]);lookYaw=0;lookPitch=neutralPitch(viewMode);reverseHold=0;reverseEngaged=false;
 if(viewMode==='third'&&(mode==='hauptplatz'||mode==='aec'||mode==='landstrasse')){
  const targets=(photoData?.buildings||[]).filter(b=>mode==='aec'?b.sourceId==='AEC':mode==='landstrasse'?/^g_8\.30_330_/.test(b.sourceId):b.sourceId!=='AEC'&&!/^g_8\.30_330_/.test(b.sourceId));
  const target=targets.sort((a,b)=>Math.hypot(a.centerXZ[0]-ride.position.x,a.centerXZ[1]-ride.position.z)-Math.hypot(b.centerXZ[0]-ride.position.x,b.centerXZ[1]-ride.position.z))[0];
  if(target)lookYaw=angleDiff(Math.atan2(target.centerXZ[0]-ride.position.x,target.centerXZ[1]-ride.position.z),ride.heading);
 }
 if(mode==='monument'){const target=photoData.buildings.find(b=>b.sourceId==='Dreifaltigkeitssaeule_0');if(target)lookYaw=angleDiff(Math.atan2(target.centerXZ[0]-ride.position.x,target.centerXZ[1]-ride.position.z),ride.heading);}
 cameraHeading=viewMode==='first'?(mode==='monument'?angleDiff(ride.heading+lookYaw,0):ride.heading):cameraResetHeading(freeWorld,ride.position,ride.heading+lookYaw,8.7*Math.cos(lookPitch));lookYaw=angleDiff(cameraHeading,ride.heading);$('toast').classList.remove('show');updateHUD();render(.016,true);}
function switchLocation(nextMode){
 if(!locationNames[nextMode]||nextMode===mode)return true;
 const chosen=locationNames[nextMode],nextAnchors=chosen.map(findLocationAnchor),next=planClearGuide(graph,freeWorld,nextAnchors);
 if(!next||next.edges.length<2)return false;
 mode=nextMode;activeNames=chosen;anchors=nextAnchors;initialRoute=next;setRoute(next);reset();
 window.__LINZ_READY__.mode=mode;window.__LINZ_READY__.spawn=mode==='route'?'solarCity':chosen[0];return true;
}
function resetStick(name){const v=sticks[name],old=v.pointer;v.x=v.y=0;v.pointer=null;const stick=document.querySelector('[data-stick="'+name+'"]');if(stick){if(old!==null&&stick.hasPointerCapture?.(old)){try{stick.releasePointerCapture(old)}catch{}}stick.style.setProperty('--dx','0px');stick.style.setProperty('--dy','0px');stick.classList.remove('active')}}
function release(){adaptiveCamera.driveBasis=null;for(const k of Object.keys(input))input[k]=false;for(const name of Object.keys(sticks))resetStick(name);const oldLook=lookPointer;lookPointer=null;const view=renderer?.domElement;if(oldLook!==null&&view?.hasPointerCapture?.(oldLook)){try{view.releasePointerCapture(oldLook)}catch{}}reverseHold=0;reverseEngaged=false;if(ride&&driveMode==='direction')ride.speed=0}
function driveStickDescription(){return driveMode==='direction'?'Fahr-Joystick: in jede gewünschte Richtung ziehen; loslassen stoppt':'Fahr-Joystick: vorwärts, bremsen, rückwärts, links, rechts'}
function applyDriveMode(next,persist=true){
 if(!['direction','classic'].includes(next))return;
 if(next!==driveMode){release();if(ride){ride.speed=0;ride.targetSpeed=0;ride.desiredHeading=null;ride.inputMagnitude=0}}driveMode=next;
 const select=$('driveModeSelect');if(select)select.value=next;
 const stick=document.querySelector('[data-stick="drive"]');if(stick){stick.setAttribute('aria-label',driveStickDescription());stick.querySelector('b').textContent=next==='direction'?'FAHREN 360°':'LENKEN'}
 if(ready)updateHUD();$('tip').textContent=next==='direction'?'Fahrstick in jede Richtung · loslassen stoppt · zweiter Stick: umsehen':'Gas/Bremse & Lenken · unten halten: rückwärts';
 const note=$('driveModeHint');if(note)note.textContent=next==='direction'?'Fahrstick bestimmt die gewünschte Richtung aus der aktuellen Sicht. Teilweise ziehen = langsam fahren. Loslassen = stoppen.':'Klassische Fahrzeugsteuerung: oben Gas, unten Bremsen/Rückwärts, seitlich lenken.';
 if(persist){try{localStorage.setItem('usr-real-linz-drive-mode-v1',next)}catch{}if(parent!==window)parent.postMessage({type:'usr-real-linz-drive-mode',mode:next},'*')}
}
function applyStickLayout(layout,persist=true){
 if(!['drive-left','drive-right'].includes(layout))return;
 release();stickLayout=layout;
 const left=$('leftStick'),right=$('rightStick');
 for(const [el,role] of [[left,layout==='drive-left'?'drive':'look'],[right,layout==='drive-left'?'look':'drive']]){
  el.dataset.stick=role;el.querySelector('b').textContent=role==='drive'?(driveMode==='direction'?'FAHREN 360°':'LENKEN'):'UMSEHEN';
  el.setAttribute('aria-label',role==='drive'?driveStickDescription():'Kamera-Joystick: frei umsehen und neigen');
 }
 $('layoutSelect').value=layout;$('swapSticks').textContent=layout==='drive-left'?'Sticks L/R':'Sticks R/L';$('swapSticks').setAttribute('aria-label','Joystick-Seiten tauschen');
 if(persist){try{localStorage.setItem('usr-real-linz-stick-layout-v1',layout)}catch{}if(parent!==window)parent.postMessage({type:'usr-real-linz-stick-layout',layout},'*')}
}
function bindStick(stick){
 function move(e){const name=stick.dataset.stick,v=sticks[name],r=stick.getBoundingClientRect(),rx=(e.clientX-r.left-r.width/2)/(r.width*.37),ry=(e.clientY-r.top-r.height/2)/(r.height*.37);
  const sample=normalizedStick(rx,ry,name==='look'?DIRECTION_LIMITS.lookDeadzone:DIRECTION_LIMITS.stickDeadzone);v.x=sample.x;v.y=sample.y;
  stick.style.setProperty('--dx',(v.x*r.width*.37)+'px');stick.style.setProperty('--dy',(v.y*r.height*.37)+'px');}
 stick.addEventListener('pointerdown',e=>{const v=sticks[stick.dataset.stick];if(v.pointer!==null)return;e.preventDefault();v.pointer=e.pointerId;stick.setPointerCapture(e.pointerId);stick.classList.add('active');$('tip').textContent='';move(e)});
 stick.addEventListener('pointermove',e=>{if(e.pointerId===sticks[stick.dataset.stick].pointer){e.preventDefault();move(e)}});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(e.pointerId===sticks[stick.dataset.stick].pointer)resetStick(stick.dataset.stick)});
}
function bind(){
 bindViewPreferences();
 try{applyDriveMode(localStorage.getItem('usr-real-linz-drive-mode-v1')||'direction',false)}catch{};
 $('driveModeSelect').onchange=()=>applyDriveMode($('driveModeSelect').value);
 if(parent!==window)parent.postMessage({type:'usr-real-linz-drive-mode-request'},'*');
 window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='usr-real-linz-drive-mode-state'&&e.data.mode!==driveMode)applyDriveMode(e.data.mode,false)});
 try{applyStickLayout(localStorage.getItem('usr-real-linz-stick-layout-v1')||'drive-left',false)}catch{};if(parent!==window)parent.postMessage({type:'usr-real-linz-stick-layout-request'},'*');$('swapSticks').onclick=()=>applyStickLayout(stickLayout==='drive-left'?'drive-right':'drive-left');$('layoutSelect').onchange=()=>applyStickLayout($('layoutSelect').value);
 const keymap={arrowup:'throttle',w:'throttle',arrowdown:'brake',s:'brake',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
 window.addEventListener('keydown',e=>{const k=keymap[e.key.toLowerCase()];if(k&&active){input[k]=true;$('tip').textContent='';e.preventDefault()}});window.addEventListener('keyup',e=>{const k=keymap[e.key.toLowerCase()];if(k)input[k]=false});
 window.addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});window.addEventListener('pagehide',release);window.addEventListener('resize',release);window.addEventListener('orientationchange',release);
 for(const stick of document.querySelectorAll('[data-stick]'))bindStick(stick);
 const view=renderer.domElement;
 view.addEventListener('pointerdown',e=>{if(lookPointer!==null)return;lookPointer=e.pointerId;lookX=e.clientX;lookY=e.clientY;view.setPointerCapture(e.pointerId)});
 view.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer)return;const dx=e.clientX-lookX,dy=e.clientY-lookY;lookX=e.clientX;lookY=e.clientY;({cameraHeading,lookYaw,lookPitch}=manualCameraDelta(adaptiveCamera,{cameraHeading,lookYaw,lookPitch},ride.heading,viewMode,-dx*.008,dy*.004));});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,e=>{if(e.pointerId===lookPointer)lookPointer=null});
 $('centerLook').onclick=()=>{resetAdaptiveCamera(adaptiveCamera);lookYaw=0;lookPitch=neutralPitch(viewMode);cameraHeading=ride.heading;cameraSnapPending=true};
 $('restart').onclick=()=>{release();reset()};$('assist').onclick=()=>{ride.assist=!ride.assist;mapCacheRoute=null;for(const group of chunks.values())for(const child of group.children)if(child.userData.guide)child.visible=ride.assist;updateHUD()};$('reverse').onclick=()=>{if(!freeTurnAround(ride)){$('tip').textContent='Zum Wenden anhalten.';setTimeout(()=>$('tip').textContent='',3500)}};
 $('mapToggle').onclick=()=>{if(hudMode==='compact'){if(!hudMapOpen){hudMapOpen=true;mapFull=false}else if(!mapFull)mapFull=true;else{hudMapOpen=false;mapFull=false}}else mapFull=!mapFull;syncHudMap();mapDraw();updateHUD()};$('exit').onclick=()=>{release();if(parent!==window){parent.postMessage({type:'usr-real-linz-exit'},'*');active=false}else{active=false;$('loading').style.display='grid';$('loadText').textContent='Fahrt pausiert.'}};
 $('launch').onclick=()=>{if(!ready)return;if(!switchLocation($('location').value)){$('loadText').textContent='Dieser Start ist noch nicht auf befahrbaren Wegen erreichbar.';return}active=true;$('loading').style.display='none';window.focus();if(renderer.domElement)renderer.domElement.focus();};
 window.addEventListener('message',e=>{if(e.source!==parent)return;if(e.data?.type==='usr-real-linz-stick-layout-state'){if(e.data.layout!==stickLayout)applyStickLayout(e.data.layout,false);return}if(e.data?.type==='usr-linz-pause'){release();active=false}if(e.data?.type==='usr-linz-resume'&&ready){active=true;window.focus()}});
}
async function start(){
 try{
 const data=JSON.parse($('data').textContent);graph=buildGraph(data);buildingData=JSON.parse($('buildings').textContent||'null');osmBuildingData=JSON.parse($('osmBuildings').textContent||'null');photoData=JSON.parse($('photoBuildings').textContent||'null');groundData=JSON.parse($('groundData').textContent||'null');pbrData=JSON.parse($('pbrData').textContent||'null');treeData=JSON.parse($('treeData').textContent||'null');fixtureData=JSON.parse($('fixtureData').textContent||'null');publicBoardsData=JSON.parse($('publicBoardsData').textContent||'null');streetPhotoData=JSON.parse($('streetPhotoData').textContent||'null');treeTextureData=JSON.parse($('treeTextureData').textContent||'null');streetPhotos=readStreetPhotos(streetPhotoData);sponsorManifest=JSON.parse($('sponsors').textContent||'null')||EMPTY_SPONSOR_MANIFEST;waterData=JSON.parse($('water').textContent||'null');bridgeData=JSON.parse($('bridgeOutlines').textContent||'null');elevation=createGameElevation(JSON.parse($('heightfield').textContent),graph);streetSurfaceIndex=prepareStreetSurfaces(THREE,JSON.parse($('streetSurfaces')?.textContent||'null'),data.origin,CHUNK);if(!elevation.stats.fullCoverage)throw Error('Geländedaten decken die Karte nicht vollständig ab');
 anchors=goalNames.map(name=>resolveAnchor(data,graph,name));
 if(anchors[0]<0||anchors.at(-1)<0)throw Error('Die verifizierten Start-/Zielknoten fehlen.');
 const valid=anchors.filter(i=>i>=0);buildingIndexPrepare();prepareFixtures();freeWorld=buildFreeCollisionWorld(graph,buildingIndex,textureIndex,realFixtureIndex,waterData);route=planClearGuide(graph,freeWorld,valid);
 if(!route||route.edges.length<2)throw Error('Keine durchgehende befahrbare Verbindung von solarCity bis Urfahr gefunden.');
 initialRoute=route;routeTotal=route.distance;for(const e of route.edges)(!route.conflictEdgeIds?.includes(e.id))&&routeEdges.add(e.id);prepareTramStops(data);
 initScene();await loadLocalImages();bind();bindStreetPhotos();reset();ready=true;window.__LINZ_READY__={nodes:graph.nodes.length,segments:graph.edges.length,routeKm:route.distance/1000,gpsPhysicalConflicts:route.physicalConflictCount,gpsRerouted:route.rerouted,anchors:valid.length,drawables:graph.drawable.length,tramStops:[...tramStopIndex.values()].reduce((s,a)=>s+a.length,0),buildings:buildingCount,omittedBuildings,waterPolygons:waterPolygonCount,bridgeOutlinePolygons:bridgePolygonCount,tramRuns:tramSystem?.runs.length||0,tramUnits:tramSystem?.trains.length||0,sponsorBoards:sponsorBoardCount,buildingStats,collisionStats:freeWorld.stats,freeDrive:true,spawnOffsetM:ride.spawn.offset,fixtureStats:realFixtureIndex?.stats,streetPhotoCount:streetPhotos.length,treeMaterialCount:treeMaterialLoaded,visualAssetCount:visualAssetsLoaded,renderLOD:{radiusChunks:1,maxDetailedTrees:160,fogEndM:550},loadedFixtureInstances:[...chunks.values()].reduce((s,c)=>s+(c.userData.fixtureInstances||0),0),photoAtlasesLoaded,photoRendered,aerialLoaded,streetSurfaceStats:streetSurfaceIndex?.stats,mode,spawn:'solarCity',terrain:{...elevation.stats,...terrainStream.stats(),gameGround:true,measuredRoadDecks:false},renderer:renderer.info.render};
 $('loadText').textContent='Echte Linzer Wege · '+(route.distance/1000).toFixed(1)+' km Route. '+photoRendered+' Gebäude mit originalen Linzer Foto-Fassaden, '+buildingStats.official+' amtliche Gebäudekörper und '+buildingStats.osm+' OSM-Körper (überwiegend geschätzte Höhen). '+aerialLoaded+' echte Luftbildkacheln. '+(realFixtureIndex?.stats.treeRendered||0).toLocaleString('de-AT')+' Bäume an echten Standorten, '+(realFixtureIndex?.stats.fixtureSource||0).toLocaleString('de-AT')+' kartierte Stadtobjekte; Schilderpositionen teils Referenzknoten, Werbeinhalte und unbekannte Abmessungen schematisch. Freie 1:1-Lenkung ohne Schienenführung. GPS nur Kartenhilfe. Kollisionen aus dargestellten realen Grundrissen, Bäumen und Stadtobjekten; amtliches DGM10m-Gelände; Straßenhöhe interpoliert, Brückendecks geschätzt, keine Vermessung der Fahrbahn.';
 $('location').hidden=false;$('driveModeSelect').hidden=false;$('driveModeHint').hidden=false;$('layoutSelect').hidden=false;$('viewSelect').hidden=false;$('cameraModeSelect').hidden=false;$('hudSelect').hidden=false;$('launch').hidden=false;requestAnimationFrame(loop);
 }catch(e){window.__LINZ_ERROR__=String(e?.stack||e);$('loadText').textContent='Stadtstrecke konnte nicht geladen werden: '+e.message;console.error(e)}
}
start();
