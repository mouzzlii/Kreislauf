import {readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const tool=resolve(here,'tools/linz/real-world');
export async function prepareRealLinz(output){
 const roadDir=resolve(tool,'data/roads'),buildingDir=resolve(tool,'data/buildings');
 const b=(await readdir(buildingDir)).filter(x=>x.endsWith('-visual.json.gz')).sort().map(x=>resolve(buildingDir,x));
 execFileSync(process.execPath,[resolve(tool,'build-real-linz.mjs'),roadDir,resolve(output,'real-linz.html'),...b],{stdio:'inherit',env:{...process.env,USR_APP_DIR:here}});
}
