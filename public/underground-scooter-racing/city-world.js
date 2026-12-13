// License-clean procedural neon city. Edit world.json to change districts and event hotspots.
export function buildCityWorld(THREE,config){
 const root=new THREE.Group();root.name='Neonstadt_Open_World';
 const bounds=config.bounds||180,spacing=config.roadSpacing||60,width=config.roadWidth||14,length=bounds*2+30;
 const roadMin=Math.floor(-bounds/spacing),roadMax=Math.ceil(bounds/spacing),roadLineCount=roadMax-roadMin+1;
 const blockCount=roadLineCount-1,maxBuildings=blockCount*blockCount*4;
 const colliders=[],hotspots=[],locations=[],chargers=[],easterEggs=[],environmentEffects=[],questGivers=[],questItems=[],stuntZones=[],encounters=[],explorationSites=[],dummy=new THREE.Object3D();
 const locationByIndex=new Map((config.locations||[]).filter(item=>Number.isInteger(item.buildingIndex)&&typeof item.id==='string').map(item=>[item.buildingIndex,item]));
 const interiorWallMat=new THREE.MeshStandardMaterial({color:0x263746,metalness:.28,roughness:.72});
 const interiorFloorMat=new THREE.MeshStandardMaterial({color:0x303d48,metalness:.22,roughness:.78});
 const interiorTrimMat=new THREE.MeshStandardMaterial({color:0x899aa8,metalness:.72,roughness:.3});
 const garagePadMat=new THREE.MeshStandardMaterial({color:0x183a47,emissive:0x12647a,emissiveIntensity:.75,metalness:.35,roughness:.38});
 const chargerGlowMat=new THREE.MeshStandardMaterial({color:0x7affbb,emissive:0x24ffad,emissiveIntensity:2,metalness:.25,roughness:.24});
 const facadeMetalMat=new THREE.MeshStandardMaterial({color:0x65788c,roughness:.4,metalness:.72});
 const facadeDarkMat=new THREE.MeshStandardMaterial({color:0x101b2a,roughness:.5,metalness:.42});
 const balconyGlassMat=new THREE.MeshStandardMaterial({color:0x50cde3,roughness:.2,metalness:.48,transparent:true,opacity:.66});
 const storefrontFrameMat=new THREE.MeshStandardMaterial({color:0x101c29,roughness:.38,metalness:.58});
 const storefrontGlassMat=new THREE.MeshStandardMaterial({color:0x65d9e8,roughness:.18,metalness:.28,transparent:true,opacity:.58,emissive:0x103542,emissiveIntensity:.42});
 const storefrontDoorMat=new THREE.MeshStandardMaterial({color:0x263b4a,roughness:.3,metalness:.62});
 const storefrontAwningMat=new THREE.MeshStandardMaterial({color:0x1b2b3c,roughness:.48,metalness:.38,emissive:0x102e3a,emissiveIntensity:.35});
 const add=(geometry,material,x,y,z,parent=root)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh};
 const place=(mesh,index,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
  mesh.setMatrixAt(index,dummy.matrix);
 };
 const makeBatch=(name,geometry,material,count,parent=root)=>{
  const mesh=new THREE.InstancedMesh(geometry,material,count);mesh.name=name;mesh.count=0;parent.add(mesh);return mesh;
 };
 const finish=(mesh,count)=>{mesh.count=count;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere?.();return mesh;};
 const groundMat=new THREE.MeshStandardMaterial({color:0x0b1521,roughness:1});
 const roadMat=new THREE.MeshPhysicalMaterial({color:0x111a28,roughness:.38,metalness:.18,clearcoat:.9,clearcoatRoughness:.2});
 const walkMat=new THREE.MeshStandardMaterial({color:0x3c4657,roughness:.85});
 const curbMat=new THREE.MeshStandardMaterial({color:0x94a4b7,emissive:0x172b3b,emissiveIntensity:.3});
 const lineMat=new THREE.MeshStandardMaterial({color:0x8bc4d5,emissive:0x236277,emissiveIntensity:.8});
 add(new THREE.PlaneGeometry(length,length),groundMat,0,-.16,0).rotation.x=-Math.PI/2;
 const roads=new THREE.Group();roads.name='Road_Network';root.add(roads);
 const roadUnit=new THREE.BoxGeometry(1,1,1);
 const roadBatch=makeBatch('Road_Surface_Batch',roadUnit,roadMat,roadLineCount*2,roads);
 const sidewalkBatch=makeBatch('Sidewalk_Batch',roadUnit,walkMat,roadLineCount*4,roads);
 const curbBatch=makeBatch('Curb_Batch',roadUnit,curbMat,roadLineCount*4,roads);
 let roadCount=0,sidewalkCount=0,curbCount=0;
 for(let n=roadMin;n<=roadMax;n++){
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
 const puddleMat=new THREE.MeshPhysicalMaterial({color:0x09293a,emissive:0x031522,emissiveIntensity:.5,metalness:.68,roughness:.1,clearcoat:1,clearcoatRoughness:.06,transparent:true,opacity:.68,depthWrite:false,side:THREE.DoubleSide});
 const puddleBatch=makeBatch('Wet_Road_Puddles',new THREE.CircleGeometry(1,18),puddleMat,roadLineCount*16,roads);
 let puddleCount=0;
 for(let road=roadMin;road<=roadMax;road++)for(const side of [-1,1])for(const along of [-120,-40,40,120]){
  place(puddleBatch,puddleCount++,road*spacing+side*4.35,.012,along,-Math.PI/2,0,0,.92,1,2.1);
  place(puddleBatch,puddleCount++,along,.013,road*spacing+side*4.35,-Math.PI/2,0,0,1.05,1,1.65);
 }
 finish(puddleBatch,puddleCount);
 const dashGeo=new THREE.BoxGeometry(.22,.035,6),dashes=new THREE.InstancedMesh(dashGeo,lineMat,roadLineCount*(Math.ceil(bounds*2/18)+2)*2);let dashCount=0;
 for(let n=roadMin;n<=roadMax;n++){const p=n*spacing;for(let v=-bounds;v<=bounds;v+=18){
  dummy.position.set(p,-.005,v);dummy.rotation.set(0,0,0);dummy.updateMatrix();dashes.setMatrixAt(dashCount++,dummy.matrix);
  dummy.position.set(v,-.004,p);dummy.rotation.set(0,Math.PI/2,0);dummy.updateMatrix();dashes.setMatrixAt(dashCount++,dummy.matrix);
 }}
 dashes.count=dashCount;dashes.instanceMatrix.needsUpdate=true;roads.add(dashes);
 const crossGeo=new THREE.BoxGeometry(1.15,.035,5.8),crossMat=new THREE.MeshStandardMaterial({color:0xa9bbc7,emissive:0x283c4c,emissiveIntensity:.35});
 const cross=new THREE.InstancedMesh(crossGeo,crossMat,roadLineCount*roadLineCount*14);let crossCount=0;
 for(let x=roadMin;x<=roadMax;x++)for(let z=roadMin;z<=roadMax;z++){const cx=x*spacing,cz=z*spacing;for(let s=-3;s<=3;s++){
  dummy.position.set(cx+s*1.65,-.005,cz-10.3);dummy.rotation.set(0,0,0);dummy.updateMatrix();cross.setMatrixAt(crossCount++,dummy.matrix);
  dummy.position.set(cx-10.3,-.005,cz+s*1.65);dummy.rotation.set(0,Math.PI/2,0);dummy.updateMatrix();cross.setMatrixAt(crossCount++,dummy.matrix);
 }}
 cross.count=crossCount;cross.instanceMatrix.needsUpdate=true;roads.add(cross);
 const palettes=[0x18263a,0x211d34,0x18313a,0x292439,0x172d42,0x57443d,0x33485b,0x5a4130,0x263f43,0x2d2941,0x244651];
 const facadeMats=palettes.map(color=>new THREE.MeshStandardMaterial({color,roughness:.72,metalness:.2}));
 const buildingBatches=facadeMats.map((material,i)=>{const batch=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,maxBuildings);batch.name='Building_Facades_'+i;batch.count=0;return batch;});
 const detailGroup=new THREE.Group();detailGroup.name='Building_Architectural_Details';root.add(detailGroup);
 const detailUnit=new THREE.BoxGeometry(1,1,1);
 const facadeBands=makeBatch('Building_Facade_Bands',detailUnit,new THREE.MeshStandardMaterial({color:0x71879a,metalness:.68,roughness:.38}),maxBuildings*28,detailGroup);
 const windowBacks=makeBatch('Building_Window_Recesses',new THREE.BoxGeometry(1.7,1.16,.14),new THREE.MeshStandardMaterial({color:0x0b1626,metalness:.5,roughness:.22}),12000,detailGroup);
 const roofEquipment=makeBatch('Building_Rooftop_Equipment',detailUnit,new THREE.MeshStandardMaterial({color:0x526271,metalness:.72,roughness:.42}),maxBuildings*2,detailGroup);
 const roofAntennas=makeBatch('Building_Rooftop_Antennas',new THREE.CylinderGeometry(.035,.06,1,6),new THREE.MeshStandardMaterial({color:0x8799a6,metalness:.8,roughness:.3}),maxBuildings,detailGroup);
 const neonTrims=makeBatch('Building_Neon_Trim',detailUnit,new THREE.MeshStandardMaterial({color:0x38dfff,emissive:0x28cfff,emissiveIntensity:1.8,metalness:.35,roughness:.3}),maxBuildings*2,detailGroup);
 const windowGeo=new THREE.BoxGeometry(1.45,.95,.1),maxWindows=12000;
 const cool=new THREE.InstancedMesh(windowGeo,new THREE.MeshStandardMaterial({color:0x6deaff,emissive:0x25c9ff,emissiveIntensity:1.55,roughness:.35}),maxWindows);
 const warm=new THREE.InstancedMesh(windowGeo,new THREE.MeshStandardMaterial({color:0xffd08a,emissive:0xff8a37,emissiveIntensity:1.15,roughness:.4}),maxWindows);
 const facadeWindowFrames=makeBatch('Facade_Window_Frames',new THREE.BoxGeometry(1,1,1),facadeDarkMat,maxWindows,detailGroup);
 const facadeWindowMullions=makeBatch('Facade_Window_Mullions',new THREE.BoxGeometry(1,1,1),facadeMetalMat,maxWindows,detailGroup);
 const facadeSills=makeBatch('Facade_Window_Sills',new THREE.BoxGeometry(1,1,1),facadeMetalMat,maxWindows,detailGroup);
 const floorBands=makeBatch('Facade_Floor_Bands',new THREE.BoxGeometry(1,1,1),facadeMetalMat,maxBuildings*16,detailGroup);
 const balconyDecks=makeBatch('Facade_Balcony_Decks',new THREE.BoxGeometry(1,1,1),facadeDarkMat,480,detailGroup);
 const balconyRails=makeBatch('Facade_Balcony_Rails',new THREE.BoxGeometry(1,1,1),balconyGlassMat,480,detailGroup);
 const balconyPosts=makeBatch('Facade_Balcony_Posts',new THREE.BoxGeometry(1,1,1),facadeMetalMat,960,detailGroup);
 const storefrontFrames=makeBatch('Street_Storefront_Frames',new THREE.BoxGeometry(1,1,1),storefrontFrameMat,32,detailGroup);
 const storefrontGlass=makeBatch('Street_Storefront_Glass',new THREE.BoxGeometry(1,1,1),storefrontGlassMat,32,detailGroup);
 const storefrontDoors=makeBatch('Street_Storefront_Doors',new THREE.BoxGeometry(1,1,1),storefrontDoorMat,32,detailGroup);
 const storefrontAwnings=makeBatch('Street_Storefront_Awnings',new THREE.BoxGeometry(1,1,1),storefrontAwningMat,32,detailGroup);
 let coolCount=0,warmCount=0,windowBackCount=0,bandCount=0,equipmentCount=0,antennaCount=0,neonTrimCount=0,frameCount=0,mullionCount=0,sillCount=0,floorBandCount=0,balconyDeckCount=0,balconyRailCount=0,balconyPostCount=0,storefrontFrameCount=0,storefrontGlassCount=0,storefrontDoorCount=0,storefrontAwningCount=0,index=0;const buildings=[];
 const districtCenters=config.districts||[];
 const districtFor=(x,z)=>districtCenters.reduce((best,d)=>{const distance=(x-(d.center?.x||0))**2+(z-(d.center?.z||0))**2;return !best||distance<best.distance?{district:d,distance}:best;},null)?.district||{id:'neon',title:'Neonviertel'};
 const windowAt=(isWarm,x,y,z,rotation)=>{
  const nx=Math.sin(rotation),nz=Math.cos(rotation);
  dummy.position.set(x-nx*.075,y,z-nz*.075);dummy.rotation.set(0,rotation,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
  if(windowBackCount<12000)windowBacks.setMatrixAt(windowBackCount++,dummy.matrix);
  dummy.position.set(x,y,z);dummy.rotation.set(0,rotation,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
  if(isWarm){if(warmCount<maxWindows)warm.setMatrixAt(warmCount++,dummy.matrix)}
  else{if(coolCount<maxWindows)cool.setMatrixAt(coolCount++,dummy.matrix)}
 };
 const facadeWindowAt=(isWarm,x,y,z,rotation)=>{
  windowAt(isWarm,x,y,z,rotation);
  const nx=Math.sin(rotation),nz=Math.cos(rotation),frameX=x-nx*.065,frameZ=z-nz*.065,frontX=x+nx*.09,frontZ=z+nz*.09;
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
 for(let bx=roadMin;bx<roadMax;bx++)for(let bz=roadMin;bz<roadMax;bz++){
  const blockX=bx*spacing+spacing/2,blockZ=bz*spacing+spacing/2;
  for(const ox of [-13.5,13.5])for(const oz of [-13.5,13.5]){
   const w=13+(index*7)%4,d=13+(index*5)%4,x=blockX+ox,z=blockZ+oz;
   const district=districtFor(x,z),districtId=district.id;
   const stylePalette={oldtown:5,station:6,industrial:7,harbor:8,neon:9,riverfront:10};
   const p=stylePalette[districtId]??(index%5);
   let h=10+(index*11)%25;
   if(districtId==='oldtown')h=9+(index*7)%13;else if(districtId==='industrial')h=13+(index*13)%27;else if(districtId==='harbor')h=18+(index*19)%30;else if(districtId==='neon')h=22+(index*17)%34;else h=13+(index*5)%22;
   const location=locationByIndex.get(index)||null;
   buildings.push({x,z,width:w,depth:d,height:h,index,location});
   if(location)makeAccessibleInterior(location,index,x,z,w,d,h);
   else{
    const body=dummy;body.position.set(x,h/2,z);body.rotation.set(0,0,0);body.scale.set(w,h,d);body.updateMatrix();
    const batch=buildingBatches[p],slot=batch.count;batch.setMatrixAt(slot,body.matrix);batch.count=slot+1;
    colliders.push({x,z,halfWidth:w/2+1.4,halfDepth:d/2+1.4});
   }
   const floorCount=Math.floor(h/3.2);
   for(let floor=location?2:0;floor<floorCount;floor++){const y=2.2+floor*3.1;if(y>h-1.6)continue;
    if(!location&&floorBandCount+4<maxBuildings*16){
     place(floorBands,floorBandCount++,x,y+1.52,z+d/2+.025,0,0,0,w,.085,.12);
     place(floorBands,floorBandCount++,x,y+1.52,z-d/2-.025,0,Math.PI,0,w,.085,.12);
     place(floorBands,floorBandCount++,x+w/2+.025,y+1.52,z,0,Math.PI/2,0,d,.085,.12);
     place(floorBands,floorBandCount++,x-w/2-.025,y+1.52,z,0,-Math.PI/2,0,d,.085,.12);
    }
    for(let col=0;col<Math.floor(w/3.1);col++){const wx=x-w/2+2+col*3,warmSide=(index+floor+col)%5===0;
     facadeWindowAt(warmSide,wx,y,z+d/2+.065,0);facadeWindowAt(!warmSide,wx,y,z-d/2-.065,Math.PI);
     if(col<Math.floor(d/3.2)){const wz=z-d/2+2+col*3;facadeWindowAt(!warmSide,x+w/2+.065,y,wz,Math.PI/2);facadeWindowAt(warmSide,x-w/2-.065,y,wz,-Math.PI/2)}
     if(!location&&floor===1&&(index+col)%4===0&&balconyDeckCount<480){
      const bz=z+d/2+.48;
      place(balconyDecks,balconyDeckCount++,wx,y-.72,bz,0,0,0,1.95,.11,.95);
      if(balconyRailCount<480)place(balconyRails,balconyRailCount++,wx,y-.24,bz+.43,0,0,0,1.82,.46,.075);
      for(const side of [-.83,.83])if(balconyPostCount<960)place(balconyPosts,balconyPostCount++,wx+side,y-.47,bz+.43,0,0,0,.07,.5,.09);
     }
    }
   }
   if(!location&&index%6===0&&storefrontFrameCount<32){
    const roadX=Math.round(x/spacing)*spacing,roadZ=Math.round(z/spacing)*spacing,clearX=Math.abs(x-roadX)-w/2,clearZ=Math.abs(z-roadZ)-d/2;
    const side=clearX<clearZ?(x>roadX?'west':'east'):(z>roadZ?'north':'south');
    const rotation=side==='north'?Math.PI:side==='south'?0:side==='east'?Math.PI/2:-Math.PI/2;
    const nx=Math.sin(rotation),nz=Math.cos(rotation),sx=Math.cos(rotation),sz=-Math.sin(rotation),halfNormal=Math.abs(nx)>.5?w/2:d/2;
    const fx=x+nx*(halfNormal+.13),fz=z+nz*(halfNormal+.13);
    place(storefrontFrames,storefrontFrameCount++,fx,1.78,fz,0,rotation,0,5.8,2.55,.18);
    place(storefrontGlass,storefrontGlassCount++,fx+nx*.13,1.78,fz+nz*.13,0,rotation,0,5.42,2.17,.08);
    place(storefrontDoors,storefrontDoorCount++,fx+sx*1.92+nx*.2,1.72,fz+sz*1.92+nz*.2,0,rotation,0,1.02,2.05,.1);
    place(storefrontAwnings,storefrontAwningCount++,fx+nx*.56,3.18,fz+nz*.56,0,rotation,0,6.12,.2,1.08);
   }
   if(!location){
    const floorBands=Math.max(1,Math.floor(h/6));
    for(let level=1;level<=floorBands;level++){const bandY=Math.min(h-1.1,level*3.1+.85);if(bandY>h-1)continue;for(const side of [-1,1])place(facadeBands,bandCount++,x,bandY,z+side*(d/2+.12),0,0,0,w+.34,.09,.18)}
    for(const sx of [-1,1])for(const sz of [-1,1])place(facadeBands,bandCount++,x+sx*(w/2+.08),h/2,z+sz*(d/2+.08),0,0,0,.16,h,.16);
    place(roofEquipment,equipmentCount++,x-w*.2,h+.65,z-d*.18,0,(index%4)*.35,0,1.65,.9,1.05);
    if(index%3===0)place(roofEquipment,equipmentCount++,x+w*.19,h+.48,z+d*.16,0,0,0,1.15,.62,.85);
    if(h>30&&index%2===0)place(roofAntennas,antennaCount++,x+w*.24,h+1.5,z-d*.22,0,0,0,1,3,1);
    if(districtId==='neon'||(districtId==='harbor'&&index%3===0))place(neonTrims,neonTrimCount++,x,h*.68,z+d/2+.18,0,0,0,w*.58,.18,.12);
   }
   index++;
  }
 }
 for(const batch of buildingBatches){batch.instanceMatrix.needsUpdate=true;root.add(batch)}
 facadeBands.count=bandCount;windowBacks.count=windowBackCount;roofEquipment.count=equipmentCount;roofAntennas.count=antennaCount;neonTrims.count=neonTrimCount;
 for(const batch of [facadeBands,windowBacks,roofEquipment,roofAntennas,neonTrims]){batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere?.()}
 for(const [batch,count] of [[facadeWindowFrames,frameCount],[facadeWindowMullions,mullionCount],[facadeSills,sillCount],[floorBands,floorBandCount],[balconyDecks,balconyDeckCount],[balconyRails,balconyRailCount],[balconyPosts,balconyPostCount],[storefrontFrames,storefrontFrameCount],[storefrontGlass,storefrontGlassCount],[storefrontDoors,storefrontDoorCount],[storefrontAwnings,storefrontAwningCount]])finish(batch,count);
 cool.count=coolCount;cool.instanceMatrix.needsUpdate=true;root.add(cool);
 warm.count=warmCount;warm.instanceMatrix.needsUpdate=true;root.add(warm);
 const roofMat=new THREE.MeshStandardMaterial({color:0x26374a,metalness:.38,roughness:.55});
 const roofUnit=new THREE.BoxGeometry(1,1,1);
 const roofBatch=makeBatch('Building_Roofs',roofUnit,roofMat,buildings.length);
 const cyanRoof=makeBatch('Cyan_Rooftop_Neon',roofUnit,new THREE.MeshStandardMaterial({color:0x43e8ff,emissive:0x43e8ff,emissiveIntensity:1.8}),buildings.length);
 const pinkRoof=makeBatch('Pink_Rooftop_Neon',roofUnit,new THREE.MeshStandardMaterial({color:0xff47bb,emissive:0xff47bb,emissiveIntensity:1.8}),buildings.length);
 let roofCount=0,cyanRoofCount=0,pinkRoofCount=0;
 for(let i=0;i<buildings.length;i++){
  const b=buildings[i];
  place(roofBatch,roofCount++,b.x,b.height+.12,b.z,0,0,0,b.width+.4,.28,b.depth+.4);
  if(i%4===0){
   if(i%2===0)place(cyanRoof,cyanRoofCount++,b.x,b.height+.42,b.z,0,0,0,2.8,.18,.25);
   else place(pinkRoof,pinkRoofCount++,b.x,b.height+.42,b.z,0,0,0,2.8,.18,.25);
  }
 }
 finish(roofBatch,roofCount);finish(cyanRoof,cyanRoofCount);finish(pinkRoof,pinkRoofCount);
 const billboard=(label,color)=>{
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');
  ctx.fillStyle='rgba(4,10,24,.9)';ctx.fillRect(6,8,500,112);const hex='#'+color.toString(16).padStart(6,'0');
  ctx.strokeStyle=hex;ctx.lineWidth=7;ctx.strokeRect(10,12,492,104);ctx.font='900 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor=hex;ctx.shadowBlur=22;ctx.fillStyle='#fff';ctx.fillText(label,256,64,465);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
 };
 const signs=['NACHTMARKT','PFAND 24/7','NEON CITY','OPEN ALL NIGHT'];
 for(let i=0;i<signs.length;i++){const b=buildings[(i*9+4)%buildings.length],sign=billboard(signs[i],[0x42eaff,0xff48bc,0x8b7bff,0x55ffb1][i]);sign.scale.set(8,2,1);sign.position.set(b.x,b.height*.66,b.z+b.depth/2+.4);root.add(sign)}
 const districtSigns=['BAHNHOF','ALTSTADT','INDUSTRIEHAFEN','HAFENRING','NEON DISTRICT','FLUSSUFER'];
 for(let i=0;i<districtSigns.length;i++){const d=(config.districts||[])[i],color=[0x42eaff,0xffc36a,0xff9b58,0x8b7bff,0xff48bc,0x56e5d4][i];if(!d)continue;const sign=billboard(districtSigns[i],color);sign.scale.set(12,2.5,1);sign.position.set(d.center.x,13,d.center.z);root.add(sign)}
 const riverfrontDistrict=(config.districts||[]).find(d=>d.id==='riverfront');
 if(riverfrontDistrict){
  const promenade=new THREE.Group();promenade.name='Riverfront_Promenade';
  const plazaX=riverfrontDistrict.center.x+30,plazaZ=riverfrontDistrict.center.z+30;promenade.position.set(plazaX,0,plazaZ);root.add(promenade);
  const paving=new THREE.MeshStandardMaterial({color:0x53616a,roughness:.84,metalness:.12});
  const pavingInset=new THREE.MeshStandardMaterial({color:0x73828b,roughness:.72,metalness:.2});
  const stoneEdge=new THREE.MeshStandardMaterial({color:0x9aaab0,roughness:.5,metalness:.38});
  const waterMat=new THREE.MeshPhysicalMaterial({color:0x0c5d76,emissive:0x032b43,emissiveIntensity:.62,metalness:.58,roughness:.16,clearcoat:1,clearcoatRoughness:.08});
  const waterGlow=new THREE.MeshBasicMaterial({color:0x45d9e8,transparent:true,opacity:.46,depthWrite:false});
  const rippleMat=new THREE.MeshPhysicalMaterial({color:0x71eaff,emissive:0x0e8ca8,emissiveIntensity:.7,metalness:.5,roughness:.14,transparent:true,opacity:.54,clearcoat:.65,depthWrite:false});
  const parkGreen=new THREE.MeshStandardMaterial({color:0x305b50,roughness:.94});
  const wood=new THREE.MeshStandardMaterial({color:0x7d6044,roughness:.78});
  const steel=new THREE.MeshStandardMaterial({color:0x81949a,metalness:.72,roughness:.32});
  add(new THREE.BoxGeometry(10.4,.12,10.4),paving,0,-.015,0,promenade);
  add(new THREE.BoxGeometry(9.6,.05,9.6),pavingInset,0,.06,0,promenade);
  add(new THREE.BoxGeometry(4.3,.22,9.25),stoneEdge,-2.25,.18,0,promenade);
  const riverChannel=add(new THREE.BoxGeometry(3.72,.055,8.7),waterMat,-2.25,.33,0,promenade);riverChannel.name='Riverfront_Water_Channel';
  const ripples=[];
  for(const z of [-3.1,-1.55,1.55,3.1]){
   const ripple=add(new THREE.TorusGeometry(.48,.025,6,36),rippleMat,-2.25,.39,z,promenade);ripple.rotation.x=Math.PI/2;ripple.scale.set(1.6,.62,1);ripples.push(ripple);
  }
  add(new THREE.BoxGeometry(4.7,.25,1.15),stoneEdge,-2.25,.38,0,promenade);
  add(new THREE.BoxGeometry(4.1,.035,.68),pavingInset,-2.25,.53,0,promenade);
  const fountainBase=add(new THREE.CylinderGeometry(.68,.82,.38,16),stoneEdge,2.45,.22,0,promenade);
  const fountainTop=add(new THREE.CylinderGeometry(.42,.54,.16,16),steel,2.45,.49,0,promenade);
  const fountainJet=add(new THREE.CylinderGeometry(.035,.13,1.15,10,1,true),waterGlow,2.45,1.12,0,promenade);
  fountainJet.material.side=THREE.DoubleSide;
  const fountainCrown=add(new THREE.SphereGeometry(.16,12,10),waterGlow,2.45,1.75,0,promenade);
  const fountainLight=new THREE.PointLight(0x35dce9,.9,8,2);fountainLight.position.set(2.45,1.1,0);promenade.add(fountainLight);
  for(const side of [-1,1]){
   const benchX=2.15,benchZ=side*3.65;
   add(new THREE.BoxGeometry(2.2,.14,.62),wood,benchX,.64,benchZ,promenade);
   for(const legX of [-.85,.85])add(new THREE.BoxGeometry(.12,.58,.14),steel,benchX+legX,.32,benchZ,promenade);
   add(new THREE.BoxGeometry(2.2,.72,.12),wood,benchX,1.02,benchZ+side*.24,promenade);
  }
  for(const x of [-4.0,4.0])for(const z of [-4.0,4.0]){
   add(new THREE.CylinderGeometry(.16,.2,1.15,8),wood,x,.56,z,promenade);
   const canopy=add(new THREE.ConeGeometry(.92,1.9,8),parkGreen,x,2.03,z,promenade);
   canopy.rotation.y=(x+z)*.12;
   const canopyTop=add(new THREE.ConeGeometry(.64,1.35,8),parkGreen,x,3.0,z,promenade);canopyTop.rotation.y=.5;
  }
  const parkSign=billboard('FLUSSUFER',0x56e5d4);parkSign.scale.set(5.5,1.25,1);parkSign.position.set(0,4.5,-4.55);promenade.add(parkSign);
  promenade.userData={district:riverfrontDistrict.id,waterSurface:riverChannel,ripples,fountainJet,fountainCrown,fountainLight};
  environmentEffects.push({waterSurface:riverChannel,ripples,fountainJet,fountainCrown,fountainLight});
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
  {kind:'scooter',axis:'z',lane:-2.7,fixed:0,position:-108,direction:1,speed:7.2},
  {kind:'scooter',axis:'z',lane:2.7,fixed:-60,position:72,direction:-1,speed:8.1},
  {kind:'scooter',axis:'z',lane:-2.7,fixed:60,position:-26,direction:1,speed:6.4},
  {kind:'scooter',axis:'x',lane:-2.7,fixed:-60,position:-108,direction:1,speed:7.6},
  {kind:'scooter',axis:'x',lane:2.7,fixed:0,position:105,direction:-1,speed:8.4},
  {kind:'scooter',axis:'x',lane:-2.7,fixed:60,position:-48,direction:1,speed:6.9},
  {kind:'car',axis:'z',lane:5.0,fixed:0,position:18,direction:-1,speed:9.2},
  {kind:'car',axis:'z',lane:-5.0,fixed:60,position:-82,direction:1,speed:8.7},
  {kind:'car',axis:'x',lane:5.0,fixed:-60,position:42,direction:-1,speed:10.1},
  {kind:'car',axis:'x',lane:-5.0,fixed:60,position:-12,direction:1,speed:9.5}
 ];
 for(let i=0;i<trafficSpecs.length;i++){
  const spec=trafficSpecs[i],vehicle=new THREE.Group();vehicle.name=spec.kind==='car'?'City_Traffic_Car_'+(i+1):'City_Traffic_Scooter_'+(i+1);
  const wheels=[];
  if(spec.kind==='car'){
   const paint=new THREE.MeshStandardMaterial({color:trafficBodyMat[i%trafficBodyMat.length].color,metalness:.56,roughness:.28}),glass=new THREE.MeshStandardMaterial({color:0x132334,metalness:.42,roughness:.16});
   const chassis=new THREE.Mesh(new THREE.BoxGeometry(1.92,.58,3.8),paint);chassis.position.y=.72;vehicle.add(chassis);
   const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.65,1.95),glass);cabin.position.set(0,1.25,-.12);vehicle.add(cabin);
   const bonnet=new THREE.Mesh(new THREE.BoxGeometry(1.78,.16,1.05),paint);bonnet.position.set(0,1.02,-1.25);vehicle.add(bonnet);
   for(const x of [-.82,.82])for(const z of [-1.22,1.22]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),trafficDark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.39,z);vehicle.add(wheel);wheels.push(wheel)}
   const frontLampMat=new THREE.MeshBasicMaterial({color:0xcaf5ff}),tailLampMat=new THREE.MeshBasicMaterial({color:0xff304c});
   for(const x of [-.66,.66]){const front=new THREE.Mesh(new THREE.BoxGeometry(.32,.13,.06),frontLampMat);front.position.set(x,.83,-1.93);vehicle.add(front);const rear=new THREE.Mesh(new THREE.BoxGeometry(.28,.13,.06),tailLampMat);rear.position.set(x,.83,1.93);vehicle.add(rear)}
   vehicle.userData={...spec,wheels,radius:2.65};
  }else{
   const body=new THREE.Mesh(new THREE.BoxGeometry(.52,.22,.92),trafficBodyMat[i%trafficBodyMat.length]);body.position.y=.56;vehicle.add(body);
   const deck=new THREE.Mesh(new THREE.BoxGeometry(.34,.1,.76),trafficDark);deck.position.set(0,.39,.05);vehicle.add(deck);
   const frontFork=new THREE.Mesh(new THREE.BoxGeometry(.08,.46,.08),trafficDark);frontFork.position.set(0,.43,-.48);vehicle.add(frontFork);
   for(const z of [-.48,.48]){const wheel=new THREE.Mesh(trafficWheelGeo,trafficDark);wheel.rotation.z=Math.PI/2;wheel.position.set(0,.2,z);vehicle.add(wheel);wheels.push(wheel)}
   const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.43,3,6),trafficRider);torso.position.set(0,1.02,.08);vehicle.add(torso);
   const head=new THREE.Mesh(new THREE.SphereGeometry(.19,8,7),trafficHelmet[i%trafficHelmet.length]);head.position.set(0,1.39,-.02);vehicle.add(head);
   const lampMat=new THREE.MeshBasicMaterial({color:0x9ff5ff}),lamp=new THREE.Mesh(new THREE.SphereGeometry(.075,6,5),lampMat);lamp.position.set(0,.59,-.49);vehicle.add(lamp);
   vehicle.userData={...spec,wheels,radius:1.55};
  }
  if(spec.axis==='z'){vehicle.position.set(spec.fixed+spec.lane,0,spec.position);vehicle.rotation.y=spec.direction>0?Math.PI:0}
  else{vehicle.position.set(spec.position,0,spec.fixed+spec.lane);vehicle.rotation.y=spec.direction>0?Math.PI/2:-Math.PI/2}
  root.add(vehicle);traffic.push(vehicle);
 }
 let environmentTime=0;
 const updateEnvironment=dt=>{
  environmentTime+=dt;
  for(const effect of environmentEffects){
   effect.waterSurface.position.y=.33+Math.sin(environmentTime*1.1)*.012;
   effect.ripples.forEach((ripple,i)=>{ripple.rotation.z+=dt*(.22+i*.035);});
   if(effect.ripples[0])effect.ripples[0].material.opacity=.42+Math.sin(environmentTime*1.5)*.08;
   effect.fountainJet.scale.y=1+Math.sin(environmentTime*2.1)*.09;
   effect.fountainCrown.position.y=1.75+Math.sin(environmentTime*2.1)*.08;
   effect.fountainLight.intensity=.7+Math.sin(environmentTime*2.1)*.16;
  }
 };
 const updateTraffic=dt=>{
  for(const vehicle of traffic){
   const spec=vehicle.userData,limit=bounds-8;
   spec.position+=spec.direction*spec.speed*dt;
   if(spec.position>limit)spec.position=-limit;
   else if(spec.position< -limit)spec.position=limit;
   if(spec.axis==='z')vehicle.position.z=spec.position;else vehicle.position.x=spec.position;
   for(const wheel of spec.wheels)wheel.rotation.x+=dt*spec.speed/.38;
  }
 };
 const steel=new THREE.MeshStandardMaterial({color:0x61758b,metalness:.62,roughness:.34});
 const lampGlow=new THREE.MeshStandardMaterial({color:0xa6f1ff,emissive:0x45dfff,emissiveIntensity:1.9});
 const binMat=new THREE.MeshStandardMaterial({color:0x247e69,roughness:.65});
 const poleBatch=makeBatch('Street_Lamp_Poles',new THREE.CylinderGeometry(.075,.12,5.5,9),steel,roadLineCount*6);
 const armBatch=makeBatch('Street_Lamp_Arms',new THREE.BoxGeometry(.12,.12,1.4),steel,roadLineCount*6);
 const headBatch=makeBatch('Street_Lamp_Heads',new THREE.BoxGeometry(.55,.14,.7),lampGlow,roadLineCount*6);
 const binBodyBatch=makeBatch('Street_Bin_Bodies',new THREE.BoxGeometry(.72,.92,.66),binMat,roadLineCount*4);
 const binLidBatch=makeBatch('Street_Bin_Lids',new THREE.BoxGeometry(.78,.12,.72),steel,roadLineCount*4);
 let poleCount=0,armCount=0,headCount=0,binBodyCount=0,binLidCount=0;
 for(let road=roadMin;road<=roadMax;road++)for(const side of [-1,1])for(let offset=-1;offset<=1;offset++){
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
 // Quest characters and collectibles are lightweight procedural meshes; no external image assets or network calls.
 const questSkinMaterials=[0x9c725e,0xc18a6b,0xe0b18a,0x76513f].map(color=>new THREE.MeshStandardMaterial({color,roughness:.82}));
 for(let i=0;i<(config.questGivers||[]).length;i++){
  const data=config.questGivers[i],group=new THREE.Group();group.name='Quest_Resident_'+data.id;
  const clothing=new THREE.MeshStandardMaterial({color:data.color||0x42eaff,roughness:.78,metalness:.08});
  const accent=new THREE.MeshStandardMaterial({color:data.accent||0xffd35b,emissive:data.accent||0xffd35b,emissiveIntensity:.22,roughness:.45});
  const dark=new THREE.MeshStandardMaterial({color:0x172333,roughness:.82});
  add(new THREE.CapsuleGeometry(.22,.48,3,7),clothing,0,1.02,0,group);
  add(new THREE.SphereGeometry(.19,12,10),questSkinMaterials[i%questSkinMaterials.length],0,1.52,0,group);
  add(new THREE.SphereGeometry(.205,10,8),accent,0,1.68,-.035,group).scale.set(1,.48,.95);
  for(const side of [-1,1]){
   const arm=add(new THREE.CapsuleGeometry(.065,.30,2,6),clothing,side*.28,1.06,0,group);arm.rotation.z=side*-.24;
   add(new THREE.BoxGeometry(.13,.12,.17),dark,side*.12,.34,.015,group);
  }
  const ring=add(new THREE.TorusGeometry(1.05,.075,7,28),new THREE.MeshBasicMaterial({color:data.accent||0x42eaff,transparent:true,opacity:.85}),0,.08,0,group);ring.rotation.x=Math.PI/2;
  const marker=add(new THREE.OctahedronGeometry(.22,0),accent,0,2.18,0,group);
  const light=new THREE.PointLight(data.accent||0x42eaff,.65,4);light.position.y=2.2;group.add(light);
  group.position.set(data.x,0,data.z);root.add(group);
  questGivers.push({group,ring,marker,light,data,interactionX:data.x,interactionZ:data.z});
 }
 for(const data of config.questItems||[]){
  const group=new THREE.Group();group.name='Quest_Item_'+data.id;group.position.set(data.x,.12,data.z);
  const color=new THREE.Color(data.color||0x42eaff);
  const trim=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.26,metalness:.42,roughness:.32});
  const dark=new THREE.MeshStandardMaterial({color:0x172638,metalness:.48,roughness:.36});
  const silver=new THREE.MeshStandardMaterial({color:0xb8c9d4,metalness:.82,roughness:.22});
  const ring=add(new THREE.TorusGeometry(.78,.065,7,22),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.92}),0,.02,0,group);ring.rotation.x=Math.PI/2;
  const core=new THREE.Group();core.position.y=.66;group.add(core);
  if(data.kind==='tape'){
   add(new THREE.BoxGeometry(.62,.42,.12),dark,0,0,0,core);
   add(new THREE.BoxGeometry(.52,.30,.025),trim,0,0,.074,core);
   for(const side of [-1,1]){const reel=add(new THREE.CylinderGeometry(.085,.085,.045,12),silver,side*.15,0,.10,core);reel.rotation.x=Math.PI/2;}
  }else if(data.kind==='part'){
   const gear=add(new THREE.TorusGeometry(.24,.075,7,18),silver,0,0,0,core);
   const hub=add(new THREE.CylinderGeometry(.11,.11,.12,12),trim,0,0,.04,core);hub.rotation.x=Math.PI/2;
   gear.rotation.x=Math.PI/2;
  }else{
   add(new THREE.CylinderGeometry(.15,.16,.42,12),trim,0,0,0,core);
   add(new THREE.CylinderGeometry(.10,.10,.06,10),silver,0,.23,0,core);
  }
  root.add(group);questItems.push({group,ring,core,data});
 }

 // Stunt areas: low-poly ramps and skatepark pads are static, instanced-light geometry.
 const stuntSurface=new THREE.MeshStandardMaterial({color:0x26374a,metalness:.18,roughness:.72});
 const stuntEdge=new THREE.MeshStandardMaterial({color:0x9aafc1,metalness:.62,roughness:.32,emissive:0x102838,emissiveIntensity:.3});
 for(const data of config.stuntAreas||[]){
  const group=new THREE.Group();group.name='Stunt_Zone_'+data.id;group.position.set(data.x,.04,data.z);
  if(data.type==='skatepark'){
   add(new THREE.BoxGeometry(data.width||12,.22,data.depth||12),stuntSurface,0,.14,0,group);
   for(const side of [-1,1]){
    const ramp=add(new THREE.BoxGeometry((data.width||12)*.72,.38,1.8),stuntSurface,0,.35,side*((data.depth||12)/2-1.1),group);
    ramp.rotation.x=side*-.22;
    add(new THREE.BoxGeometry(.12,.62,(data.depth||12)*.78),stuntEdge,side*((data.width||12)/2-.25),.42,0,group);
   }
   const rail=add(new THREE.CylinderGeometry(.055,.055,(data.width||12)*.62,8),stuntEdge,0,1.15,0,group);rail.rotation.z=Math.PI/2;
  }else{
   const width=data.width||8,length=data.length||5;
   const ramp=add(new THREE.BoxGeometry(width,.36,length),stuntSurface,0,.20,0,group);
   ramp.rotation.x=-.24;
   const lip=add(new THREE.BoxGeometry(width,.12,.24),stuntEdge,0,.42,length/2-.15,group);
   const edge=add(new THREE.BoxGeometry(.14,.28,length),stuntEdge,-width/2+.1,.22,0,group);
   const edge2=add(new THREE.BoxGeometry(.14,.28,length),stuntEdge,width/2-.1,.22,0,group);
   if(Number.isFinite(data.rotationY))group.rotation.y=data.rotationY;
  }
  const ring=add(new THREE.TorusGeometry(data.radius||6,.075,7,28),new THREE.MeshBasicMaterial({color:data.color||0x42eaff,transparent:true,opacity:.66}),0,.08,0,group);ring.rotation.x=Math.PI/2;
  const beacon=new THREE.PointLight(data.color||0x42eaff,.65,9);beacon.position.y=2.2;group.add(beacon);
  root.add(group);stuntZones.push({group,ring,beacon,data,nextTriggerAt:0});
 }
 // Discoverable frontier beacons extend the rideable map as event wins accumulate.
 for(const data of config.explorationSites||[]){
  const group=new THREE.Group();group.name='Exploration_Site_'+data.id;group.position.set(data.x,.02,data.z);
  const color=new THREE.Color(data.color||0x42eaff);
  const ring=add(new THREE.TorusGeometry(2.6,.105,8,36),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.86}),0,.18,0,group);ring.rotation.x=Math.PI/2;
  const mast=add(new THREE.CylinderGeometry(.08,.14,3.8,8),stuntEdge,0,1.9,0,group);
  const orb=add(new THREE.OctahedronGeometry(.52,1),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.9,metalness:.35,roughness:.2}),0,4.0,0,group);
  const light=new THREE.PointLight(color,1.2,16);light.position.y=3.8;group.add(light);
  const label=billboard(data.name,data.color||0x42eaff);label.scale.set(6.6,1.2,1);label.position.y=5.1;group.add(label);
  root.add(group);explorationSites.push({group,ring,orb,light,data});
 }
 // Street encounters are fully local and deterministic in configuration; no services or real purchases.
 const encounterSkin=new THREE.MeshStandardMaterial({color:0xb78a69,roughness:.85});
 const encounterDark=new THREE.MeshStandardMaterial({color:0x162233,roughness:.82});
 const encounterAccent=new THREE.MeshStandardMaterial({color:0xff9d55,emissive:0x7d3511,emissiveIntensity:.45,roughness:.42});
 for(const data of config.encounters||[]){
  const group=new THREE.Group();group.name='City_Encounter_'+data.id;
  if(data.type==='fake-workshop'){
   add(new THREE.BoxGeometry(1.7,1.6,.75),encounterDark,0,.85,0,group);
   add(new THREE.BoxGeometry(1.45,.42,.09),encounterAccent,0,1.25,.42,group);
   const sign=billboard(data.name||'FAKE SERVICE',0xff9d55);sign.scale.set(4.5,1.05,1);sign.position.y=2.25;group.add(sign);
  }else if(data.type==='scooter-thief'){
   add(new THREE.CapsuleGeometry(.21,.48,3,7),encounterDark,0,1.0,0,group);
   add(new THREE.SphereGeometry(.19,10,8),encounterSkin,0,1.53,0,group);
   add(new THREE.BoxGeometry(.42,.13,.18),encounterAccent,0,1.76,-.04,group);
  }else{
   add(new THREE.CapsuleGeometry(.22,.48,3,7),encounterAccent,0,1.0,0,group);
   add(new THREE.SphereGeometry(.19,10,8),encounterSkin,0,1.53,0,group);
   add(new THREE.BoxGeometry(.5,.2,.3),encounterDark,0,.62,.06,group);
  }
  const ring=add(new THREE.TorusGeometry(data.radius||6,.07,7,24),new THREE.MeshBasicMaterial({color:0xffa45f,transparent:true,opacity:.58}),0,.08,0,group);ring.rotation.x=Math.PI/2;
  const light=new THREE.PointLight(0xff9d55,.48,8);light.position.y=2.0;group.add(light);
  group.position.set(data.x,0,data.z);root.add(group);encounters.push({group,ring,light,data,nextTriggerAt:0});
 }

 const pedestrians=[];
 const pedestrianMaterials=[0x30b8a7,0xf1a64a,0x7d8ee8,0xda679d,0xa6c76c,0xc0c8d6].map(color=>new THREE.MeshStandardMaterial({color,roughness:.78}));
 const skinMaterials=[0x9c725e,0xc18a6b,0xe0b18a,0x76513f].map(color=>new THREE.MeshStandardMaterial({color,roughness:.84}));
 const pedestrianDark=new THREE.MeshStandardMaterial({color:0x182333,roughness:.82});
 for(let i=0;i<20;i++){
  const person=new THREE.Group();person.name='City_Pedestrian_'+(i+1);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.42,3,7),pedestrianMaterials[i%pedestrianMaterials.length]);torso.position.y=.88;person.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.155,9,8),skinMaterials[i%skinMaterials.length]);head.position.y=1.34;person.add(head);
  const legs=[];
  for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.34,2,6),pedestrianDark);leg.position.set(side*.09,.36,0);person.add(leg);legs.push(leg);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.28,2,5),pedestrianMaterials[i%pedestrianMaterials.length]);arm.position.set(side*.24,.88,0);arm.rotation.z=side*-.22;person.add(arm)}
  const axis=i%2===0?'x':'z',roadIndex=roadMin+1+(i%Math.max(1,roadLineCount-2)),side=i%4<2?-1:1,offset=(width/2+1.2)*side,along=-bounds+22+(i*37)%(bounds*2-44);
  if(axis==='x')person.position.set(along,0,roadIndex*spacing+offset);else person.position.set(roadIndex*spacing+offset,0,along);
  root.add(person);pedestrians.push({group:person,axis,along,speed:(i%3===0?-1:1)*(.35+(i%5)*.09),legs,phase:i*.7});
 }
 const updatePedestrians=dt=>{for(const person of pedestrians){person.along+=person.speed*dt;const limit=bounds-18;if(person.along>limit)person.along=-limit;else if(person.along< -limit)person.along=limit;if(person.axis==='x')person.group.position.x=person.along;else person.group.position.z=person.along;const gait=Math.sin(person.phase+Math.abs(person.along)*.12);person.legs[0].rotation.x=gait*.32;person.legs[1].rotation.x=-gait*.32;}};
 return {group:root,hotspots,colliders,traffic,updateTraffic,pedestrians,updatePedestrians,updateEnvironment,buildingCount:buildings.length,locations,chargers,easterEggs,questGivers,questItems,stuntZones,encounters,explorationSites};
}
