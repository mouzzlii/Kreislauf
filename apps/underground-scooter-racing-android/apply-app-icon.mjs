import { copyFile, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve('android/app/src/main/res');
const source = resolve('assets/app-icon.jpg');
const densities = ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'];
for (const density of densities) {
  const dir = resolve(root, 'mipmap-' + density);
  await mkdir(dir, { recursive: true });
  for (const name of ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png']) {
    await rm(resolve(dir, name), { force: true });
  }
  await copyFile(source, resolve(dir, 'ic_launcher.jpg'));
  await copyFile(source, resolve(dir, 'ic_launcher_round.jpg'));
}
const adaptive = resolve(root, 'mipmap-anydpi-v26');
for (const name of ['ic_launcher.xml','ic_launcher_round.xml']) {
  await rm(resolve(adaptive, name), { force: true });
}
console.log('Custom UNDERGROUND SCOOTER RACING launcher icons applied.');
