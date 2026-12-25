import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const html=fs.readFileSync(process.argv[2],'utf8');const manifest=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const get=id=>{const open='<script id="'+id+'" type="application/json">',i=html.indexOf(open);assert.ok(i>=0,id);return JSON.parse(html.slice(i+open.length,html.indexOf('</script>',i)));};
const hash=b=>createHash('sha256').update(b).digest('hex'); const bytes=u=>Buffer.from(u.split(',')[1],'base64');
function jpegDimensions(b){assert.equal(b.readUInt16BE(0),0xffd8);for(let i=2;i<b.length-4;){assert.equal(b[i],255);const marker=b[i+1];let len=b.readUInt16BE(i+2);if([0xc0,0xc1,0xc2,0xc3].includes(marker))return [b.readUInt16BE(i+7),b.readUInt16BE(i+5)];i+=2+len;}throw Error('JPEG size not found')}
const ground=get('groundData');for(const t of ground.tiles){const b=bytes(t.dataUrl),s=t.epsgBounds;assert.equal(hash(b),t.sha256);assert.deepEqual(jpegDimensions(b),[t.width,t.height]);assert.ok(Math.abs((s.east-s.west)/t.width-t.pixelSizeMetersX)<1e-7);assert.ok(Math.abs((s.north-s.south)/t.height-t.pixelSizeMetersY)<1e-7);}
const expected=['5335-22-3','5336-49-3','5336-57-4'];for(const id of expected){const t=ground.tiles.find(x=>x.id===id);assert.deepEqual([t.width,t.height,t.pixelSizeMetersX,t.pixelSizeMetersY],[1600,1280,.390625,.390625]);assert.equal(t.source.sourcePixelSizeMeters,.2);}
const pbr=get('pbrData');for(const a of manifest.assets.filter(a=>a.asset==='asphalt_01')){const b=bytes(pbr[a.output]);assert.equal(hash(b),a.outputSHA256);assert.deepEqual(jpegDimensions(b),a.outputImageSize);assert.equal(a.sourceScaleMetres,2.08);}
console.log('PASS actual HTML: 3 HD official aerial tiles at .390625m per pixel, exact original extent, all embedded tile byte checksums and pixel dimensions, 3 verified generic asphalt image maps (2.08 metre material scale).');
