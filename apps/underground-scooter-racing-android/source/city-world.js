// License-clean procedural neon city. Edit world.json to change districts and event hotspots.
export function buildCityWorld(THREE,config){
 const root=new THREE.Group();root.name='Neonstadt_Open_World';
 const bounds=config.bounds||132,spacing=config.roadSpacing||60,width=config.roadWidth||14,length=bounds*2+30;
 const colliders=[],hotspots=[],locations=[],chargers=[],easterEggs=[],vendingMachines=[],dummy=new THREE.Object3D();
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
 const groundMat=new THREE.MeshStandardMaterial({color:0x111a26,roughness:.98,metalness:.02});
 const roadMat=new THREE.MeshStandardMaterial({color:0x111a28,roughness:.68,metalness:.22});
 const walkMat=new THREE.MeshStandardMaterial({color:0x465366,roughness:.82,metalness:.08});
 const curbMat=new THREE.MeshStandardMaterial({color:0x9aaabd,emissive:0x1b2b3c,emissiveIntensity:.22,roughness:.62,metalness:.32});
 const lineMat=new THREE.MeshStandardMaterial({color:0xb0cadc,emissive:0x326982,emissiveIntensity:.48,roughness:.48,metalness:.16});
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
 const roadBatch=makeBatch('Road_Surface_Batch',roadUnit,roadMat,10,roads);
 const sidewalkBatch=makeBatch('Sidewalk_Batch',roadUnit,walkMat,20,roads);
 const curbBatch=makeBatch('Curb_Batch',roadUnit,curbMat,20,roads);
 let roadCount=0,sidewalkCount=0,curbCount=0;
 for(let n=-2;n<=2;n++){
  const p=n*spacing;
  place(roadBatch,roadCount++,p,-.04,0,0,0,0,width,.08,length);
  place(roadBatch,roadCount++,0,-.04,p,0,0,0,length,.08,width);
  for(const s of [-1,1]){
   place(sidewalkBatch,sidewalkCount++,p+s*(width/2+1.3),-.01,0,0,0,0,2.6,.18,length);
   place(curbBatch,curbCount++,p+s*(width/2+2.55),.02,0,0,0,0,.16,.22,length);
   place(sidewalkBatch,sidewalkCount++,0,-.01,p+s*(width/2+1.3),0,0,0,length,.18,2.6);
   place(curbBatch,curbCount++,0,.02,p+s*(width/2+2.55),0,0,0,length,.22,.16);
  }
 }
 finish(roadBatch,roadCount);finish(sidewalkBatch,sidewalkCount);finish(curbBatch,curbCount);
 const dashGeo=new THREE.BoxGeometry(.22,.035,6),dashes=new THREE.InstancedMesh(dashGeo,lineMat,180);let dashCount=0;
 for(let n=-2;n<=2;n++){const p=n*spacing;for(let v=-bounds;v<=bounds;v+=18){
  dummy.position.set(p,-.005,v);dummy.rotation.set(0,0,0);dummy.updateMatrix();dashes.setMatrixAt(dashCount++,dummy.matrix);
  dummy.position.set(v,-.004,p);dummy.rotation.set(0,Math.PI/2,0);dummy.updateMatrix();dashes.setMatrixAt(dashCount++,dummy.matrix);
 }}
 dashes.count=dashCount;dashes.instanceMatrix.needsUpdate=true;roads.add(dashes);
 const crossGeo=new THREE.BoxGeometry(1.15,.035,5.8),crossMat=new THREE.MeshStandardMaterial({color:0xa9bbc7,emissive:0x283c4c,emissiveIntensity:.35});
 const cross=new THREE.InstancedMesh(crossGeo,crossMat,400);let crossCount=0;
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){const cx=x*spacing,cz=z*spacing;for(let s=-3;s<=3;s++){
  dummy.position.set(cx+s*1.65,-.005,cz-10.3);dummy.rotation.set(0,0,0);dummy.updateMatrix();cross.setMatrixAt(crossCount++,dummy.matrix);
 }}
 cross.count=crossCount;cross.instanceMatrix.needsUpdate=true;roads.add(cross);
 const palettes=[0x18263a,0x211d34,0x18313a,0x292439,0x172d42];
 const facadeMats=palettes.map(color=>new THREE.MeshStandardMaterial({color,roughness:.78,metalness:.12}));
 const districtVisuals={
  station:{minHeight:16,maxHeight:38,colors:[0x506879,0x40596b,0x687b86,0x3d5365],signColor:0x45dfff,sign:'BAHNHOF'},
  oldtown:{minHeight:8,maxHeight:19,colors:[0x846b58,0x947a63,0x69555b,0x9b8067],signColor:0xffbd78,sign:'ALTSTADT'},
  industrial:{minHeight:9,maxHeight:27,colors:[0x596267,0x6d5948,0x485c68,0x7b5c42],signColor:0xff9a5c,sign:'INDUSTRIEHAFEN'},
  harbor:{minHeight:10,maxHeight:25,colors:[0x3e6170,0x50717d,0x53616b,0x3b5664],signColor:0x62dcff,sign:'HAFENRING'},
  neon:{minHeight:21,maxHeight:52,colors:[0x34304f,0x4b3562,0x273d5d,0x59406b],signColor:0xff58c8,sign:'NEON CITY'}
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
 const cool=new THREE.InstancedMesh(windowGeo,new THREE.MeshStandardMaterial({color:0x8beaff,emissive:0x25c9ff,emissiveIntensity:1.18,roughness:.38,metalness:.12}),maxWindows);
 const warm=new THREE.InstancedMesh(windowGeo,new THREE.MeshStandardMaterial({color:0xffdca0,emissive:0xffa34a,emissiveIntensity:.92,roughness:.42,metalness:.08}),maxWindows);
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
  if(doorSide!=='west')addLocationCollider(leftX,z,wall,d);
  if(doorSide!=='east')addLocationCollider(rightX,z,wall,d);
  if(doorSide!=='south')addLocationCollider(x,frontZ,w,wall);
  if(doorAlongX){
   const doorZ=doorSide==='north'?backZ:frontZ;
   roomBox(panelSpan,roomHeight,wall,interiorWallMat,-(doorWidth/2+panelSpan/2),roomHeight/2,doorZ);
   roomBox(panelSpan,roomHeight,wall,interiorWallMat,doorWidth/2+panelSpan/2,roomHeight/2,doorZ);
   addLocationCollider(x-(doorWidth/2+panelSpan/2),doorZ,panelSpan,wall);
   addLocationCollider(x+(doorWidth/2+panelSpan/2),doorZ,panelSpan,wall);
   roomBox(doorWidth,.72,wall,interiorTrimMat,0,roomHeight-.36,doorZ);
  }else{
   const doorX=doorSide==='east'?rightX:leftX;
   roomBox(wall,roomHeight,panelSpan,interiorWallMat,doorX,roomHeight/2,-(doorWidth/2+panelSpan/2));
   roomBox(wall,roomHeight,panelSpan,interiorWallMat,doorX,roomHeight/2,doorWidth/2+panelSpan/2);
   addLocationCollider(doorX,z-(doorWidth/2+panelSpan/2),wall,panelSpan);
   addLocationCollider(doorX,z+(doorWidth/2+panelSpan/2),wall,panelSpan);
   roomBox(wall,.72,doorWidth,interiorTrimMat,doorX,roomHeight-.36,0);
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
  locations.push({data:location,buildingIndex:index,x,z,width:w,depth:d,doorSide,entrance:entry,interior,exit:{...entry},group});
 };
 for(let bx=-2;bx<=1;bx++)for(let bz=-2;bz<=1;bz++){
  const blockX=bx*spacing+spacing/2,blockZ=bz*spacing+spacing/2;
  for(const ox of [-13.5,13.5])for(const oz of [-13.5,13.5]){
   const x=blockX+ox,z=blockZ+oz,district=resolveDistrict(x,z),style=district.visual;
   const w=13+(index*7)%4,d=13+(index*5)%4;
   const h=style.minHeight+((index*11+Math.abs(bx*3+bz*5))%(style.maxHeight-style.minHeight+1));
   const p=index%facadeMats.length,location=locationByIndex.get(index)||null;
   buildings.push({x,z,width:w,depth:d,height:h,index,location,districtId:district.id});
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
 const roofMat=new THREE.MeshStandardMaterial({color:0x26374a,metalness:.56,roughness:.42});
 const roofUnit=new THREE.BoxGeometry(1,1,1);
 const roofBatch=makeBatch('Building_Roofs',roofUnit,roofMat,buildings.length);
 const cyanRoof=makeBatch('Cyan_Rooftop_Neon',roofUnit,new THREE.MeshStandardMaterial({color:0x43e8ff,emissive:0x43e8ff,emissiveIntensity:1.8}),buildings.length);
 const pinkRoof=makeBatch('Pink_Rooftop_Neon',roofUnit,new THREE.MeshStandardMaterial({color:0xff47bb,emissive:0xff47bb,emissiveIntensity:1.8}),buildings.length);
 let roofCount=0,cyanRoofCount=0,pinkRoofCount=0;
 for(let i=0;i<buildings.length;i++){
  const b=buildings[i];
  place(roofBatch,roofCount++,b.x,b.height+.12,b.z,0,0,0,b.width+.4,.28,b.depth+.4);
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
 finish(roofBatch,roofCount);finish(cyanRoof,cyanRoofCount);finish(pinkRoof,pinkRoofCount);
 rooftopUnits.count=rooftopUnitCount;rooftopVents.count=rooftopVentCount;
 rooftopUnits.instanceMatrix.needsUpdate=true;rooftopVents.instanceMatrix.needsUpdate=true;
 rooftopUnits.computeBoundingSphere?.();rooftopVents.computeBoundingSphere?.();
 const billboard=(label,color)=>{
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');
  ctx.fillStyle='rgba(4,10,24,.97)';ctx.fillRect(6,8,500,112);const hex='#'+color.toString(16).padStart(6,'0');
  ctx.strokeStyle=hex;ctx.lineWidth=7;ctx.strokeRect(10,12,492,104);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor=hex;ctx.shadowBlur=10;
  const measuredWidth=ctx.measureText(label).width;
  const fontSize=Math.max(18,Math.min(48,48*465/Math.max(465,measuredWidth)));
  ctx.font='900 '+fontSize.toFixed(1)+'px Arial';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.96)';ctx.strokeText(label,256,64);
  ctx.fillStyle='#fff';ctx.fillText(label,256,64);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
 };
 // Put facade signs on the side that actually faces the nearest street, not always the south wall.
 const placeStreetFacingSign=(building,sign,heightRatio,offset=.58)=>{
  const roadX=Math.round(building.x/spacing)*spacing,roadZ=Math.round(building.z/spacing)*spacing;
  const clearX=Math.abs(building.x-roadX)-building.width/2,clearZ=Math.abs(building.z-roadZ)-building.depth/2;
  const side=clearX<clearZ?(building.x>roadX?'west':'east'):(building.z>roadZ?'north':'south');
  const normalX=side==='east'?1:side==='west'?-1:0,normalZ=side==='south'?1:side==='north'?-1:0;
  const halfExtent=normalX?building.width/2:building.depth/2;
  sign.position.set(building.x+normalX*(halfExtent+offset),building.height*heightRatio,building.z+normalZ*(halfExtent+offset));
  root.add(sign);
  return sign;
 };
 const signs=['NACHTMARKT','PFAND 24/7','TUNING','OPEN ALL NIGHT'];
 const shopNames=['NIGHT CAFE','24/7 MARKET','SCOOTER LAB','RE:USE DEPOT','ARCADE','LOCAL FOOD'];
 const shopColors=[0xffbd78,0x45dfff,0xff58c8,0x62dcff,0x8b7bff,0x55ffb1];
 const shopSponsorSlots=(config.sponsorLocations||[]).filter(item=>item.type==='storefront'&&Number.isInteger(item.slotIndex)&&item.slotIndex>=0&&item.slotIndex<shopNames.length);
 for(const spec of shopSponsorSlots){shopNames[spec.slotIndex]=String(spec.label||spec.brand||'LOCAL SHOP').slice(0,18);shopColors[spec.slotIndex]=spec.color||shopColors[spec.slotIndex]}
 shopfronts.filter((shop,i)=>i%2===0).slice(0,shopNames.length).forEach((shop,i)=>{
  const sign=billboard(shopNames[i],shopColors[i]);
  sign.scale.set(4.5,1.05,1);sign.position.set(shop.x,shop.y,shop.z);sign.rotation.y=shop.rotation;root.add(sign);
 });
 // Sponsor-ready vending machines: one instanced batch per material keeps draw calls low.
 const vendingSpecs=(config.sponsorLocations||[]).filter(item=>item.type==='vending'&&Number.isFinite(item.x)&&Number.isFinite(item.z));
 const vendingBody=makeBatch('Vending_Machine_Bodies',new THREE.BoxGeometry(1,1.9,.78),new THREE.MeshStandardMaterial({color:0x172b3b,metalness:.72,roughness:.3}),Math.max(1,vendingSpecs.length));
 const vendingGlass=makeBatch('Vending_Machine_Glass',new THREE.BoxGeometry(.72,1.08,.045),new THREE.MeshStandardMaterial({color:0x56d9ef,emissive:0x164c62,emissiveIntensity:.42,transparent:true,opacity:.72,metalness:.18,roughness:.18}),Math.max(1,vendingSpecs.length));
 const vendingPanels=makeBatch('Vending_Machine_Panels',new THREE.BoxGeometry(.16,.68,.07),new THREE.MeshStandardMaterial({color:0x243b4d,emissive:0x1b8caa,emissiveIntensity:.5,metalness:.42,roughness:.32}),Math.max(1,vendingSpecs.length));
 const vendingCans=makeBatch('Vending_Machine_Drinks',new THREE.CylinderGeometry(.085,.085,.25,8),new THREE.MeshStandardMaterial({color:0xffffff,metalness:.28,roughness:.32}),Math.max(1,vendingSpecs.length*6));
 let vendingBodyCount=0,vendingGlassCount=0,vendingPanelCount=0,vendingCanCount=0;
 const drinkColors=[0x35b9e8,0xffbd54,0x70d69b,0xe66a8b,0xa18bff,0xd5e5ee];
 for(const spec of vendingSpecs){
  const x=spec.x,z=spec.z,rotation=Number(spec.rotation)||0;
  const nx=Math.sin(rotation),nz=Math.cos(rotation),sx=Math.cos(rotation),sz=-Math.sin(rotation);
  place(vendingBody,vendingBodyCount++,x,.98,z,0,rotation,0);
  place(vendingGlass,vendingGlassCount++,x+nx*.405,1.29,z+nz*.405,0,rotation,0);
  place(vendingPanels,vendingPanelCount++,x+sx*.36+nx*.43,1.05,z+sz*.36+nz*.43,0,rotation,0);
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
   const localX=(col-1)*.22,slot=vendingCanCount++;
   place(vendingCans,slot,x+sx*localX+nx*.445,.98+row*.48,z+sz*localX+nz*.29,0,rotation,0);
   vendingCans.setColorAt(slot,new THREE.Color(drinkColors[(row*3+col+vendingBodyCount)%drinkColors.length]));
  }
  const label=billboard(String(spec.brand||'DRINKS').slice(0,18),spec.color||0x42eaff);
  label.scale.set(2.5,.62,1);label.position.set(x,2.12,z);label.rotation.y=rotation;root.add(label);
  vendingMachines.push({data:spec,position:{x,z}});
 }
 finish(vendingBody,vendingBodyCount);finish(vendingGlass,vendingGlassCount);finish(vendingPanels,vendingPanelCount);finish(vendingCans,vendingCanCount);
 if(vendingCans.instanceColor)vendingCans.instanceColor.needsUpdate=true;

 // Passive sponsor billboards reuse the existing text-sprite renderer; no external images or network calls.
 const sponsorBillboardSpecs=(config.sponsorLocations||[]).filter(item=>item.type==='billboard'&&Number.isInteger(item.buildingIndex));
 for(const spec of sponsorBillboardSpecs){
  const building=buildings.find(item=>item.index===spec.buildingIndex);
  if(!building)continue;
  const sign=billboard(String(spec.label||spec.brand||'SPONSOR').slice(0,18),spec.color||0x42eaff);
  sign.name='Sponsor_Billboard_'+String(spec.id||spec.buildingIndex);
  sign.scale.set(Math.max(3,Math.min(10,Number(spec.width)||6)),Math.max(.8,Math.min(2.6,Number(spec.height)||1.35)),1);
  placeStreetFacingSign(building,sign,Number(spec.heightRatio)||.68,.62);
 }
 // A small sunglasses display sits behind the 24/7 market window as a quiet product placement.
 const visibleShopfronts=shopfronts.filter((shop,i)=>i%2===0);
 const productDisplaySpecs=(config.sponsorLocations||[]).filter(item=>item.type==='product-display'&&Number.isInteger(item.slotIndex));
 for(const spec of productDisplaySpecs){
  const shop=visibleShopfronts[spec.slotIndex];
  if(!shop)continue;
  const display=new THREE.Group();display.name='Sponsor_Product_Display_'+String(spec.id||spec.slotIndex);
  display.position.set(shop.x-shop.normalX*.28,1.92,shop.z-shop.normalZ*.28);display.rotation.y=shop.rotation;
  const frameMat=new THREE.MeshStandardMaterial({color:spec.frameColor||0x202a38,metalness:.72,roughness:.24});
  const lensMat=new THREE.MeshPhysicalMaterial({color:spec.lensColor||0x267d9b,metalness:.32,roughness:.12,transparent:true,opacity:.88,clearcoat:1});
  const standMat=new THREE.MeshStandardMaterial({color:0x344354,metalness:.55,roughness:.34});
  const stand=new THREE.Mesh(new THREE.BoxGeometry(.78,.075,.3),standMat);stand.position.set(0,-.28,0);display.add(stand);
  const stem=new THREE.Mesh(new THREE.BoxGeometry(.075,.25,.075),standMat);stem.position.set(0,-.13,0);display.add(stem);
  for(const x of [-.205,.205]){
   const lens=new THREE.Mesh(new THREE.CircleGeometry(.17,18),lensMat);lens.position.set(x,0,.115);display.add(lens);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(.17,.032,7,18),frameMat);rim.position.set(x,0,.12);display.add(rim);
  }
  const bridge=new THREE.Mesh(new THREE.BoxGeometry(.12,.035,.045),frameMat);bridge.position.set(0,0,.125);display.add(bridge);
  for(const x of [-.35,.35]){
   const arm=new THREE.Mesh(new THREE.BoxGeometry(.28,.035,.035),frameMat);arm.position.set(x*.9,0,-.035);arm.rotation.y=x<0?-.22:.22;display.add(arm);
  }
  root.add(display);
  const label=billboard(String(spec.label||spec.product||'ACCESSORIES').slice(0,18),spec.color||0xffbd78);
  label.scale.set(2.25,.48,1);label.position.set(shop.x,2.45,shop.z);root.add(label);
 }

 for(let i=0;i<signs.length;i++){const b=buildings[(i*9+4)%buildings.length],sign=billboard(signs[i],[0x42eaff,0xff48bc,0x8b7bff,0x55ffb1][i]);sign.scale.set(8,2,1);placeStreetFacingSign(b,sign,.66,.48)}
 // District labels anchor the skyline and make navigation readable from a distance.
 for(const district of config.districts||[]){
  const building=buildings.filter(item=>item.districtId===district.id)
   .sort((a,b)=>Math.hypot(a.x-district.center.x,a.z-district.center.z)-Math.hypot(b.x-district.center.x,b.z-district.center.z))[0];
  const style=districtVisuals[district.id];
  if(!building||!style)continue;
  const sign=billboard(style.sign,style.signColor);
  sign.scale.set(9.5,2.35,1);
  placeStreetFacingSign(building,sign,.72,.62);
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
  spec.wheels=wheels;
  if(spec.axis==='z'){car.position.set(spec.fixed+spec.lane,0,spec.position);car.rotation.y=spec.direction>0?Math.PI:0}
  else{car.position.set(spec.position,0,spec.fixed+spec.lane);car.rotation.y=spec.direction>0?Math.PI/2:-Math.PI/2}
  car.userData=spec;root.add(car);traffic.push(car);
 }
 // Configurable sponsor decals on existing moving traffic; both sides are branded without extra vehicle geometry.
 const vehicleSponsorSpecs=(config.sponsorLocations||[]).filter(item=>item.type==='vehicle-branding'&&Number.isInteger(item.vehicleIndex));
 for(const spec of vehicleSponsorSpecs){
  const vehicle=traffic[spec.vehicleIndex];
  if(!vehicle)continue;
  const sideOffset=Math.max(.2,Math.min(.9,Math.abs(Number(spec.sideX)||.7)));
  // One canvas texture/material per vehicle sponsor; the opposite-side sprite shares it.
  const label=billboard(String(spec.label||spec.brand||'SPONSOR').slice(0,18),spec.color||0x42eaff);
  label.name='Sponsor_Vehicle_'+String(spec.id||spec.vehicleIndex)+'_left';
  label.scale.set(Math.max(.65,Math.min(1.8,Number(spec.width)||1.2)),Math.max(.16,Math.min(.5,Number(spec.height)||.28)),1);
  label.position.set(-sideOffset,Number(spec.y)||.78,Number(spec.z)||0);
  const opposite=label.clone();
  opposite.name='Sponsor_Vehicle_'+String(spec.id||spec.vehicleIndex)+'_right';
  opposite.position.x=sideOffset;
  vehicle.add(label,opposite);
 }
 const updateTraffic=dt=>{
  for(const vehicle of traffic){
   const spec=vehicle.userData,limit=bounds+10;
   spec.position+=spec.direction*spec.speed*dt;
   if(spec.position>limit)spec.position=-limit;
   else if(spec.position< -limit)spec.position=limit;
   if(spec.axis==='z')vehicle.position.z=spec.position;else vehicle.position.x=spec.position;
   for(const wheel of spec.wheels)wheel.rotation.x+=dt*spec.speed/.19;
  }
 };
 // One lightweight sponsor Zeppelin crosses the skyline; geometry and copy are data-driven.
 const skyAd=config.skyAd||{};
 let zeppelin=null,zeppelinRotor=null;
 if(skyAd.enabled!==false){
  zeppelin=new THREE.Group();zeppelin.name='Sponsor_Zeppelin';
  const hullMat=new THREE.MeshStandardMaterial({color:skyAd.hullColor||0x8296a8,metalness:.48,roughness:.38});
  const finMat=new THREE.MeshStandardMaterial({color:skyAd.finColor||0x26394b,metalness:.36,roughness:.48});
  const gondolaMat=new THREE.MeshStandardMaterial({color:0x263746,metalness:.62,roughness:.34});
  const hull=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),hullMat);hull.scale.set(8,1.28,1.55);zeppelin.add(hull);
  const gondola=new THREE.Mesh(new THREE.BoxGeometry(2.8,.42,.72),gondolaMat);gondola.position.set(0,-1.34,0);zeppelin.add(gondola);
  for(const x of [-.9,-.35,.35,.9]){const tether=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.62,5),finMat);tether.position.set(x,-1.02,0);zeppelin.add(tether)}
  const tail=new THREE.Mesh(new THREE.BoxGeometry(1.45,.12,1.7),finMat);tail.position.set(-7.1,.12,0);zeppelin.add(tail);
  const upperFin=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.05,.12),finMat);upperFin.position.set(-7.1,.66,0);zeppelin.add(upperFin);
  zeppelinRotor=new THREE.Group();zeppelinRotor.position.set(-8.05,0,0);
  const rotorHub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.3,8),gondolaMat);rotorHub.rotation.x=Math.PI/2;zeppelinRotor.add(rotorHub);
  for(let i=0;i<3;i++){const blade=new THREE.Mesh(new THREE.BoxGeometry(.08,1.05,.12),finMat);blade.rotation.z=i*Math.PI/3;zeppelinRotor.add(blade)}
  zeppelin.add(zeppelinRotor);
  const skyLabel=billboard(String(skyAd.label||skyAd.brand||'SPONSOR').slice(0,22),skyAd.color||0x42eaff);
  skyLabel.name='Sponsor_Zeppelin_Branding';skyLabel.scale.set(5.4,.78,1);skyLabel.position.set(0,.15,1.57);zeppelin.add(skyLabel);
  zeppelin.position.set(-bounds-18,Number(skyAd.altitude)||43,Number(skyAd.z)||-42);root.add(zeppelin);
 }
 const updateSkyAds=dt=>{
  if(!zeppelin)return;
  zeppelin.position.x+=Math.max(0,Number(skyAd.speed)||4.2)*dt;
  if(zeppelin.position.x>bounds+20)zeppelin.position.x=-bounds-20;
  zeppelin.position.y=(Number(skyAd.altitude)||43)+Math.sin(performance.now()*.00042)*.32;
  if(zeppelinRotor)zeppelinRotor.rotation.x+=dt*8;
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
  // Selected pedestrian outfits carry a small sponsor-ready chest emblem.
  if(i%2===0){
   const badgeMat=new THREE.MeshStandardMaterial({color:[0x42d8f4,0xffbd54,0xff6ab5,0x71d99b][Math.floor(i/2)%4],metalness:.28,roughness:.42});
   const badge=new THREE.Mesh(new THREE.BoxGeometry(.16,.095,.028),badgeMat);badge.position.set(0,1.18,.214);vehicle.add(badge);
   const mark=new THREE.Mesh(new THREE.BoxGeometry(.055,.055,.018),new THREE.MeshStandardMaterial({color:0xf4f7fb,metalness:.12,roughness:.5}));mark.position.set(0,1.18,.238);vehicle.add(mark);
  }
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
  if(axis==='z')vehicle.position.set(-60+road*120+side*(width/2+4.4),0,spec.position);
  else vehicle.position.set(spec.position,0,-60+road*120+side*(width/2+4.4));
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
 return {group:root,hotspots,colliders,traffic,updateTraffic,pedestrians,updatePedestrians,updateSkyAds,buildingCount:buildings.length,locations,chargers,easterEggs,vendingMachines};
}
