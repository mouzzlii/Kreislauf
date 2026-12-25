#!/usr/bin/env python3
"""Build original-pixel local aerial detail crops, without interpolating source pixels.
Usage: python build-native-ortho-crops.py BASE-MANIFEST RAW-DIR OUTPUT-DIR
Expected verified .tif + .tfw sources: see baseline manifest source URLs and SHA-256.
Output includes original manifest + 1024px native crops; JPEG encoding only (quality 88).
"""
from pathlib import Path
from PIL import Image
import json, hashlib, sys, math
manifest_path,raw,out=map(Path,sys.argv[1:]); out.mkdir(parents=True,exist_ok=True)
manifest=json.loads(manifest_path.read_text())
assert manifest['origin']['crs']=='EPSG:31255'
origin=manifest['origin']; e=origin['easting']; n=origin['northing']
# Start/landmark local metric coordinates, from source graph anchor records or verified source building centers.
# Landstrasse center is shifted west to fit known 2023 source coverage, while including actual node 64221.
starts=[
('solarcity',208.085,86.203,'solarCity start graph node 51592'),
('ebelsberg',-2226.524,1511.282,'Ebelsberg start graph node 25518'),
('kleinmuenchen',-3612.427,377.361,'Kleinmünchen start graph node 58997'),
('hauptplatz',-5573.126,-5347.3,'Hauptplatz start graph node 95914'),
('urfahr',-6007.528,-6116.764,'Urfahr start graph node 85806'),
('aec',-5707.037,-5697.458,'Ars Electronica Center original CityGML center'),
('taubenmarkt',-5411.88,-5060.047,'Taubenmarkt graph node 64429'),
('landstrasse',-5162,-4686.379,'Coverage-adjusted crop including actual start graph node 64221 at (-5133.277,-4686.379)'),
]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def px(v):return round(v*5)
src=[]
for t in manifest['tiles']:
 s=t['source'];f=raw/(t['id']+'.tif'); tfw=raw/(t['id']+'.tfw')
 if not f.exists() or not tfw.exists(): continue
 assert sha(f)==s['tiffSha256'] and sha(tfw)==s['tfwSha256'],t['id']
 W,E,S,NORTH=(t['epsgBounds'][k] for k in ('west','east','south','north'))
 a,b,c,d,x0,y0=map(float,tfw.read_text().split())
 assert math.isclose(a,.2) and math.isclose(d,-.2) and abs(b)+abs(c)==0 and math.isclose(x0,W+.1,abs_tol=1e-8) and math.isclose(y0,NORTH-.1,abs_tol=1e-8)
 im=Image.open(f)
 assert im.size==(3125,2500) and im.mode=='RGB',(f,im.size,im.mode)
 # Transform to integer grid with positive northing (reversed in imagery).
 src.append((t,im,px(W),px(E),px(S),px(NORTH)))
detail=[]
for id,x,z,ref in starts:
 N=1024
 W=px(e+x)-N//2; E=W+N; NORTH=px(n-z)+N//2; S=NORTH-N
 im=Image.new('RGB',(N,N)); mask=Image.new('L',(N,N),0); contributors=[]
 for t,pix,w,ee,s,nn in src:
  a,b,c,d=max(W,w),min(E,ee),max(S,s),min(NORTH,nn)
  if b<=a or d<=c: continue
  source_box=(a-w,nn-d,b-w,nn-c); dest_box=(a-W,NORTH-d,b-W,NORTH-c)
  assert mask.crop(dest_box).getextrema()==(0,0),'overlapping source pixels'
  im.paste(pix.crop(source_box),dest_box);mask.paste(255,dest_box)
  contributors.append({'sourceTile':t['id'],'tiff':t['source']['tiff'],'tfw':t['source']['tfw'],'tiffSha256':t['source']['tiffSha256'],'tfwSha256':t['source']['tfwSha256'],'sourcePixelWindow':source_box,'destinationPixelWindow':dest_box,'pixelCount':(b-a)*(d-c)})
 assert mask.getextrema()==(255,255),(id,mask.histogram()[0])
 assert sum(i['pixelCount'] for i in contributors)==N*N
 filename='ortho-native-'+id+'.jpg'; path=out/filename
 im.save(path,quality=88,optimize=True,subsampling=0)
 # Immutable output size and exact original pixel content pre JPEG; no upsampling or AI.
 W,E,S,NORTH=(v/5 for v in (W,E,S,NORTH));bounds={'minX':round(W-e,3),'maxX':round(E-e,3),'minZ':round(n-NORTH,3),'maxZ':round(n-S,3)}
 detail.append({'id':'native-'+id,'file':filename,'role':'detail-native','bounds':bounds,'epsgBounds':{'west':W,'east':E,'south':S,'north':NORTH},'width':N,'height':N,'pixelSizeMeters':.2,'pixelSizeMetersX':.2,'pixelSizeMetersY':.2,'source':{**manifest['source'],'changes':f'{N}×{N} native pixel crop/mosaic from exact source grid; no resampling; JPEG quality 88, no chroma subsampling.','contributors':contributors},'anchorReference':ref,'preJpegRgbSha256':hashlib.sha256(im.tobytes()).hexdigest(),'sha256':sha(path),'bytes':path.stat().st_size})
 print(id,bounds,len(contributors),path.stat().st_size)
# Existing coarse original tiles maintained. Append high detail for higher priority when overlapping.
manifest['tiles']+=detail
manifest['nativeDetail']={'version':1,'count':len(detail),'nativeResolutionMeters':.2,'pixelWidth':1024,'pixelHeight':1024,'changes':'Crops at prominent areas; original baseline and overview retained. Prefer the later native detail over earlier coarse aerial textures in overlap; does not change geometry or independent ground heights.'}
(out/'ortho-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('TOTAL',len(detail),'new native-resolution crops',sum(t['bytes'] for t in detail),'bytes')
