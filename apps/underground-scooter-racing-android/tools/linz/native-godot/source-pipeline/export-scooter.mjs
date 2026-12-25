import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const app=path.resolve(process.argv[2]||'native-world/repo/apps/underground-scooter-racing-android');
const out=path.resolve(process.argv[3]||'native-visual/project/visual');
const dep=path.join(app,'node_modules/three');
const THREE=await import(pathToFileURL(path.join(dep,'build/three.module.js')));
const {GLTFExporter}=await import(pathToFileURL(path.join(dep,'examples/jsm/exporters/GLTFExporter.js')));
const {makeDetailedScooter}=await import(pathToFileURL(path.join(app,'tools/linz/real-world/real-linz-scooter.mjs')));
// GLTFExporter browser-compatible binary Blob reader. No images or network.
globalThis.FileReader ??= class FileReader {
  readAsArrayBuffer(blob){blob.arrayBuffer().then(buffer=>{this.result=buffer;this.onloadend?.({target:this});},error=>{this.error=error;this.onerror?.(error);});}
  readAsDataURL(blob){blob.arrayBuffer().then(buffer=>{this.result='data:'+blob.type+';base64,'+Buffer.from(buffer).toString('base64');this.onloadend?.({target:this});},error=>{this.error=error;this.onerror?.(error);});}
};
await fs.mkdir(out,{recursive:true});
for (const cockpitOnly of [false,true]) {
 const scene=makeDetailedScooter(THREE,{cockpitOnly});
 const bb=new THREE.Box3().setFromObject(scene);
 const buffer=await new GLTFExporter().parseAsync(scene,{binary:true,onlyVisible:true,trs:false,truncateDrawRange:true});
 const filename=cockpitOnly?'scooter-cockpit.glb':'scooter-rider.glb';
 await fs.writeFile(path.join(out,filename),new Uint8Array(buffer));
 console.log(JSON.stringify({filename,bytes:buffer.byteLength,sourceUserData:scene.userData,boundsMin:bb.min.toArray(),boundsMax:bb.max.toArray()}));
}
