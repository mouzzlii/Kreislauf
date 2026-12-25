/** Visual-only timetable simulation on verified, ordered OSM line 2 relation paths.
 * No inferred connection: every successive coordinate is an exact route graph node.
 * The local terrain is flat; these are not operational LINZ AG schedules. */
const LENGTH=5.75,COUNT=7;
const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createRailRuns(data,graph){
 const runs=[];
 for(const r of data.tramRoutes||[]){if(![32253,1149418].includes(r.id))continue;
  const raw=r.continuousRuns?.[0]?.nodes;if(!raw||raw.length<10)continue;
  const nodes=raw.map(i=>graph.nodes[i]).filter(Boolean);if(nodes.length!==raw.length)continue;
  const pts=[nodes[0]],lengths=[0];for(let i=1;i<nodes.length;i++){const d=hypot(pts.at(-1),nodes[i]);if(d>.05){pts.push(nodes[i]);lengths.push(lengths.at(-1)+d)}}
  if(lengths.at(-1)>500)runs.push({id:r.id,from:r.from,to:r.to,pts,lengths,total:lengths.at(-1)})
 }
 return runs;
}
export function sampleRail(run,d){
 const total=run.total;d=Math.max(0,Math.min(total,d));
 let l=0,h=run.lengths.length-1;while(h-l>1){const m=(l+h)>>1;if(run.lengths[m]<=d)l=m;else h=m}
 const a=run.pts[l],b=run.pts[h],t=(d-run.lengths[l])/(run.lengths[h]-run.lengths[l]||1);
 return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
}
export function trainSections(run,d){
 if(d<COUNT*LENGTH*.5||d>run.total-COUNT*LENGTH*.5)return [];
 return Array.from({length:COUNT},(_,i)=>{const s=d+(i-3)*LENGTH,a=sampleRail(run,s-LENGTH*.43),b=sampleRail(run,s+LENGTH*.43),p=sampleRail(run,s);return {...p,heading:angle(a,b)}})
}
export function tramClearance(p,poses,margin=.75){
 for(const pose of poses){const dx=p.x-pose.x,dz=p.z-pose.z,c=Math.cos(pose.heading),s=Math.sin(pose.heading);
  const localX=dx*c-dz*s,localZ=dx*s+dz*c;if(Math.abs(localX)<1.17+margin&&Math.abs(localZ)<LENGTH/2+margin)return false;
 }
 return true;
}
export function createLinzTrams(THREE,scene,data,graph,{elevationAt=()=>0}={}){
 const runs=createRailRuns(data,graph),trains=[],geo=new Map(),mat=new Map();
 const material=color=>{if(!mat.has(color))mat.set(color,new THREE.MeshStandardMaterial({color,roughness:.5,metalness:.16}));return mat.get(color)};
 const geometry=(w,h,d)=>{const key=[w,h,d].join('/');if(!geo.has(key))geo.set(key,new THREE.BoxGeometry(w,h,d));return geo.get(key)};
 function part(group,w,h,d,x,y,z,color){const m=new THREE.Mesh(geometry(w,h,d),material(color));m.position.set(x,y,z);group.add(m)}
 function section(isCab,front){const group=new THREE.Group();part(group,2.24,2.84,5.55,0,1.52,0,0xe3e6e5);part(group,2.28,.97,5.25,0,2.08,0,0x243b45);part(group,2.29,.19,5.51,0,.92,0,0xe25023);part(group,1.85,.35,5.5,0,.32,0,0x4a4b4d);if(isCab){part(group,1.98,.73,.11,0,2.02,front*2.8,0x1d343c);part(group,1.4,.15,.13,0,2.65,front*2.83,0x313b3d);for(const x of [-.7,.7])part(group,.23,.17,.13,x,.72,front*2.83,0xfef1bd)}else{for(const x of [-1.14,1.14])part(group,.07,1.77,.15,x,1.47,.85,0xd1d2cb)}return group}
 for(const run of runs){const units=Math.max(2,Math.floor(run.total/3300));for(let i=0;i<units;i++){
  const group=new THREE.Group();for(let j=0;j<COUNT;j++)group.add(section(j===0||j===6,j===0?-1:1));group.visible=false;scene.add(group);trains.push({run,dist:(i+.45)*run.total/units,group,poses:[]})
 }}
 function update(dt,player){
  const nearby=[];for(const t of trains){
   let candidate=(t.dist+dt*9.5)%t.run.total, poses=trainSections(t.run,candidate);
   // Crossing priority: if any actual upcoming car footprint would overlap the current scooter,
   // hold Bim at previous position and allow the scooter to move out; vehicle yield isn't a timetable.
   if(poses.length&&!tramClearance(player,poses,.55)){candidate=t.dist;poses=trainSections(t.run,candidate)}
   t.dist=candidate;t.poses=poses;
   const near=poses.some(p=>hypot(p,player)<430);t.group.visible=near;
   if(near){for(let i=0;i<poses.length;i++){const p=poses[i],m=t.group.children[i];m.position.set(p.x,(elevationAt(p.x,p.z)??0)+.12,p.z);m.rotation.y=p.heading;nearby.push(p)}}
  }
  return nearby
 }
 return {runs,trains,update}
}
