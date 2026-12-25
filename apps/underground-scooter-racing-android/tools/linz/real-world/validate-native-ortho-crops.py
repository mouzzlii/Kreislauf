#!/usr/bin/env python3
"""Independent geospatial check of native aerial detail using GDAL crop and original pixel hash, then JPEG PSNR."""
from pathlib import Path
from PIL import Image,ImageChops,ImageStat
import hashlib,json,math,subprocess,sys,tempfile
mp,raw=map(Path,sys.argv[1:]);m=json.loads(mp.read_text());tiles=[t for t in m['tiles'] if t.get('role')=='detail-native'];assert len(tiles)==8
sha=lambda b:hashlib.sha256(b).hexdigest()
rawfiles=[str(p) for p in raw.glob('*.tif')]
with tempfile.TemporaryDirectory() as work:
 vrt=Path(work)/'original.vrt'
 subprocess.run(['gdalbuildvrt','-q','-resolution','user','-tr','.2','.2','-addalpha',str(vrt),*rawfiles],check=True)
 for t in tiles:
  b=t['epsgBounds'];r=t['bounds'];w,h=t['width'],t['height'];assert (w,h)==(1024,1024)
  assert abs(b['east']-b['west']-w*.2)<1e-8 and abs(b['north']-b['south']-h*.2)<1e-8
  assert abs(b['west']-m['origin']['easting']-r['minX'])<1e-8 and abs(m['origin']['northing']-b['north']-r['minZ'])<1e-8
  crop=Path(work)/'crop.png';subprocess.run(['gdal_translate','-q','-of','PNG','-r','nearest','-projwin',str(b['west']),str(b['north']),str(b['east']),str(b['south']),str(vrt),str(crop)],check=True)
  ci=Image.open(crop);assert ci.size==(w,h) and ci.mode=='RGBA';assert ci.getchannel('A').getextrema()==(255,255)
  rgb=ci.convert('RGB');assert sha(rgb.tobytes())==t['preJpegRgbSha256'],(t['id'],'native GDAL pixels mismatch')
  f=mp.parent/t['file']
  data=f.read_bytes() if f.exists() else b''.join(p.read_bytes() for p in sorted(Path(str(f)+'.parts').glob('part-*')))
  assert len(data)==t['bytes'] and sha(data)==t['sha256']
  import io
  jpeg=Image.open(io.BytesIO(data));assert jpeg.size==(w,h)
  rms=ImageStat.Stat(ImageChops.difference(rgb,jpeg)).rms;mse=sum(x*x for x in rms)/3;psnr=10*math.log10(255**2/mse)
  assert psnr>30,(t['id'],psnr)
  print(t['id'],'source pixels EXACT; full alpha; JPEG PSNR',round(psnr,2),'dB','bytes',len(data))
print('PASS: 8 exact georeferenced native crops, 8,388,608 source pixels, 335,544.32 square meters (sum), JPEG hashes/size matched.')
