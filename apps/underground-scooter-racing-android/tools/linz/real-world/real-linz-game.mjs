import * as THREE from 'three';
import {buildGraph,routeThrough,routeBetween,resolveAnchor,nearestNode,projectSegment,createRide,tickRide,reverseRide,positionRide,angleDiff,CHUNK,clamp} from './real-linz-core.mjs';
import {createSponsorTourViewer} from './sponsor-tour-viewer.mjs';
import {createLinzTrams,tramClearance} from './real-linz-tram.mjs';
import {activeSponsorPlacements,createSponsorBillboards,createSponsorInfoPanel,EMPTY_SPONSOR_MANIFEST} from './sponsor-placements.mjs';
const $=id=>document.getElementById(id);
const input={left:false,right:false,throttle:false,brake:false};let graph,route,ride,scene,renderer,camera,rider,sponsorManifest=EMPTY_SPONSOR_MANIFEST,sponsorSlots=[],sponsorBoardCount=0,sponsorPanelId=null,ready=false,active=false,mapFull=false,buildingData;
const chunks=new Map(),buildingIndex=new Map(),tramStopIndex=new Map(),routeEdges=new Set();let buildingCount=0,omittedBuildings=0;
const goalNames=['solarCity','Ebelsberg','Kleinmünchen','Hauptplatz','Urfahr'];let anchors=[],routeTotal=0,frame=0,last=0,initialRoute=null,lastRerouteEdge=-1,waterData=null,waterPolygonCount=0,tramSystem=null,tramWarning=false;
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
function mesh(arr,mat){if(!arr.length)return null;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));geo.computeVertexNormals();return new THREE.Mesh(geo,mat)}
function pointInRing(x,z,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,zi]=ring[i],[xj,zj]=ring[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside}
 return inside;
}
function segmentsIntersect(a,b,c,d){
 const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
 const p=cross(a,b,c),q=cross(a,b,d),r=cross(c,d,a),s=cross(c,d,b);
 if(Math.max(a[0],b[0])+.001<Math.min(c[0],d[0])||Math.max(c[0],d[0])+.001<Math.min(a[0],b[0])||Math.max(a[1],b[1])+.001<Math.min(c[1],d[1])||Math.max(c[1],d[1])+.001<Math.min(a[1],b[1]))return false;
 return p*q<=0&&r*s<=0;
}
function buildingIndexPrepare(){
 for(const chunk of Array.isArray(buildingData)?buildingData:buildingData?.chunks||[]){
  if(chunk.kind!=='visual-building-lod1-footprint-extrusion'||!Array.isArray(chunk.buildings))continue;
  for(const b of chunk.buildings){
   const height=clamp(Number(b.roofY)-Number(b.groundY),2,90);if(!Number.isFinite(height))continue;
   for(const polygon of b.footprints||[]){
    const ring=polygon[0];if(!ring||ring.length<3||!ring.every(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])))continue;
    const minX=Math.min(...ring.map(p=>p[0])),maxX=Math.max(...ring.map(p=>p[0])),minZ=Math.min(...ring.map(p=>p[1])),maxZ=Math.max(...ring.map(p=>p[1]));
    const es=new Set();for(let x=Math.floor((minX-1)/CHUNK);x<=Math.floor((maxX+1)/CHUNK);x++)for(let z=Math.floor((minZ-1)/CHUNK);z<=Math.floor((maxZ+1)/CHUNK);z++)for(const e of graph.chunks.get(x+','+z)||[])if(e.playable&&Math.max(e.a.x,e.b.x)>=minX-1&&Math.min(e.a.x,e.b.x)<=maxX+1&&Math.max(e.a.z,e.b.z)>=minZ-1&&Math.min(e.a.z,e.b.z)<=maxZ+1)es.add(e);
    let collision=false;
    for(const e of es){if(pointInRing(e.a.x,e.a.z,ring)||pointInRing(e.b.x,e.b.z,ring)){collision=true;break}for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];if(projectSegment(e,a[0],a[1]).d<.75||segmentsIntersect(a,b,[e.a.x,e.a.z],[e.b.x,e.b.z])){collision=true;break}}if(collision)break}
    if(collision){omittedBuildings++;continue}
    const k=key((minX+maxX)/2,(minZ+maxZ)/2);if(!buildingIndex.has(k))buildingIndex.set(k,[]);buildingIndex.get(k).push({polygon,height});buildingCount++;
   }
  }
 }
 if(buildingCount){const box=$('attrib');box.append(' · Gebäude: ');const a=document.createElement('a');a.href='https://www.linz.at/stadtentwicklung/linz3d.php';a.target='_blank';a.rel='noopener noreferrer';a.textContent='Stadt Linz, 3d.linz.at';box.append(a,' (');const license=document.createElement('a');license.href='https://creativecommons.org/licenses/by/4.0/';license.target='_blank';license.rel='noopener noreferrer';license.textContent='CC BY 4.0';box.append(license,') · einzelne Kacheln');}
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
 const coords=[],normals=[];for(const {polygon,height} of buildingIndex.get(k)||[]){
  try{const first=polygon[0],shape=new THREE.Shape(first.map(p=>new THREE.Vector2(p[0],-p[1])));
   for(const hole of polygon.slice(1))if(hole.length>2)shape.holes.push(new THREE.Path(hole.map(p=>new THREE.Vector2(p[0],-p[1]))));
   const geo=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1});geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,n=geo.attributes.normal;for(let i=0;i<pos.count;i++){coords.push(pos.getX(i),pos.getY(i),pos.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i))}geo.dispose();
  }catch{ /* invalid source polygon omitted; no placeholder */ }
 }
 if(coords.length){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));group.add(new THREE.Mesh(geo,colorMat(0xb7b9b1)))}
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
 for(const [name,color] of Object.entries({border:0x9ca5a1,road:0x404a50,path:0xb6b0a1,rails:0xe9e5d7,center:0xc9c9b0,guide:0x3ce2c4,bridge:0xbbc5c6})){const m=mesh(arrays[name],colorMat(color));if(m)group.add(m)}
 buildBuildings(group,k);drawTramStops(group,k);scene.add(group);return group;
}
function streamChunks(x,z){
 const cx=Math.floor(x/CHUNK),cz=Math.floor(z/CHUNK),needed=new Set();
 for(let i=cx-2;i<=cx+2;i++)for(let j=cz-2;j<=cz+2;j++){const k=i+','+j;if(graph.chunks.has(k)||buildingIndex.has(k)||tramStopIndex.has(k))needed.add(k)}
 for(const k of needed)if(!chunks.has(k))chunks.set(k,createChunk(k));
 for(const [k,g] of chunks){if(needed.has(k))continue;scene.remove(g);for(const child of g.children)child.geometry.dispose();chunks.delete(k)}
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
 let es;if(mapFull&&mapCache&&mapCacheRoute===route){ctx.drawImage(mapCache,0,0);es=[]}else if(mapFull)es=graph.drawable;else{const set=new Set();for(let x=Math.floor((p.x-size/2)/CHUNK);x<=Math.floor((p.x+size/2)/CHUNK);x++)for(let z=Math.floor((p.z-size/2)/CHUNK);z<=Math.floor((p.z+size/2)/CHUNK);z++)for(const e of graph.chunks.get(x+','+z)||[])set.add(e);es=[...set]}
 for(const kind of ['road','tram','route']){ctx.beginPath();for(const e of es){if(kind==='route'&&!routeEdges.has(e.id)||kind==='tram'&&!e.tram||kind==='road'&&e.tram)continue;const a=to(e.a.x,e.a.z),b=to(e.b.x,e.b.z);ctx.moveTo(...a);ctx.lineTo(...b)}ctx.strokeStyle=kind==='road'?'#55757b':kind==='tram'?'#dca895':'#42e4c4';ctx.lineWidth=kind==='route'?2.8:kind==='tram'?1:1.4;ctx.stroke()}
 if(mapFull&&es.length){mapCache=document.createElement('canvas');mapCache.width=W;mapCache.height=H;mapCache.getContext('2d').drawImage(c,0,0);mapCacheRoute=route;}
 const [px,pz]=to(p.x,p.z);ctx.save();ctx.translate(px,pz);ctx.rotate(-ride.heading);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(-5,-5);ctx.lineTo(5,-5);ctx.closePath();ctx.fill();ctx.restore();
 ctx.fillStyle='#d5f3ed';ctx.font='bold 11px system-ui';ctx.fillText('N ↑',6,12);
 if(mapFull){ctx.fillStyle='#d5f3ed';ctx.font='bold 9px system-ui';for(let i=0;i<anchors.length;i++){const n=graph.nodes[anchors[i]],p=to(n.x,n.z);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(...p,2.5,0,Math.PI*2);ctx.fill();ctx.fillText(goalNames[i],p[0]+4,p[1])}}
}
function updateSponsorPanel(){
 const p=ride.position,near=sponsorSlots.find(s=>s.kind==='sponsor'&&Math.hypot(s.x-p.x,s.z-p.z)<15),id=near?.id||null;
 if(id===sponsorPanelId)return;sponsorPanelId=id;const host=$('sponsorInfo');host.replaceChildren();host.hidden=!id;
 if(!id)return;const panel=createSponsorInfoPanel(sponsorManifest,id,{bounds:graph.bounds,openExternal:url=>window.open(url,'_blank','noopener,noreferrer'),showTour:scenes=>{const running=active;release();active=false;const viewer=createSponsorTourViewer(THREE,scenes,{onClose:()=>{active=running;last=0;window.focus()}});if(!viewer)active=running;}});
 if(panel)host.append(panel);else host.hidden=true;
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
 $('toast').classList.toggle('show',ride.completed);if(ride.completed)$('toast').textContent='URFAHR ERREICHT ✓';
 if(frame%5===0){mapDraw();updateSponsorPanel();}
}
let cameraHeading=0;function render(dt){
 const p=ride.position;streamChunks(p.x,p.z);
 rider.position.set(p.x,.08,p.z);rider.rotation.y=ride.heading;
 cameraHeading+=angleDiff(ride.heading,cameraHeading)*Math.min(1,dt*4);
 const sin=Math.sin(cameraHeading),cos=Math.cos(cameraHeading),target=new THREE.Vector3(p.x-sin*8,5.1,p.z-cos*8);
 camera.position.lerp(target,Math.min(1,dt*7));camera.lookAt(p.x+sin*8,1.3,p.z+cos*8);
 renderer.render(scene,camera);
}
function loop(t){requestAnimationFrame(loop);const dt=last?Math.min(.1,(t-last)/1000):.016;last=t;if(!active)return;
 const poses=tramSystem?.update(dt,ride.position)||[];
 const probe={x:ride.position.x+Math.sin(ride.heading)*Math.max(1,ride.speed*dt+1),z:ride.position.z+Math.cos(ride.heading)*Math.max(1,ride.speed*dt+1)};
 tramWarning=!tramClearance(probe,poses,.8)&&tramClearance(ride.position,poses,.35);
 if(tramWarning){ride.speed=0}else tickRide(graph,ride,{steer:(input.right?1:0)-(input.left?1:0),throttle:+input.throttle,brake:+input.brake},dt);
 updateRouteAfterDeviation();render(dt);if(frame++%3===0)updateHUD();
}
function setRoute(next){
 route=next;routeEdges.clear();for(const e of route.edges)routeEdges.add(e.id);
 for(const [k,g] of chunks){scene.remove(g);for(const child of g.children)child.geometry.dispose()}chunks.clear();
}
function updateRouteAfterDeviation(){
 if(ride.completed||ride.route.edges[ride.routeIndex]===ride.edge&&ride.route.nodes[ride.routeIndex]===ride.from||lastRerouteEdge===ride.edge.id)return;
 lastRerouteEdge=ride.edge.id;
 const onward=routeBetween(graph,ride.to,anchors.at(-1));if(!onward)return;
 const newRoute={nodes:[ride.from,...onward.nodes],edges:[ride.edge,...onward.edges],distance:ride.edge.length+onward.distance};
 setRoute(newRoute);ride.route=newRoute;ride.routeIndex=0;
}
function reset(){if(initialRoute&&route!==initialRoute)setRoute(initialRoute);lastRerouteEdge=-1;ride=createRide(graph,anchors[0],route);cameraHeading=ride.heading;camera.position.set(ride.position.x-Math.sin(cameraHeading)*8,5.1,ride.position.z-Math.cos(cameraHeading)*8);$('toast').classList.remove('show');updateHUD();render(.016);}
function release(){for(const k of Object.keys(input))input[k]=false;for(const btn of document.querySelectorAll('.drive.active'))btn.classList.remove('active')}
function bind(){
 const keymap={arrowup:'throttle',w:'throttle',arrowdown:'brake',s:'brake',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
 window.addEventListener('keydown',e=>{const k=keymap[e.key.toLowerCase()];if(k&&active){input[k]=true;$('tip').textContent='';e.preventDefault()}});window.addEventListener('keyup',e=>{const k=keymap[e.key.toLowerCase()];if(k)input[k]=false});
 window.addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});window.addEventListener('pagehide',release);
 for(const btn of document.querySelectorAll('.drive')){const k=btn.dataset.key;btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);input[k]=true;$('tip').textContent='';btn.classList.add('active')});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,()=>{input[k]=false;btn.classList.remove('active')})}
 $('restart').onclick=()=>{release();reset()};$('assist').onclick=()=>{ride.assist=!ride.assist;updateHUD()};$('reverse').onclick=()=>{if(!reverseRide(graph,ride)){$('tip').textContent='Zum Wenden anhalten – nur auf Wegen ohne Einbahnregelung.';setTimeout(()=>$('tip').textContent='',3500)}};
 $('mapToggle').onclick=()=>{mapFull=!mapFull;mapDraw();updateHUD()};$('exit').onclick=()=>{release();if(parent!==window){parent.postMessage({type:'usr-real-linz-exit'},'*');active=false}else{active=false;$('loading').style.display='grid';$('loadText').textContent='Fahrt pausiert.'}};
 $('launch').onclick=()=>{if(!ready)return;active=true;$('loading').style.display='none';window.focus();if(renderer.domElement)renderer.domElement.focus();};
 window.addEventListener('message',e=>{if(e.source!==parent)return;if(e.data?.type==='usr-linz-pause'){release();active=false}if(e.data?.type==='usr-linz-resume'&&ready){active=true;window.focus()}});
}
function start(){
 try{
 const data=JSON.parse($('data').textContent);graph=buildGraph(data);buildingData=JSON.parse($('buildings').textContent||'null');sponsorManifest=JSON.parse($('sponsors').textContent||'null')||EMPTY_SPONSOR_MANIFEST;waterData=JSON.parse($('water').textContent||'null');
 anchors=goalNames.map(name=>resolveAnchor(data,graph,name));
 if(anchors[0]<0||anchors.at(-1)<0)throw Error('Die verifizierten Start-/Zielknoten fehlen.');
 const valid=anchors.filter(i=>i>=0);route=routeThrough(graph,valid);
 if(!route||route.edges.length<2)throw Error('Keine durchgehende befahrbare Verbindung von solarCity bis Urfahr gefunden.');
 initialRoute=route;routeTotal=route.distance;for(const e of route.edges)routeEdges.add(e.id);buildingIndexPrepare();prepareTramStops(data);
 initScene();bind();reset();ready=true;window.__LINZ_READY__={nodes:graph.nodes.length,segments:graph.edges.length,routeKm:route.distance/1000,anchors:valid.length,drawables:graph.drawable.length,tramStops:[...tramStopIndex.values()].reduce((s,a)=>s+a.length,0),buildings:buildingCount,omittedBuildings,waterPolygons:waterPolygonCount,tramRuns:tramSystem?.runs.length||0,tramUnits:tramSystem?.trains.length||0,sponsorBoards:sponsorBoardCount,renderer:renderer.info.render};
 $('loadText').textContent='Echte Linzer Wege und Bim-Gleise · '+(route.distance/1000).toFixed(1)+' km zusammenhängende Route. Streckendemo mit geführter Straßenfahrt und freien Abbiegemöglichkeiten an Kreuzungen; Gelände noch flach, echte Gebäudedaten nur in einzelnen Kacheln, kein Fotorealismus.';
 $('launch').hidden=false;requestAnimationFrame(loop);
 }catch(e){window.__LINZ_ERROR__=String(e?.stack||e);$('loadText').textContent='Stadtstrecke konnte nicht geladen werden: '+e.message;console.error(e)}
}
start();
