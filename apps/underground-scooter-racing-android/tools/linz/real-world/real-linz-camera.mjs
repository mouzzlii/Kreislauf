/** Camera collision uses the same horizontal building and source-photo silhouettes
 * as the rider. Tree trunks/fixtures do not mask a building check. All ramps and
 * camera heights remain governed by the existing terrain system. */
import {circleHitsPolygon} from './real-linz-free-drive.mjs';
export const CAMERA_RADIUS=.24;
const STEP=.14;
export function cameraBuildingHit(world,x,z,r=CAMERA_RADIUS){
 if(!world?.solid||!Number.isFinite(x)||!Number.isFinite(z))return null;
 for(const o of world.solid.candidates(x,z,r)){
  if((o.type!=='building'&&o.type!=='building-photo')||!o.polygon)continue;
  const b=o.box;if(x+r<b.minX||x-r>b.maxX||z+r<b.minZ||z-r>b.maxZ)continue;
  if(circleHitsPolygon(x,z,r,o.polygon))return o;
 }
 return null;
}
/** Return max unobstructed distance from rider to camera. Dense samples overlap
 * the radius, catching narrow walls rather than tunnelling across them. */
export function cameraClearDistance(world,p,ux,uz,distance){
 if(!(distance>0))return 0;
 const n=Math.max(1,Math.ceil(distance/STEP));let last=0;
 for(let i=1;i<=n;i++){
  const d=distance*i/n;
  if(cameraBuildingHit(world,p.x+ux*d,p.z+uz*d)){
   let lo=last,hi=d;
   for(let j=0;j<7;j++){
    const m=(lo+hi)/2;
    if(cameraBuildingHit(world,p.x+ux*m,p.z+uz*m))hi=m;else lo=m;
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
