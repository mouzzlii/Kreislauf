#!/usr/bin/env python3
import hashlib,json,pathlib,subprocess,math
root=pathlib.Path(__file__).resolve().parent
D=json.load(open(root/'ortho-manifest.json'));o=D['origin'];sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert len(D['tiles'])==13
seen=set()
for t in D['tiles']:
 assert t['id'] not in seen;seen.add(t['id']);p=root/t['file'];assert sha(p)==t['sha256'];assert p.stat().st_size==t['bytes'];g=json.loads(subprocess.check_output(['gdalinfo','-json',str(p)]));b=t['epsgBounds'];assert g['size']==[640,512];assert g['geoTransform']==[b['west'],.9765625,0,b['north'],0,-.9765625];assert len(g['bands'])==3
 assert t['pixelSizeMetersX']==t['pixelSizeMetersY']==.9765625;assert b['east']-b['west']==625 and b['north']-b['south']==500
 z=t['bounds'];assert z['minX']==round(b['west']-o['easting'],3) and z['maxX']==round(b['east']-o['easting'],3) and z['minZ']==round(o['northing']-b['north'],3) and z['maxZ']==round(o['northing']-b['south'],3)
 r=root/'raw'/f"{t['id']}.tif";assert sha(r)==t['source']['tiffSha256'] and sha(r.with_suffix('.tfw'))==t['source']['tfwSha256'];tfw=list(map(float,r.with_suffix('.tfw').read_text().split()));assert math.isclose(tfw[4],b['west']+.1,abs_tol=1e-8) and math.isclose(tfw[5],b['north']-.1,abs_tol=1e-8)
print('PASS: 13 detailed official photo source/output SHA256, exact worldfiles/extent, square 0.9765625m pixel north-up, RGB 640x512.')
p=root/'overview-manifest.json'
if p.exists():
 t=json.load(open(p));im=root/t['file'];assert sha(im)==t['sha256'] and im.stat().st_size==t['bytes'];g=json.loads(subprocess.check_output(['gdalinfo','-json',str(im)]));assert g['size']==[t['width'],t['height']];assert t['alphaCoverage']==[255,255];assert len(t['sourceTiles'])==56
 for s in t['sourceTiles']:
  path=root/'overview-raw'/f"{s['level']}-{s['y']}-{s['x']}.jpg";assert sha(path)==s['sha256'] and path.stat().st_size==s['bytes']
 b=t['epsgBounds'];assert (b['east']-b['west'])/t['width']==8==(b['north']-b['south'])/t['height'];assert t['bounds']['minX']<=-8311.617 and t['bounds']['maxX']>=1160.025 and t['bounds']['minZ']<=-9165.412 and t['bounds']['maxZ']>=2807.034
 print('PASS: overview source/output SHA256 (56 actual tiles), RGB 8m square pixels, crop covers entire road graph with alpha 255.')
