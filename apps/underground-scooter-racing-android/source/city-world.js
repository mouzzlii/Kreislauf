// License-clean procedural neon city. Edit world.json to change districts and event hotspots.
export function buildCityWorld(THREE,config){
 const root=new THREE.Group();root.name='Neonstadt_Open_World';
 const bounds=config.bounds||132,spacing=config.roadSpacing||60,width=config.roadWidth||14,length=bounds*2+30;
 const colliders=[],hotspots=[],dummy=new THREE.Object3D();
 const add=(geometry,material,x,y,z,parent=root)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh};
 const groundMat=new THREE.MeshStandardMaterial({color:0x0b1521,roughness:1});
 const roadMat=new THREE.MeshStandardMaterial({color:0x151d2b,roughness:.92,metalness:.04});
 const walkMat=new THREE.MeshStandardMaterial({color:0x3c4657,roughness:.85});
 const curbMat=new THREE.MeshStandardMaterial({color:0x94a4b7,emissive:0x172b3b,emissiveIntensity:.3});
 const lineMat=new THREE.MeshStandardMaterial({color:0x8bc4d5,emissive:0x236277,emissiveIntensity:.8});
 add(new THREE.PlaneGeometry(length,length),groundMat,0,-.16,0).rotation.x=-Math.PI/2;
 const roads=new THREE.Group();roads.name='Road_Network';root.add(roads);
 for(let n=-2;n<=2;n++){
  const p=n*spacing;
  add(new THREE.BoxGeometry(width,.08,length),roadMat,p,-.04,0,roads);
  add(new THREE.BoxGeometry(length,.08,width),roadMat,0,-.04,p,roads);
  for(const s of [-1,1]){
   add(new THREE.BoxGeometry(2.6,.18,length),walkMat,p+s*(width/2+1.3),-.01,0,roads);
   add(new THREE.BoxGeometry(.16,.22,length),curbMat,p+s*(width/2+2.55),.02,0,roads);
   add(new THREE.BoxGeometry(length,.18,2.6),walkMat,0,-.01,p+s*(width/2+1.3),roads);
   add(new THREE.BoxGeometry(length,.22,.16),curbMat,0,.02,p+s*(width/2+2.55),roads);
  }
 }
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
 for(let i=0;i<buildings.length;i++){const b=buildings[i];add(new THREE.BoxGeometry(b.width+.4,.28,b.depth+.4),roofMat,b.x,b.height+.12,b.z);
  if(i%4===0){const color=i%2?0xff47bb:0x43e8ff;const m=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.8});add(new THREE.BoxGeometry(2.8,.18,.25),m,b.x,b.height+.42,b.z)}
 }
 const billboard=(label,color)=>{
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');
  ctx.fillStyle='rgba(4,10,24,.9)';ctx.fillRect(6,8,500,112);const hex='#'+color.toString(16).padStart(6,'0');
  ctx.strokeStyle=hex;ctx.lineWidth=7;ctx.strokeRect(10,12,492,104);ctx.font='900 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor=hex;ctx.shadowBlur=22;ctx.fillStyle='#fff';ctx.fillText(label,256,64,465);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
 };
 const signs=['NACHTMARKT','PFAND 24/7','TUNING GARAGE','NEON CITY','OPEN ALL NIGHT'];
 for(let i=0;i<signs.length;i++){const b=buildings[(i*9+4)%buildings.length],sign=billboard(signs[i],[0x42eaff,0xff48bc,0xffd35b,0x8b7bff,0x55ffb1][i]);sign.scale.set(8,2,1);sign.position.set(b.x,b.height*.66,b.z+b.depth/2+.4);root.add(sign)}
 const steel=new THREE.MeshStandardMaterial({color:0x61758b,metalness:.62,roughness:.34});
 const lampGlow=new THREE.MeshStandardMaterial({color:0xa6f1ff,emissive:0x45dfff,emissiveIntensity:1.9});
 const binMat=new THREE.MeshStandardMaterial({color:0x247e69,roughness:.65});
 for(let road=-2;road<=2;road++)for(const side of [-1,1])for(let offset=-1;offset<=1;offset++){
  const z=road*spacing+offset*18,x=road*spacing+side*(width/2+4.4),pole=new THREE.Group();
  add(new THREE.CylinderGeometry(.075,.12,5.5,9),steel,0,2.75,0,pole);
  add(new THREE.BoxGeometry(.12,.12,1.4),steel,0,5.35,-.55,pole);
  add(new THREE.BoxGeometry(.55,.14,.7),lampGlow,0,5.25,-1.15,pole);
  pole.position.set(x,0,z);root.add(pole);
  if(offset!==0){const bin=new THREE.Group();add(new THREE.BoxGeometry(.72,.92,.66),binMat,0,.48,0,bin);add(new THREE.BoxGeometry(.78,.12,.72),steel,0,.98,0,bin);bin.position.set(road*spacing+side*(width/2+3.3),0,z+7);root.add(bin)}
 }
 const stuntZones=[];
 const stuntConcrete=new THREE.MeshStandardMaterial({color:0x384353,roughness:.88,metalness:.08});
 const stuntRampMat=new THREE.MeshStandardMaterial({color:0x28394d,roughness:.58,metalness:.22});
 const stuntGlowMat=new THREE.MeshStandardMaterial({color:0x56eaff,emissive:0x1bcbff,emissiveIntensity:1.7,metalness:.28,roughness:.32});
 const stuntRailMat=new THREE.MeshStandardMaterial({color:0xc3d2df,metalness:.82,roughness:.24});
 for(const data of config.stuntAreas||[]){
  const group=new THREE.Group();group.position.set(data.x,.02,data.z);
  if(data.type==='skatepark'){
   const w=data.width||12,d=data.depth||12;
   add(new THREE.BoxGeometry(w,.24,d),stuntConcrete,0,-.08,0,group);
   add(new THREE.BoxGeometry(w-.5,.06,d-.5),new THREE.MeshStandardMaterial({color:0x222e3d,roughness:.96}),0,.055,0,group);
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
 const jacketMat=new THREE.MeshStandardMaterial({color:0x9a6540,roughness:.88});
 const skinMat=new THREE.MeshStandardMaterial({color:0x9c7658,roughness:.85});
 const thiefMat=new THREE.MeshStandardMaterial({color:0x151b29,roughness:.9});
 for(const data of config.encounters||[]){
  const group=new THREE.Group();
  if(data.type==='fake-workshop'){
   add(new THREE.BoxGeometry(8.5,3.8,5.8),new THREE.MeshStandardMaterial({color:0x253448,roughness:.82,metalness:.12}),0,1.9,0,group);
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
  const ringMat=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:2,metalness:.35,roughness:.32,transparent:true,opacity:.95});
  const ring=add(new THREE.TorusGeometry(3.35,.17,10,48),ringMat,0,0,0,group);ring.rotation.x=Math.PI/2;
  const inner=add(new THREE.CircleGeometry(2.9,32),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.13,side:THREE.DoubleSide}),0,.025,0,group);inner.rotation.x=-Math.PI/2;
  const beam=add(new THREE.CylinderGeometry(.08,.22,5.6,10,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.16,side:THREE.DoubleSide}),0,2.9,0,group);
  const label=billboard(spot.type,spot.color);label.scale.set(4.6,1.15,1);label.position.y=5.1;group.add(label);
  const beacon=new THREE.PointLight(color,2.2,15,2);beacon.position.y=2.2;group.add(beacon);
  root.add(group);hotspots.push({group,ring,beam,beacon,data:spot});
 }
 return {group:root,hotspots,colliders,stuntZones,encounters,buildingCount:buildings.length};
}
