// License-clean procedural neon city. Edit world.json to change districts and event hotspots.
export function buildCityWorld(THREE,config){
 const root=new THREE.Group();root.name='Neonstadt_Open_World';
 const bounds=config.bounds||132,spacing=config.roadSpacing||60,width=config.roadWidth||14,length=bounds*2+30;
 const colliders=[],hotspots=[],dummy=new THREE.Object3D();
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
 const roadMat=new THREE.MeshStandardMaterial({color:0x151d2b,roughness:.92,metalness:.04});
 const walkMat=new THREE.MeshStandardMaterial({color:0x3c4657,roughness:.85});
 const curbMat=new THREE.MeshStandardMaterial({color:0x94a4b7,emissive:0x172b3b,emissiveIntensity:.3});
 const lineMat=new THREE.MeshStandardMaterial({color:0x8bc4d5,emissive:0x236277,emissiveIntensity:.8});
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
 const buildingBatches=facadeMats.map(material=>{const batch=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,24);batch.count=0;return batch;});
 const windowGeo=new THREE.BoxGeometry(1.45,.95,.1),maxWindows=2400;
 const cool=new THREE.InstancedMesh(windowGeo,new THREE.MeshStandardMaterial({color:0x6deaff,emissive:0x25c9ff,emissiveIntensity:1.55,roughness:.35}),maxWindows);
 const warm=new THREE.InstancedMesh(windowGeo,new THREE.MeshStandardMaterial({color:0xffd08a,emissive:0xff8a37,emissiveIntensity:1.15,roughness:.4}),maxWindows);
 let coolCount=0,warmCount=0,index=0;const buildings=[];
 const windowAt=(isWarm,x,y,z,rotation)=>{
  dummy.position.set(x,y,z);dummy.rotation.set(0,rotation,0);dummy.scale.set(1,1,1);dummy.updateMatrix();
  if(isWarm){if(warmCount<maxWindows)warm.setMatrixAt(warmCount++,dummy.matrix)}
  else{if(coolCount<maxWindows)cool.setMatrixAt(coolCount++,dummy.matrix)}
 };
 for(let bx=-2;bx<=1;bx++)for(let bz=-2;bz<=1;bz++){
  const blockX=bx*spacing+spacing/2,blockZ=bz*spacing+spacing/2;
  for(const ox of [-13.5,13.5])for(const oz of [-13.5,13.5]){
   const w=13+(index*7)%4,d=13+(index*5)%4,h=10+(index*11)%25,x=blockX+ox,z=blockZ+oz,p=index%facadeMats.length;
   const body=dummy;body.position.set(x,h/2,z);body.rotation.set(0,0,0);body.scale.set(w,h,d);body.updateMatrix();
   const batch=buildingBatches[p],slot=batch.count;if(slot<24){batch.setMatrixAt(slot,body.matrix);batch.count=slot+1}
   buildings.push({x,z,width:w,depth:d,height:h});colliders.push({x,z,halfWidth:w/2+1.4,halfDepth:d/2+1.4});
   for(let floor=0;floor<Math.floor(h/3.2);floor++){const y=2.2+floor*3.1;if(y>h-1.6)continue;
    for(let col=0;col<Math.floor(w/3.1);col++){const wx=x-w/2+2+col*3,warmSide=(index+floor+col)%5===0;
     windowAt(warmSide,wx,y,z+d/2+.065,0);windowAt(!warmSide,wx,y,z-d/2-.065,Math.PI);
     if(col<Math.floor(d/3.2)){const wz=z-d/2+2+col*3;windowAt(!warmSide,x+w/2+.065,y,wz,Math.PI/2);windowAt(warmSide,x-w/2-.065,y,wz,-Math.PI/2)}
    }
   }
   index++;
  }
 }
 for(const batch of buildingBatches){batch.instanceMatrix.needsUpdate=true;root.add(batch)}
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
 const signs=['NACHTMARKT','PFAND 24/7','TUNING GARAGE','NEON CITY','OPEN ALL NIGHT'];
 for(let i=0;i<signs.length;i++){const b=buildings[(i*9+4)%buildings.length],sign=billboard(signs[i],[0x42eaff,0xff48bc,0xffd35b,0x8b7bff,0x55ffb1][i]);sign.scale.set(8,2,1);sign.position.set(b.x,b.height*.66,b.z+b.depth/2+.4);root.add(sign)}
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
 return {group:root,hotspots,colliders,traffic,updateTraffic,buildingCount:buildings.length};
}
