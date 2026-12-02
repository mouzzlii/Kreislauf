import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';

const root=resolve(import.meta.dirname,'android');
const mirrorUrl='https://maven-central.storage-download.googleapis.com/maven2/';
const files=[];
async function visit(directory){
  for(const entry of await readdir(directory,{withFileTypes:true})){
    if(entry.name==='build'||entry.name==='.gradle')continue;
    const full=resolve(directory,entry.name);
    if(entry.isDirectory())await visit(full);
    else if(extname(entry.name)==='.gradle')files.push(full);
  }
}
await visit(root);
let patched=0;
for(const file of files){
  const before=await readFile(file,'utf8');
  if(!before.includes('mavenCentral()'))continue;
  const after=before.replace(/mavenCentral\(\)/g,
    "maven { url '"+mirrorUrl+"' }\n        mavenCentral()");
  if(after!==before){await writeFile(file,after,'utf8');patched++;}
}
if(patched===0)throw new Error('No mavenCentral() declarations found in generated Android Gradle files.');
console.log('Configured Google Cloud Storage Maven Central mirror first; Maven Central remains as fallback. Patched '+patched+' Gradle file(s).');
