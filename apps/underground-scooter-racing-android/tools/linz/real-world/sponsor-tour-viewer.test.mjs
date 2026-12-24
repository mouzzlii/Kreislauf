import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSponsorTourViewer,validateTourScenes,validPanoramaDimensions,normalizePanoramaAngle,movePanorama,panoramaDirection} from './sponsor-tour-viewer.mjs';
const THREE=await import('three');
// Test asset solely validates raster framing; fake Three texture dimensions below simulate proper panoramas.
const fixtureImage='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0dQAAAAASUVORK5CYII=';
const fixtures=()=>['a','b'].map(id=>({id,title:'Synthetische Testansicht '+id,type:'equirectangular-360',imageDataUri:fixtureImage}));
test('safe local scenes, duplicate IDs, unsafe URLs and unbounded assets rejected',()=>{
 assert.equal(validateTourScenes(fixtures()),true);for(const bad of [null,[],[...fixtures(),...fixtures()],fixtures().map(s=>({...s,id:'same'})),[{...fixtures()[0],imageDataUri:'https://example.com/pano.jpg'}],[{...fixtures()[0],imageDataUri:'data:image/svg+xml;base64,AAAA'}],[{...fixtures()[0],imageDataUri:'data:image/png;base64,AAAA'}],[{...fixtures()[0],imageDataUri:'data:image/png;base64,'+'A'.repeat(700000)}],[{...fixtures()[0],type:'flat'}]])assert.equal(validateTourScenes(bad),false);
 assert.equal(createSponsorTourViewer(THREE,[{...fixtures()[0],imageDataUri:'https://example.org/a'}]),null);
});
test('direction unit vectors, yaw wrapping and pitch clamping',()=>{
 assert.deepEqual(normalizePanoramaAngle(370,100),{yaw:10,pitch:85});assert.deepEqual(normalizePanoramaAngle(-190,-100),{yaw:170,pitch:-85});assert.deepEqual(movePanorama({yaw:170,pitch:70},20,30),{yaw:-170,pitch:85});assert.deepEqual(movePanorama({yaw:5,pitch:7},NaN,Infinity),{yaw:5,pitch:7});
 const d=panoramaDirection(90,0);assert.ok(Math.abs(d.x-1)<1e-8&&Math.abs(d.z)<1e-8);const q=panoramaDirection(270,63);assert.ok(Math.abs(Math.hypot(q.x,q.y,q.z)-1)<1e-8);
});
test('full equirectangular aspect ratio and memory ceiling',()=>{
 assert.equal(validPanoramaDimensions({width:1024,height:512}),true);assert.equal(validPanoramaDimensions({width:4096,height:2048}),true);for(const i of [undefined,{width:0,height:0},{width:1,height:1},{width:100,height:100},{width:8192,height:4096},{width:1024,height:513.5}])assert.equal(validPanoramaDimensions(i),false);
});
class FakeElement {
 constructor(tag,doc){this.tagName=tag;this.ownerDocument=doc;this.children=[];this.style={};this.handlers=new Map();this.clientWidth=400;this.clientHeight=250;this.disabled=false;this.attributes={};}
 setAttribute(k,v){this.attributes[k]=v;}append(...kids){for(const k of kids){this.children.push(k);k.parentNode=this}}remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(c=>c!==this);this.parentNode=null;}
 addEventListener(t,fn){if(!this.handlers.has(t))this.handlers.set(t,new Set());this.handlers.get(t).add(fn)}removeEventListener(t,fn){this.handlers.get(t)?.delete(fn)}emit(t,p={}){const e={type:t,preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true},...p};for(const fn of [...this.handlers.get(t)||[]])fn(e);return e;}
 focus(){this.ownerDocument.activeElement=this}setPointerCapture(id){this.capture=id}releasePointerCapture(id){this.capture=null;this.emit('lostpointercapture',{pointerId:id})}
}
function harness(){const doc={createElement(tag){return new FakeElement(tag,doc)}};doc.defaultView=new FakeElement('window',doc);doc.defaultView.devicePixelRatio=3;doc.body=new FakeElement('body',doc);const prior=doc.createElement('button');doc.body.append(prior);prior.focus();
 const geometryUse=[],renders=[],canv=doc.createElement('canvas');let renderDisposed=0,contextLost=0;
 const renderer={domElement:canv,setPixelRatio(r){assert.equal(r,1.5)},setSize(w,h){assert.ok(w>0&&h>0)},render(scene,camera){renders.push(camera.quaternion.clone());assert.equal(scene.children.length,1);geometryUse.push(scene.children[0].geometry)},dispose(){renderDisposed++},forceContextLoss(){contextLost++}};
 const jobs=[],textures=[],disposals=[];const loader=(uri,loaded,err)=>{assert.equal(uri,fixtureImage);const t=new THREE.Texture({width:1024,height:512});let disposed=0;t.addEventListener('dispose',()=>{disposed++;assert.equal(disposed,1);disposals.push(t)});jobs.push({loaded,err,t});textures.push(t);return t;};
 return {doc,prior,renderer,renders,geometryUse,jobs,textures,disposals,loader,get disposed(){return renderDisposed},get contextLost(){return contextLost}};}
test('DOM, pointer gesture, keyboard, navigation, local loading, stale and disposal paths with real Three.js scene',()=>{
 const h=harness();let closed=0;const v=createSponsorTourViewer(THREE,fixtures(),{mount:h.doc.body,createRenderer:()=>h.renderer,loadTexture:h.loader,onClose:()=>closed++});
 assert.equal(v.state().status,'loading');assert.equal(h.jobs.length,1);assert.equal(v.element.attributes.role,'dialog');const [bar,stage,controls]=v.element.children;const [prev,next,reset]=controls.children;
 assert.equal(prev.disabled,true);assert.equal(next.disabled,false);h.jobs[0].loaded(h.jobs[0].t);assert.equal(v.state().status,'ready');assert.ok(h.renders.length>0);assert.equal(stage.children[0].style.display,'none');
 const q=h.renders.at(-1);stage.emit('pointerdown',{pointerId:5,button:0,clientX:100,clientY:100});stage.emit('pointermove',{pointerId:5,clientX:140,clientY:120});assert.ok(v.state().yaw<0&&v.state().pitch>0);assert.ok(q.angleTo(h.renders.at(-1))>0);stage.emit('pointercancel',{pointerId:5});const last=v.state();stage.emit('pointermove',{pointerId:5,clientX:170,clientY:180});assert.deepEqual(v.state(),last);
 v.element.emit('keydown',{key:'ArrowRight'});assert.equal(v.state().yaw,last.yaw+8);v.element.emit('keydown',{key:'Home'});assert.equal(v.state().yaw,0);assert.equal(v.state().pitch,0);reset.emit('click');
 v.element.emit('keydown',{key:'Tab'});assert.equal(h.doc.activeElement,bar.children[1]);v.element.emit('keydown',{key:'Tab',shiftKey:true});assert.equal(h.doc.activeElement,reset);next.emit('click');assert.equal(v.state().index,1);assert.equal(v.state().status,'loading');assert.equal(h.disposals.length,1);assert.equal(next.disabled,true);assert.equal(v.setScene(2),false);prev.emit('click');assert.equal(v.state().index,0);assert.equal(h.disposals.length,2);
 h.jobs[1].loaded(h.jobs[1].t);assert.equal(v.state().status,'loading');assert.equal(h.disposals.length,2);h.jobs[2].loaded(h.jobs[2].t);assert.equal(v.state().status,'ready');let gd=0;h.geometryUse[0].addEventListener('dispose',()=>gd++);v.element.emit('keydown',{key:'Escape'});assert.equal(v.state().closed,true);assert.equal(h.doc.activeElement,h.prior);assert.equal(h.disposed,1);assert.equal(h.contextLost,1);assert.equal(h.disposals.length,3);assert.equal(closed,1);assert.equal(gd,1);v.close();assert.equal(closed,1);assert.equal(h.disposed,1);assert.equal(h.doc.body.children.length,1);
});
test('invalid dimension rejected, late callback after close cannot revive scene',()=>{
 const h=harness();const v=createSponsorTourViewer(THREE,fixtures(),{mount:h.doc.body,createRenderer:()=>h.renderer,loadTexture:h.loader});h.jobs[0].t.image={width:512,height:512};h.jobs[0].loaded(h.jobs[0].t);assert.equal(v.state().status,'error');assert.equal(h.disposals.length,1);v.setScene(1);v.close();h.jobs[1].loaded(h.jobs[1].t);assert.equal(v.state().closed,true);assert.equal(h.disposals.length,2);assert.equal(h.renders.length,0);
});
test('renderer cannot initialize: closable error, no texture request',()=>{
 const h=harness();const v=createSponsorTourViewer(THREE,fixtures(),{mount:h.doc.body,createRenderer:()=>{throw new Error('test unavailable GPU')},loadTexture:h.loader});assert.equal(v.state().status,'error');assert.equal(h.jobs.length,0);v.close();assert.equal(v.state().closed,true);
});
