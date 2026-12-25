/** Intuitive camera-relative 360-degree scooter control for a two-thumb mobile HUD.
 * Left/right is screen space, independent of vehicle facing. Positive yaw faces +Z.
 * The scooter turns toward the intended direction, never follows the GPS graph.
 * Movement is swept against the same physical source geometry as classic control.
 */
import {angleDiff,clamp} from './real-linz-core.mjs';
import {PLAYER_RADIUS} from './real-linz-free-drive.mjs';
export const DIRECTION_LIMITS=Object.freeze({
 maxSpeed:9.72, // 35 km/h in exploratory city mode, separate from classic racing controls
 acceleration:13.0,
 braking:34.0,
 neutralBrake:42.0,
 turnRateIdle:10.0,
 turnRateFast:6.2,
 responseExponent:1.35,
 stickDeadzone:.075,
 lookDeadzone:.08,
 maxStep:.14
});
/** Circular dead zone, magnitude-preserving direction and gradual fine control. */
export function normalizedStick(rawX,rawY,deadzone=DIRECTION_LIMITS.stickDeadzone){
 if(!Number.isFinite(rawX)||!Number.isFinite(rawY))return{x:0,y:0,magnitude:0};
 const length=Math.hypot(rawX,rawY);
 if(length<=deadzone)return{x:0,y:0,magnitude:0};
 const m=clamp((length-deadzone)/(1-deadzone),0,1);
 return{x:rawX/length*m,y:rawY/length*m,magnitude:m};
}
export function cameraRelativeIntent(x,y,cameraYaw){
 const length=Math.hypot(x,y);
 if(!(length>1e-5)||!Number.isFinite(cameraYaw))return null;
 const magnitude=Math.min(1,length),f=-y/length,r=x/length;
 const s=Math.sin(cameraYaw),c=Math.cos(cameraYaw);
 // Camera looks along (sin,cos), so its screen right is (-cos,sin).
 const vx=s*f-c*r,vz=c*f+s*r;
 return{heading:Math.atan2(vx,vz),magnitude,targetSpeed:DIRECTION_LIMITS.maxSpeed*magnitude**DIRECTION_LIMITS.responseExponent,x:vx,z:vz};
}
const approach=(a,b,d)=>a<b?Math.min(b,a+d):Math.max(b,a-d);
export function advanceDirectionalRide(ride,world,input,cameraYaw,dt,extraCollision=null){
 if(!(dt>0)||!Number.isFinite(dt))return ride;
 dt=Math.min(.10,dt);
 const intent=cameraRelativeIntent(Number(input?.x)||0,Number(input?.y)||0,cameraYaw),P=DIRECTION_LIMITS;
 // Throttle is the radial stick extent, not the vertical component. Every
 // direction therefore has the same maximum speed and a useful fine range.
 ride.desiredHeading=intent?.heading??null;ride.inputMagnitude=intent?.magnitude??0;
 ride.targetSpeed=intent?.targetSpeed??0;ride.reverseHold=0;ride.reverse=false;
 ride.collision=null;ride.speed=Math.max(0,ride.speed||0);
 const steps=Math.max(1,Math.ceil(dt/.0125),Math.ceil(Math.max(P.maxSpeed,ride.speed)*dt/P.maxStep)),sub=dt/steps;
 ride.totalSteps+=steps;
 for(let i=0;i<steps;i++){
  if(intent){
   const initialError=angleDiff(intent.heading,ride.heading),turnRate=P.turnRateIdle+(P.turnRateFast-P.turnRateIdle)*clamp(ride.speed/P.maxSpeed,0,1);
   ride.heading=angleDiff(ride.heading+clamp(initialError,-turnRate*sub,turnRate*sub),0);
   const err=Math.abs(angleDiff(intent.heading,ride.heading));
   // Do not accelerate while pointing far away from the stick direction.
   // Slow sharp reversals rather than skidding into an unwanted old direction.
   const alignment=Math.max(0,Math.cos(err)),target=intent.targetSpeed*alignment**3;
   ride.speed=approach(ride.speed,target,(ride.speed<target?P.acceleration:P.braking)*sub);
   if(err>Math.PI*.50)ride.speed=0;
   ride.steering=clamp(initialError/(Math.PI/2),-1,1);
  }else{
   ride.speed=approach(ride.speed,0,P.neutralBrake*sub);ride.steering=0;
  }
  if(ride.speed<1e-4){ride.speed=0;continue}
  const x=ride.position.x+Math.sin(ride.heading)*ride.speed*sub,z=ride.position.z+Math.cos(ride.heading)*ride.speed*sub;
  const hit=world.collision(x,z,PLAYER_RADIUS)||(extraCollision?.(x,z,PLAYER_RADIUS)||null);
  if(hit){ride.collision=hit;ride.speed=0;break}
  ride.distance+=Math.hypot(x-ride.position.x,z-ride.position.z);ride.position.x=x;ride.position.z=z;
 }
 if(ride.goal&&Math.hypot(ride.position.x-ride.goal.x,ride.position.z-ride.goal.z)<11)ride.completed=true;
 return ride;
}
