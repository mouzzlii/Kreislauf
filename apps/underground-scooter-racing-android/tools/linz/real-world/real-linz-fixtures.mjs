/**
 * Actual source positions, schematic 3D representations. The official tree registry
 * and independent ODbL fixture dataset must remain separate for redistribution.
 * No generated placements, ad campaigns, sign orientation or measured dimensions
 * may be inferred and passed off as measurements.
 */
import {CHUNK,clamp,projectSegment} from './real-linz-core.mjs';
const key=(x,z)=>Math.floor(x/CHUNK)+','+Math.floor(z/CHUNK);
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const positive=v=>finite(v)&&v>0;
const clampDim=(v,lo,hi)=>clamp(v,lo,hi);
const shapeKinds=new Set(['street-lamp','bench','bicycle-parking','bollard','advertising-board','advertising-column','advertising-billboard','advertising-other','clock','telephone','vending-machine','bicycle-repair-station','waste-basket','drinking-water','fountain','post-box','shelter','bus-stop','tram-stop','tourism-information','traffic-signal','traffic-sign']);
function atSourceShape(record){
 if(record.kind==='advertising-column')return 'column';
 if(record.kind==='advertising-other')return record.tags?.advertising==='totem'?'totem':'poster-box';
 if(record.kind==='advertising-board'||record.kind==='advertising-billboard')return 'board';
 return record.kind;
}
export function normalizeTree(row,columns,taxonomy){
 const raw=Array.isArray(row)?Object.fromEntries((columns||[]).map((field,i)=>[field,row[i]])):row||{};
 const x=raw.x,z=raw.z;
 if(!finite(x)||!finite(z))return null;
 const eligible=raw.renderEligible!==false&&raw.eligible!==false&&raw.renderable!==false;
 if(!eligible)return null;
 const tax=taxonomy?.[raw.taxonomy??raw.taxonomyIndex??raw.taxonomyIdx??raw.taxon??raw.tax];
 const type=raw.type??raw.typ??(Array.isArray(tax)?tax[0]:tax?.type);
 const genus=raw.genus??(Array.isArray(tax)?tax[0]:tax?.genus)??'';
 const rawHeight=raw.heightM??raw.height,rawCrown=raw.crownDiameterM??raw.crownM??raw.crown,rawCircum=raw.trunkCircumCm??raw.trunkCm??raw.circumferenceCm;
 const hValid=positive(rawHeight)&&rawHeight<=65,cValid=positive(rawCrown)&&rawCrown<=45,tValid=positive(rawCircum)&&rawCircum<=1500;
 if(!hValid&&!cValid)return null; // No invented entire tree geometry with zero known sizes.
 const height=hValid?rawHeight:clampDim(rawCrown*1.6,2.5,20);
 const crown=cValid?rawCrown:clampDim(height*.52,1.1,14);
 const radius=tValid?rawCircum/100/(2*Math.PI):clampDim(Math.min(height*.021,crown*.07),.035,.52);
 const conifer=String(type).toUpperCase()==='N'||/^(Abies|Cedrus|Chamaecyparis|Cryptomeria|Cupressus|Juniperus|Larix|Metasequoia|Picea|Pinus|Pseudotsuga|Sequoia|Taxodium|Taxus|Thuja|Tsuga)$/i.test(String(genus));
 const id=raw.sourceRow??raw.sourceId??raw.id??raw.treeId??raw.baumNr??x+','+z;
 return {x,z,id,type:conifer?'conifer':'deciduous',genus:String(genus),height,crown,radius,measured:{height:hValid,crown:cValid,trunk:tValid}};
}
function nearbyEdges(graph,x,z,margin){
 const hits=new Set();
 for(let i=Math.floor((x-margin)/CHUNK);i<=Math.floor((x+margin)/CHUNK);i++)for(let j=Math.floor((z-margin)/CHUNK);j<=Math.floor((z+margin)/CHUNK);j++)for(const e of graph.chunks.get(i+','+j)||[]){
  if(e.playable&&Math.min(e.a.x,e.b.x)<=x+margin&&Math.max(e.a.x,e.b.x)>=x-margin&&Math.min(e.a.z,e.b.z)<=z+margin&&Math.max(e.a.z,e.b.z)>=z-margin&&projectSegment(e,x,z).d<margin)hits.add(e.id);
 }
 return hits;
}
function pointInRing(x,z,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside}
 return inside;
}
// Fixed 32m broad phase of the existing render footprints. Keep the prior
// original 3x3 coarse-chunk eligibility rule (including its limitations),
// exact ring/hole test, and boundary comparisons. Only candidate lookup changes.
function makeFixtureFootprintLookup(index){
 if(!index)return ()=>false;
 const GRID=32,cells=new Map(),big=[];
 for(const [k,records] of index){const [ix,iz]=k.split(',').map(Number);
  for(const b of records){const outer=b.polygon?.[0];if(!outer?.length)continue;
   const box=[Infinity,Infinity,-Infinity,-Infinity];for(const [a,c] of outer){box[0]=Math.min(box[0],a);box[1]=Math.min(box[1],c);box[2]=Math.max(box[2],a);box[3]=Math.max(box[3],c)}
   const x0=Math.floor(box[0]/GRID),z0=Math.floor(box[1]/GRID),x1=Math.floor(box[2]/GRID),z1=Math.floor(box[3]/GRID),record={polygon:b.polygon,box,ix,iz};
   if(![x0,z0,x1,z1].every(Number.isFinite))continue;
   if((x1-x0+1)*(z1-z0+1)>240){big.push(record);continue;}
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x+','+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(record)}
  }
 }
 return (x,z)=>{const cx=Math.floor(x/CHUNK),cz=Math.floor(z/CHUNK);
  function inside(items){for(const b of items){if(Math.abs(b.ix-cx)>1||Math.abs(b.iz-cz)>1)continue;const box=b.box;if(x>=box[0]&&x<=box[2]&&z>=box[1]&&z<=box[3]&&pointInRing(x,z,b.polygon[0])&&!b.polygon.slice(1).some(h=>pointInRing(x,z,h)))return true}return false;}
  return inside(cells.get(Math.floor(x/GRID)+','+Math.floor(z/GRID))||[])||inside(big);
 };
}
function put(map,k,value){if(!map.has(k))map.set(k,[]);map.get(k).push(value)}
export function prepareRealFixtures(graph,treeSource,osmSource,buildingIndex,publicBoardsSource=null){
 const buildingAt=makeFixtureFootprintLookup(buildingIndex);
 const trees=new Map(),fixtures=new Map(),referencePoints=new Map(),stats={treeSource:treeSource?.trees?.length||0,treeRendered:0,treeUnusable:0,treeRoadOverlap:0,treeBuildingOverlap:0,treeHeightMeasured:0,treeCrownMeasured:0,treeTrunkMeasured:0,treeEstimatedParts:0,treeConifer:0,treeDeciduous:0,fixtureSource:osmSource?.points?.length||0,fixtureRendered:0,fixtureReferenceOnly:0,fixtureRoadOverlap:0,fixtureBuildingOverlap:0,fixtureUnknownType:0,fixtureDimensionsTagged:0,fixtureDirectionTagged:0,publicBoardSource:0,publicBoardRendered:0,publicBoardReferenceOnly:0,publicBoardDuplicateVisual:0,publicBoardOutsideBounds:0,countsByKind:{}};
 for(const row of treeSource?.trees||[]){
  const tree=normalizeTree(row,treeSource.columns,treeSource.taxonomy||treeSource.taxa||treeSource.taxonomies);
  if(!tree){stats.treeUnusable++;continue;}
  if(nearbyEdges(graph,tree.x,tree.z,tree.radius+.78).size){stats.treeRoadOverlap++;continue}
  if(buildingAt(tree.x,tree.z)){stats.treeBuildingOverlap++;continue}
  put(trees,key(tree.x,tree.z),tree);stats.treeRendered++;
  stats.treeHeightMeasured+=+tree.measured.height;stats.treeCrownMeasured+=+tree.measured.crown;stats.treeTrunkMeasured+=+tree.measured.trunk;stats.treeEstimatedParts+=+!tree.measured.height+ +!tree.measured.crown+ +!tree.measured.trunk;stats[tree.type==='conifer'?'treeConifer':'treeDeciduous']++;
 }
 for(const p of osmSource?.points||[]){
  if(!finite(p.x)||!finite(p.z))continue;
  const kind=atSourceShape(p),id=p.osmNodeId??p.id;
  const pos={...p,kind,id};
  const record=stats.countsByKind[p.kind]??={source:0,rendered:0,referenceOnly:0};record.source++;
  function ref(){put(referencePoints,key(p.x,p.z),pos);record.referenceOnly++;stats.fixtureReferenceOnly++}
  if(p.locationRole!=='mapped-standalone-node'){ref();continue}
  if(!shapeKinds.has(p.kind)){stats.fixtureUnknownType++;ref();continue}
  // Existing tram-stop source already has a 3D marker; do not duplicate it.
  if(p.kind==='tram-stop'&&graph.data?.tramStops?.some(s=>s.osmNodeId===id||s.osmId===id||s.nodeId===id||Math.hypot(s.x-p.x,s.z-p.z)<.4)){ref();continue}
  const width=positive(p.widthMeters)?clampDim(p.widthMeters,.15,18):null,height=positive(p.heightMeters)?clampDim(p.heightMeters,.15,25):null;
  const margin=(kind==='board'?Math.max(.7,(width||3)*.52):kind==='poster-box'||kind==='totem'?1:kind==='column'?1:kind==='shelter'?1.5:kind==='bench'?1.1:.7)+.75;
  if(nearbyEdges(graph,p.x,p.z,margin).size){stats.fixtureRoadOverlap++;ref();continue}
  if(buildingAt(p.x,p.z)){stats.fixtureBuildingOverlap++;ref();continue}
  const orientation=finite(p.bearingDegrees)?p.bearingDegrees:null;
  put(fixtures,key(p.x,p.z),{...pos,width,height,orientation});stats.fixtureRendered++;record.rendered++;
  stats.fixtureDimensionsTagged+=+!!(width||height);stats.fixtureDirectionTagged+=+(orientation!==null);
 }
 const boards=publicBoardsSource?.boards||publicBoardsSource?.points||publicBoardsSource?.features||[];
 stats.publicBoardSource=boards.length;
 for(const raw of boards){
  if(raw.insideGameBounds===false){stats.publicBoardOutsideBounds++;continue}
  const x=raw.x??raw.position?.[0]??raw.local?.x,z=raw.z??raw.position?.[1]??raw.local?.z;
  if(!finite(x)||!finite(z))continue;
  const id=raw.sourceId??raw.id??raw.objectId??x+','+z,p={...raw,x,z,id,kind:'public-noticeboard',locationRole:'mapped-standalone-node',width:null,height:null,orientation:null,officialBoard:true};
  const cx=Math.floor(x/CHUNK),cz=Math.floor(z/CHUNK),near=[];
  for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++)for(const f of fixtures.get(i+','+j)||[])if(['board','poster-box','totem','column'].includes(f.kind)&&Math.hypot(f.x-x,f.z-z)<1)near.push(f);
  if(near.length){stats.publicBoardDuplicateVisual++;put(referencePoints,key(x,z),p);stats.publicBoardReferenceOnly++;continue}
  if(nearbyEdges(graph,x,z,1.7).size||buildingAt(x,z)){put(referencePoints,key(x,z),p);stats.publicBoardReferenceOnly++;continue}
  put(fixtures,key(x,z),p);stats.publicBoardRendered++;
 }
 return {trees,fixtures,referencePoints,stats};
}
const hash=v=>{let h=2166136261;for(const c of String(v))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const leaf=[0x3e7236,0x487c3e,0x517942,0x396b38,0x618b48,0x44773b,0x4c8748,0x72974f];
const needles=[0x2d5942,0x315e45,0x3b6750,0x436e4c];
const bark=[0x705b46,0x5d4d3e,0xa0a092,0x746753,0x65594d];
const pale=0xa9b8b8,dark=0x465659,wood=0x835b40,red=0xb84439,white=0xe6e5d7,blue=0x345c82;
function makePrototype(THREE,kind){
 if(kind==='trunk')return new THREE.CylinderGeometry(.72,1,1,8);
 if(kind==='cylinder')return new THREE.CylinderGeometry(1,1,1,10);
 if(kind==='conifer')return new THREE.ConeGeometry(1,2,10,2);
 if(kind==='round')return new THREE.SphereGeometry(1,9,7);
 if(kind==='crown'){
  const geo=new THREE.SphereGeometry(1,10,7),p=geo.attributes.position;let maxR=0,maxY=0;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.09*Math.sin(x*11+y*8+z*13)+.05*Math.cos(x*21-z*12);const fy=y*(.95+.04*Math.sin(z*12))*r;p.setXYZ(i,x*r,fy,z*r);maxR=Math.max(maxR,Math.hypot(x*r,z*r));maxY=Math.max(maxY,Math.abs(fy))}
  for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)/maxR,p.getY(i)/maxY,p.getZ(i)/maxR);geo.computeVertexNormals();return geo;
 }
 if(kind==='disc')return new THREE.CylinderGeometry(1,1,1,12);
 if(kind==='octagon')return new THREE.CylinderGeometry(1,1,1,8);
 if(kind==='triangle')return new THREE.CylinderGeometry(1,1,1,3);
 if(kind==='leaf-card'||kind==='needle-card')return new THREE.PlaneGeometry(1,1); // pre-cropped, source-verified transparent branch cards
 return new THREE.BoxGeometry(1,1,1);
}
export function createFixtureRenderer(THREE,index,textures={}){
 const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.89,metalness:0.01});
 const prototypes=new Map(),materials=new Map(),crownMaps=[];
 function crownMaterial(texture){const map=texture.clone();map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(3.2,2.4);map.needsUpdate=true;crownMaps.push(map);const m=new THREE.MeshStandardMaterial({map,color:0xffffff,roughness:1,metalness:0});m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`vec4 leafSample=texture2D(map,vMapUv); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*leafSample.rgb*1.5,leafSample.a*.70);`)};m.customProgramCacheKey=()=> 'linz-real-foliage-core-v1';return m;}
 if(textures.broadleaf){const m=crownMaterial(textures.broadleaf);materials.set('crown',m);materials.set('round',m)}if(textures.conifer)materials.set('conifer',crownMaterial(textures.conifer));
 if(textures.bark)materials.set('trunk',new THREE.MeshStandardMaterial({map:textures.bark,color:0xffffff,roughness:.95,metalness:0}));
 if(textures.broadleaf)materials.set('leaf-card',new THREE.MeshStandardMaterial({map:textures.broadleaf,color:0xffffff,roughness:1,alphaTest:.49,transparent:false,side:THREE.DoubleSide}));
 if(textures.conifer)materials.set('needle-card',new THREE.MeshStandardMaterial({map:textures.conifer,color:0xffffff,roughness:1,alphaTest:.49,transparent:false,side:THREE.DoubleSide}));
 function prototype(kind){if(!prototypes.has(kind))prototypes.set(kind,makePrototype(THREE,kind));return prototypes.get(kind)}
 function renderChunk(group,k,detail='far',viewer=null){
  const byKind=new Map(),tmp=new THREE.Object3D();let baseY=0;
  const stored=index.trees.get(k)||[],nearTreeLimit=160;
  const [ix,iz]=k.split(',').map(Number),cx=viewer?.x??(ix+.5)*CHUNK,cz=viewer?.z??(iz+.5)*CHUNK;
  const detailed=detail==='near'?new Set(stored.length<=nearTreeLimit?stored:stored.slice().sort((a,b)=>Math.hypot(a.x-cx,a.z-cz)-Math.hypot(b.x-cx,b.z-cz)).slice(0,nearTreeLimit)):new Set();
  function part(geometry,color,x,y,z,sx,sy,sz,yaw=0,rx=0,rz=0){
   if(!byKind.has(geometry))byKind.set(geometry,[]);
   byKind.get(geometry).push({color,x,y:y+baseY,z,sx,sy,sz,yaw,rx,rz});
  }
  // Photo-derived, alpha-tested branch cards now occupy the actual measured crown shell,
  // not its hidden interior. Near LOD only; shape dimensions remain sourced and placement unchanged.
  for(const t of stored){baseY=textures.elevationAt?.(t.x,t.z)??0;
   const h=hash(t.id),rotation=(h%360)*Math.PI/180,isConifer=t.type==='conifer',height=t.height,crown=t.crown,r=t.radius;
   const fullDetail=detailed.has(t)&&(isConifer?!!textures.conifer:!!textures.broadleaf);
   const trunkH=height*(isConifer?.8:.63);part('trunk',textures.bark?0xc2b7a4:bark[h%bark.length],t.x,trunkH/2,t.z,r,trunkH,r,rotation);
   if(isConifer){
    const cHeight=height*.75;
    if(fullDetail){
     for(let level=0;level<3;level++){
      const levelY=height-cHeight*(.64-level*.23),levelR=crown*(.35-level*.085),tierH=cHeight*(.45-level*.07);
      part('conifer',needles[(h+level)%needles.length],t.x,levelY,t.z,levelR,tierH/2,levelR,rotation+level*.38);
      for(let j=0;j<7;j++){
       const a=rotation+j*Math.PI*2/7+level*.58,off=crown*(.40-level*.105),w=Math.min(crown*(.26-level*.04),1.85),ch=Math.min(cHeight*.24,1.60);
       part('needle-card',0xffffff,t.x+Math.sin(a)*off,levelY+cHeight*.01*Math.sin(j),t.z+Math.cos(a)*off,w,ch,1,a,.18*Math.cos(j+level),.20*Math.sin(j));
      }
     }
     part('conifer',needles[h%needles.length],t.x,height-cHeight*.23,t.z,crown*.12,cHeight*.23,crown*.12,rotation);
    }else part('conifer',needles[h%needles.length],t.x,height-cHeight/2,t.z,crown/2,cHeight/2,crown/2,rotation);
   }else{
    const cHeight=height*.60,centerY=height-cHeight*.5;
    if(fullDetail){
     part('crown',leaf[h%leaf.length],t.x,centerY,t.z,crown*.32,cHeight*.44,crown*.32,rotation);
     part('round',leaf[(h+2)%leaf.length],t.x,height-cHeight*.15,t.z,crown*.18,cHeight*.15,crown*.18,rotation+.8);
     for(let j=0;j<3;j++){
      const a=rotation+j*Math.PI*2/3,dx=Math.sin(a)*crown*.17,dz=Math.cos(a)*crown*.17;
      part('round',leaf[(h+j+1)%leaf.length],t.x+dx,centerY+cHeight*.04*Math.sin(j+rotation),t.z+dz,crown*.22,cHeight*.30,crown*.22,a);
      const branchDY=Math.max(.15,centerY-height*.44),branchL=Math.hypot(Math.hypot(dx,dz),branchDY),pitch=Math.atan2(Math.hypot(dx,dz),branchDY);
      part('trunk',textures.bark?0xc2b7a4:bark[h%bark.length],t.x+dx*.5,height*.44+branchDY*.5,t.z+dz*.5,Math.max(.018,r*.36),branchL,Math.max(.018,r*.36),a,pitch);
     }
     for(let j=0;j<28;j++){
      const a=rotation+j*2.399963229728653,dy=-.70+1.40*(j+.5)/28,off=crown*.465*Math.sqrt(1-dy*dy),w=Math.min(crown*.255,1.70),ch=Math.min(cHeight*.26,1.60);
      part('leaf-card',0xffffff,t.x+Math.sin(a)*off,centerY+dy*cHeight*.43,t.z+Math.cos(a)*off,w,ch,1,a,.45*Math.sin(j*3.1),.26*Math.cos(j*2.2));
     }
    }else{
     part('crown',leaf[h%leaf.length],t.x,centerY,t.z,crown*.50,cHeight*.50,crown*.50,rotation);
     const a=rotation+.8,offset=crown*.115;part('round',leaf[(h+2)%leaf.length],t.x+Math.sin(a)*offset,height-cHeight*.42,t.z+Math.cos(a)*offset,crown*.30,cHeight*.34,crown*.30,a);
    }
   }
  }
  for(const f of index.fixtures.get(k)||[]){baseY=textures.elevationAt?.(f.x,f.z)??0;
   const {x,z,kind,width,height,orientation}=f,yaw=orientation===null?0:Math.PI-orientation*Math.PI/180;
   const place=(geo,color,sx,sy,sz,h=0,dx=0,dz=0,rx=0)=>part(geo,color,x+dx*Math.cos(yaw)+dz*Math.sin(yaw),h,z-dx*Math.sin(yaw)+dz*Math.cos(yaw),sx,sy,sz,yaw,rx);
   if(kind==='street-lamp'){
    const h=clampDim(height||5.5,2.2,15);place('cylinder',dark,.07,h,.07,h/2);place('box',dark,.12,.1,.66,h-.12,0,.24);place('box',white,.27,.11,.48,h-.21,0,.52);
   }else if(kind==='board'){
    const w=clampDim(width||3,.5,16),h=clampDim(height||2,0.6,7),panelH=height?Math.max(.6,h*.64):1.6,baseH=Math.max(.65,h-panelH);place('box',0x6d7978,w,panelH,.12,baseH+panelH/2);place('box',0xb7bebb,w*.94,panelH*.88,.125,baseH+panelH/2);for(const off of [-w*.32,w*.32])place('cylinder',dark,.05,baseH,.05,baseH/2,off);
   }else if(kind==='public-noticeboard'){place('box',0x76807d,1.26,.9,.09,1.43);place('box',0xd1d2c7,1.15,.78,.095,1.43);for(const off of [-.47,.47])place('cylinder',dark,.04,.99,.04,.495,off);
   }else if(kind==='poster-box'||kind==='totem'){
    const w=clampDim(width||(kind==='totem'?.60:.80),.25,2.4),h=clampDim(height||(kind==='totem'?1.9:1.55),.45,4);place('box',dark,w,h,.14,h/2);place('box',0xb7bebb,w*.88,h*.86,.145,h/2);
   }else if(kind==='column'){
    const h=clampDim(height||2.8,1,6),w=clampDim(width||.75,.4,2.7);place('cylinder',0x9ca6a2,w/2,h,w/2,h/2);place('cylinder',dark,w*.54,.12,w*.54,h-.05);
   }else if(kind==='bench'){
    const w=clampDim(width||1.7,.75,4);place('box',wood,w,.10,.46,.49);place('box',wood,w,.42,.09,.75,0,-.20);for(const off of [-w*.32,w*.32]){place('box',dark,.10,.44,.28,.22,off);place('box',dark,.08,.54,.08,.54,off,-.2)}
   }else if(kind==='bollard'){
    const h=clampDim(height||.85,.35,1.5),w=clampDim(width||.12,.06,.5);place('cylinder',pale,w/2,h,w/2,h/2);place('cylinder',red,w*.51,.11,w*.51,h*.78);
   }else if(kind==='waste-basket'){
    const h=clampDim(height||.9,.45,1.5);place('cylinder',dark,.19,h*.75,.19,h*.52);place('cylinder',pale,.21,.08,.21,h*.9);
   }else if(kind==='bicycle-parking'){
    for(const dx of [-.35,.35]){place('cylinder',pale,.024,.75,.024,.38,dx,-.28);place('cylinder',pale,.024,.75,.024,.38,dx,.28);place('box',pale,.048,.045,.58,.75,dx)}
   }else if(kind==='traffic-sign'||kind==='tourism-information'){
    const h=clampDim(height||2.15,1,4.5),w=clampDim(width||.56,.25,1.6);place('cylinder',pale,.035,h,.035,h/2);
    // No fabricated regulatory content from unexplained OSM codes; neutral sign-shaped face.
    const tag=String(f.tags?.traffic_sign||'');
    if(tag==='AT:52.2'){place('disc',red,w*.5,.055,w*.5,h,0,0,Math.PI/2);place('box',white,w*.78,w*.14,.06,h,0,.026);}
    else if(tag==='stop'){place('octagon',red,w*.5,.055,w*.5,h,0,0,Math.PI/2);}
    else place('box',kind==='tourism-information'?blue:pale,w,w*.72,.055,h);
   }else if(kind==='traffic-signal'){
    const h=clampDim(height||3.2,1.8,6);place('cylinder',dark,.06,h,.06,h/2);place('box',0x242e2f,.34,.78,.28,h+.22); // neutral, not a simulated signal phase
   }else if(kind==='bus-stop'||kind==='tram-stop'){
    const h=clampDim(height||2.35,1.4,4);place('cylinder',pale,.045,h,.045,h/2);place('box',0xe8a04a,.62,.34,.065,h);
   }else if(kind==='shelter'){
    const w=clampDim(width||2.1,1,5),h=clampDim(height||2.2,1.5,3.8);place('box',dark,w,.12,1.0,h);for(const dx of [-w*.47,w*.47])place('cylinder',dark,.045,h,.045,h/2,dx,-.38);place('box',0x91a7ac,w,h*.65,.05,h*.5,0,-.45);
   }else if(kind==='clock'){
    place('cylinder',dark,.045,2.4,.045,1.2);place('box',pale,.48,.48,.1,2.4); // neutral clock face: time not sourced
   }else if(kind==='telephone'||kind==='vending-machine'){
    const h=clampDim(height||1.7,.8,2.8);place('box',dark,.62,h,.44,h/2);place('box',0xa2b4b1,.51,h*.47,.45,h*.68);
   }else if(kind==='bicycle-repair-station'){
    place('cylinder',pale,.10,1.1,.10,.55);place('box',dark,.55,.09,.18,1.1);
   }else if(kind==='post-box'){
    place('box',0xa6934a,.39,.62,.27,.68);place('cylinder',dark,.07,.45,.07,.225);
   }else if(kind==='drinking-water'||kind==='fountain'){
    place('cylinder',0x6d929b,.31,.16,.31,.08);place('cylinder',pale,.09,.92,.09,.46);place('box',pale,.19,.09,.17,.9,0,.08);
   }
  }
  let instances=0;for(const [kind,parts] of byKind){
   if(!parts.length)continue;
   const mesh=new THREE.InstancedMesh(prototype(kind).clone(),materials.get(kind)||mat,parts.length);
   for(let i=0;i<parts.length;i++){const p=parts[i];tmp.position.set(p.x,p.y,p.z);tmp.rotation.set(p.rx,p.yaw,p.rz,'YXZ');tmp.scale.set(p.sx,p.sy,p.sz);tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,new THREE.Color(p.color))}
   mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.userData.actualFixture=true;mesh.userData.fixtureKind=kind;mesh.receiveShadow=detail==='near';mesh.castShadow=detail==='near'&&['trunk','crown','round','conifer'].includes(kind);group.add(mesh);instances+=parts.length;
  }
  return instances;
 }
 return {renderChunk,dispose(){for(const g of prototypes.values())g.dispose();mat.dispose();for(const m of new Set(materials.values()))m.dispose();for(const t of crownMaps)t.dispose()}};
}
