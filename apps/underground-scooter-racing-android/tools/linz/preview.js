import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const data=JSON.parse(document.getElementById('mesh').textContent);
const canvas=document.getElementById('view'),scene=new THREE.Scene();scene.background=new THREE.Color(0xaabfcf);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
const camera=new THREE.PerspectiveCamera(55,1,.1,1000),controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.maxDistance=700;controls.minDistance=15;
scene.add(new THREE.HemisphereLight(0xd8e8ff,0x64615b,2.1));const sun=new THREE.DirectionalLight(0xffe6c6,2.2);sun.position.set(80,130,-60);scene.add(sun);
const model=new THREE.Group(),colors={RoofSurface:0x866b60,WallSurface:0xe1dfd5,GroundSurface:0x9a9d92,other:0xaca9a3};
let triangles=0;for(const [name,b] of Object.entries(data.groups)){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3));geometry.setIndex(b.indices);geometry.computeVertexNormals();model.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:colors[name]??0xaaaaaa,roughness:.88,flatShading:true,side:THREE.DoubleSide})));triangles+=b.indices.length/3;}
scene.add(model);const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());const extent=Math.max(size.x,size.z),ground=new THREE.Mesh(new THREE.PlaneGeometry(extent*1.6,extent*1.6),new THREE.MeshStandardMaterial({color:0x8e9b86,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(center.x,-.15,center.z);scene.add(ground);
const groundData=document.getElementById('orthophoto')?.textContent.trim();
if(groundData){
 // The mosaic footprint is from the exact GeoTIFF crop in EPSG:31255; north maps to -Z.
 const photo=new THREE.Mesh(new THREE.PlaneGeometry(273.8,279.8),new THREE.MeshBasicMaterial({color:0xffffff}));
 photo.rotation.x=-Math.PI/2;photo.position.set(53.981,-.12,-9.649);photo.visible=false;scene.add(photo);
 new THREE.TextureLoader().load(groundData,texture=>{texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());photo.material.map=texture;photo.material.needsUpdate=true;photo.visible=true;window.__LINZ_REAL_GEOMETRY__.orthophotoLoaded=true;},undefined,()=>{document.getElementById('status').textContent='Amtliches Luftbild konnte nicht geladen werden.';});
}
function overview(){controls.target.set(center.x,5,center.z);camera.position.set(center.x+extent*.52,extent*.50,center.z+extent*.58);controls.update();}
function top(){controls.target.set(center.x,0,center.z);camera.position.set(center.x,extent*1.2,center.z+.01);controls.update();}
function street(){controls.target.set(center.x,5,center.z);camera.position.set(center.x+extent*.46,extent*.22,center.z+extent*.46);controls.update();}
document.getElementById('overview').onclick=overview;document.getElementById('top').onclick=top;document.getElementById('street').onclick=street;
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}window.addEventListener('resize',resize);overview();resize();renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera);});
window.__LINZ_REAL_GEOMETRY__={triangles,groups:model.children.length,rendererMode:'WebGL',sourceSha:data.sourceSha256};document.getElementById('status').textContent=`${triangles.toLocaleString('de-AT')} echte Modell-Dreiecke · ${model.children.length} Materialgruppen`;
