// License-clean procedural neon city. Static scenery is aggressively instanced for integrated GPUs.
export function buildCityWorld(THREE,config){
 const root=new THREE.Group();root.name='Neonstadt_Open_World';
 const bounds=config.bounds||312,spacing=config.roadSpacing||60,width=config.roadWidth||14,length=bounds*2+30;
 const gridLimit=config.gridRadius||Math.ceil(bounds/spacing),roadLineCount=gridLimit*2+1;
 const buildingBlockCount=gridLimit*2,buildingCapacity=buildingBlockCount*buildingBlockCount*4;
 const colliders=[],hotspots=[],explorationSites=[],chargingStations=[],garageAccesses=[],questGivers=[],questItems=[],dummy=new THREE.Object3D();
 const add=(geometry,material,x,y,z,parent=root)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh};
 const place=(mesh,index,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);
 };
 const makeBatch=(name,geometry,material,count,parent=root)=>{
  const mesh=new THREE.InstancedMesh(geometry,material,count);mesh.name=name;mesh.count=0;parent.add(mesh);return mesh;
 };
 const finish=(mesh,count)=>{mesh.count=count;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere?.();return mesh};
 const groundMat=new THREE.MeshLambertMaterial({color:0x0b1521});
 const roadMat=new THREE.MeshLambertMaterial({color:0x151d2b});
 const walkMat=new THREE.MeshLambertMaterial({color:0x414d60});
 const curbMat=new THREE.MeshLambertMaterial({color:0x8fa8ba,emissive:0x142b3b,emissiveIntensity:.42});
 const lineMat=new THREE.MeshLambertMaterial({color:0x8bc4d5,emissive:0x236277,emissiveIntensity:.9});
 add(new THREE.PlaneGeometry(length,length),groundMat,0,-.16,0).rotation.x=-Math.PI/2;

 // Long city surfaces are batched by material and geometry instead of dozens of separate meshes.
 const roads=new THREE.Group();roads.name='Road_Network';root.add(roads);
 const roadBatch=makeBatch('Road_Surface_Batch',new THREE.BoxGeometry(width,.08,length),roadMat,roadLineCount*2,roads);
 const sidewalkBatch=makeBatch('Sidewalk_Batch',new THREE.BoxGeometry(2.6,.18,length),walkMat,roadLineCount*4,roads);
 const curbBatch=makeBatch('Curb_Batch',new THREE.BoxGeometry(.16,.22,length),curbMat,roadLineCount*4,roads);
 const edgeGlowBatch=makeBatch('Road_Edge_Neon_Batch',new THREE.BoxGeometry(.09,.035,length),lineMat,roadLineCount*4,roads);
 let roadCount=0,sidewalkCount=0,curbCount=0,edgeCount=0;
 for(let n=-gridLimit;n<=gridLimit;n++){
  const p=n*spacing;
  place(roadBatch,roadCount++,p,-.04,0);
  place(roadBatch,roadCount++,0,-.04,p,0,Math.PI/2);
  for(const s of [-1,1]){
   const offset=s*(width/2+1.3),curbOffset=s*(width/2+2.55);
   place(sidewalkBatch,sidewalkCount++,p+offset, -.01,0);
   place(sidewalkBatch,sidewalkCount++,0,-.01,p+offset,0,Math.PI/2);
   place(curbBatch,curbCount++,p+curbOffset,.02,0);
   place(curbBatch,curbCount++,0,.02,p+curbOffset,0,Math.PI/2);
   place(edgeGlowBatch,edgeCount++,p+curbOffset,.14,0);
   place(edgeGlowBatch,edgeCount++,0,.14,p+curbOffset,0,Math.PI/2);
  }
 }
 finish(roadBatch,roadCount);finish(sidewalkBatch,sidewalkCount);finish(curbBatch,curbCount);finish(edgeGlowBatch,edgeCount);

 const dashGeo=new THREE.BoxGeometry(.22,.035,6),dashes=makeBatch('Lane_Dash_Batch',dashGeo,lineMat,roadLineCount*2*(Math.ceil(length/18)+1),roads);let dashCount=0;
 for(let n=-gridLimit;n<=gridLimit;n++){const p=n*spacing;for(let v=-bounds;v<=bounds;v+=18){
  place(dashes,dashCount++,p,-.005,v);place(dashes,dashCount++,v,-.004,p,0,Math.PI/2);
 }}
 finish(dashes,dashCount);
 const crossGeo=new THREE.BoxGeometry(1.15,.035,5.8),crossMat=new THREE.MeshLambertMaterial({color:0xb8c9d5,emissive:0x283c4c,emissiveIntensity:.42});
 const cross=makeBatch('Crosswalk_Batch',crossGeo,crossMat,roadLineCount*roadLineCount*7,roads);let crossCount=0;
 for(let x=-gridLimit;x<=gridLimit;x++)for(let z=-gridLimit;z<=gridLimit;z++){const cx=x*spacing,cz=z*spacing;for(let s=-3;s<=3;s++)place(cross,crossCount++,cx+s*1.65,-.005,cz-10.3)}
 finish(cross,crossCount);

 // Subtle wet-road patches create reflections without real-time reflection passes.
 const puddleMat=new THREE.MeshBasicMaterial({color:0x1d526c,transparent:true,opacity:.27,depthWrite:false});
 const puddles=makeBatch('Wet_Road_Reflection_Batch',new THREE.CircleGeometry(1,12),puddleMat,roadLineCount*6,roads);let puddleCount=0;
 for(let n=-gridLimit;n<=gridLimit;n++)for(const side of [-1,1]){
  const p=n*spacing;
  for(let k=-1;k<=1;k++){
   const x=p+side*(2.5+(k+1)*.55),z=k*spacing+((n%2)?8:-8);
   place(puddles,puddleCount++,x,.012,z,-Math.PI/2,0,0,2.1,.56,1);
  }
 }
 finish(puddles,puddleCount);

 const palettes=[0x18263a,0x211d34,0x18313a,0x292439,0x172d42];
 const facadeMats=palettes.map(color=>new THREE.MeshLambertMaterial({color}));
 const buildingGeo=new THREE.BoxGeometry(1,1,1);
 const buildingBatches=facadeMats.map((material,index)=>makeBatch('Building_Facades_'+index,buildingGeo,material,buildingCapacity));
 const windowGeo=new THREE.BoxGeometry(1.45,.95,.1),maxWindows=Math.max(2400,buildingCapacity*90);
 const cool=makeBatch('Cool_Window_Lights',windowGeo,new THREE.MeshLambertMaterial({color:0x6deaff,emissive:0x25c9ff,emissiveIntensity:1.6}),maxWindows);
 const warm=makeBatch('Warm_Window_Lights',windowGeo,new THREE.MeshLambertMaterial({color:0xffd08a,emissive:0xff8a37,emissiveIntensity:1.25}),maxWindows);
 let coolCount=0,warmCount=0,index=0;const buildings=[];
 const windowAt=(isWarm,x,y,z,rotation)=>{
  if(isWarm)place(warm,warmCount++,x,y,z,0,rotation);
  else place(cool,coolCount++,x,y,z,0,rotation);
 };
 for(let bx=-gridLimit;bx<gridLimit;bx++)for(let bz=-gridLimit;bz<gridLimit;bz++){
  const blockX=bx*spacing+spacing/2,blockZ=bz*spacing+spacing/2;
  for(const ox of [-13.5,13.5])for(const oz of [-13.5,13.5]){
   const w=13+(index*7)%4,d=13+(index*5)%4,h=10+(index*11)%25,x=blockX+ox,z=blockZ+oz,p=index%facadeMats.length;
   const garageData=(config.chargeStations||[]).find(station=>Math.abs((station.buildingX??NaN)-x)<.1&&Math.abs((station.buildingZ??NaN)-z)<.1);
   const residentData=(config.questGivers||[]).find(resident=>Math.abs((resident.buildingX??NaN)-x)<.1&&Math.abs((resident.buildingZ??NaN)-z)<.1);
   const venueData=(config.venues||[]).find(venue=>Math.abs((venue.buildingX??NaN)-x)<.1&&Math.abs((venue.buildingZ??NaN)-z)<.1);
   if(!garageData&&!residentData&&!venueData){place(buildingBatches[p],buildingBatches[p].count,x,h/2,z,0,0,0,w,h,d);buildingBatches[p].count++;}
   buildings.push({x,z,width:w,depth:d,height:h,garageData,residentData,venueData});
   if(!garageData&&!residentData&&!venueData)colliders.push({x,z,halfWidth:w/2+1.4,halfDepth:d/2+1.4});
   if(!garageData&&!residentData&&!venueData)for(let floor=0;floor<Math.floor(h/3.2);floor++){const y=2.2+floor*3.1;if(y>h-1.6)continue;
    for(let col=0;col<Math.floor(w/3.1);col++){const wx=x-w/2+2+col*3,warmSide=(index+floor+col)%5===0;
     windowAt(warmSide,wx,y,z+d/2+.065,0);windowAt(!warmSide,wx,y,z-d/2-.065,Math.PI);
     if(col<Math.floor(d/3.2)){const wz=z-d/2+2+col*3;windowAt(!warmSide,x+w/2+.065,y,wz,Math.PI/2);windowAt(warmSide,x-w/2-.065,y,wz,-Math.PI/2)}
    }
   }
   index++;
  }
 }
 for(const batch of buildingBatches)finish(batch,batch.count);
 finish(cool,coolCount);finish(warm,warmCount);

 // Roof slabs, rooftop equipment and facade neon strips use only a handful of draw calls.
 const roofMat=new THREE.MeshLambertMaterial({color:0x26374a,emissive:0x101c2b,emissiveIntensity:.18});
 const roofBatch=makeBatch('Building_Roofs',buildingGeo,roofMat,buildings.length);
 const ventBatch=makeBatch('Rooftop_Vents',buildingGeo,new THREE.MeshLambertMaterial({color:0x536579}),buildings.length);
 const cyanRoof=makeBatch('Cyan_Rooftop_Neon',buildingGeo,new THREE.MeshBasicMaterial({color:0x43e8ff}),buildings.length);
 const pinkRoof=makeBatch('Pink_Rooftop_Neon',buildingGeo,new THREE.MeshBasicMaterial({color:0xff47bb}),buildings.length);
 const trimGeo=new THREE.BoxGeometry(.18,1,.12);
 const cyanFacade=makeBatch('Cyan_Facade_Trim',trimGeo,new THREE.MeshBasicMaterial({color:0x42eaff}),buildings.length);
 const pinkFacade=makeBatch('Pink_Facade_Trim',trimGeo,new THREE.MeshBasicMaterial({color:0xff48bc}),buildings.length);
 let roofCount=0,ventCount=0,cyanRoofCount=0,pinkRoofCount=0,cyanFacadeCount=0,pinkFacadeCount=0;
 for(let i=0;i<buildings.length;i++){
  const b=buildings[i];
  if(b.garageData||b.residentData||b.venueData)continue;
  place(roofBatch,roofCount++,b.x,b.height+.12,b.z,0,0,0,b.width+.4,.28,b.depth+.4);
  if(i%3===0)place(ventBatch,ventCount++,b.x+(i%2?2:-2),b.height+.55,b.z,0,0,0,1.5,.55,1.1);
  if(i%4===0){
   if(i%2===0)place(cyanRoof,cyanRoofCount++,b.x,b.height+.42,b.z,0,0,0,2.8,.18,.25);
   else place(pinkRoof,pinkRoofCount++,b.x,b.height+.42,b.z,0,0,0,2.8,.18,.25);
  }
  if(i%2===0){
   place(cyanFacade,cyanFacadeCount++,b.x-b.width/2+.55,b.height*.5,b.z+b.depth/2+.13,0,0,0,1,b.height*.78,1);
   place(pinkFacade,pinkFacadeCount++,b.x+b.width/2-.55,b.height*.5,b.z+b.depth/2+.13,0,0,0,1,b.height*.78,1);
  }
 }
 finish(roofBatch,roofCount);finish(ventBatch,ventCount);finish(cyanRoof,cyanRoofCount);finish(pinkRoof,pinkRoofCount);
 finish(cyanFacade,cyanFacadeCount);finish(pinkFacade,pinkFacadeCount);

 const billboard=(label,color)=>{
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');
  ctx.fillStyle='rgba(4,10,24,.9)';ctx.fillRect(6,8,500,112);const hex='#'+color.toString(16).padStart(6,'0');
  ctx.strokeStyle=hex;ctx.lineWidth=7;ctx.strokeRect(10,12,492,104);ctx.font='900 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor=hex;ctx.shadowBlur=22;ctx.fillStyle='#fff';ctx.fillText(label,256,64,465);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
 };
 // Service garages occupy real city buildings. Their only entrance is the marked access point outside.
 const garageWallMat=new THREE.MeshLambertMaterial({color:0x1b2c3f});
 const garageFloorMat=new THREE.MeshLambertMaterial({color:0x26384b});
 const garageTrimMat=new THREE.MeshBasicMaterial({color:0x42eaff});
 const garageMetalMat=new THREE.MeshStandardMaterial({color:0x667d91,metalness:.62,roughness:.34});
 const garageGlassMat=new THREE.MeshBasicMaterial({color:0x1b5267,transparent:true,opacity:.65});
 for(const b of buildings){
  const data=b.garageData;if(!data)continue;
  const axis=data.frontAxis==='x'?'x':'z',sign=Number(data.frontSign)<0?-1:1;
  const span=axis==='z'?b.width:b.depth,depth=axis==='z'?b.depth:b.width;
  const doorWidth=Math.min(5.2,span*.56),wallHeight=7.4,t=.42,segment=(span-doorWidth)/2;
  const garage=new THREE.Group();garage.name='Garage_Building_'+data.id;garage.position.set(b.x,0,b.z);
  add(new THREE.BoxGeometry(b.width,.24,b.depth),garageFloorMat,0,-.08,0,garage);
  if(axis==='z'){
   add(new THREE.BoxGeometry(t,wallHeight,b.depth),garageWallMat,-b.width/2+t/2,wallHeight/2,0,garage);
   add(new THREE.BoxGeometry(t,wallHeight,b.depth),garageWallMat,b.width/2-t/2,wallHeight/2,0,garage);
   add(new THREE.BoxGeometry(b.width,wallHeight,t),garageWallMat,0,wallHeight/2,-sign*b.depth/2,garage);
   for(const side of [-1,1])add(new THREE.BoxGeometry(segment,wallHeight,t),garageWallMat,side*(doorWidth/2+segment/2),wallHeight/2,sign*b.depth/2,garage);
   add(new THREE.BoxGeometry(doorWidth,.72,t),garageWallMat,0,wallHeight-.36,sign*b.depth/2,garage);
   colliders.push(
    {x:b.x-b.width/2,z:b.z,halfWidth:.42,halfDepth:b.depth/2},
    {x:b.x+b.width/2,z:b.z,halfWidth:.42,halfDepth:b.depth/2},
    {x:b.x,z:b.z-sign*b.depth/2,halfWidth:b.width/2,halfDepth:.42},
    {x:b.x-sign*(doorWidth/2+segment/2),z:b.z+sign*b.depth/2,halfWidth:segment/2,halfDepth:.42},
    {x:b.x+sign*(doorWidth/2+segment/2),z:b.z+sign*b.depth/2,halfWidth:segment/2,halfDepth:.42}
   );
  }else{
   add(new THREE.BoxGeometry(b.width,wallHeight,t),garageWallMat,0,wallHeight/2,-b.depth/2+t/2,garage);
   add(new THREE.BoxGeometry(b.width,wallHeight,t),garageWallMat,0,wallHeight/2,b.depth/2-t/2,garage);
   add(new THREE.BoxGeometry(t,wallHeight,b.depth),garageWallMat,-sign*b.width/2,wallHeight/2,0,garage);
   for(const side of [-1,1])add(new THREE.BoxGeometry(t,wallHeight,segment),garageWallMat,sign*b.width/2,wallHeight/2,side*(doorWidth/2+segment/2),garage);
   add(new THREE.BoxGeometry(t,.72,doorWidth),garageWallMat,sign*b.width/2,wallHeight-.36,0,garage);
   colliders.push(
    {x:b.x,z:b.z-b.depth/2,halfWidth:b.width/2,halfDepth:.42},
    {x:b.x,z:b.z+b.depth/2,halfWidth:b.width/2,halfDepth:.42},
    {x:b.x-sign*b.width/2,z:b.z,halfWidth:.42,halfDepth:b.depth/2},
    {x:b.x+sign*b.width/2,z:b.z-sign*(doorWidth/2+segment/2),halfWidth:.42,halfDepth:segment/2},
    {x:b.x+sign*b.width/2,z:b.z+sign*(doorWidth/2+segment/2),halfWidth:.42,halfDepth:segment/2}
   );
  }
  const roof=new THREE.Mesh(new THREE.BoxGeometry(b.width+.5,.28,b.depth+.5),roofMat);roof.position.set(0,wallHeight+.12,0);garage.add(roof);
  if(axis==='z'){
   add(new THREE.BoxGeometry(b.width*.55,.82,.8),garageMetalMat,0,.68,-sign*(b.depth/2-.65),garage);
   add(new THREE.BoxGeometry(.14,.14,b.depth*.55),garageTrimMat,-b.width*.32,.4,-sign*.15,garage);
   add(new THREE.BoxGeometry(.14,.14,b.depth*.55),garageTrimMat,b.width*.32,.4,-sign*.15,garage);
  }else{
   add(new THREE.BoxGeometry(.8,.82,b.depth*.55),garageMetalMat,-sign*(b.width/2-.65),.68,0,garage);
   add(new THREE.BoxGeometry(b.width*.55,.14,.14),garageTrimMat,-sign*.15,.4,-b.depth*.32,garage);
   add(new THREE.BoxGeometry(b.width*.55,.14,.14),garageTrimMat,-sign*.15,.4,b.depth*.32,garage);
  }
  add(new THREE.BoxGeometry(b.width*.5,.34,.18),garageMetalMat,0,2.15,-sign*(b.depth/2-.35),garage);
  const interiorSign=billboard('TUNING BAY',0x42eaff);interiorSign.scale.set(4.8,1.0,1);interiorSign.position.set(0,5.25,-sign*(b.depth/2-.2));garage.add(interiorSign);
  root.add(garage);
  const buildingSign=billboard(String(data.name||'GARAGE').toUpperCase(),data.color||0x42eaff);
  buildingSign.scale.set(6.6,1.25,1);
  if(axis==='z')buildingSign.position.set(b.x,8.35,b.z+sign*b.depth/2);
  else buildingSign.position.set(b.x+sign*b.width/2,8.35,b.z);
  root.add(buildingSign);
  const accessX=axis==='x'?b.x+sign*(b.width/2+4.2):b.x;
  const accessZ=axis==='z'?b.z+sign*(b.depth/2+4.2):b.z;
  const access=new THREE.Group();access.name='Garage_Access_'+data.id;access.position.set(accessX,.08,accessZ);
  const accessRing=add(new THREE.TorusGeometry(3.35,.17,8,40),new THREE.MeshBasicMaterial({color:data.color||0x42eaff,transparent:true,opacity:.95}),0,0,0,access);accessRing.rotation.x=Math.PI/2;
  add(new THREE.CircleGeometry(2.9,28),new THREE.MeshBasicMaterial({color:data.color||0x42eaff,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}),0,.025,0,access).rotation.x=-Math.PI/2;
  const accessBeacon=add(new THREE.CylinderGeometry(.08,.22,5.6,8,1,true),new THREE.MeshBasicMaterial({color:data.color||0x42eaff,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}),0,2.9,0,access);
  const accessLabel=billboard('GARAGE',data.color||0x42eaff);accessLabel.scale.set(4.5,1.05,1);accessLabel.position.set(0,5.15,0);access.add(accessLabel);
  root.add(access);
  const entryX=axis==='x'?b.x+sign*2.6:b.x;
  const entryZ=axis==='z'?b.z+sign*2.6:b.z;
  const heading=axis==='z'?(sign>0?0:Math.PI):(sign>0?-Math.PI/2:Math.PI/2);
  garageAccesses.push({group:access,ring:accessRing,beacon:accessBeacon,data,accessX,accessZ,entryX,entryZ,heading,exitX:accessX,exitZ:accessZ,exitHeading:heading+Math.PI});
 }
 // Commercial venues use their own facade colors and pedestrian-only entry portals.
 const commercialVenues=[];
 const venueGlassMat=new THREE.MeshStandardMaterial({color:0x326779,emissive:0x0b2637,emissiveIntensity:.3,transparent:true,opacity:.58,metalness:.18,roughness:.18});
 for(const b of buildings){
  const data=b.venueData;if(!data)continue;
  const axis=data.frontAxis==='z'?'z':'x',sign=Number(data.frontSign)<0?-1:1;
  const wallHeight=Math.max(8,Number(b.height)||10),t=.42;
  const facadeColor=new THREE.Color(data.color||0x42eaff);
  const wallMat=new THREE.MeshStandardMaterial({color:facadeColor.clone().multiplyScalar(.20),roughness:.82,metalness:.16});
  const facadeMat=new THREE.MeshStandardMaterial({color:facadeColor.clone().multiplyScalar(.36),emissive:facadeColor,emissiveIntensity:.22,roughness:.48,metalness:.24});
  const trimMat=new THREE.MeshStandardMaterial({color:facadeColor,emissive:facadeColor,emissiveIntensity:.72,roughness:.24,metalness:.48});
  const floorMat=new THREE.MeshStandardMaterial({color:0x25394b,roughness:.9});
  const building=new THREE.Group();building.name='Commercial_Venue_'+data.id;building.position.set(b.x,0,b.z);
  add(new THREE.BoxGeometry(b.width,.22,b.depth),floorMat,0,-.04,0,building);
  add(new THREE.BoxGeometry(b.width,wallHeight,t),wallMat,0,wallHeight/2,-b.depth/2,building);
  add(new THREE.BoxGeometry(b.width,wallHeight,t),wallMat,0,wallHeight/2,b.depth/2,building);
  add(new THREE.BoxGeometry(t,wallHeight,b.depth),wallMat,-b.width/2,wallHeight/2,0,building);
  add(new THREE.BoxGeometry(t,wallHeight,b.depth),wallMat,b.width/2,wallHeight/2,0,building);
  if(axis==='x'){
   // The front wall is visually split into windows and a centered doorway.
   for(const side of [-1,1]){
    add(new THREE.BoxGeometry(t,wallHeight,Math.max(2,(b.depth-5.2)/2)),facadeMat,sign*(b.width/2),wallHeight/2,side*(2.6+(b.depth-5.2)/4),building);
    add(new THREE.BoxGeometry(.12,3.8,Math.max(2,(b.depth-5.2)/2-.8)),venueGlassMat,sign*(b.width/2+.07),3.0,side*(2.6+(b.depth-5.2)/4),building);
   }
   add(new THREE.BoxGeometry(t,wallHeight-5.0,5.2),facadeMat,sign*b.width/2,(wallHeight+5.0)/2,0,building);
   add(new THREE.BoxGeometry(.18,5.05,.20),trimMat,sign*(b.width/2+.12),2.52,-2.62,building);
   add(new THREE.BoxGeometry(.18,5.05,.20),trimMat,sign*(b.width/2+.12),2.52,2.62,building);
   add(new THREE.BoxGeometry(.18,.22,5.45),trimMat,sign*(b.width/2+.12),5.12,0,building);
  }else{
   for(const side of [-1,1]){
    add(new THREE.BoxGeometry(Math.max(2,(b.width-5.2)/2),wallHeight,t),facadeMat,side*(2.6+(b.width-5.2)/4),wallHeight/2,sign*b.depth/2,building);
    add(new THREE.BoxGeometry(Math.max(2,(b.width-5.2)/2-.8),3.8,.12),venueGlassMat,side*(2.6+(b.width-5.2)/4),3.0,sign*(b.depth/2+.07),building);
   }
   add(new THREE.BoxGeometry(5.2,wallHeight-5.0,t),facadeMat,0,(wallHeight+5.0)/2,sign*b.depth/2,building);
   add(new THREE.BoxGeometry(.20,5.05,.18),trimMat,-2.62,2.52,sign*(b.depth/2+.12),building);
   add(new THREE.BoxGeometry(.20,5.05,.18),trimMat,2.62,2.52,sign*(b.depth/2+.12),building);
   add(new THREE.BoxGeometry(5.45,.22,.18),trimMat,0,5.12,sign*(b.depth/2+.12),building);
  }
  add(new THREE.BoxGeometry(b.width+.5,.28,b.depth+.5),roofMat,0,wallHeight+.14,0,building);
  const signboard=billboard(data.sign||data.name,data.color||0x42eaff);
  signboard.scale.set(7.5,1.65,1);
  signboard.position.set(axis==='x'?sign*(b.width/2+.2):0,wallHeight*.72,axis==='z'?sign*(b.depth/2+.2):0);
  building.add(signboard);
  // An extra category plaque makes the type recognizable from the street.
  const categoryLabel=billboard(data.type==='social-market'?'♻ FUNDGRUBE':data.type==='scooter-shop'?'TUNING & TEILE':data.type==='burger-shop'?'BURGERS & FRIES':'NUR HEISSE LUFT',data.color||0x42eaff);
  categoryLabel.scale.set(5.0,1.0,1);
  categoryLabel.position.set(axis==='x'?sign*(b.width/2+.22):0,wallHeight*.52,axis==='z'?sign*(b.depth/2+.22):0);
  building.add(categoryLabel);
  root.add(building);
  // Full footprint collision: the scooter remains on the road/sidewalk and never enters a shop.
  colliders.push({x:b.x,z:b.z,halfWidth:b.width/2+.12,halfDepth:b.depth/2+.12});
  const accessX=axis==='x'?b.x+sign*(b.width/2+1.1):b.x;
  const accessZ=axis==='z'?b.z+sign*(b.depth/2+1.1):b.z;
  const entryMat=new THREE.MeshBasicMaterial({color:data.color||0x42eaff,transparent:true,opacity:.96});
  const outerRing=add(new THREE.TorusGeometry(1.95,.13,8,40),entryMat,accessX,.09,accessZ,root);outerRing.rotation.x=Math.PI/2;
  const innerRing=add(new THREE.TorusGeometry(1.22,.075,8,32),new THREE.MeshBasicMaterial({color:0xffd35b,transparent:true,opacity:.98}),accessX,.10,accessZ,root);innerRing.rotation.x=Math.PI/2;
  add(new THREE.CircleGeometry(.88,28),new THREE.MeshBasicMaterial({color:data.color||0x42eaff,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}),accessX,.035,accessZ,root).rotation.x=-Math.PI/2;
  for(let tick=0;tick<8;tick++){
   const angle=tick*Math.PI/4;
   const dot=add(new THREE.SphereGeometry(.085,8,6),entryMat,accessX+Math.cos(angle)*2.12,.16,accessZ+Math.sin(angle)*2.12,root);
   dot.name='Commercial_Entry_Tick_'+data.id+'_'+tick;
  }
  commercialVenues.push({group:building,outerRing,innerRing,data,accessX,accessZ});
 }
 // Resident-owned venues replace ordinary building shells. Every entrance faces a sidewalk.
 const homeMaterials={
  wall:new THREE.MeshStandardMaterial({color:0x27394b,roughness:.86,metalness:.08}),
  floor:new THREE.MeshStandardMaterial({color:0x344656,roughness:.92}),
  trim:new THREE.MeshStandardMaterial({color:0x65dff0,emissive:0x123647,emissiveIntensity:.34,metalness:.42,roughness:.36}),
  glass:new THREE.MeshStandardMaterial({color:0x276274,transparent:true,opacity:.42,metalness:.18,roughness:.16}),
  warm:new THREE.MeshBasicMaterial({color:0xffc36c}),
  counter:new THREE.MeshStandardMaterial({color:0x1b2938,metalness:.2,roughness:.74})
 };
 const characterTextureLoader=new THREE.TextureLoader();
 characterTextureLoader.setCrossOrigin('anonymous');
 for(const data of config.questGivers||[]){
  const b=buildings.find(candidate=>candidate.residentData&&candidate.residentData.id===data.id);
  if(!b)continue;
  const axis=data.frontAxis==='z'?'z':'x',sign=Number(data.frontSign)<0?-1:1;
  const wallHeight=Math.max(9,Number(b.height)||9),wallT=.42;
  const span=axis==='x'?b.depth:b.width,doorWidth=Math.min(4.8,span*.4),segment=(span-doorWidth)/2,doorHeight=5.2;
  const facadeTint=new THREE.Color(data.accent||0x42eaff).multiplyScalar(.28);
  const venueFacadeMat=new THREE.MeshStandardMaterial({color:facadeTint,emissive:new THREE.Color(data.accent||0x42eaff).multiplyScalar(.055),emissiveIntensity:.42,metalness:.24,roughness:.72});
  const home=new THREE.Group();home.name='Resident_Interior_'+data.id;home.position.set(b.x,0,b.z);
  add(new THREE.BoxGeometry(b.width,.22,b.depth),homeMaterials.floor,0,.02,0,home);
  if(axis==='x'){
   add(new THREE.BoxGeometry(wallT,wallHeight,b.depth),homeMaterials.wall,-sign*b.width/2,wallHeight/2,0,home);
   add(new THREE.BoxGeometry(b.width,wallHeight,wallT),homeMaterials.wall,0,wallHeight/2,-b.depth/2,home);
   add(new THREE.BoxGeometry(b.width,wallHeight,wallT),homeMaterials.wall,0,wallHeight/2,b.depth/2,home);
   for(const side of [-1,1]){
    add(new THREE.BoxGeometry(wallT,wallHeight,segment),venueFacadeMat,sign*b.width/2,wallHeight/2,side*(doorWidth/2+segment/2),home);
    add(new THREE.BoxGeometry(wallT,2.55,Math.max(1.2,segment*.52)),homeMaterials.glass,sign*(b.width/2+.035),3.15,side*(doorWidth/2+segment*.5),home);
   }
   add(new THREE.BoxGeometry(wallT,wallHeight-doorHeight,doorWidth),homeMaterials.wall,sign*b.width/2,(wallHeight+doorHeight)/2,0,home);
   colliders.push(
    {x:b.x-sign*b.width/2,z:b.z,halfWidth:wallT,halfDepth:b.depth/2},
    {x:b.x,z:b.z-b.depth/2,halfWidth:b.width/2,halfDepth:wallT},
    {x:b.x,z:b.z+b.depth/2,halfWidth:b.width/2,halfDepth:wallT}
   );
   for(const side of [-1,1])colliders.push({x:b.x+sign*b.width/2,z:b.z+side*(doorWidth/2+segment/2),halfWidth:wallT,halfDepth:segment/2});
   colliders.push({x:b.x+sign*b.width/2,z:b.z,halfWidth:wallT,halfDepth:doorWidth/2});
  }else{
   add(new THREE.BoxGeometry(b.width,wallHeight,wallT),homeMaterials.wall,0,wallHeight/2,-sign*b.depth/2,home);
   add(new THREE.BoxGeometry(wallT,wallHeight,b.depth),homeMaterials.wall,-b.width/2,wallHeight/2,0,home);
   add(new THREE.BoxGeometry(wallT,wallHeight,b.depth),homeMaterials.wall,b.width/2,wallHeight/2,0,home);
   for(const side of [-1,1]){
    add(new THREE.BoxGeometry(segment,wallHeight,wallT),venueFacadeMat,side*(doorWidth/2+segment/2),wallHeight/2,sign*b.depth/2,home);
    add(new THREE.BoxGeometry(Math.max(1.2,segment*.52),2.55,wallT),homeMaterials.glass,side*(doorWidth/2+segment*.5),3.15,sign*(b.depth/2+.035),home);
   }
   add(new THREE.BoxGeometry(doorWidth,wallHeight-doorHeight,wallT),homeMaterials.wall,0,(wallHeight+doorHeight)/2,sign*b.depth/2,home);
   colliders.push(
    {x:b.x,z:b.z-sign*b.depth/2,halfWidth:b.width/2,halfDepth:wallT},
    {x:b.x-b.width/2,z:b.z,halfWidth:wallT,halfDepth:b.depth/2},
    {x:b.x+b.width/2,z:b.z,halfWidth:wallT,halfDepth:b.depth/2}
   );
   for(const side of [-1,1])colliders.push({x:b.x+side*(doorWidth/2+segment/2),z:b.z+sign*b.depth/2,halfWidth:segment/2,halfDepth:wallT});
   colliders.push({x:b.x,z:b.z+sign*b.depth/2,halfWidth:doorWidth/2,halfDepth:wallT});
  }
  add(new THREE.BoxGeometry(b.width+.5,.28,b.depth+.5),roofMat,0,wallHeight+.14,0,home);
  const accessX=axis==='x'?b.x+sign*(b.width/2+1.1):b.x;
  const accessZ=axis==='z'?b.z+sign*(b.depth/2+1.1):b.z;
  const insideX=axis==='x'?b.x+sign*(b.width/2-3.2):b.x;
  const insideZ=axis==='z'?b.z+sign*(b.depth/2-3.2):b.z;
  const facadeGlow=new THREE.MeshStandardMaterial({color:new THREE.Color(data.accent||0x42eaff),emissive:new THREE.Color(data.accent||0x42eaff),emissiveIntensity:.42,metalness:.55,roughness:.3});
  if(axis==='x'){
   add(new THREE.BoxGeometry(.20,.24,b.depth*.92),facadeGlow,sign*(b.width/2+.065),wallHeight-.82,0,home);
   for(const side of [-1,1])add(new THREE.BoxGeometry(.20,5.7,.22),facadeGlow,sign*(b.width/2+.085),2.85,side*(doorWidth/2+.22),home);
   add(new THREE.BoxGeometry(.20,.18,doorWidth+.5),facadeGlow,sign*(b.width/2+.085),5.35,0,home);
  }else{
   add(new THREE.BoxGeometry(b.width*.92,.24,.20),facadeGlow,0,wallHeight-.82,sign*(b.depth/2+.065),home);
   for(const side of [-1,1])add(new THREE.BoxGeometry(.22,5.7,.20),facadeGlow,side*(doorWidth/2+.22),2.85,sign*(b.depth/2+.085),home);
   add(new THREE.BoxGeometry(doorWidth+.5,.18,.20),facadeGlow,0,5.35,sign*(b.depth/2+.085),home);
  }
  const signboard=billboard(String(data.home||'NEONSTADT').toUpperCase(),data.accent||0x42eaff);
  signboard.scale.set(6.2,1.25,1);
  signboard.position.set(axis==='x'?sign*(b.width/2+.12):0,7.15,axis==='z'?sign*(b.depth/2+.12):0);
  home.add(signboard);root.add(home);
  // Existing supplied portraits are shown in the 3D world as photographic sprites.
  // The procedural figure remains as a fallback whenever remote artwork cannot load.
  const group=new THREE.Group();
  const clothing=new THREE.MeshLambertMaterial({color:data.color||0xff48bc});
  const accent=new THREE.MeshLambertMaterial({color:data.accent||0x42eaff,emissive:data.accent||0x42eaff,emissiveIntensity:.18});
  const skin=new THREE.MeshLambertMaterial({color:0x9b7259});
  const trousers=new THREE.MeshLambertMaterial({color:0x172333});
  const torso=add(new THREE.BoxGeometry(.62,.86,.36),clothing,0,1.12,0,group);
  torso.rotation.z=data.archetype==='rapper'?.06:0;
  add(new THREE.CylinderGeometry(.13,.15,.68,8),trousers,-.18,.34,0,group);
  add(new THREE.CylinderGeometry(.13,.15,.68,8),trousers,.18,.34,0,group);
  add(new THREE.SphereGeometry(.27,12,10),skin,0,1.82,0,group);
  const hair=add(new THREE.SphereGeometry(.28,12,8),accent,0,2.02,-.025,group);
  hair.scale.set(data.archetype==='rapper'?1.1:.92,.55,.95);
  for(const side of [-1,1]){
   const arm=add(new THREE.CylinderGeometry(.095,.12,.66,8),clothing,side*.4,1.2,0,group);arm.rotation.z=side*.28;
   add(new THREE.BoxGeometry(.12,.12,.13),skin,side*.43,.85,.04,group);
  }
  if(data.archetype==='rapper'){
   add(new THREE.BoxGeometry(.58,.14,.08),accent,0,2.13,.02,group);
   const mic=add(new THREE.CylinderGeometry(.055,.055,.34,8),accent,.52,1.52,-.03,group);mic.rotation.z=-.42;
  }else if(data.archetype==='dj'){
   const headphones=add(new THREE.TorusGeometry(.3,.055,8,18),accent,0,1.91,0,group);headphones.rotation.y=Math.PI/2;
   add(new THREE.BoxGeometry(.75,.1,.42),accent,0,.73,.02,group);
   add(new THREE.CylinderGeometry(.08,.08,.08,12),homeMaterials.warm,0,.81,.04,group);
  }else if(data.archetype==='mechanic'){
   add(new THREE.BoxGeometry(.3,.2,.12),accent,.23,1.23,.22,group);
   const wrench=add(new THREE.TorusGeometry(.12,.045,6,12),accent,.51,1.28,0,group);wrench.scale.set(.65,1.25,1);
  }else if(data.archetype==='artist'){
   add(new THREE.CylinderGeometry(.19,.19,.12,10),accent,0,2.12,0,group);
   const spray=add(new THREE.CylinderGeometry(.07,.07,.35,8),homeMaterials.warm,.48,1.08,-.03,group);spray.rotation.z=-.25;
  }else if(data.archetype==='messenger'){
   add(new THREE.BoxGeometry(.48,.52,.2),accent,-.42,1.12,-.16,group);
   add(new THREE.BoxGeometry(.18,.22,.11),homeMaterials.warm,.48,1.05,.03,group);
  }else if(data.archetype==='glamour'){
   add(new THREE.BoxGeometry(.36,.25,.13),accent,.48,1.03,.12,group);
   const handle=add(new THREE.TorusGeometry(.13,.025,6,14),homeMaterials.warm,.48,1.22,.12,group);handle.scale.set(1,.75,1);
   add(new THREE.SphereGeometry(.055,8,8),homeMaterials.warm,-.22,1.88,.18,group);
  }else{
   add(new THREE.BoxGeometry(.72,.72,.12),accent,0,1.55,-.2,group);
  }
  const fallbackParts=group.children.slice();
  const portraitUrl=config.characterArt&&config.characterArt[data.id]&&config.characterArt[data.id].portrait;
  if(portraitUrl){
   const portraitMaterial=new THREE.SpriteMaterial({transparent:true,depthWrite:false,alphaTest:.015});
   const portrait=new THREE.Sprite(portraitMaterial);portrait.center.set(.5,0);
   portrait.position.set(0,.03,.06);portrait.scale.set(1.8,3.25,1);portrait.visible=false;group.add(portrait);
   characterTextureLoader.load(portraitUrl,texture=>{
    texture.colorSpace=THREE.SRGBColorSpace;portrait.material.map=texture;portrait.material.needsUpdate=true;
    const aspect=(texture.image?.width||2)/(texture.image?.height||3),height=3.25;
    portrait.scale.set(Math.max(1.35,Math.min(2.4,height*aspect)),height,1);portrait.visible=true;
    for(const part of fallbackParts)part.visible=false;
   },undefined,()=>{portrait.visible=false;});
  }
  group.position.set(insideX,0,insideZ);root.add(group);
  const nameplate=billboard(data.name,data.accent||0x42eaff);nameplate.scale.set(5.5,1.15,1);nameplate.position.set(insideX,3.65,insideZ);root.add(nameplate);
  const marker=billboard(data.marker||'!',data.color||0xffd35b);marker.scale.set(1.45,1.45,1);marker.position.set(accessX,5.05,accessZ);root.add(marker);
  const entryMaterial=new THREE.MeshBasicMaterial({color:data.accent||0x42eaff,transparent:true,opacity:.94});
  const outerRing=add(new THREE.TorusGeometry(1.82,.12,8,40),entryMaterial,accessX,.09,accessZ,root);outerRing.rotation.x=Math.PI/2;
  const doorRing=add(new THREE.TorusGeometry(1.16,.065,7,32),new THREE.MeshBasicMaterial({color:0xffd35b,transparent:true,opacity:.96}),accessX,.10,accessZ,root);doorRing.rotation.x=Math.PI/2;
  add(new THREE.CircleGeometry(.84,28),new THREE.MeshBasicMaterial({color:data.accent||0x42eaff,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}),accessX,.035,accessZ,root).rotation.x=-Math.PI/2;
  for(let tick=0;tick<8;tick++){
   const angle=tick*Math.PI/4;
   const dot=add(new THREE.SphereGeometry(.085,8,6),entryMaterial,accessX+Math.cos(angle)*2.02,.16,accessZ+Math.sin(angle)*2.02,root);
   dot.name='Building_Entry_Tick_'+data.id+'_'+tick;
  }
  questGivers.push({group,home,nameplate,marker,doorRing,outerRing,data,interactionX:accessX,interactionZ:accessZ});
 }
 for(const data of config.questItems||[]){
  const group=new THREE.Group();group.position.set(data.x,.12,data.z);group.visible=false;
  const color=new THREE.Color(data.color||0x42eaff);
  const ring=add(new THREE.TorusGeometry(.9,.075,7,24),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95}),0,0,0,group);ring.rotation.x=Math.PI/2;
  const itemArt=new THREE.Group();itemArt.position.y=.72;group.add(itemArt);
  const dark=new THREE.MeshStandardMaterial({color:0x172638,metalness:.45,roughness:.36});
  const trim=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.28,metalness:.34,roughness:.3});
  const silver=new THREE.MeshStandardMaterial({color:0xb8c9d4,metalness:.82,roughness:.22});
  if(data.kind==='tape'){
   add(new THREE.BoxGeometry(.72,.46,.13),dark,0,0,0,itemArt);
   add(new THREE.BoxGeometry(.61,.34,.025),trim,0,0,.078,itemArt);
   for(const x of [-.17,.17]){
    const reel=add(new THREE.CylinderGeometry(.105,.105,.055,16),silver,x,0,.105,itemArt);reel.rotation.x=Math.PI/2;
    const hub=add(new THREE.CylinderGeometry(.035,.035,.06,10),dark,x,0,.112,itemArt);hub.rotation.x=Math.PI/2;
   }
   add(new THREE.BoxGeometry(.18,.025,.018),silver,0,-.12,.105,itemArt);
  }else if(data.kind==='part'){
   add(new THREE.TorusGeometry(.24,.085,8,18),silver,0,0,0,itemArt);
   const hub=add(new THREE.CylinderGeometry(.13,.13,.13,16),trim,0,0,.04,itemArt);hub.rotation.x=Math.PI/2;
   for(let i=0;i<8;i++){const a=i*Math.PI/4;const tooth=add(new THREE.BoxGeometry(.12,.12,.12),silver,Math.cos(a)*.29,Math.sin(a)*.29,0,itemArt);tooth.rotation.z=a;}
   const hole=add(new THREE.CylinderGeometry(.055,.055,.15,12),dark,0,0,.105,itemArt);hole.rotation.x=Math.PI/2;
  }else if(data.kind==='paint'){
   add(new THREE.CylinderGeometry(.19,.19,.52,16),trim,0,0,0,itemArt);
   add(new THREE.CylinderGeometry(.19,.19,.055,16),silver,0,.28,0,itemArt);
   add(new THREE.CylinderGeometry(.075,.075,.09,10),dark,0,.35,0,itemArt);
   add(new THREE.BoxGeometry(.25,.13,.025),silver,0,.01,.19,itemArt);
  }else{
   add(new THREE.BoxGeometry(.5,.36,.08),trim,0,0,0,itemArt);
  }
  const label=billboard(data.label||'GEHEIMNIS',data.color||0x42eaff);label.scale.set(4.0,.95,1);label.position.y=1.8;group.add(label);
  root.add(group);questItems.push({group,ring,gem:itemArt,data});
 }
 const signs=['NACHTMARKT','PFAND 24/7','TUNING GARAGE','NEON CITY','OPEN ALL NIGHT'];
 for(let i=0;i<signs.length;i++){const b=buildings[(i*9+4)%buildings.length],sign=billboard(signs[i],[0x42eaff,0xff48bc,0xffd35b,0x8b7bff,0x55ffb1][i]);sign.scale.set(8,2,1);sign.position.set(b.x,b.height*.66,b.z+b.depth/2+.4);root.add(sign)}

 const steel=new THREE.MeshLambertMaterial({color:0x72889a,emissive:0x142534,emissiveIntensity:.18});
 const lampGlow=new THREE.MeshBasicMaterial({color:0xa6f1ff});
 const binMat=new THREE.MeshLambertMaterial({color:0x247e69});
 // Street furniture is instanced; 30 lamps and 20 bins no longer create hundreds of draw calls.
 const lampCount=roadLineCount*6,binCount=roadLineCount*4;
 const poleBatch=makeBatch('Street_Lamp_Poles',new THREE.CylinderGeometry(.075,.12,5.5,8),steel,lampCount);
 const armBatch=makeBatch('Street_Lamp_Arms',new THREE.BoxGeometry(.12,.12,1.4),steel,lampCount);
 const headBatch=makeBatch('Street_Lamp_Heads',new THREE.BoxGeometry(.55,.14,.7),lampGlow,lampCount);
 const binBodyBatch=makeBatch('Street_Bin_Bodies',new THREE.BoxGeometry(.72,.92,.66),binMat,binCount);
 const binLidBatch=makeBatch('Street_Bin_Lids',new THREE.BoxGeometry(.78,.12,.72),steel,binCount);
 let poleCount=0,armCount=0,headCount=0,binBodyCount=0,binLidCount=0;
 for(let road=-gridLimit;road<=gridLimit;road++)for(const side of [-1,1])for(let offset=-1;offset<=1;offset++){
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

 const stuntZones=[];
 const stuntConcrete=new THREE.MeshLambertMaterial({color:0x384353});
 const stuntRampMat=new THREE.MeshStandardMaterial({color:0x344c62,roughness:.58,metalness:.18});
 const stuntGlowMat=new THREE.MeshBasicMaterial({color:0x39dfff});
 const stuntRailMat=new THREE.MeshStandardMaterial({color:0xc3d2df,metalness:.72,roughness:.28});
 for(const data of config.stuntAreas||[]){
  const group=new THREE.Group();group.position.set(data.x,.02,data.z);
  if(data.type==='skatepark'){
   const w=data.width||12,d=data.depth||12;
   add(new THREE.BoxGeometry(w,.24,d),stuntConcrete,0,-.08,0,group);
   add(new THREE.BoxGeometry(w-.5,.06,d-.5),new THREE.MeshLambertMaterial({color:0x222e3d}),0,.055,0,group);
   for(const side of [-1,1]){
    const bank=add(new THREE.BoxGeometry(3,.58,4),stuntRampMat,side*3,.34,0,group);bank.rotation.z=side*.19;
    const lip=add(new THREE.CylinderGeometry(.12,.12,3,10),stuntRailMat,side*3,.76,-1.7,group);lip.rotation.z=Math.PI/2;
   }
   const grind=add(new THREE.CylinderGeometry(.085,.085,5,10),stuntRailMat,0,.62,3.0,group);grind.rotation.z=Math.PI/2;
   add(new THREE.BoxGeometry(2.2,.48,2.2),stuntRampMat,0,.3,-3.0,group);
   add(new THREE.BoxGeometry(2.22,.07,2.22),stuntGlowMat,0,.56,-3.0,group);
   const parkSign=billboard('NEON SKATEPARK',data.color||0xff48bc);parkSign.scale.set(8,1.8,1);parkSign.position.set(0,4.7,-5.3);group.add(parkSign);
  }else{
   group.rotation.y=Number(data.rotationY)||0;
   const w=data.width||8,len=data.length||5;
   const ramp=add(new THREE.BoxGeometry(w,.48,len),stuntRampMat,0,.3,0,group);ramp.rotation.x=-.22;
   const strip=add(new THREE.BoxGeometry(w*.76,.055,len*.66),stuntGlowMat,0,.58,0,group);strip.rotation.x=-.22;
   for(const side of [-1,1]){
    const rail=add(new THREE.CylinderGeometry(.08,.08,len*.82,8),stuntRailMat,side*(w*.48),.43,0,group);rail.rotation.x=-.22;
   }
   const rampSign=billboard('KICKER',data.color||0x42eaff);rampSign.scale.set(4.6,1.1,1);rampSign.position.set(0,2.7,-len*.62);group.add(rampSign);
  }
  root.add(group);stuntZones.push({group,data,nextTriggerAt:0});
 }
 const encounters=[];
 const jacketMat=new THREE.MeshLambertMaterial({color:0x9a6540});
 const skinMat=new THREE.MeshLambertMaterial({color:0x9c7658});
 const thiefMat=new THREE.MeshLambertMaterial({color:0x151b29});
 for(const data of config.encounters||[]){
  const group=new THREE.Group();
  if(data.type==='fake-workshop'){
   add(new THREE.BoxGeometry(8.5,3.8,5.8),new THREE.MeshLambertMaterial({color:0x253448}),0,1.9,0,group);
   add(new THREE.BoxGeometry(8.9,.35,6.2),roofMat,0,3.95,0,group);
   add(new THREE.BoxGeometry(4.2,2.6,.12),stuntRailMat,0,1.45,2.96,group);
   const shopSign=billboard('TUNING GARAGE',0xff526d);shopSign.scale.set(7.5,1.8,1);shopSign.position.set(0,3.25,3.05);group.add(shopSign);
   colliders.push({x:data.x,z:data.z,halfWidth:4.8,halfDepth:3.4});
  }else{
   const bodyMat=data.type==='scooter-thief'?thiefMat:jacketMat;
   add(new THREE.CapsuleGeometry(.3,.72,4,8),bodyMat,0,1.05,0,group);
   add(new THREE.SphereGeometry(.25,12,10),skinMat,0,1.78,0,group);
   if(data.type==='scooter-thief')add(new THREE.SphereGeometry(.28,12,8),thiefMat,0,1.88,-.04,group);
   for(const side of [-1,1]){
    const arm=add(new THREE.CylinderGeometry(.09,.11,.62,8),bodyMat,side*.37,1.15,0,group);arm.rotation.z=side*.35;
    const leg=add(new THREE.CylinderGeometry(.11,.12,.58,8),thiefMat,side*.16,.34,0,group);leg.rotation.z=side*.06;
   }
   const warning=billboard(data.type==='scooter-thief'?'DIEB!':'HEY!',data.type==='scooter-thief'?0xff526d:0xffd35b);
   warning.scale.set(3.2,.8,1);warning.position.set(0,2.55,0);group.add(warning);
  }
  group.position.set(data.x,0,data.z);root.add(group);encounters.push({group,data,nextTriggerAt:0});
 }
 for(const spot of config.hotspots||[]){
  const group=new THREE.Group();group.position.set(spot.x,.08,spot.z);group.userData={...spot};const color=new THREE.Color(spot.color);
  const ringMat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95});
  const ring=add(new THREE.TorusGeometry(3.35,.17,8,40),ringMat,0,0,0,group);ring.rotation.x=Math.PI/2;
  add(new THREE.CircleGeometry(2.9,28),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}),0,.025,0,group).rotation.x=-Math.PI/2;
  const beam=add(new THREE.CylinderGeometry(.08,.22,5.6,8,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}),0,2.9,0,group);
  const label=billboard(spot.type,spot.color);label.scale.set(4.6,1.15,1);label.position.y=5.1;group.add(label);
  // An emissive beacon keeps the hotspot readable without an expensive per-hotspot PointLight.
  const beacon=add(new THREE.SphereGeometry(.38,10,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.86}),0,2.2,0,group);
  root.add(group);hotspots.push({group,ring,beam,beacon,data:spot});
 }
 for(const data of config.explorationSites||[]){
  const group=new THREE.Group();group.position.set(data.x,.04,data.z);
  const color=new THREE.Color(data.color||0x43eaff);
  add(new THREE.CylinderGeometry(2.2,2.5,.18,16),new THREE.MeshLambertMaterial({color:0x1b2b3c}),0,.08,0,group);
  const ring=add(new THREE.TorusGeometry(2.0,.10,8,32),new THREE.MeshBasicMaterial({color}),0,.22,0,group);ring.rotation.x=Math.PI/2;
  const beacon=add(new THREE.CylinderGeometry(.12,.28,3.8,8,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.35,depthWrite:false}),0,2.1,0,group);
  const label=billboard('KARTIERUNG',data.color||0x43eaff);label.scale.set(4.2,1.0,1);label.position.y=4.5;group.add(label);
  root.add(group);explorationSites.push({group,ring,beacon,data});
 }
 for(const data of config.chargeStations||[]){
  const group=new THREE.Group();group.position.set(data.x,.02,data.z);
  add(new THREE.BoxGeometry(3.2,.22,2.2),new THREE.MeshLambertMaterial({color:0x263c50}),0,.12,0,group);
  add(new THREE.BoxGeometry(.72,2.3,.55),new THREE.MeshLambertMaterial({color:0x344c61}),0,1.25,0,group);
  add(new THREE.BoxGeometry(.82,.18,.65),new THREE.MeshBasicMaterial({color:0x40f0b5}),0,2.42,0,group);
  const cable=add(new THREE.TorusGeometry(.45,.055,7,18),new THREE.MeshBasicMaterial({color:0x5eeeff}),.54,.9,.42,group);cable.rotation.y=Math.PI/2;
  const ring=add(new THREE.TorusGeometry(2.25,.09,8,32),new THREE.MeshBasicMaterial({color:0x40f0b5,transparent:true,opacity:.55}),0,.24,0,group);ring.rotation.x=Math.PI/2;
  const label=billboard('E-CHARGE',0x40f0b5);label.scale.set(4.4,1.0,1);label.position.y=3.35;group.add(label);
  root.add(group);chargingStations.push({group,ring,data});
 }
 return {group:root,hotspots,colliders,stuntZones,encounters,explorationSites,chargingStations,garageAccesses,questGivers,questItems,venues:commercialVenues,buildingCount:buildings.length,staticBatchCount:25};
}
