import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve('android/app/src/main/res');
const source = resolve('assets/app-icon.jpg');
const densities = ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'];
for (const density of densities) {
  const dir = resolve(root, 'mipmap-' + density);
  await mkdir(dir, { recursive: true });
  await copyFile(source, resolve(dir, 'ic_launcher.jpg'));
  await copyFile(source, resolve(dir, 'ic_launcher_round.jpg'));
}
console.log('Custom UNDERGROUND SCOOTER RACING launcher icons applied.');
