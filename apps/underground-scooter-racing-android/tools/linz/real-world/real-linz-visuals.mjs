// Visual-only improvements. Actual orthophotos and building/route/fixture coordinates stay unchanged.
// Generic CC0 sky/grass/plaster surfaces are NOT original Linz sky or individual facade photography.
export const VISUAL_LIMITS=Object.freeze({shadowHalfExtent:55,shadowMapSize:1024,shadowUpdateMetres:6,highDetailNearChunks:0,groundY:-.22,overviewY:-.12,tileY:-.055});
export const skySource='Poly Haven Kloppenheim 03 (Pure Sky) · CC0, generic photographed sky';

// Real georeferenced orthophoto remains the primary ground color. Generic, real scanned surface
// texture adds only small-scale shading detail at low altitude, not invented land-cover geometry.
export function createAerialMaterial(THREE,map,detail,mineralDetail=detail){
 const mat=new THREE.MeshLambertMaterial({map,color:0xffffff,side:THREE.FrontSide});
 if(detail){
  mat.onBeforeCompile=shader=>{
   shader.uniforms.groundDetailMap={value:detail};
   shader.uniforms.groundMineralMap={value:mineralDetail||detail};
   // Means measured in linear sRGB luminance from the actual embedded JPEG source bytes.
   shader.uniforms.groundMineralMean={value:(!mineralDetail||mineralDetail===detail) ? .242 : .083};
   shader.vertexShader='varying vec2 vGroundWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGroundWorld=(modelMatrix * vec4(transformed,1.0)).xz;');
   shader.fragmentShader='uniform sampler2D groundDetailMap;\nuniform sampler2D groundMineralMap;\nuniform float groundMineralMean;\nvarying vec2 vGroundWorld;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 grassSample=texture2D(groundDetailMap,vGroundWorld/1.30).rgb;
    vec3 mineralSample=texture2D(groundMineralMap,vGroundWorld/2.08).rgb;
    float grassGrain=dot(grassSample,vec3(.2126,.7152,.0722));
    float mineralGrain=dot(mineralSample,vec3(.2126,.7152,.0722));
    float nearDetail=1.0-smoothstep(24.0,75.0,length(vGroundWorld-cameraPosition.xz));
    float greenness=smoothstep(-.008,.045,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
    // High-frequency detail only; low-frequency color/geometry stays the official aerial photo.
    float grassMod=clamp(grassGrain/.242,.66,1.40);
    float mineralMod=clamp(mineralGrain/groundMineralMean,.62,1.42);
    diffuseColor.rgb*=mix(1.0,mix(mineralMod,grassMod,greenness),nearDetail*mix(.78,.82,greenness));`);
  };mat.customProgramCacheKey=()=> 'linz-aerial-surface-detail-v4-normalized';
 }
 return mat;
}

// Intentionally schematic windows only for non-phototextured building shells. No claim these are
// measured openings, real businesses or exact individual facades. Geometry/footprints untouched.
// Actual photo-textured buildings do not use this shader.
export function createSchematicFacadeMaterial(THREE,map,normalMap,{windows=true}={}){
 const mat=new THREE.MeshStandardMaterial({map:map||null,normalMap:normalMap||null,color:0xffffff,vertexColors:true,roughness:.88,metalness:0,side:THREE.DoubleSide});
 if(normalMap)mat.normalScale.set(.27,.27);
 if(windows&&map){
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 cell=fract(vMapUv);
    vec2 p=abs(cell-vec2(.5,.46));
    float frameMask=(1.0-smoothstep(.262,.275,p.x))*(1.0-smoothstep(.286,.297,p.y));
    float paneMask=(1.0-smoothstep(.218,.23,p.x))*(1.0-smoothstep(.244,.255,p.y));
    vec2 cellId=floor(vMapUv);
    float variation=fract(sin(dot(cellId,vec2(12.9898,78.233)))*43758.5453);
    float enabled=smoothstep(.09,.13,variation);
    frameMask*=enabled;paneMask*=enabled;
    float mullion=(1.0-smoothstep(.013,.025,p.x))+(1.0-smoothstep(.011,.022,abs(cell.y-.49)));
    vec3 glass=mix(vec3(.045,.065,.082),vec3(.18,.24,.28),smoothstep(.17,.69,cell.y));
    glass*=mix(.72,1.18,variation);
    glass=mix(glass,vec3(.32,.33,.31),min(mullion,1.0)*.82);
    vec3 frameColor=mix(diffuseColor.rgb,vec3(.28,.29,.28),.60);
    diffuseColor.rgb=mix(diffuseColor.rgb,frameColor,frameMask);
    diffuseColor.rgb=mix(diffuseColor.rgb,glass,paneMask);
    float sill=(1.0-smoothstep(.010,.022,abs(cell.y-.155)))*(1.0-smoothstep(.28,.30,p.x))*enabled;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.62,sill*.65);
   `);
  };mat.customProgramCacheKey=()=> 'linz-generic-architectural-shell-v1';
 }
 return mat;
}

// Soft near-player shadows; the single map is refreshed only when the scooter moves far enough.
// Makes geometry sit on the ground without a full city-wide every-frame shadow pass.
export function setupDaylight(THREE,scene,renderer){
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.21;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 scene.add(new THREE.HemisphereLight(0xe4edf7,0xb0a99b,2.1));
 const sun=new THREE.DirectionalLight(0xfff6e8,1.95);scene.add(sun,sun.target);sun.position.set(-80,120,-100);sun.castShadow=true;
 const h=VISUAL_LIMITS.shadowHalfExtent,cam=sun.shadow.camera;cam.left=-h;cam.right=h;cam.top=h;cam.bottom=-h;cam.near=.5;cam.far=240;cam.updateProjectionMatrix();
 sun.shadow.mapSize.set(VISUAL_LIMITS.shadowMapSize,VISUAL_LIMITS.shadowMapSize);sun.shadow.bias=-.0002;sun.shadow.normalBias=.035;sun.shadow.radius=1.1;
 let lastX=Infinity,lastZ=Infinity,lastY=Infinity;
 function update(x,z,force=false,y=0){
  if(!Number.isFinite(y))y=0;
  if(!force&&Math.hypot(x-lastX,z-lastZ,y-lastY)<VISUAL_LIMITS.shadowUpdateMetres)return false;
  lastX=x;lastZ=z;lastY=y;sun.position.set(x-80,y+120,z-100);sun.target.position.set(x,y,z);renderer.shadowMap.needsUpdate=true;return true;
 }
 return {sun,update};
}
