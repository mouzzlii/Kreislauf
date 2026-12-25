/** Camera policy, deliberately separate from vehicle physics and collision geometry.
 * Auto follow owns optical orientation only. A held drive gesture retains its
 * world reference so the optical camera can never rotate its own steering input.
 */
import {angleDiff,clamp} from './real-linz-core.mjs';
import {neutralPitch,limitViewPitch} from './real-linz-view.mjs';
export const DEFAULT_CAMERA_MODE='adaptive';
export const validCameraMode=v=>v==='adaptive'||v==='manual';
export const LOOK_OVERRIDE_SECONDS=1.35;
const smooth=(a,b,k,dt)=>a+(b-a)*(-Math.expm1(-k*dt));
export function createAdaptiveCamera(){return {driveBasis:null,manualHold:0,speedMix:0,turnRate:0,lastBody:null,following:false}}
export function resetAdaptiveCamera(s){Object.assign(s,createAdaptiveCamera())}
export function lockDriveReference(s,cameraYaw,inputMagnitude) {
 if(inputMagnitude<1e-5){s.driveBasis=null;return cameraYaw}
 if(s.driveBasis===null)s.driveBasis=cameraYaw;
 return s.driveBasis;
}
export function manualCameraDelta(s,pose,bodyHeading,view,yaw=0,pitch=0){
 s.manualHold=LOOK_OVERRIDE_SECONDS;s.following=false;
 // Intentional user look, unlike auto follow, updates the active drive frame.
 if(s.driveBasis!==null)s.driveBasis=angleDiff(s.driveBasis+yaw,0);
 const cameraHeading=angleDiff(pose.cameraHeading+yaw,0);
 return{cameraHeading,lookYaw:angleDiff(cameraHeading,bodyHeading),lookPitch:limitViewPitch(pose.lookPitch+pitch,view)};
}
export function stepAdaptiveCamera(s,pose,{bodyHeading,speed,mode,view,dt,manualActive=false,yaw=0,pitch=0}){
 dt=clamp(Number.isFinite(dt)?dt:0,0,.1);
 const speedAbs=Math.abs(speed),moving=speedAbs>.55;
 s.speedMix=smooth(s.speedMix,mode==='adaptive'?clamp(speedAbs/9.72,0,1):0,3.8,dt);
 const angular=s.lastBody===null||dt<=0?0:clamp(angleDiff(bodyHeading,s.lastBody)/dt,-3,3);
 s.lastBody=bodyHeading;s.turnRate=smooth(s.turnRate,moving?angular:0,7,dt);
 if(manualActive||Math.abs(yaw)+Math.abs(pitch)>1e-7)return manualCameraDelta(s,pose,bodyHeading,view,yaw,pitch);
 if(moving)s.manualHold=Math.max(0,s.manualHold-dt);
 // At rest never turn or pitch the user's optical view, even after long pauses.
 s.following=mode==='adaptive'&&moving&&s.manualHold<=0;
 if(!s.following)return{...pose,lookYaw:angleDiff(pose.cameraHeading,bodyHeading)};
 const target=angleDiff(bodyHeading+(speed<-.55?Math.PI:0)+clamp(s.turnRate*.13,-.30,.30),0);
 const error=angleDiff(target,pose.cameraHeading);
 const maxRate=1.75+0.65*s.speedMix;
 const step=clamp(error*(-Math.expm1(-(4+1.6*s.speedMix)*dt)),-maxRate*dt,maxRate*dt);
 const cameraHeading=angleDiff(pose.cameraHeading+step,0);
 const targetPitch=neutralPitch(view)-s.speedMix*(view==='first'?.07:.025);
 const lookPitch=limitViewPitch(smooth(pose.lookPitch,targetPitch,2.1,dt),view);
 return{cameraHeading,lookYaw:angleDiff(cameraHeading,bodyHeading),lookPitch};
}
export function adaptiveLens(s,view,baseFov){
 return {fov:Math.min(view==='first'?96:76,baseFov+s.speedMix*(view==='first'?7:9)),chaseDistance:8.7+s.speedMix*1.1,lookAhead:7+s.speedMix*3.5};
}
