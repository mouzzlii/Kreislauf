/** Camera collision uses the same horizontal building and source-photo silhouettes
 * as the rider. Tree trunks/fixtures do not mask a building check. All ramps and
 * camera heights remain governed by the existing terrain system. */
import {circleHitsPolygon} from './real-linz-free-drive.mjs';
export const CAMERA_RADIUS=.24;
const STEP=.14;
const isCameraBuilding=o=>(o.type==='building'||o.type==='building-photo')&&o.polygon;
function hitCandidates(candidates,x,z,r){
 for(const o of candidates){
  if(!isCameraBuilding(o))continue;
  const b=o.box;if(x+r<b.minX||x-r>b.maxX||z+r<b.minZ||z-r>b.maxZ)continue;
  if(circleHitsPolygon(x,z,r,o.polygon))return o;
 }
 return null;
}
export function cameraBuildingHit(world,x,z,r=CAMERA_RADIUS){
 if(!world?.solid||!Number.isFinite(x)||!Number.isFinite(z))return null;
 return hitCandidates(world.solid.candidates(x,z,r),x,z,r);
}
// A sweep is contained in the segment AABB expanded by the exact collision
// radius. Query the existing conservative spatial index once, filter only
// objects whose AABBs overlap that swept region, then keep the original narrow
// phase and all sample/refinement distances. No change to wall clearance.
function sweepCandidates(world,p,ux,uz,distance){
 if(!world?.solid)return [];
 const dx=ux*distance,dz=uz*distance,pad=CAMERA_RADIUS+1e-8;
 const minX=Math.min(p.x,p.x+dx)-pad,maxX=Math.max(p.x,p.x+dx)+pad,minZ=Math.min(p.z,p.z+dz)-pad,maxZ=Math.max(p.z,p.z+dz)+pad;
 const radius=Math.max(maxX-minX,maxZ-minZ)/2+1e-8;
 return [...world.solid.candidates((minX+maxX)/2,(minZ+maxZ)/2,radius)].filter(o=>isCameraBuilding(o)&&o.box.maxX>=minX&&o.box.minX<=maxX&&o.box.maxZ>=minZ&&o.box.minZ<=maxZ);
}
/** Return max unobstructed distance from rider to camera. Dense samples overlap
 * the radius, catching narrow walls rather than tunnelling across them. */
export function cameraClearDistance(world,p,ux,uz,distance){
 if(!(distance>0))return 0;
 const candidates=sweepCandidates(world,p,ux,uz,distance);if(!candidates.length)return distance;
 const n=Math.max(1,Math.ceil(distance/STEP));let last=0;
 for(let i=1;i<=n;i++){
  const d=distance*i/n;
  if(hitCandidates(candidates,p.x+ux*d,p.z+uz*d,CAMERA_RADIUS)){
   let lo=last,hi=d;
   for(let j=0;j<7;j++){
    const m=(lo+hi)/2;
    if(hitCandidates(candidates,p.x+ux*m,p.z+uz*m,CAMERA_RADIUS))hi=m;else lo=m;
   }
   return Math.max(0,lo-.05);
  }
  last=d;
 }
 return distance;
}
/** Choose a framed view at spawn/reset only, favor the requested landmark view
 * and keep the original steering heading. Interactive camera yaw remains free. */
export function cameraResetHeading(world,p,heading,distance){
 const clear=h=>cameraClearDistance(world,p,-Math.sin(h),-Math.cos(h),distance);
 const original=clear(heading);if(original>=Math.min(3.2,distance*.75))return heading;
 let best=heading,score=original;
 for(let i=1;i<=12;i++)for(const sign of [-1,1]){
  const offset=sign*i*Math.PI/12,h=heading+offset,d=clear(h);
  const s=d-.85*Math.abs(offset);if(s>score){best=h;score=s;}
 }
 return best;
}
export function cameraPositionSafe(world,p,x,z){
 if(cameraBuildingHit(world,x,z))return false;
 const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
 return d<.001||cameraClearDistance(world,p,dx/d,dz/d,d)>=d-.005;
}
