/** View policy and camera geometry share the game's metre scale. First person is
 * an eye-height view of the existing world and original scooter, not a flat
 * screenshot overlay. No per-frame steering mutations or road snapping. */
import {cameraClearDistance,cameraPositionSafe} from './real-linz-camera.mjs';
import {angleDiff,clamp} from './real-linz-core.mjs';

export const DEFAULT_VIEW_MODE='first';
export const DEFAULT_HUD_MODE='compact';
export const EYE_HEIGHT=1.69;
export const EYE_FORWARD=-.08;
export const validViewMode=v=>v==='first'||v==='third';
export const validHudMode=v=>v==='compact'||v==='full';
export const neutralPitch=view=>view==='first'?.10:.19;
export const pitchLimits=view=>view==='first'?[-.70,1.05]:[.04,1.05];
export function limitViewPitch(pitch,view){
  const [lo,hi]=pitchLimits(view);
  return clamp(pitch,lo,hi);
}
// Target a comfortable 92° horizontal FOV in landscape. In portrait use a bounded
// vertical angle (up to 91°), which avoids fisheye lens distortion near screen edges.
export function viewFov(view,aspect){
  if(view!=='first')return 63;
  const h=92*Math.PI/180;
  const vf=2*Math.atan(Math.tan(h/2)/Math.max(.35,aspect))*180/Math.PI;
  return clamp(vf,57,91);
}
// Direction mode's world yaw never springs back or follows the steering heading.
// Classic mode preserves the previously established rider-relative orbit.
export function rotateView({cameraHeading,lookYaw,lookPitch},bodyHeading,driveMode,view,{yaw=0,pitch=0,dt=.016}={}){
  lookPitch=limitViewPitch(lookPitch+pitch,view);
  if(driveMode==='direction'){
    cameraHeading=angleDiff(cameraHeading+yaw,0);
    lookYaw=angleDiff(cameraHeading,bodyHeading);
  }else{
    lookYaw=angleDiff(lookYaw+yaw,0);
    cameraHeading=angleDiff(cameraHeading+angleDiff(bodyHeading+lookYaw,cameraHeading)*Math.min(1,dt*4),0);
  }
  return {cameraHeading,lookYaw,lookPitch};
}
// Only a very small physically based head offset from the swept collision body.
// Terrain-relative height is computed at the optical position rather than at an
// unrelated camera/road node. Buildings can force the offset back to body center.
export function firstEye(world,elevation,p,bodyHeading,bodyGround){
  const dx=Math.sin(bodyHeading)*EYE_FORWARD,dz=Math.cos(bodyHeading)*EYE_FORWARD,d=Math.hypot(dx,dz);
  const allow=d?cameraClearDistance(world,p,dx/d,dz/d,d):0;
  const fraction=d?allow/d:0;
  const x=p.x+dx*fraction,z=p.z+dz*fraction;
  const gy=elevation.at(x,z);
  return {x,z,y:Math.max(Number.isFinite(gy)?gy:bodyGround,bodyGround)+EYE_HEIGHT};
}
export function cameraLookDirection(yaw,pitch){
  const cp=Math.cos(pitch);return {x:Math.sin(yaw)*cp,y:-Math.sin(pitch),z:Math.cos(yaw)*cp};
}
export function firstPersonPose(camera,world,elevation,p,bodyHeading,bodyGround,cameraHeading,lookPitch){
  const eye=firstEye(world,elevation,p,bodyHeading,bodyGround),dir=cameraLookDirection(cameraHeading,lookPitch);
  camera.position.set(eye.x,eye.y,eye.z);
  camera.lookAt(eye.x+dir.x*20,eye.y+dir.y*20,eye.z+dir.z*20);
  return eye;
}
export function chasePose(THREE,camera,world,elevation,p,gy,cameraHeading,lookPitch,lookYaw,dt,snapCamera=false,lens={}){
 const chaseDistance=lens.chaseDistance??8.7,lookAhead=lens.lookAhead??7;
 const sin=Math.sin(cameraHeading),cos=Math.cos(cameraHeading),preferredDistance=chaseDistance*Math.cos(lookPitch);
 const distance=cameraClearDistance(world,p,-sin,-cos,preferredDistance);
 const tx=p.x-sin*distance,tz=p.z-cos*distance;
 const targetY=Math.max(gy+1.5+chaseDistance*Math.sin(lookPitch)*Math.max(.15,distance/preferredDistance),(elevation.at(tx,tz)??gy)+1.5);
 const target=new THREE.Vector3(tx,targetY,tz);
 if(snapCamera||!cameraPositionSafe(world,p,camera.position.x,camera.position.z))camera.position.copy(target);
 else{
   const smooth=camera.position.clone().lerp(target,Math.min(1,dt*7));
   if(cameraPositionSafe(world,p,smooth.x,smooth.z))camera.position.copy(smooth);else camera.position.copy(target);
 }
 camera.lookAt(p.x+sin*(Math.abs(lookYaw)>.1?1.2:lookAhead),gy+1.25,p.z+cos*(Math.abs(lookYaw)>.1?1.2:lookAhead));
}
