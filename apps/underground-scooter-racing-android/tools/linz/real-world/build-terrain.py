#!/usr/bin/env python3
"""Sparse official Linz 2025 terrain grids, 10m spacing; uncovered boundaries null.
Visual-only. Do not assign height to bridge decks or tunnel roads using terrain.
"""
import argparse, concurrent.futures, hashlib, io, math, pathlib, xml.etree.ElementTree as ET
from importlib.machinery import SourceFileLoader
m=SourceFileLoader('linz_chunks',str(pathlib.Path(__file__).with_name('build-chunks.py'))).load_module()
ORIGIN=m.ORIGIN

def terrain(out,name):
 u=f'{m.BASE}{name}/{name}.gml';src=m.get(u);sha=hashlib.sha256(src).hexdigest();bounds=m.tile_bounds(name)
 e0,n0,e1,n1=bounds;cols=64;rows=51;sx=(e1-e0)/(cols-1);sy=(n1-n0)/(rows-1)
 values=[None]*(cols*rows);total=overlaps=0;worst=0.;env=None
 for _,el in ET.iterparse(io.BytesIO(src),events=('end',)):
  if el.tag.endswith('}Envelope') and env is None:
   env=[[float(z) for z in child.text.split()] for child in list(el) if child.tag.endswith(('}lowerCorner','}upperCorner'))];m.validate_envelope(name,env)
  if not el.tag.endswith('}Triangle'):continue
  pts=next((x for x in el.iter() if x.tag.endswith('}posList')),None)
  if pts is None:raise ValueError('missing posList')
  v=list(map(float,pts.text.split()));assert len(v)==12 and v[:3]==v[9:];el.clear();total+=1
  ax,ay,az,bx,by,bz,cx,cy,cz=v[:9];loX,hiX=min(ax,bx,cx),max(ax,bx,cx);loY,hiY=min(ay,by,cy),max(ay,by,cy)
  ix0=max(0,math.ceil((loX-e0)/sx-1e-8));ix1=min(cols-1,math.floor((hiX-e0)/sx+1e-8));iy0=max(0,math.ceil((n1-hiY)/sy-1e-8));iy1=min(rows-1,math.floor((n1-loY)/sy+1e-8));den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
  if abs(den)<1e-12:continue
  for j in range(iy0,iy1+1):
   y=n1-j*sy
   for i in range(ix0,ix1+1):
    x=e0+i*sx; w0=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/den;w1=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den;w2=1-w0-w1
    if min(w0,w1,w2)<-1e-7:continue
    z=w0*az+w1*bz+w2*cz;q=j*cols+i
    if values[q] is None:values[q]=z
    else:overlaps+=1;worst=max(worst,abs(z-values[q]))
 assert env and total>0 and worst<.2,(name,env,total,worst)
 h=[None if v is None else round((v-ORIGIN[2])*1000) for v in values];valid=[v for v in values if v is not None];interiorMissing=sum(values[j*cols+i] is None for j in range(1,rows-1) for i in range(1,cols-1));assert not interiorMissing,(name,interiorMissing)
 d={**m.COMMON,'schemaVersion':1,'kind':'official-terrain-tin-resampled','source':{'url':u,'sha256':sha,'sizeBytes':len(src),'envelopeENH':env},'tile':name,'boundsEN':bounds,'cols':cols,'rows':rows,'heightScaleM':.001,'rowDirection':'northToSouth','heightsMm':h,'warning':'Missing edge heights are null, not invented; omit triangles with missing samples, verify adjacent seams. Height datum unconfirmed; visual-only. Road deck geometry not terrain.','audit':{'sourceTriangles':total,'coveredSamples':len(valid),'missingSamples':len(values)-len(valid),'missingInteriorSamples':interiorMissing,'overlapSamples':overlaps,'maxOverlapM':round(worst,6),'heightMinM':round(min(valid),3),'heightMaxM':round(max(valid),3),'samplingStepEastM':sx,'samplingStepNorthM':sy}}
 m.write_json(out/f'{name}-terrain.json',d);print(name,d['audit'],flush=True)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--out',type=pathlib.Path,default=pathlib.Path('.'));p.add_argument('tiles',nargs='+');a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 assert all(x.startswith('H_') for x in a.tiles)
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(lambda n:terrain(a.out,n),a.tiles))
