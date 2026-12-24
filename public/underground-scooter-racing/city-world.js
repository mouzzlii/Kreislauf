// License-clean procedural neon city. Edit world.json to change districts and event hotspots.
export function buildCityWorld(THREE,config){
 const root=new THREE.Group();root.name='Linz_Open_World';
 const bounds=config.bounds||132,spacing=config.roadSpacing||60,width=config.roadWidth||14,length=bounds*2+30;
 const colliders=[],vehicleColliders=[],hotspots=[],locations=[],chargers=[],easterEggs=[],dummy=new THREE.Object3D();
 const locationByIndex=new Map((config.locations||[]).filter(item=>Number.isInteger(item.buildingIndex)&&typeof item.id==='string').map(item=>[item.buildingIndex,item]));
 const interiorWallMat=new THREE.MeshStandardMaterial({color:0x263746,metalness:.28,roughness:.72});
 const interiorFloorMat=new THREE.MeshStandardMaterial({color:0x303d48,metalness:.22,roughness:.78});
 const interiorTrimMat=new THREE.MeshStandardMaterial({color:0x899aa8,metalness:.72,roughness:.3});
 const garagePadMat=new THREE.MeshStandardMaterial({color:0x183a47,emissive:0x12647a,emissiveIntensity:.75,metalness:.35,roughness:.38});
 const chargerGlowMat=new THREE.MeshStandardMaterial({color:0x7affbb,emissive:0x24ffad,emissiveIntensity:2,metalness:.25,roughness:.24});
 const add=(geometry,material,x,y,z,parent=root)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh};
 const place=(mesh,index,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
  mesh.setMatrixAt(index,dummy.matrix);
 };
 const makeBatch=(name,geometry,material,count,parent=root)=>{
  const mesh=new THREE.InstancedMesh(geometry,material,count);mesh.name=name;mesh.count=0;parent.add(mesh);return mesh;
 };
 const finish=(mesh,count)=>{mesh.count=count;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere?.();return mesh;};
 const bindSurface=(materials,prefix,meters,projection='box',normalStrength=.6,tint=null)=>{
  if(typeof document==='undefined'||!THREE.TextureLoader)return;
  const scale=meters.toFixed(3);
  const uv=projection==='horizontal'
    ?'vec2 surfaceUV=vec2(surfaceWorld.x,-surfaceWorld.z)/'+scale+';'
    :'vec2 surfaceUV; if(abs(normal.y)>0.5){surfaceUV=vec2(surfaceWorld.x,-surfaceWorld.z*sign(normal.y));}else if(abs(normal.x)>0.5){surfaceUV=vec2(-surfaceWorld.z*sign(normal.x),surfaceWorld.y);}else{surfaceUV=vec2(surfaceWorld.x*sign(normal.z),surfaceWorld.y);} surfaceUV/='+scale+';';
  for(const material of materials){
   material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
#include <uv_vertex>
vec4 surfacePos=vec4(position,1.0);
#ifdef USE_INSTANCING
surfacePos=instanceMatrix*surfacePos;
#endif
vec3 surfaceWorld=(modelMatrix*surfacePos).xyz;
${uv}
#ifdef USE_MAP
vMapUv=surfaceUV;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv=surfaceUV;
#endif
#ifdef USE_ROUGHNESSMAP
vRoughnessMapUv=surfaceUV;
#endif
`);
   };
   material.customProgramCacheKey=()=> 'usr-surface-uv-v1-'+projection+'-'+scale;
   material.normalScale.set(normalStrength,normalStrength);
  }
  const loader=new THREE.TextureLoader();
  for(const [suffix,slot] of [['diff','map'],['normal','normalMap'],['rough','roughnessMap']]){
   const name=prefix+'-'+suffix+'.jpg';const url=(typeof window!=='undefined'&&window.__USR_EMBEDDED_MATERIALS__?.[name])||'./materials/'+name;
   loader.load(url,texture=>{
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.colorSpace=slot==='map'?THREE.SRGBColorSpace:THREE.NoColorSpace;
    texture.anisotropy=4;
    for(const material of materials){
     material[slot]=texture;
     if(slot==='map'&&tint!==null)material.color.setHex(tint);
     if(slot==='roughnessMap')material.roughness=1;
     material.needsUpdate=true;
    }
   },undefined,()=>{/* Offline/partial assets retain the plain material. */});
  }
 };
 const groundMat=new THREE.MeshStandardMaterial({color:0x747767,roughness:.98,metalness:.02});
 const roadMat=new THREE.MeshStandardMaterial({color:0x454545,roughness:.91,metalness:.02});
 const walkMat=new THREE.MeshStandardMaterial({color:0x8c8981,roughness:.94,metalness:.01});
 const curbMat=new THREE.MeshStandardMaterial({color:0xa5a39a,roughness:.9,metalness:.01});
 const lineMat=new THREE.MeshStandardMaterial({color:0xd9d7c8,roughness:.85,metalness:.01});
 const facadeMetalMat=new THREE.MeshStandardMaterial({color:0x65788c,roughness:.4,metalness:.72});
 const facadeDarkMat=new THREE.MeshStandardMaterial({color:0x101b2a,roughness:.5,metalness:.42});
 const balconyGlassMat=new THREE.MeshStandardMaterial({color:0x50cde3,roughness:.2,metalness:.48,transparent:true,opacity:.66});
 const rooftopUnitMat=new THREE.MeshStandardMaterial({color:0x566879,roughness:.62,metalness:.6});
 const rooftopVentMat=new THREE.MeshStandardMaterial({color:0x9aacbb,roughness:.42,metalness:.72});
 const storefrontFrameMat=new THREE.MeshStandardMaterial({color:0x101c29,roughness:.38,metalness:.58});
 const storefrontGlassMat=new THREE.MeshStandardMaterial({color:0x65d9e8,roughness:.18,metalness:.28,transparent:true,opacity:.58,emissive:0x103542,emissiveIntensity:.42});
 const storefrontDoorMat=new THREE.MeshStandardMaterial({color:0x263b4a,roughness:.3,metalness:.62});
 const storefrontAwningMat=new THREE.MeshStandardMaterial({color:0x1b2b3c,roughness:.48,metalness:.38,emissive:0x102e3a,emissiveIntensity:.35});
 add(new THREE.PlaneGeometry(length,length),groundMat,0,-.16,0).rotation.x=-Math.PI/2;
 const roads=new THREE.Group();roads.name='Road_Network';root.add(roads);
 const roadUnit=new THREE.BoxGeometry(1,1,1);
 // World-space asphalt UVs keep the texture scale consistent across road instances.
 roadMat.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRoadXZ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 roadPos=vec4(position,1.0);\n#ifdef USE_INSTANCING\nroadPos=instanceMatrix*roadPos;\n#endif\nvRoadXZ=(modelMatrix*roadPos).xz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRoadXZ;').replace('#include <map_fragment>','#ifdef USE_MAP\ndiffuseColor *= texture2D(map,vRoadXZ/4.0);\n#endif');
 };
 if(typeof document!=='undefined'){
  new THREE.TextureLoader().load('./materials/asphalt.jpg',texture=>{
   texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;
   roadMat.map=texture;roadMat.color.set(0xffffff);roadMat.needsUpdate=true;
  },undefined,()=>{ /* Offline fallback retains the original road material. */ });
 }
 // A single continuous vertical surface owns each junction. The perpendicular
 // strips fill only the gaps: no coplanar asphalt or raised walkway in the lanes.
 const roadCenters=[-2,-1,0,1,2].map(n=>n*spacing);
 const clearRoadSpans=halfGap=>{
  const spans=[];let start=-length/2;
  for(const p of roadCenters){
   const lo=Math.max(-length/2,p-halfGap),hi=Math.min(length/2,p+halfGap);
   if(hi<=lo)continue;
   if(lo>start)spans.push([start,lo]);
   start=Math.max(start,hi);
  }
  if(start<length/2)spans.push([start,length/2]);
  return spans;
 };
 const halfRoad=width/2,walkWidth=2.6,curbWidth=.16;
 const roadSpans=clearRoadSpans(halfRoad);
 const longWalkSpans=clearRoadSpans(halfRoad+walkWidth);
 const longCurbSpans=clearRoadSpans(halfRoad+curbWidth);
 const roadBatch=makeBatch('Road_Surface_Batch',roadUnit,roadMat,roadCenters.length*(1+roadSpans.length),roads);
 const sidewalkBatch=makeBatch('Sidewalk_Batch',roadUnit,walkMat,roadCenters.length*2*(roadSpans.length+longWalkSpans.length),roads);
 const curbBatch=makeBatch('Curb_Batch',roadUnit,curbMat,roadCenters.length*2*(roadSpans.length+longCurbSpans.length),roads);
 let roadCount=0,sidewalkCount=0,curbCount=0;
 for(const p of roadCenters){
  place(roadBatch,roadCount++,p,-.04,0,0,0,0,width,.08,length);
  for(const [lo,hi] of roadSpans)place(roadBatch,roadCount++,(lo+hi)/2,-.04,p,0,0,0,hi-lo,.08,width);
  for(const sign of [-1,1]){
   const walkOffset=p+sign*(halfRoad+walkWidth/2),curbOffset=p+sign*(halfRoad+curbWidth/2);
   for(const [lo,hi] of longWalkSpans)place(sidewalkBatch,sidewalkCount++,walkOffset,-.01,(lo+hi)/2,0,0,0,walkWidth,.18,hi-lo);
   for(const [lo,hi] of roadSpans)place(sidewalkBatch,sidewalkCount++,(lo+hi)/2,-.01,walkOffset,0,0,0,hi-lo,.18,walkWidth);
   for(const [lo,hi] of longCurbSpans)place(curbBatch,curbCount++,curbOffset,.02,(lo+hi)/2,0,0,0,curbWidth,.22,hi-lo);
   for(const [lo,hi] of roadSpans)place(curbBatch,curbCount++,(lo+hi)/2,.02,curbOffset,0,0,0,hi-lo,.22,curbWidth);
  }
 }
 finish(roadBatch,roadCount);finish(sidewalkBatch,sidewalkCount);finish(curbBatch,curbCount);
 // Crossings sit just outside the intersection; leave the central lanes
 // and zebras clear of dashed longitudinal lane paint.
 const crossLength=Math.max(0,Math.min(5.8,(spacing-width-0.8)/2));
 const crossOffset=halfRoad+.4+crossLength/2;
 const dashLength=6,dashPositions=[];
 for(const [lo,hi] of clearRoadSpans(halfRoad+.4+crossLength)){
  const span=hi-lo;
  if(span<dashLength)continue;
  const count=1+Math.floor((span-dashLength)/18);
  for(let i=0;i<count;i++)dashPositions.push((lo+hi)/2+(i-(count-1)/2)*18);
 }
 const dashGeo=new THREE.PlaneGeometry(.22,dashLength);
 const dashes=makeBatch('Road_Center_Dashes',dashGeo,lineMat,Math.max(1,roadCenters.length*dashPositions.length*2),roads);
 let dashCount=0;
 for(const p of roadCenters)for(const v of dashPositions){
  place(dashes,dashCount++,p,.015,v,-Math.PI/2);
  place(dashes,dashCount++,v,.015,p,-Math.PI/2,0,Math.PI/2);
 }
 finish(dashes,dashCount);
 const crossGeo=new THREE.PlaneGeometry(1.15,5.8);
 const crossMat=new THREE.MeshStandardMaterial({color:0xd9d7c8,roughness:.88,metalness:.01});
 const cross=makeBatch('Junction_Crosswalks',crossGeo,crossMat,roadCenters.length**2*4*7,roads);
 let crossCount=0;
 const stripeScale=Math.min(1,width/14);
 if(crossLength>0)for(const cx of roadCenters)for(const cz of roadCenters)for(const sign of [-1,1])for(let s=-3;s<=3;s++){
  const stripe=s*1.65*stripeScale,z=cz+sign*crossOffset,x=cx+sign*crossOffset;
  if(Math.abs(z)+crossLength/2<=length/2)place(cross,crossCount++,cx+stripe,.015,z,-Math.PI/2,0,0,stripeScale,crossLength/5.8,1);
  if(Math.abs(x)+crossLength/2<=length/2)place(cross,crossCount++,x,.015,cz+stripe,-Math.PI/2,0,Math.PI/2,stripeScale,crossLength/5.8,1);
 }
 finish(cross,crossCount);
 const palettes=[0xffffff,0xffffff,0xffffff,0xffffff,0xffffff];
 const facadeMats=palettes.map(color=>new THREE.MeshStandardMaterial({color,roughness:.89,metalness:0}));
 const districtVisuals={
  station:{minHeight:16,maxHeight:38,colors:[0x506879,0x40596b,0x687b86,0x3d5365],signColor:0x45dfff,sign:'LINZ HBF'},
  oldtown:{minHeight:8,maxHeight:19,colors:[0xd6c4a4,0xe4d6bd,0xb7c5b5,0xd4b2a1],signColor:0xffbd78,sign:'HAUPTPLATZ'},
  industrial:{minHeight:9,maxHeight:27,colors:[0x596267,0x6d5948,0x485c68,0x7b5c42],signColor:0xff9a5c,sign:'INDUSTRIEHAFEN'},
  harbor:{minHeight:10,maxHeight:25,colors:[0x3e6170,0x50717d,0x53616b,0x3b5664],signColor:0x62dcff,sign:'LINZ HAFEN'},
  neon:{minHeight:12,maxHeight:25,colors:[0xb8b3a7,0x9faeb5,0xc9c3b6,0xa8a3a0],signColor:0xff58c8,sign:'LANDSTRASSE'}
 };
 const resolveDistrict=(x,z)=>{
  let nearest=null,best=Infinity;
  for(const item of config.districts||[]){
   const dx=x-item.center.x,dz=z-item.center.z,distance=dx*dx+dz*dz;
   if(distance<best){best=distance;nearest=item}
  }
  const id=nearest?.id||'station';
  return {id,visual:districtVisuals[id]||districtVisuals.station};
 };
 const buildingBatches=facadeMats.map(material=>{const batch=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,24);batch.count=0;return batch;});
 const windowGeo=new THREE.BoxGeometry(1.45,.95,.1),maxWindows=2400;
 const cool=new THREE.InstancedMesh(windowGeo,new THREE.MeshStandardMaterial({color:0x60717a,emissive:0x273c48,emissiveIntensity:.18,roughness:.38,metalness:.12}),maxWindows);
 const warm=new THREE.InstancedMesh(windowGeo,new THREE.MeshStandardMaterial({color:0xb7a58c,emissive:0x8d653c,emissiveIntensity:.25,roughness:.42,metalness:.08}),maxWindows);
 const facadeWindowFrames=makeBatch('Facade_Window_Frames',new THREE.BoxGeometry(1,1,1),facadeDarkMat,maxWindows);
 const facadeWindowMullions=makeBatch('Facade_Window_Mullions',new THREE.BoxGeometry(1,1,1),facadeMetalMat,maxWindows);
 const facadeSills=makeBatch('Facade_Window_Sills',new THREE.BoxGeometry(1,1,1),facadeMetalMat,maxWindows);
 const floorBands=makeBatch('Facade_Floor_Bands',new THREE.BoxGeometry(1,1,1),facadeMetalMat,640);
 const balconyDecks=makeBatch('Facade_Balcony_Decks',new THREE.BoxGeometry(1,1,1),facadeDarkMat,160);
 const balconyRails=makeBatch('Facade_Balcony_Rails',new THREE.BoxGeometry(1,1,1),balconyGlassMat,160);
 const balconyPosts=makeBatch('Facade_Balcony_Posts',new THREE.BoxGeometry(1,1,1),facadeMetalMat,320);
 const rooftopUnits=makeBatch('Rooftop_Service_Units',new THREE.BoxGeometry(1,1,1),rooftopUnitMat,128);
 const rooftopVents=makeBatch('Rooftop_Vent_Stacks',new THREE.CylinderGeometry(.13,.16,1,8),rooftopVentMat,256);
 const storefrontFrames=makeBatch('Street_Storefront_Frames',new THREE.BoxGeometry(1,1,1),storefrontFrameMat,20);
 const storefrontGlass=makeBatch('Street_Storefront_Glass',new THREE.BoxGeometry(1,1,1),storefrontGlassMat,20);
 const storefrontDoors=makeBatch('Street_Storefront_Doors',new THREE.BoxGeometry(1,1,1),storefrontDoorMat,20);
 const storefrontAwnings=makeBatch('Street_Storefront_Awnings',new THREE.BoxGeometry(1,1,1),storefrontAwningMat,20);
 let storefrontFrameCount=0,storefrontGlassCount=0,storefrontDoorCount=0,storefrontAwningCount=0;
 const shopfronts=[];
 let coolCount=0,warmCount=0,frameCount=0,mullionCount=0,sillCount=0,bandCount=0;
 let balconyDeckCount=0,balconyRailCount=0,balconyPostCount=0,rooftopUnitCount=0,rooftopVentCount=0;
 let index=0;const buildings=[];
 const windowAt=(isWarm,x,y,z,rotation)=>{
  dummy.position.set(x,y,z);dummy.rotation.set(0,rotation,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
  if(isWarm){if(warmCount<maxWindows)warm.setMatrixAt(warmCount++,dummy.matrix)}
  else{if(coolCount<maxWindows)cool.setMatrixAt(coolCount++,dummy.matrix)}
 };
 const facadeWindowAt=(isWarm,x,y,z,rotation)=>{
  windowAt(isWarm,x,y,z,rotation);
  const normalX=Math.sin(rotation),normalZ=Math.cos(rotation);
  const frameX=x-normalX*.065,frameZ=z-normalZ*.065;
  const frontX=x+normalX*.09,frontZ=z+normalZ*.09;
  if(frameCount<maxWindows)place(facadeWindowFrames,frameCount++,frameX,y,frameZ,0,rotation,0,1.67,1.18,.12);
  if(mullionCount<maxWindows)place(facadeWindowMullions,mullionCount++,frontX,y,frontZ,0,rotation,0,.045,.88,.045);
  if(sillCount<maxWindows)place(facadeSills,sillCount++,frameX,y-.55,frameZ,0,rotation,0,1.78,.075,.22);
 };
 const addLocationCollider=(x,z,w,d)=>colliders.push({x,z,halfWidth:w/2+.52,halfDepth:d/2+.52});
 const makeAccessibleInterior=(location,index,x,z,w,d,h)=>{
  const group=new THREE.Group();group.name='Building_Interior_'+location.id;group.position.set(x,0,z);root.add(group);
  const roadX=Math.round(x/spacing)*spacing,roadZ=Math.round(z/spacing)*spacing;
  const clearX=Math.abs(x-roadX)-w/2,clearZ=Math.abs(z-roadZ)-d/2;
  // +Z is south: if the building lies south of its road, its entrance must face north.
  const doorSide=clearX<clearZ?(x>roadX?'west':'east'):(z>roadZ?'north':'south');
  const doorAlongX=doorSide==='north'||doorSide==='south';
  const doorSpan=doorAlongX?w:d,doorWidth=Math.min(7.7,doorSpan*.58),panelSpan=(doorSpan-doorWidth)/2,wall=.58;
  const roomHeight=Math.min(6.1,Math.max(5.2,h-1.2));
  const roomBox=(width,height,depth,material,px,py,pz)=>add(new THREE.BoxGeometry(width,height,depth),material,px,py,pz,group);
  roomBox(w-.25,.18,d-.25,interiorFloorMat,0,.09,0);
  const backZ=z-d/2+wall/2,frontZ=z+d/2-wall/2,leftX=x-w/2+wall/2,rightX=x+w/2-wall/2;
  if(doorSide!=='north')addLocationCollider(x,backZ,w,wall);
  if(doorSide!=='north')roomBox(w,roomHeight,wall,interiorWallMat,x-x,roomHeight/2,backZ-z);
  if(doorSide!=='west')addLocationCollider(leftX,z,wall,d);
  if(doorSide!=='west')roomBox(wall,roomHeight,d,interiorWallMat,leftX-x,roomHeight/2,z-z);
  if(doorSide!=='east')addLocationCollider(rightX,z,wall,d);
  if(doorSide!=='east')roomBox(wall,roomHeight,d,interiorWallMat,rightX-x,roomHeight/2,z-z);
  if(doorSide!=='south')addLocationCollider(x,frontZ,w,wall);
  if(doorSide!=='south')roomBox(w,roomHeight,wall,interiorWallMat,x-x,roomHeight/2,frontZ-z);
  if(doorAlongX){
   const doorZ=doorSide==='north'?backZ:frontZ;
   roomBox(panelSpan,roomHeight,wall,interiorWallMat,-(doorWidth/2+panelSpan/2),roomHeight/2,doorZ-z);
   roomBox(panelSpan,roomHeight,wall,interiorWallMat,doorWidth/2+panelSpan/2,roomHeight/2,doorZ-z);
   addLocationCollider(x-(doorWidth/2+panelSpan/2),doorZ,panelSpan,wall);
   addLocationCollider(x+(doorWidth/2+panelSpan/2),doorZ,panelSpan,wall);
   roomBox(doorWidth,.72,wall,interiorTrimMat,0,roomHeight-.36,doorZ-z);
  }else{
   const doorX=doorSide==='east'?rightX:leftX;
   roomBox(wall,roomHeight,panelSpan,interiorWallMat,doorX-x,roomHeight/2,-(doorWidth/2+panelSpan/2));
   roomBox(wall,roomHeight,panelSpan,interiorWallMat,doorX-x,roomHeight/2,doorWidth/2+panelSpan/2);
   addLocationCollider(doorX,z-(doorWidth/2+panelSpan/2),wall,panelSpan);
   addLocationCollider(doorX,z+(doorWidth/2+panelSpan/2),wall,panelSpan);
   roomBox(wall,.72,doorWidth,interiorTrimMat,doorX-x,roomHeight-.36,0);
  }
  roomBox(w,.25,d,interiorWallMat,0,roomHeight,0);
  if(h>roomHeight+1.1)roomBox(w,h-roomHeight,d,facadeMats[index%facadeMats.length],0,roomHeight+(h-roomHeight)/2,0);
  let entry,interior,chargerLocal;
  const doorwayClearance=doorAlongX?clearZ:clearX;
  const sidewalkOffset=Math.max(width/2+.6,Math.min(width/2+1.3,doorwayClearance-.9));
  if(doorSide==='north'){entry={x,z:roadZ+sidewalkOffset};interior={x,z:z-d/2+2.15};chargerLocal={x:0,z:-d/2+2.6};}
  else if(doorSide==='south'){entry={x,z:roadZ-sidewalkOffset};interior={x,z:z+d/2-2.15};chargerLocal={x:0,z:d/2-2.6};}
  else if(doorSide==='east'){entry={x:roadX-sidewalkOffset,z};interior={x:x+w/2-2.15,z};chargerLocal={x:w/2-2.6,z:0};}
  else{entry={x:roadX+sidewalkOffset,z};interior={x:x-w/2+2.15,z};chargerLocal={x:-w/2+2.6,z:0};}
  if(location.type==='garage'){
   const liftZ=-d*.13;
   roomBox(4.4,.15,3.8,garagePadMat,0,.24,liftZ);
   roomBox(.22,2.1,.22,interiorTrimMat,-2.05,1.2,liftZ-.95);
   roomBox(.22,2.1,.22,interiorTrimMat,2.05,1.2,liftZ-.95);
   roomBox(2.7,.12,.5,interiorTrimMat,-w*.27,.8,-d*.22);
   roomBox(2.7,.12,.5,interiorTrimMat,w*.27,.8,-d*.22);
   const chargerGroup=new THREE.Group();chargerGroup.name='Garage_Battery_Charger_'+location.id;chargerGroup.position.set(chargerLocal.x,0,chargerLocal.z);group.add(chargerGroup);
   add(new THREE.BoxGeometry(.66,1.25,.48),interiorTrimMat,0,.68,0,chargerGroup);
   add(new THREE.BoxGeometry(.4,.55,.045),chargerGlowMat,0,.82,.26,chargerGroup);
   add(new THREE.CylinderGeometry(.23,.23,.08,18),chargerGlowMat,0,.11,0,chargerGroup);
   const chargerLight=new THREE.PointLight(0x35ffb1,1.15,5,2);chargerLight.position.set(0,1.15,.42);chargerGroup.add(chargerLight);
   chargers.push({locationId:location.id,position:{x:x+chargerLocal.x,z:z+chargerLocal.z},group:chargerGroup,light:chargerLight});
  }else{
   roomBox(.9,.95,.9,interiorTrimMat,0,.56,-d*.18);
   const eggGroup=new THREE.Group();eggGroup.name='Hidden_Easter_Egg_'+location.id;eggGroup.position.set(0,1.55,-d*.18);group.add(eggGroup);
   const eggMat=new THREE.MeshPhysicalMaterial({color:location.color||0xffd66b,emissive:location.color||0xffb52e,emissiveIntensity:1.55,metalness:.72,roughness:.18,clearcoat:1,clearcoatRoughness:.12});
   const egg=new THREE.Mesh(new THREE.OctahedronGeometry(.48,1),eggMat);eggGroup.add(egg);
   const halo=new THREE.Mesh(new THREE.TorusGeometry(.68,.045,8,32),chargerGlowMat);halo.rotation.x=Math.PI/2;eggGroup.add(halo);
   const eggLight=new THREE.PointLight(location.color||0xffca58,1.25,7,2);eggLight.position.y=.4;eggGroup.add(eggLight);
   easterEggs.push({data:location,group:eggGroup,mesh:egg,position:{x,z:z-d*.18}});
  }
  locations.push({data:location,buildingIndex:index,x,z,width:w,depth:d,doorSide,entrance:entry,interior,exit:doorAlongX?{x,z:roadZ}:{x:roadX,z},group});
 };
 for(let bx=-2;bx<=1;bx++)for(let bz=-2;bz<=1;bz++){
  const blockX=bx*spacing+spacing/2,blockZ=bz*spacing+spacing/2;
  for(const ox of [-13.5,13.5])for(const oz of [-13.5,13.5]){
   const x=blockX+ox,z=blockZ+oz,district=resolveDistrict(x,z),style=district.visual;
   const w=13+(index*7)%4,d=13+(index*5)%4;
   const h=style.minHeight+((index*11+Math.abs(bx*3+bz*5))%(style.maxHeight-style.minHeight+1));
   const p=index%facadeMats.length,location=locationByIndex.get(index)||null;
   buildings.push({x,z,width:w,depth:d,height:h,index,location,districtId:district.id});
   // A rideable scooter always sees the full footprint, including buildings with walkable doors.
   const vehicleMargin=location ? .52 : 1.4;
   vehicleColliders.push({x,z,halfWidth:w/2+vehicleMargin,halfDepth:d/2+vehicleMargin});
   if(location)makeAccessibleInterior(location,index,x,z,w,d,h);
   else{
    const body=dummy;body.position.set(x,h/2,z);body.rotation.set(0,0,0);body.scale.set(w,h,d);body.updateMatrix();
    const batch=buildingBatches[p],slot=batch.count;
    if(slot<24){
     batch.setMatrixAt(slot,body.matrix);
     batch.setColorAt(slot,new THREE.Color(style.colors[(index*3+Math.abs(bx+bz))%style.colors.length]));
     batch.count=slot+1;
    }
    colliders.push({x,z,halfWidth:w/2+1.4,halfDepth:d/2+1.4});
   }
   if(!location&&index%4===0&&storefrontFrameCount<20){
    const roadX=Math.round(x/spacing)*spacing,roadZ=Math.round(z/spacing)*spacing;
    const clearX=Math.abs(x-roadX)-w/2,clearZ=Math.abs(z-roadZ)-d/2;
    const side=clearX<clearZ?(x>roadX?'west':'east'):(z>roadZ?'north':'south');
    const rotation=side==='north'?Math.PI:side==='south'?0:side==='east'?Math.PI/2:-Math.PI/2;
    const normalX=Math.sin(rotation),normalZ=Math.cos(rotation),sideX=Math.cos(rotation),sideZ=-Math.sin(rotation);
    const halfNormal=Math.abs(normalX)>.5?w/2:d/2;
    const faceX=x+normalX*(halfNormal+.13),faceZ=z+normalZ*(halfNormal+.13);
    place(storefrontFrames,storefrontFrameCount++,faceX,1.78,faceZ,0,rotation,0,5.8,2.55,.18);
    place(storefrontGlass,storefrontGlassCount++,faceX+normalX*.13,1.78,faceZ+normalZ*.13,0,rotation,0,5.42,2.17,.08);
    place(storefrontDoors,storefrontDoorCount++,faceX+sideX*1.92+normalX*.2,1.72,faceZ+sideZ*1.92+normalZ*.2,0,rotation,0,1.02,2.05,.1);
    place(storefrontAwnings,storefrontAwningCount++,faceX+normalX*.56,3.18,faceZ+normalZ*.56,0,rotation,0,6.12,.2,1.08);
    shopfronts.push({x:faceX+normalX*.34,y:4.05,z:faceZ+normalZ*.34,normalX,normalZ,sideX,sideZ,rotation,index});
   }
   for(let floor=location?2:0;floor<Math.floor(h/3.2);floor++){
    const y=2.2+floor*3.1;if(y>h-1.6)continue;
    if(bandCount+4<640){
     place(floorBands,bandCount++,x,y+1.52,z+d/2+.025,0,0,0,w,.085,.12);
     place(floorBands,bandCount++,x,y+1.52,z-d/2-.025,0,Math.PI,0,w,.085,.12);
     place(floorBands,bandCount++,x+w/2+.025,y+1.52,z,0,Math.PI/2,0,d,.085,.12);
     place(floorBands,bandCount++,x-w/2-.025,y+1.52,z,0,-Math.PI/2,0,d,.085,.12);
    }
    for(let col=0;col<Math.floor(w/3.1);col++){
     const wx=x-w/2+2+col*3,warmSide=(index+floor+col)%5===0;
     facadeWindowAt(warmSide,wx,y,z+d/2+.065,0);
     facadeWindowAt(!warmSide,wx,y,z-d/2-.065,Math.PI);
     if(col<Math.floor(d/3.2)){
      const wz=z-d/2+2+col*3;
      facadeWindowAt(!warmSide,x+w/2+.065,y,wz,Math.PI/2);
      facadeWindowAt(warmSide,x-w/2-.065,y,wz,-Math.PI/2);
     }
     if(floor===1&&(index+col)%4===0){
      const balconyZ=z+d/2+.48;
      if(balconyDeckCount<160)place(balconyDecks,balconyDeckCount++,wx,y-.72,balconyZ,0,0,0,1.95,.11,.95);
      if(balconyRailCount<160)place(balconyRails,balconyRailCount++,wx,y-.24,balconyZ+.43,0,0,0,1.82,.46,.075);
      for(const postSide of [-.83,.83]){
       if(balconyPostCount<320)place(balconyPosts,balconyPostCount++,wx+postSide,y-.47,balconyZ+.43,0,0,0,.07,.5,.09);
      }
     }
    }
   }
   index++;
  }
 }
 for(const batch of buildingBatches){
 finish(storefrontFrames,storefrontFrameCount);finish(storefrontGlass,storefrontGlassCount);
 finish(storefrontDoors,storefrontDoorCount);finish(storefrontAwnings,storefrontAwningCount);
  batch.instanceMatrix.needsUpdate=true;
  if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
  root.add(batch);
 }
 for(const batch of [facadeWindowFrames,facadeWindowMullions,facadeSills,floorBands,balconyDecks,balconyRails,balconyPosts]){
  batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere?.();
 }
 facadeWindowFrames.count=frameCount;facadeWindowMullions.count=mullionCount;facadeSills.count=sillCount;
 floorBands.count=bandCount;balconyDecks.count=balconyDeckCount;balconyRails.count=balconyRailCount;balconyPosts.count=balconyPostCount;
 facadeWindowFrames.computeBoundingSphere?.();facadeWindowMullions.computeBoundingSphere?.();facadeSills.computeBoundingSphere?.();
 floorBands.computeBoundingSphere?.();balconyDecks.computeBoundingSphere?.();balconyRails.computeBoundingSphere?.();balconyPosts.computeBoundingSphere?.();
 cool.count=coolCount;cool.instanceMatrix.needsUpdate=true;root.add(cool);
 warm.count=warmCount;warm.instanceMatrix.needsUpdate=true;root.add(warm);
 const roofMat=new THREE.MeshStandardMaterial({color:0x7d7e81,metalness:0,roughness:.89});
 const roofUnit=new THREE.BoxGeometry(1,1,1);
 const roofBatch=makeBatch('Building_Roofs',roofUnit,roofMat,buildings.length);
 const cyanRoof=makeBatch('Cyan_Rooftop_Neon',roofUnit,new THREE.MeshStandardMaterial({color:0x43e8ff,emissive:0x43e8ff,emissiveIntensity:1.8}),buildings.length);
 const pinkRoof=makeBatch('Pink_Rooftop_Neon',roofUnit,new THREE.MeshStandardMaterial({color:0xff47bb,emissive:0xff47bb,emissiveIntensity:1.8}),buildings.length);
 const historicRoofGeo=new THREE.CylinderGeometry(0,1,1,4);historicRoofGeo.rotateY(Math.PI/4);
 const historicRoofMat=new THREE.MeshStandardMaterial({color:0x75463b,metalness:0,roughness:.92});
 const historicRoofs=makeBatch('Linz_Historic_Roofs',historicRoofGeo,historicRoofMat,buildings.length);
 bindSurface([...facadeMats,roofMat],'wall',3,'box',.55);
 bindSurface([walkMat],'paving',1.8,'horizontal',.7,0xf2f0ec);
 bindSurface([historicRoofMat],'roof',2,'horizontal',.7,0xffffff);
 const historicCornices=makeBatch('Linz_Historic_Cornices',roofUnit,new THREE.MeshStandardMaterial({color:0xe4d8c0,roughness:.88}),buildings.length*2);
 let historicRoofCount=0,historicCorniceCount=0;
 let roofCount=0,cyanRoofCount=0,pinkRoofCount=0;
 for(let i=0;i<buildings.length;i++){
  const b=buildings[i];
  place(roofBatch,roofCount++,b.x,b.height+.12,b.z,0,0,0,b.width+.4,.28,b.depth+.4);
  if(b.districtId==='oldtown'||b.districtId==='neon'){
   const rh=Math.min(3.8,b.width*.24);
   place(historicRoofs,historicRoofCount++,b.x,b.height+rh/2+.24,b.z,0,0,0,(b.width+.7)/Math.SQRT2,rh,(b.depth+.7)/Math.SQRT2);
   for(const y of [b.height-.25,Math.min(3.5,b.height*.4)])place(historicCornices,historicCorniceCount++,b.x,y,b.z,0,0,0,b.width+.24,.19,b.depth+.24);
   continue;
  }
  if(i%3===0){
   if(rooftopUnitCount<128)place(rooftopUnits,rooftopUnitCount++,b.x+b.width*.2,b.height+.75,b.z-b.depth*.16,0,0,0,2.35,1.15,1.55);
   for(const offset of [-.42,.42]){
    if(rooftopVentCount<256)place(rooftopVents,rooftopVentCount++,b.x-b.width*.2,b.height+.78,b.z+offset*b.depth,0,0,0,1,1,1);
   }
  }
  if(i%4===0){
   if(i%2===0)place(cyanRoof,cyanRoofCount++,b.x,b.height+.42,b.z,0,0,0,2.8,.18,.25);
   else place(pinkRoof,pinkRoofCount++,b.x,b.height+.42,b.z,0,0,0,2.8,.18,.25);
  }
 }
 finish(historicRoofs,historicRoofCount);finish(historicCornices,historicCorniceCount);
 finish(roofBatch,roofCount);finish(cyanRoof,cyanRoofCount);finish(pinkRoof,pinkRoofCount);
 rooftopUnits.count=rooftopUnitCount;rooftopVents.count=rooftopVentCount;
 rooftopUnits.instanceMatrix.needsUpdate=true;rooftopVents.instanceMatrix.needsUpdate=true;
 rooftopUnits.computeBoundingSphere?.();rooftopVents.computeBoundingSphere?.();
 const billboard=(label,color)=>{
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');
  ctx.fillStyle='rgba(4,10,24,.9)';ctx.fillRect(6,8,500,112);const hex='#'+color.toString(16).padStart(6,'0');
  ctx.strokeStyle=hex;ctx.lineWidth=7;ctx.strokeRect(10,12,492,104);ctx.font='900 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor=hex;ctx.shadowBlur=22;ctx.fillStyle='#fff';ctx.fillText(label,256,64,465);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
 };
 const stuntZones=[];
 const stuntRampMat=new THREE.MeshStandardMaterial({color:0x344354,roughness:.72,metalness:.25});
 const stuntStripeMat=new THREE.MeshStandardMaterial({color:0xefd06c,emissive:0x704a13,emissiveIntensity:.3,roughness:.8,metalness:.15});
 for(const data of config.stuntAreas||[]){
  if(data.type!=='street-ramp'||![data.x,data.z,data.width,data.length,data.minSpeed,data.cooldown].every(Number.isFinite)||data.width<=0||data.length<=0||data.minSpeed<=0||data.cooldown<=0)continue;
  const group=new THREE.Group();group.name='Open_World_Stunt_'+data.id;group.position.set(data.x,0,data.z);group.rotation.y=Number(data.rotationY)||0;root.add(group);
  const half=data.length/2,angle=.13,bankLength=half/Math.cos(angle);
  // Two low banks are symmetrical, so either direction along the street is valid.
  for(const side of [-1,1]){
   const bank=add(new THREE.BoxGeometry(data.width,.16,bankLength),stuntRampMat,0,.24,side*half/2,group);bank.rotation.x=side*angle;
   const stripe=add(new THREE.BoxGeometry(data.width*.82,.035,.16),stuntStripeMat,0,.24-Math.tan(angle)*half*.3+.095,side*half*.8,group);stripe.rotation.x=side*angle;
  }
  add(new THREE.BoxGeometry(data.width,.15,.22),stuntStripeMat,0,.44,0,group);
  const marker=billboard(data.name.toUpperCase(),data.color||0xffdc70);marker.scale.set(5,1.15,1);marker.position.set(0,3.8,0);group.add(marker);
  stuntZones.push({group,data,armed:true,nextTriggerAt:0});
 }
 const repairParts=[];
 const repairRingMaterial=new THREE.MeshStandardMaterial({color:0xffcf6a,emissive:0xd08b21,emissiveIntensity:1.15,roughness:.5,metalness:.25});
 for(const data of config.repairMission?.parts||[]){
  if(!data||typeof data.id!=='string'||typeof data.name!=='string'||!Number.isFinite(data.x)||!Number.isFinite(data.z))continue;
  const group=new THREE.Group();group.name='Repair_Part_'+data.id;group.position.set(data.x,0,data.z);root.add(group);
  const material=new THREE.MeshStandardMaterial({color:data.color||0xffdc75,emissive:data.color||0xffdc75,emissiveIntensity:.65,metalness:.7,roughness:.35});
  const geometry=data.kind==='bearing'?new THREE.TorusGeometry(.36,.14,10,24):data.kind==='cable'?new THREE.TorusKnotGeometry(.27,.075,36,8,2,3):new THREE.BoxGeometry(.4,.26,.78);
  const core=add(geometry,material,0,.82,0,group);
  const ring=add(new THREE.TorusGeometry(.9,.06,8,24),repairRingMaterial,0,.1,0,group);ring.rotation.x=Math.PI/2;
  const marker=billboard(data.name.toUpperCase(),data.color||0xffdc75);marker.scale.set(3.2,.72,1);marker.position.set(0,2,0);group.add(marker);
  group.visible=false;repairParts.push({data,group,core});
 }
 const signs=['NACHTMARKT','PFAND 24/7','TUNING','OPEN ALL NIGHT'];
 const shopNames=['KAFFEEHAUS','KRONENMARKT','VOLT & WRENCH','PFANDDEPOT','POSTBOX 24','KROKO BURGER'];
 shopfronts.filter((shop,i)=>i%2===0).slice(0,shopNames.length).forEach((shop,i)=>{
  const sign=billboard(shopNames[i],[0xffbd78,0x45dfff,0xff58c8,0x62dcff,0x8b7bff,0x55ffb1][i]);
  sign.scale.set(4.5,1.05,1);sign.position.set(shop.x,shop.y,shop.z);sign.rotation.y=shop.rotation;root.add(sign);
 });
 for(let i=0;i<signs.length;i++){const b=buildings[(i*9+4)%buildings.length],sign=billboard(signs[i],[0x42eaff,0xff48bc,0x8b7bff,0x55ffb1][i]);sign.scale.set(8,2,1);sign.position.set(b.x,b.height*.66,b.z+b.depth/2+.4);root.add(sign)}
 // District labels anchor the skyline and make navigation readable from a distance.
 for(const district of config.districts||[]){
  const building=buildings.filter(item=>item.districtId===district.id)
   .sort((a,b)=>Math.hypot(a.x-district.center.x,a.z-district.center.z)-Math.hypot(b.x-district.center.x,b.z-district.center.z))[0];
  const style=districtVisuals[district.id];
  if(!building||!style)continue;
  const sign=billboard(style.sign,style.signColor);
  sign.scale.set(9.5,2.35,1);
  sign.position.set(building.x,building.height*.72,building.z+building.depth/2+.55);
  root.add(sign);
 }
 for(const location of locations){
  const marker=new THREE.Group();marker.name='Building_Entry_'+location.data.id;marker.position.set(location.entrance.x,0,location.entrance.z);
  const color=new THREE.Color(location.data.color||0x43e8ff);
  const ringMat=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:location.data.type==='garage'?1.5:.6,metalness:.45,roughness:.3,transparent:true,opacity:.85});
  const ring=add(new THREE.TorusGeometry(location.data.type==='garage'?2.15:1.35,.105,8,32),ringMat,0,.1,0,marker);ring.rotation.x=Math.PI/2;
  const beacon=new THREE.PointLight(color,location.data.type==='garage'?1.2:.55,location.data.type==='garage'?10:6,2);beacon.position.y=1.35;marker.add(beacon);
  if(location.data.type==='garage'){
   const label=billboard('GARAGE',location.data.color||0x43e8ff);label.scale.set(3.4,.85,1);label.position.y=3.0;marker.add(label);
  }else{
   const markerCore=add(new THREE.IcosahedronGeometry(.24,0),chargerGlowMat,0,1.05,0,marker);markerCore.scale.set(.7,1.4,.7);
  }
  root.add(marker);location.marker={group:marker,ring,beacon};
 }
 // Local in-world ad inventory. These are passive, unbooked placeholders, not real advertisements.
 // Mount only on solid street-facing facades above the pedestrian/vehicle corridor.
 const advertisingSlots=[];
 const adFormats={wide:{w:7.4,h:3.7,px:512,py:256,accent:'#54dbcc',tag:'GROSSPLAKAT'},poster:{w:2.35,h:4.7,px:256,py:512,accent:'#efc17a',tag:'HOCHFORMAT'},compact:{w:4.8,h:2.4,px:512,py:256,accent:'#9fb5db',tag:'FASSADENPANEL'}};
 const adSides={north:[0,-1,Math.PI],south:[0,1,0],east:[1,0,Math.PI/2],west:[-1,0,-Math.PI/2]};
 const adIds=new Set(),adBuildings=new Set();
 for(const slot of (Array.isArray(config.advertisingSlots)?config.advertisingSlots:[]).slice(0,24)){
  if(!slot||typeof slot.id!=='string'||!/^linz-ad-[a-z0-9-]{1,28}$/i.test(slot.id)||adIds.has(slot.id)||!Number.isInteger(slot.buildingIndex)||adBuildings.has(slot.buildingIndex))continue;
  if(!Object.prototype.hasOwnProperty.call(adFormats,slot.format)||!Object.prototype.hasOwnProperty.call(adSides,slot.side))continue;
  const b=buildings.find(item=>item.index===slot.buildingIndex),fmt=adFormats[slot.format];
  if(!b||b.location)continue;
  const [nx,nz,rotation]=adSides[slot.side],half=nx?b.width/2:b.depth/2,facadeWidth=nx?b.depth:b.width;
  const street=nx?Math.round(b.x/spacing)*spacing:Math.round(b.z/spacing)*spacing;
  if((street-(nx?b.x:b.z))*(nx||nz)<=0||fmt.w>facadeWidth-1||6.1+fmt.h>b.height-.6)continue;
  const standOff=.38;
  // The board is entirely above the traffic corridor and within the existing facade clearance.
  const x=b.x+nx*(half+standOff),y=6.1+fmt.h/2,z=b.z+nz*(half+standOff);
  adIds.add(slot.id);adBuildings.add(slot.buildingIndex);
  advertisingSlots.push({id:slot.id,buildingIndex:b.index,districtId:b.districtId,side:slot.side,format:slot.format,x,y,z,width:fmt.w,height:fmt.h,rotation,standOff,status:'available'});
 }
 // Three shared, locally drawn typography textures and three instanced batches, no per-slot image or light.
 for(const [format,fmt] of Object.entries(adFormats)){
  const entries=advertisingSlots.filter(slot=>slot.format===format);
  if(!entries.length)continue;
  const canvas=document.createElement('canvas');canvas.width=fmt.px;canvas.height=fmt.py;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#19282e';ctx.fillRect(0,0,fmt.px,fmt.py);
  ctx.fillStyle='#243a40';ctx.fillRect(10,10,fmt.px-20,fmt.py-20);
  ctx.strokeStyle=fmt.accent;ctx.lineWidth=5;ctx.strokeRect(13,13,fmt.px-26,fmt.py-26);
  ctx.fillStyle=fmt.accent;ctx.fillRect(24,28,fmt.px-48,6);ctx.fillRect(24,fmt.py-34,fmt.px-48,6);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='700 '+(format==='poster'?22:30)+'px Arial';ctx.fillStyle=fmt.accent;ctx.fillText('DOUBLEYOU',fmt.px/2,fmt.py*.27,fmt.px-42);
  ctx.font='900 '+(format==='poster'?34:56)+'px Arial';ctx.fillStyle='#eef4f3';ctx.fillText('WERBEFLÄCHE',fmt.px/2,fmt.py*.51,fmt.px-36);
  ctx.font='700 '+(format==='poster'?17:24)+'px Arial';ctx.fillStyle='#c6dedb';ctx.fillText('FREI · '+fmt.tag,fmt.px/2,fmt.py*.73,fmt.px-42);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const batch=makeBatch('Linz_Ad_Facade_'+format,new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texture,toneMapped:false,side:THREE.FrontSide}),entries.length);
  entries.forEach((slot,i)=>place(batch,i,slot.x,slot.y,slot.z,0,slot.rotation,0,slot.width,slot.height,1));
  batch.userData.adSlotIds=entries.map(slot=>slot.id);finish(batch,entries.length);
 }
 const traffic=[];
 const trafficBodyMat=[0x20bcd5,0xff4eaa,0xffb84a,0x6fe28d,0x9b83ff,0xe2e8f0].map(color=>new THREE.MeshStandardMaterial({color,metalness:.28,roughness:.5}));
 const trafficDark=new THREE.MeshStandardMaterial({color:0x111b28,metalness:.45,roughness:.6});
 const trafficRider=new THREE.MeshStandardMaterial({color:0x26374a,roughness:.8});
 const trafficHelmet=[0x35e5ff,0xff67bf,0xffd66b,0x82f0a2,0xb7a6ff,0xffffff].map(color=>new THREE.MeshStandardMaterial({color,metalness:.2,roughness:.35}));
 const trafficWheelGeo=new THREE.CylinderGeometry(.19,.19,.12,9);
 const trafficSpecs=[
  {axis:'z',lane:-2.7,fixed:0,position:-108,direction:1,speed:7.2},
  {axis:'z',lane:2.7,fixed:-60,position:72,direction:-1,speed:8.1},
  {axis:'z',lane:-2.7,fixed:60,position:-26,direction:1,speed:6.4},
  {axis:'x',lane:-2.7,fixed:-60,position:-108,direction:1,speed:7.6},
  {axis:'x',lane:2.7,fixed:0,position:105,direction:-1,speed:8.4},
  {axis:'x',lane:-2.7,fixed:60,position:-48,direction:1,speed:6.9}
 ];
 for(let i=0;i<trafficSpecs.length;i++){
  const spec=trafficSpecs[i],vehicle=new THREE.Group();vehicle.name='City_Traffic_Scooter_'+(i+1);
  const body=new THREE.Mesh(new THREE.BoxGeometry(.52,.22,.92),trafficBodyMat[i]);body.position.y=.56;vehicle.add(body);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(.34,.1,.76),trafficDark);deck.position.set(0,.39,.05);vehicle.add(deck);
  const frontFork=new THREE.Mesh(new THREE.BoxGeometry(.08,.46,.08),trafficDark);frontFork.position.set(0,.43,-.48);vehicle.add(frontFork);
  const wheels=[];
  for(const z of [-.48,.48]){const wheel=new THREE.Mesh(trafficWheelGeo,trafficDark);wheel.rotation.z=Math.PI/2;wheel.position.set(0,.2,z);vehicle.add(wheel);wheels.push(wheel)}
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.43,3,6),trafficRider);torso.position.set(0,1.02,.08);vehicle.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.19,8,7),trafficHelmet[i]);head.position.set(0,1.39,-.02);vehicle.add(head);
  const lampMat=new THREE.MeshBasicMaterial({color:0x9ff5ff});
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.075,6,5),lampMat);lamp.position.set(0,.59,-.49);vehicle.add(lamp);
  vehicle.userData={...spec,wheels};
  if(spec.axis==='z'){vehicle.position.set(spec.fixed+spec.lane,0,spec.position);vehicle.rotation.y=spec.direction>0?Math.PI:0}
  else{vehicle.position.set(spec.position,0,spec.fixed+spec.lane);vehicle.rotation.y=spec.direction>0?Math.PI/2:-Math.PI/2}
  root.add(vehicle);traffic.push(vehicle);
 }
 // Four compact low-poly cars diversify the road traffic while reusing shared geometry.
 const carBodyMats=[0x25394d,0x6a3444,0x9a7841,0x426b67].map(color=>new THREE.MeshStandardMaterial({color,metalness:.42,roughness:.48}));
 const carGlassMat=new THREE.MeshStandardMaterial({color:0x78b9ca,metalness:.34,roughness:.22,transparent:true,opacity:.72});
 const carTrimMat=new THREE.MeshStandardMaterial({color:0x121c28,metalness:.5,roughness:.56});
 const carLampMat=new THREE.MeshBasicMaterial({color:0xd9f7ff});
 const carTailMat=new THREE.MeshBasicMaterial({color:0xff3858});
 const carBodyGeo=new THREE.BoxGeometry(1.48,.48,2.72);
 const carCabinGeo=new THREE.BoxGeometry(1.12,.62,1.42);
 const carWheelGeo=new THREE.CylinderGeometry(.3,.3,.16,10);
 const carTrafficSpecs=[
  {axis:'z',lane:2.7,fixed:0,position:-58,direction:-1,speed:9.1},
  {axis:'z',lane:-2.7,fixed:60,position:42,direction:1,speed:8.6},
  {axis:'x',lane:2.7,fixed:-60,position:-16,direction:1,speed:9.4},
  {axis:'x',lane:-2.7,fixed:0,position:78,direction:-1,speed:8.8}
 ];
 for(let i=0;i<carTrafficSpecs.length;i++){
  const spec=carTrafficSpecs[i],car=new THREE.Group();car.name='City_Traffic_Car_'+(i+1);
  const body=new THREE.Mesh(carBodyGeo,carBodyMats[i]);body.position.y=.57;car.add(body);
  const cabin=new THREE.Mesh(carCabinGeo,carGlassMat);cabin.position.set(0,1.08,-.12);car.add(cabin);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(1.16,.09,1.48),carTrimMat);roof.position.set(0,1.4,-.12);car.add(roof);
  const wheels=[];
  for(const x of [-.69,.69])for(const z of [-.88,.88]){
   const wheel=new THREE.Mesh(carWheelGeo,carTrimMat);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.31,z);car.add(wheel);wheels.push(wheel);
  }
  for(const x of [-.48,.48]){
   const headlamp=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.06),carLampMat);headlamp.position.set(x,.63,-1.38);car.add(headlamp);
   const tailLamp=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.06),carTailMat);tailLamp.position.set(x,.63,1.38);car.add(tailLamp);
  }
  spec.wheels=wheels;spec.wheelRadius=.3;
  if(spec.axis==='z'){car.position.set(spec.fixed+spec.lane,0,spec.position);car.rotation.y=spec.direction>0?Math.PI:0}
  else{car.position.set(spec.position,0,spec.fixed+spec.lane);car.rotation.y=spec.direction>0?Math.PI/2:-Math.PI/2}
  car.userData=spec;root.add(car);traffic.push(car);
 }
 // Original, low-poly Cityrunner-2-inspired model. Actual outer proportions
 // from Bombardier/LINZ AG vehicle layout (2011); no copied photograph or logo.
 const tram=new THREE.Group();tram.name='Linz_Tram';
 const tramUnit=new THREE.BoxGeometry(1,1,1);
 const tramPaint=new THREE.MeshStandardMaterial({color:0xe6e5e0,roughness:.43,metalness:.18});
 const tramDark=new THREE.MeshStandardMaterial({color:0x1d242a,roughness:.74,metalness:.06});
 const tramGlass=new THREE.MeshStandardMaterial({color:0x314652,roughness:.20,metalness:.24});
 const tramOrange=new THREE.MeshStandardMaterial({color:0xf1a127,roughness:.53,metalness:.05});
 const tramSilver=new THREE.MeshStandardMaterial({color:0x7f8588,roughness:.45,metalness:.48});
 const tramWhiteLight=new THREE.MeshStandardMaterial({color:0xfff6d4,emissive:0xfff0cc,emissiveIntensity:1.55,roughness:.28});
 const tramRedLight=new THREE.MeshStandardMaterial({color:0x8c1d20,emissive:0xe42c24,emissiveIntensity:.7,roughness:.32});
 const tray={dark:[],glass:[],orange:[],silver:[],paint:[],whiteLight:[],redLight:[]};
 const tbox=(kind,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>tray[kind].push([x,y,z,rx,ry,rz,w,h,d]);
 const sectionLengths=[6.3,7,3.5,7,3.5,7,6.3],halfLength=20.3,sectionInfo=[];
 const shellVerts=[],shellIndices=[],wrapVerts=[],wrapIndices=[];
 const profile=[[-.90,.34],[.90,.34],[1.10,.55],[1.14,1.02],[1.14,2.88],[.99,3.25],[.72,3.42],[-.72,3.42],[-.99,3.25],[-1.14,2.88],[-1.14,1.02],[-1.10,.55]];
 const appendShell=rings=>{
  const first=shellVerts.length/3,m=profile.length;
  for(const [z,s] of rings)for(const [x,y] of profile)shellVerts.push(x*s,y,z);
  for(let r=0;r<rings.length-1;r++)for(let j=0;j<m;j++){
   const a=first+r*m+j,b=first+r*m+(j+1)%m,c=b+m,d=a+m;shellIndices.push(a,b,c,a,c,d);
  }
  for(let j=1;j<m-1;j++){
   shellIndices.push(first,first+j+1,first+j);
   const end=first+(rings.length-1)*m;shellIndices.push(end,end+j,end+j+1);
  }
 };
 const quad=points=>{const at=wrapVerts.length/3;for(const point of points)wrapVerts.push(...point);wrapIndices.push(at,at+1,at+2,at,at+2,at+3);};
 let cursor=-halfLength;
 for(let k=0;k<sectionLengths.length;k++){
  const nominal=sectionLengths[k],from=cursor+(k?.15:0),to=cursor+nominal-(k===6?0:.15),center=(from+to)/2;
  cursor+=nominal;sectionInfo.push({from,to,center,length:to-from});
  const first=k===0,last=k===6;
  const rings=first?[[from,.73],[from+.65,.94],[from+1.25,1],[to,1]]:last?[[from,1],[to-1.25,1],[to-.65,.94],[to,.73]]:[[from,1],[to,1]];
  appendShell(rings);
  const sideFrom=first?from+1.25:from,sideTo=last?to-1.25:to,sideLength=sideTo-sideFrom,sideCenter=(sideFrom+sideTo)/2;
  for(const side of [-1,1]){
   tbox('dark',side*1.145,2.03,sideCenter,.016,1.54,sideLength-.11);
   tbox('orange',side*1.145,1.195,sideCenter,.018,.115,sideLength-.09);
   tbox('silver',side*1.045,.52,sideCenter,.08,.23,sideLength-.12);
   const doors=side===1?(k===0?[from+2.0]:k===6?[to-2.0]:k%2===1?[center-1.86,center+1.86]:[]):[];
   const doorW=(first||last)?.8:1.305;
   for(const z of doors){
    tbox('dark',side*1.153,1.61,z,.026,2.48,doorW+.14);
    tbox('paint',side*1.169,.68,z,.014,.52,doorW+.07);
    tbox('glass',side*1.168,1.96,z,.014,1.64,doorW-.12);
    if(!first&&!last)tbox('dark',side*1.178,1.62,z,.012,2.47,.05);
    tbox('orange',side*1.178,1.19,z,.012,.08,doorW-.15);
   }
   const panes=Math.max(2,Math.floor(sideLength/1.26)),step=(sideLength-.26)/panes;
   for(let j=0;j<panes;j++){
    const z=sideFrom+.13+step*(j+.5),pw=step-.09;
    if(doors.some(d=>Math.abs(d-z)<(doorW+.14+pw)/2+.05))continue;
    tbox('glass',side*1.156,2.06,z,.012,1.30,pw);
    if((j+side+k)%3===0)tbox('dark',side*1.164,2.64,z,.012,.055,pw);
   }
  }
  if(k<6){const z=cursor;tbox('dark',0,1.82,z,2.12,2.76,.30);for(const dz of [-.10,0,.10])tbox('silver',0,1.82,z+dz,2.16,2.79,.028);}
  if(k%2===0){const z=center+(first?.65:last?-.65:0);tbox('dark',0,.35,z,1.70,.47,1.92);for(const side of [-1,1])tbox('silver',side*.98,.43,z,.18,.52,1.75);}
  if(k===1||k===3||k===5){tbox('silver',0,3.41,center,1.58,.22,1.60);for(const dz of [-.55,-.25,.05,.35,.65])tbox('dark',0,3.53,center+dz,1.22,.025,.055);}
 }
 // Panoramic cab mask wraps the tapered front/rear cap.
 for(const sign of [-1,1]){
  const frontZ=sign*halfLength, midZ=frontZ-sign*.65, sideZ=frontZ-sign*1.25;
  quad([[-.83,1.06,frontZ+sign*.012],[.83,1.06,frontZ+sign*.012],[.83,2.87,frontZ+sign*.012],[-.83,2.87,frontZ+sign*.012]]);
  for(const side of [-1,1]){
   quad([[side*.84,1.06,frontZ+sign*.012],[side*1.082,1.06,midZ],[side*1.082,2.87,midZ],[side*.84,2.87,frontZ+sign*.012]]);
   quad([[side*1.082,1.06,midZ],[side*1.151,1.06,sideZ],[side*1.151,2.87,sideZ],[side*1.082,2.87,midZ]]);
  }
  tbox('dark',0,.40,frontZ-sign*.03,1.64,.20,.06);
  for(const x of [-.6,.6]){
   tbox(sign>0?'whiteLight':'redLight',x,.91,frontZ-sign*.012,.20,.165,.045);
   tbox('silver',x,.72,frontZ-sign*.018,.14,.075,.04);
  }
  tbox('dark',0,1.70,frontZ+sign*.023,.025,1.02,.024,0,0,-.32*sign);
 }
 // Decorative roof collector and light equipment; original simplified model.
 tbox('dark',0,3.45,3.6,.98,.14,.78);
 tbox('silver',0,3.87,3.30,.095,.095,1.27,.68);
 tbox('silver',0,4.44,3.32,.095,.095,1.22,-.72);
 tbox('dark',0,4.86,3.75,1.42,.06,.12);
 const makeGeo=(positions,indices)=>{const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;};
 const shell=new THREE.Mesh(makeGeo(shellVerts,shellIndices),tramPaint);shell.name='Cityrunner_Seven_Sections';tram.add(shell);
 const wrap=new THREE.Mesh(makeGeo(wrapVerts,wrapIndices),new THREE.MeshStandardMaterial({color:0x273b4a,roughness:.21,metalness:.24,side:THREE.DoubleSide}));wrap.name='Cityrunner_Cab_Panorama';tram.add(wrap);
 const tramMats={dark:tramDark,glass:tramGlass,orange:tramOrange,silver:tramSilver,paint:tramPaint,whiteLight:tramWhiteLight,redLight:tramRedLight};
 for(const [kind,parts] of Object.entries(tray)){
  if(!parts.length)continue;
  const batch=makeBatch('Cityrunner_'+kind,tramUnit,tramMats[kind],parts.length,tram);
  parts.forEach((args,i)=>place(batch,i,...args));finish(batch,parts.length);
 }
 const wheelGeo=new THREE.CylinderGeometry(.291,.291,.11,12),wheelBatch=makeBatch('Cityrunner_Wheels',wheelGeo,tramDark,16,tram);
 let wheelCount=0;
 for(const k of [0,2,4,6]){
  const c=sectionInfo[k].center+(k===0?.65:k===6?-.65:0);
  for(const z of [c-.70,c+.70])for(const x of [-.45,.45])place(wheelBatch,wheelCount++,x,.30,z,0,0,Math.PI/2);
 }
 finish(wheelBatch,wheelCount);
 const tramDisplayCanvas=document.createElement('canvas');tramDisplayCanvas.width=256;tramDisplayCanvas.height=64;
 const td=tramDisplayCanvas.getContext('2d');td.fillStyle='#111719';td.fillRect(0,0,256,64);
 td.fillStyle='#ffc65b';td.font='bold 34px monospace';td.textAlign='center';td.textBaseline='middle';td.fillText('2 solarCity',128,32,246);
 const tramDisplayTex=new THREE.CanvasTexture(tramDisplayCanvas);tramDisplayTex.colorSpace=THREE.SRGBColorSpace;
 const tramDisplayMat=new THREE.MeshBasicMaterial({map:tramDisplayTex});
 for(const sign of [-1,1]){
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(1.40,.33),tramDisplayMat);panel.position.set(0,2.72,sign*(halfLength+.027));panel.rotation.y=sign<0?Math.PI:0;panel.name='Cityrunner_Destination';tram.add(panel);
 }
 const adCanvas=document.createElement('canvas');adCanvas.width=256;adCanvas.height=48;
 const adCtx=adCanvas.getContext('2d');adCtx.fillStyle='#e7e5df';adCtx.fillRect(0,0,256,48);adCtx.font='bold 22px sans-serif';adCtx.textAlign='center';adCtx.textBaseline='middle';adCtx.fillStyle='#495457';adCtx.fillText('WERBEFLÄCHE FREI',128,24,248);
 const adTex=new THREE.CanvasTexture(adCanvas);adTex.colorSpace=THREE.SRGBColorSpace;const adMat=new THREE.MeshBasicMaterial({map:adTex});
 for(const side of [-1,1]){const ad=new THREE.Mesh(new THREE.PlaneGeometry(1.65,.31),adMat);ad.position.set(side*1.159,.73,0);ad.rotation.y=side*Math.PI/2;ad.name='Cityrunner_Ad_Placeholder';tram.add(ad);}
 tram.userData.visualSections=sectionInfo;tram.userData.visualHalfWidth=1.19;tram.userData.visualHalfDepth=20.34;
 let tramVisualDirection=1;
 const updateTramVisualDirection=direction=>{
  const next=direction<0?-1:1;if(next===tramVisualDirection)return;tramVisualDirection=next;
  const front=next>0?tramWhiteLight:tramRedLight,rear=next>0?tramRedLight:tramWhiteLight;
  front.color.setHex(0xfff6d4);front.emissive.setHex(0xfff0cc);front.emissiveIntensity=1.55;
  rear.color.setHex(0x8c1d20);rear.emissive.setHex(0xe42c24);rear.emissiveIntensity=.7;
  td.fillStyle='#111719';td.fillRect(0,0,256,64);td.fillStyle='#ffc65b';td.fillText(next>0?'2 solarCity':'2 Universität',128,32,246);tramDisplayTex.needsUpdate=true;
 };
 tram.position.set(120,0,-90);root.add(tram);
 const stopShelter=new THREE.Group();stopShelter.name='Bim_Stop_Shelters';root.add(stopShelter);
 const stopSteel=new THREE.MeshStandardMaterial({color:0x5b6468,metalness:.48,roughness:.48});
 const stopGlass=new THREE.MeshStandardMaterial({color:0xb6d0d5,roughness:.25,transparent:true,opacity:.38,depthWrite:false});
 const stopRoof=new THREE.MeshStandardMaterial({color:0xd9d8d2,metalness:.15,roughness:.62});
 const stopPosts=makeBatch('Bim_Stop_Posts',tramUnit,stopSteel,4,stopShelter),stopCanopies=makeBatch('Bim_Stop_Canopies',tramUnit,stopRoof,2,stopShelter),stopScreens=makeBatch('Bim_Stop_Screens',tramUnit,stopGlass,2,stopShelter),stopBenches=makeBatch('Bim_Stop_Benches',tramUnit,stopSteel,2,stopShelter);
 let sp=0,st=0;
 for(const z of [-30,30]){
  const x=120+width/2+2.6;
  for(const dz of [-1.72,1.72])place(stopPosts,sp++,x+.85,1.35,z+dz,0,0,0,.13,2.7,.13);
  place(stopCanopies,st,x,2.76,z,0,0,0,2.2,.15,4.35);
  place(stopScreens,st,x+.85,1.64,z,0,0,0,.055,1.85,3.8);
  place(stopBenches,st,x+.40,.52,z,0,0,0,.48,.12,2.35);
  const sign=billboard(z<0?'BIM · HALT NORD':'BIM · HALT SÜD',0xffb95a);sign.position.set(x,3.15,z);sign.scale.set(2.45,.55,1);stopShelter.add(sign);st++;
 }
 finish(stopPosts,sp);finish(stopCanopies,st);finish(stopScreens,st);finish(stopBenches,st);

 // The entire articulated body stays on the rail corridor; never wrap or reverse instantly.
 const tramBox=new THREE.Box3().setFromObject(tram);
 const tramCollider={x:tram.position.x,z:tram.position.z,halfWidth:Math.max(tram.position.x-tramBox.min.x,tramBox.max.x-tram.position.x),halfDepth:Math.max(tram.position.z-tramBox.min.z,tramBox.max.z-tram.position.z)};
 const tramLimit=2*spacing-tramCollider.halfDepth-.2;
 const tramStops=[-tramLimit,-spacing/2,spacing/2,tramLimit];
 const crossingSize=vehicle=>vehicle.name.startsWith('City_Traffic_Car_')?{along:1.45,across:.8}:{along:.65,across:.45};
 let tramDirection=1,tramDwell=0;
 tram.position.z=Math.max(-tramLimit,Math.min(tramLimit,tram.position.z));tramCollider.z=tram.position.z;
 const updateTraffic=(dt,playerPosition=null)=>{
  if(!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(.1,dt);
  if(tramDwell>0)tramDwell=Math.max(0,tramDwell-dt);
  else{
   const target=tramDirection>0?tramStops.find(z=>z>tram.position.z+.001):tramStops.slice().reverse().find(z=>z<tram.position.z-.001);
   if(target!==undefined){
    let travel=Math.min(5.2*dt,Math.abs(target-tram.position.z));
    // Give any rider already on the tracks priority. Stop before contact, do not push or teleport them.
    const stopBefore=(pz,extra)=>{const ahead=(pz-tram.position.z)*tramDirection;if(ahead>=0)travel=Math.min(travel,Math.max(0,ahead-tramCollider.halfDepth-extra));};
    if(playerPosition&&Math.abs(playerPosition.x-tramCollider.x)<tramCollider.halfWidth+.75)stopBefore(playerPosition.z,.75);
    // Cross traffic already in the crossing may clear it before the Bim proceeds.
    for(const vehicle of traffic){const spec=vehicle.userData,size=crossingSize(vehicle);if(spec.axis==='x'&&Math.abs(vehicle.position.x-tramCollider.x)<tramCollider.halfWidth+size.along+.25-.001)stopBefore(vehicle.position.z,size.across+.25);}
    tram.position.z+=tramDirection*travel;
    if(Math.abs(tram.position.z-target)<.001){tram.position.z=target;tramDwell=2.2;if(Math.abs(target)>=tramLimit-.001)tramDirection*=-1;}
   }
  }
  tramCollider.z=tram.position.z;
  updateTramVisualDirection(tramDirection);
  for(const vehicle of traffic){
   const spec=vehicle.userData,limit=bounds+10;
   let travel=spec.speed*dt;
   if(spec.axis==='x'){
    const size=crossingSize(vehicle),ahead=(tramCollider.x-spec.position)*spec.direction,clearance=tramCollider.halfWidth+size.along+.25;
    if(ahead>=clearance-.001&&Math.abs(vehicle.position.z-tramCollider.z)<tramCollider.halfDepth+size.across+.25)travel=Math.min(travel,Math.max(0,ahead-clearance));
   }
   spec.position+=spec.direction*travel;
   if(spec.position>limit)spec.position=-limit;
   else if(spec.position< -limit)spec.position=limit;
   if(spec.axis==='z')vehicle.position.z=spec.position;else vehicle.position.x=spec.position;
   for(const wheel of spec.wheels)wheel.rotation.x+=travel/(spec.wheelRadius||.19);
  }
 };
 // Small, low-poly pedestrians add life to sidewalks without expensive character rigs.
 const pedestrians=[];
 const pedestrianClothes=[0x243b52,0x6a344b,0x315b4b,0x665238,0x394b70,0x5c5b62].map(color=>new THREE.MeshStandardMaterial({color,roughness:.86}));
 const pedestrianSkin=new THREE.MeshStandardMaterial({color:0xb98568,roughness:.92});
 const pedestrianHair=new THREE.MeshStandardMaterial({color:0x20232b,roughness:.95});
 const pedestrianLimbGeo=new THREE.CylinderGeometry(.075,.09,.58,6);
 const pedestrianLegGeo=new THREE.CylinderGeometry(.085,.105,.62,6);
 const pedestrianHeadGeo=new THREE.SphereGeometry(.17,8,7);
 const pedestrianTorsoGeo=new THREE.CapsuleGeometry(.22,.48,3,6);
 for(let i=0;i<8;i++){
  const axis=i<4?'z':'x',side=i%2===0?-1:1,road=Math.floor(i/2)%2-0;
  const vehicle=new THREE.Group();vehicle.name='City_Pedestrian_'+(i+1);
  const clothes=pedestrianClothes[i%pedestrianClothes.length];
  const torso=new THREE.Mesh(pedestrianTorsoGeo,clothes);torso.position.y=1.12;vehicle.add(torso);
  const head=new THREE.Mesh(pedestrianHeadGeo,pedestrianSkin);head.position.y=1.72;vehicle.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.174,8,5,0,Math.PI*2,0,Math.PI*.52),pedestrianHair);hair.position.y=1.75;vehicle.add(hair);
  const arms=[],legs=[];
  for(const sign of [-1,1]){
   const arm=new THREE.Group();arm.position.set(sign*.27,1.39,0);
   const upperArm=new THREE.Mesh(pedestrianLimbGeo,clothes);upperArm.position.y=-.28;arm.add(upperArm);vehicle.add(arm);arms.push(arm);
   const leg=new THREE.Group();leg.position.set(sign*.115,.79,0);
   const lowerLeg=new THREE.Mesh(pedestrianLegGeo,pedestrianHair);lowerLeg.position.y=-.3;leg.add(lowerLeg);vehicle.add(leg);legs.push(leg);
  }
  const spec={axis,side,position:-92+i*23,direction:i%2===0?1:-1,speed:1.05+(i%3)*.18,arms,legs,phase:i*.9};
  if(axis==='z')vehicle.position.set(-60+road*120+side*(width/2+1.3),0,spec.position);
  else vehicle.position.set(spec.position,0,-60+road*120+side*(width/2+1.3));
  vehicle.rotation.y=axis==='z'?(spec.direction>0?0:Math.PI):(spec.direction>0?Math.PI/2:-Math.PI/2);
  vehicle.userData=spec;root.add(vehicle);pedestrians.push(vehicle);
 }
 const updatePedestrians=dt=>{
  for(const pedestrian of pedestrians){
   const spec=pedestrian.userData,limit=bounds+8;
   spec.position+=spec.direction*spec.speed*dt;
   if(spec.position>limit)spec.position=-limit;
   else if(spec.position< -limit)spec.position=limit;
   if(spec.axis==='z')pedestrian.position.z=spec.position;else pedestrian.position.x=spec.position;
   spec.phase+=dt*spec.speed*5;
   const stride=Math.sin(spec.phase)*.42;
   spec.legs[0].rotation.x=stride;spec.legs[1].rotation.x=-stride;
   spec.arms[0].rotation.x=-stride*.72;spec.arms[1].rotation.x=stride*.72;
  }
 };
 // Linz-inspired embedded tram tracks; decorative, flush with the road surface.
 const railMat=new THREE.MeshStandardMaterial({color:0x89949b,metalness:.8,roughness:.36});
 const railBatch=makeBatch('Landstrasse_Tram_Rails',new THREE.BoxGeometry(.075,.018,spacing-.15),railMat,8);
 let railCount=0;
 for(let segment=-2;segment<2;segment++)for(const side of [-1,1]){
  place(railBatch,railCount++,120+side*.5,.025,(segment+.5)*spacing);
 }
 finish(railBatch,railCount);
 const steel=new THREE.MeshStandardMaterial({color:0x61758b,metalness:.62,roughness:.34});
 const lampGlow=new THREE.MeshStandardMaterial({color:0xa6f1ff,emissive:0x45dfff,emissiveIntensity:1.9});
 const binMat=new THREE.MeshStandardMaterial({color:0x247e69,roughness:.65});
 const poleBatch=makeBatch('Street_Lamp_Poles',new THREE.CylinderGeometry(.075,.12,5.5,9),steel,30);
 const armBatch=makeBatch('Street_Lamp_Arms',new THREE.BoxGeometry(.12,.12,1.4),steel,30);
 const headBatch=makeBatch('Street_Lamp_Heads',new THREE.BoxGeometry(.55,.14,.7),lampGlow,30);
 const binBodyBatch=makeBatch('Street_Bin_Bodies',new THREE.BoxGeometry(.72,.92,.66),binMat,20);
 const binLidBatch=makeBatch('Street_Bin_Lids',new THREE.BoxGeometry(.78,.12,.72),steel,20);
 let poleCount=0,armCount=0,headCount=0,binBodyCount=0,binLidCount=0;
 for(let road=-2;road<=2;road++)for(const side of [-1,1])for(let offset=-1;offset<=1;offset++){
  const z=road*spacing+offset*18,x=road*spacing+side*(width/2+4.4);
  place(poleBatch,poleCount++,x,2.75,z);
  place(armBatch,armCount++,x,5.35,z-.55);
  place(headBatch,headCount++,x,5.25,z-1.15);
  if(offset!==0){
   const binX=road*spacing+side*(width/2+3.3),binZ=z+7;
   place(binBodyBatch,binBodyCount++,binX,.48,binZ);
   place(binLidBatch,binLidCount++,binX,.98,binZ);
  }
 }
 finish(poleBatch,poleCount);finish(armBatch,armCount);finish(headBatch,headCount);
 finish(binBodyBatch,binBodyCount);finish(binLidBatch,binLidCount);
 // Street greenery on the outer sidewalk edge, away from intersections and entrances.
 const treeTrunks=makeBatch('Linz_Street_Tree_Trunks',new THREE.CylinderGeometry(.13,.21,2.7,7),new THREE.MeshStandardMaterial({color:0x66513d,roughness:1}),16);
 const treeCrowns=makeBatch('Linz_Street_Tree_Crowns',new THREE.IcosahedronGeometry(1.45,1),new THREE.MeshStandardMaterial({color:0x466344,roughness:1}),16);
 let treeCount=0;
 for(const road of [-1,0,1,2])for(const side of [-1,1])for(const z of [-42,42]){
  const x=road*spacing+side*(width/2+2.25);
  if(locations.some(l=>Math.hypot(l.entrance.x-x,l.entrance.z-z)<5))continue;
  if((config.hotspots||[]).some(l=>Math.hypot(l.x-x,l.z-z)<6))continue;
  place(treeTrunks,treeCount,x,1.35,z);place(treeCrowns,treeCount,x,3.2,z,0,treeCount*.8,0,.8,1.1,.8);treeCount++;
 }
 finish(treeTrunks,treeCount);finish(treeCrowns,treeCount);
 for(const spot of config.hotspots||[]){
  const group=new THREE.Group();group.position.set(spot.x,.08,spot.z);group.userData={...spot};const color=new THREE.Color(spot.color);
  const ringMat=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:2,metalness:.35,roughness:.32,transparent:true,opacity:.95});
  const ring=add(new THREE.TorusGeometry(3.35,.17,10,48),ringMat,0,0,0,group);ring.rotation.x=Math.PI/2;
  const inner=add(new THREE.CircleGeometry(2.9,32),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.13,side:THREE.DoubleSide}),0,.025,0,group);inner.rotation.x=-Math.PI/2;
  const beam=add(new THREE.CylinderGeometry(.08,.22,5.6,10,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.16,side:THREE.DoubleSide}),0,2.9,0,group);
  const label=billboard(spot.type,spot.color);label.scale.set(4.6,1.15,1);label.position.y=5.1;group.add(label);
  const beacon=new THREE.PointLight(color,2.2,15,2);beacon.position.y=2.2;group.add(beacon);
  root.add(group);hotspots.push({group,ring,beam,beacon,data:spot});
 }
 return {group:root,advertisingSlots,hotspots,colliders,vehicleColliders,traffic,updateTraffic,tram,tramCollider,pedestrians,updatePedestrians,buildingCount:buildings.length,locations,chargers,easterEggs,stuntZones,repairParts};
}
