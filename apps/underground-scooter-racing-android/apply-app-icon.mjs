import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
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

const drawable = resolve(root, 'drawable-nodpi');
const adaptive = resolve(root, 'mipmap-anydpi-v26');
const values = resolve(root, 'values');
await Promise.all([mkdir(drawable, {recursive:true}), mkdir(adaptive, {recursive:true}), mkdir(values, {recursive:true})]);
await copyFile(source, resolve(drawable, 'usr_scooter_logo.jpg'));
await writeFile(resolve(values, 'usr_icon_colors.xml'),
  '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="usr_icon_background">#050914</color></resources>\n', 'utf8');
const adaptiveIcon = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/usr_icon_background" />
  <foreground android:drawable="@drawable/usr_scooter_logo" />
</adaptive-icon>
`;
for (const name of ['ic_launcher.xml','ic_launcher_round.xml']) {
  await writeFile(resolve(adaptive, name), adaptiveIcon, 'utf8');
}
console.log('Custom round/adaptive UNDERGROUND SCOOTER RACING launcher icons applied.');
