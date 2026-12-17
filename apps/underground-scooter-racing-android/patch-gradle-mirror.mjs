import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';

const roots=[
  resolve(import.meta.dirname,'android'),
  resolve(import.meta.dirname,'node_modules/@capacitor/android')
];
const capacitorBuild=resolve(import.meta.dirname,'node_modules/@capacitor/android/capacitor/build.gradle');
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
for(const root of roots)await visit(root);
if(!files.includes(capacitorBuild))throw new Error('Capacitor Android Gradle project build.gradle was not found; its buildscript dependencies would still bypass the Maven Central mirror.');
let patched=0;
let capacitorPatched=false;
for(const file of files){
  const before=await readFile(file,'utf8');
  if(!before.includes('mavenCentral()'))continue;
  const after=before.replace(/mavenCentral\(\)/g,
    "maven { url '"+mirrorUrl+"' }\n        mavenCentral()");
  if(after!==before){
    await writeFile(file,after,'utf8');
    patched++;
    if(file===capacitorBuild)capacitorPatched=true;
  }
}
if(patched===0)throw new Error('No mavenCentral() declarations found in generated Android Gradle files.');
if(!capacitorPatched)throw new Error('Capacitor Android buildscript was not patched; Maven Central rate limiting would remain unresolved.');
console.log('Configured Google Cloud Storage Maven Central mirror in the generated Android project and the Capacitor Android plugin; patched '+patched+' Gradle file(s).');
