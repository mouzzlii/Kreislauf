// Local, offline equirectangular panorama viewer for explicitly approved partner scenes.
// This consumes the active campaign projection from sponsor-placements.mjs, never a remote URL.
const SAFE_ID=/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
const MAX_SCENE_BYTES=512*1024;
const PITCH_LIMIT=85;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const normalizeYaw=yaw=>((yaw+180)%360+360)%360-180;
export const normalizePanoramaAngle = (yaw,pitch)=>({yaw:normalizeYaw(Number.isFinite(yaw)?yaw:0),pitch:clamp(Number.isFinite(pitch)?pitch:0,-PITCH_LIMIT,PITCH_LIMIT)});
export function movePanorama(state,deltaYaw,deltaPitch){
  return normalizePanoramaAngle(state.yaw+(Number.isFinite(deltaYaw)?deltaYaw:0),state.pitch+(Number.isFinite(deltaPitch)?deltaPitch:0));
}
export function panoramaDirection(yaw,pitch){
  const a=normalizePanoramaAngle(yaw,pitch),rad=Math.PI/180,cp=Math.cos(a.pitch*rad);
  return {x:Math.sin(a.yaw*rad)*cp,y:Math.sin(a.pitch*rad),z:-Math.cos(a.yaw*rad)*cp};
}
function validImageUri(uri){
  if(typeof uri!=='string') return false;
  const prefix=/^data:(image\/(?:png|jpeg|webp));base64,/.exec(uri);if(!prefix)return false;
  const encoded=uri.slice(prefix[0].length);
  if(encoded.length===0||encoded.length>Math.ceil(MAX_SCENE_BYTES/3)*4||encoded.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))return false;
  let raw;try{raw=atob(encoded)}catch{return false}
  if(raw.length>MAX_SCENE_BYTES)return false;
  if(prefix[1]==='image/png')return raw.startsWith('\x89PNG\r\n\x1a\n');
  if(prefix[1]==='image/jpeg')return raw.startsWith('\xff\xd8\xff');
  return raw.startsWith('RIFF')&&raw.slice(8,12)==='WEBP';
}
export function validateTourScenes(scenes){
  if(!Array.isArray(scenes)||scenes.length<1||scenes.length>3)return false;
  const ids=new Set();
  for(const s of scenes){
    if(!s||typeof s.id!=='string'||!SAFE_ID.test(s.id)||ids.has(s.id)||typeof s.title!=='string'||s.title.trim()!==s.title||s.title.length<1||s.title.length>80||/[\x00-\x1f\x7f]/.test(s.title)||s.type!=='equirectangular-360'||!validImageUri(s.imageDataUri))return false;
    ids.add(s.id);
  }
  return true;
}
export function validPanoramaDimensions(image){
  const w=image?.naturalWidth||image?.width,h=image?.naturalHeight||image?.height,res=w/h;
  return Number.isInteger(w)&&Number.isInteger(h)&&w>=32&&h>=16&&w<=4096&&h<=2048&&w*h<=8388608&&res>=1.9&&res<=2.1;
}
const css=(n,style)=>Object.assign(n.style,style);
const make=(doc,tag,text)=>{const n=doc.createElement(tag);if(text)n.textContent=text;return n};

// Construct only in direct response to the approved tour button (no automatic tour popups).
// Optional dependency injection supports Node tests; default is actual WebGLRenderer and local TextureLoader.
export function createSponsorTourViewer(THREE, scenes, { onClose, mount=globalThis.document?.body, createRenderer, loadTexture, ResizeObserverClass=globalThis.ResizeObserver }={}){
  if(!validateTourScenes(scenes)||!mount)return null;
  const doc=mount.ownerDocument||globalThis.document, win=doc.defaultView||globalThis;
  if(!doc?.createElement)return null;
  // Copy validated primitive scene data so later external manifest mutation cannot inject a remote URL.
  const data=scenes.map(({id,title,type,imageDataUri})=>Object.freeze({id,title,type,imageDataUri}));
  let closed=false,status='loading',index=0,angles={yaw:0,pitch:0},token=0,currentTexture=null,pendingTexture=null,drag=null,observer=null,renderer=null,scene=null,camera=null,geometry=null,material=null;
  const released=new WeakSet();
  const disposeTexture=t=>{if(t&&typeof t.dispose==='function'&&!released.has(t)){released.add(t);t.dispose()}};
  const before=doc.activeElement;
  const root=make(doc,'section');root.className='linz-sponsor-tour';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Virtuelle Ladentour, 360 Grad');root.tabIndex=0;
  css(root,{position:'fixed',inset:'0',zIndex:'100000',background:'#0b141a',color:'#f4fbfc',display:'flex',flexDirection:'column',font:'600 14px system-ui,sans-serif',overflow:'hidden',outline:'none',overscrollBehavior:'contain',paddingTop:'env(safe-area-inset-top)',paddingBottom:'env(safe-area-inset-bottom)'});
  const bar=make(doc,'header');css(bar,{display:'flex',alignItems:'center',gap:'8px',padding:'8px',background:'#12252a',minHeight:'48px'});
  const title=make(doc,'strong');title.style.flex='1';title.style.overflowWrap='anywhere';bar.append(title);
  const controls=make(doc,'div');css(controls,{display:'flex',flexWrap:'wrap',justifyContent:'center',gap:'8px',padding:'8px',background:'#12252a'});
  const button=(label,action)=>{const b=make(doc,'button',label);b.type='button';css(b,{font:'600 14px system-ui,sans-serif',color:'#fff',background:'#24474c',border:'1px solid #78c6c6',borderRadius:'8px',minHeight:'44px',minWidth:'44px',padding:'6px 12px'});b.addEventListener('click',action);return b};
  let close, setScene, render;
  const exit=button('Schließen ✕',()=>close());exit.setAttribute('aria-label','Virtuelle Ladentour schließen');bar.append(exit);
  const stage=make(doc,'div');stage.setAttribute('aria-label','360°-Ansicht. Ziehen oder Pfeiltasten zum Umschauen.');css(stage,{flex:'1',minHeight:'0',position:'relative',overflow:'hidden',touchAction:'none',userSelect:'none',cursor:'grab'});
  const notice=make(doc,'div','Lokales Panorama wird geladen …');notice.setAttribute('role','status');css(notice,{position:'absolute',inset:'0',display:'grid',placeItems:'center',padding:'16px',textAlign:'center',background:'#0b141a',zIndex:'1',pointerEvents:'none'});stage.append(notice);
  const prev=button('← Voriger Raum',()=>setScene(index-1)),next=button('Nächster Raum →',()=>setScene(index+1));
  const reset=button('Blick zurücksetzen',()=>{angles={yaw:0,pitch:0};render()});
  const help=make(doc,'span','Ziehen · Wischen · Pfeiltasten');css(help,{alignSelf:'center',fontSize:'12px'});
  controls.append(prev,next,reset,help);root.append(bar,stage,controls);mount.append(root);
  function updateNotice(message){notice.textContent=message;notice.style.display=message?'grid':'none'}
  function updateNav(){title.textContent=`360° · ${data[index].title} (${index+1}/${data.length})`;prev.disabled=index===0;next.disabled=index===data.length-1;}
  function resize(){if(!renderer||closed)return;const w=Math.max(1,stage.clientWidth||1),h=Math.max(1,stage.clientHeight||1);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);render();}
  render=()=>{if(!renderer||closed||status!=='ready')return;const direction=panoramaDirection(angles.yaw,angles.pitch);camera.lookAt(direction.x,direction.y,direction.z);renderer.render(scene,camera)};
  const releaseCurrent=()=>{if(material){material.map=null;material.needsUpdate=true;}disposeTexture(currentTexture);disposeTexture(pendingTexture);currentTexture=null;pendingTexture=null;};
  setScene=nextIndex=>{
    if(closed||!renderer||!Number.isInteger(nextIndex)||nextIndex<0||nextIndex>=data.length)return false;
    if(nextIndex===index&&status==='ready')return true;
    index=nextIndex;angles={yaw:0,pitch:0};const generation=++token;releaseCurrent();status='loading';updateNav();updateNotice('Lokales Panorama wird geladen …');
    const loader=loadTexture||((uri,onload,onerror)=>new THREE.TextureLoader().load(uri,onload,undefined,onerror));
    let completed=false;
    const fail=()=>{completed=true;if(closed||generation!==token)return;status='error';releaseCurrent();updateNotice('Dieses lokale Panorama konnte nicht angezeigt werden.');};
    try{
      const returned=loader(data[index].imageDataUri,texture=>{
        completed=true;
        if(closed||generation!==token){disposeTexture(texture);return;}
        if(!texture||!validPanoramaDimensions(texture.image)){disposeTexture(texture);fail();return;}
        if(pendingTexture&&pendingTexture!==texture)disposeTexture(pendingTexture);
        pendingTexture=null;currentTexture=texture;texture.colorSpace=THREE.SRGBColorSpace??texture.colorSpace;
        material.map=texture;material.needsUpdate=true;status='ready';updateNotice('');resize();
      },fail);
      if(!completed)pendingTexture=returned;
      else if(returned&&returned!==currentTexture)disposeTexture(returned);
    }catch{fail();}
    return true;
  };
  const stopDrag=()=>{if(!drag)return;const pointerId=drag.id;drag=null;try{stage.releasePointerCapture?.(pointerId)}catch{}stage.style.cursor='grab'};
  const listeners=[];const listen=(target,type,fn,opts)=>{target.addEventListener(type,fn,opts);listeners.push([target,type,fn,opts])};
  close=()=>{
    if(closed)return;closed=true;status='closed';++token;stopDrag();
    for(const [target,type,fn,opts]of listeners)target.removeEventListener(type,fn,opts);observer?.disconnect();releaseCurrent();geometry?.dispose();material?.dispose();
    if(renderer){renderer.dispose();renderer.forceContextLoss?.();renderer=null;}
    root.remove();before?.focus?.();if(typeof onClose==='function')onClose();
  };
  listen(stage,'pointerdown',e=>{if(closed||drag||e.button>0)return;e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY};stage.style.cursor='grabbing';try{stage.setPointerCapture?.(e.pointerId)}catch{};root.focus?.()});
  listen(stage,'pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;e.preventDefault();angles=movePanorama(angles,(drag.x-e.clientX)*0.22,(e.clientY-drag.y)*0.22);drag.x=e.clientX;drag.y=e.clientY;render()});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(stage,event,e=>{if(drag?.id===e.pointerId)stopDrag()});
  listen(root,'keydown',e=>{if(e.key==='Tab'){const focusable=[exit,prev,next,reset].filter(b=>!b.disabled);const i=focusable.indexOf(doc.activeElement);e.preventDefault();e.stopPropagation();focusable[e.shiftKey?(i<=0?focusable.length-1:i-1):(i+1)%focusable.length]?.focus?.();return}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape','PageUp','PageDown','Home'].includes(e.key))return;e.preventDefault();e.stopPropagation();
    if(e.key==='Escape'){close();return}if(e.key==='PageUp'){setScene(index-1);return}if(e.key==='PageDown'){setScene(index+1);return}if(e.key==='Home'){angles={yaw:0,pitch:0};render();return}
    angles=movePanorama(angles,e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0,e.key==='ArrowUp'?8:e.key==='ArrowDown'?-8:0);render();
  });
  try{
    renderer=(createRenderer||(()=>new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'})))();renderer.setPixelRatio(Math.min(1.5,win.devicePixelRatio||1));
    if('outputColorSpace'in renderer)renderer.outputColorSpace=THREE.SRGBColorSpace;
    css(renderer.domElement,{width:'100%',height:'100%',display:'block',touchAction:'none'});stage.append(renderer.domElement);scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(72,1,0.1,100);geometry=new THREE.SphereGeometry(20,48,32);geometry.scale(-1,1,1);material=new THREE.MeshBasicMaterial({color:0xffffff});scene.add(new THREE.Mesh(geometry,material));
    if(ResizeObserverClass){observer=new ResizeObserverClass(resize);observer.observe(stage)}else listen(win,'resize',resize);
    listen(renderer.domElement,'webglcontextlost',event=>{event.preventDefault();++token;releaseCurrent();status='error';updateNotice('3D-Kontext verloren. Bitte schließen und die Tour erneut öffnen.');});
    resize();setScene(0);
  }catch{status='error';updateNav();updateNotice('Die 360°-Ansicht kann auf diesem Gerät nicht gestartet werden.');}
  root.focus?.();
  return {element:root,close,setScene,state:()=>({closed,status,index,...angles})};
}
