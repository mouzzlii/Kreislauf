#!/usr/bin/env python3
"""Sample actual Stadt Linz CityGML terrain TINs on the orthophoto-aligned grid.
No extrapolation: every sample must lie on at least one original source triangle.
Use Python's standard library only. Usage: python terrain-import.py <source-directory> <output-json>
"""
import argparse, hashlib, json, math, re, statistics, xml.etree.ElementTree as ET
from pathlib import Path
TILES = {
 'H_5335214':'acfd634dda45eae8fd449ff9af912b5324064799b5937435a31389b6af15dde4',
 'H_5335223':'8e0bf2dcfc97eb203f348a0c6db52d312e7df7a2522e4510afd49f5b43b4f051',
 'H_5335292':'f37492a912fb119787104a78c4fca5b14985e81ef77821251597e484df3813f4',
 'H_5335301':'540b7955e64e267b3a72f4d2525f83c8cb61996e8249c5234a8852de2914a7ad',
}
BOUNDS=(76226.4,346997.4,76500.2,347277.2)
ORIGIN=(76309.319,347127.651,248.)
NSEG_X=math.ceil((BOUNDS[2]-BOUNDS[0])/2)
NSEG_Y=math.ceil((BOUNDS[3]-BOUNDS[1])/2)
COLS=NSEG_X+1; ROWS=NSEG_Y+1
SX=(BOUNDS[2]-BOUNDS[0])/NSEG_X; SY=(BOUNDS[3]-BOUNDS[1])/NSEG_Y
# Row 0 points north (z negative), row last points south (z positive).
X=[BOUNDS[0]+i*SX for i in range(COLS)]
Y=[BOUNDS[3]-j*SY for j in range(ROWS)]
GML='{http://www.opengis.net/gml/3.2}'

def sha256(path):
 h=hashlib.sha256()
 with path.open('rb') as f:
  for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
 return h.hexdigest()

def triangles(path):
 for _,elem in ET.iterparse(path,events=('end',)):
  if elem.tag==GML+'Triangle':
   points=elem.findall('.//'+GML+'posList')
   if len(points)!=1: raise ValueError(f'Unsupported triangle {path}')
   vs=tuple(map(float,points[0].text.split()))
   assert len(vs)==12 and vs[:3]==vs[9:],(path,vs)
   yield (vs[:3],vs[3:6],vs[6:9])
   elem.clear()

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
 values=[None]*(COLS*ROWS);counts=[0]*len(values);min_overlap=0.;max_overlap=0.;seen=0;selected=0;dupes=0
 # Strict source hash, fixed tile precedence for identical projected seam locations.
 for tile,expected in TILES.items():
  path=a.source/(tile+'.gml');actual=sha256(path)
  assert actual==expected,(tile,actual,expected)
  n=0;cand=0
  for tri in triangles(path):
   n+=1
   ax,ay,az=tri[0];bx,by,bz=tri[1];cx,cy,cz=tri[2]
   emin=min(ax,bx,cx);emax=max(ax,bx,cx);nmin=min(ay,by,cy);nmax=max(ay,by,cy)
   if emax<BOUNDS[0] or emin>BOUNDS[2] or nmax<BOUNDS[1] or nmin>BOUNDS[3]: continue
   cand+=1
   ix0=max(0,math.ceil((emin-BOUNDS[0])/SX-1e-8));ix1=min(NSEG_X,math.floor((emax-BOUNDS[0])/SX+1e-8))
   iy0=max(0,math.ceil((BOUNDS[3]-nmax)/SY-1e-8));iy1=min(NSEG_Y,math.floor((BOUNDS[3]-nmin)/SY+1e-8))
   den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
   if abs(den)<1e-12: continue # zero-area projected triangles contain no sample footprint
   for j in range(iy0,iy1+1):
    y=Y[j]
    for i in range(ix0,ix1+1):
     x=X[i];w0=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/den;w1=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/den;w2=1-w0-w1
     if min(w0,w1,w2)<-1e-7: continue
     z=w0*az+w1*bz+w2*cz
     q=j*COLS+i
     if values[q] is not None:
      delta=z-values[q];max_overlap=max(max_overlap,abs(delta));dupes+=1
     else: values[q]=z
     counts[q]+=1
  seen+=n;selected+=cand;print(f'{tile}: total {n} triangles, crop bbox {cand}',flush=True)
 missing=[(i%COLS,i//COLS) for i,v in enumerate(values) if v is None]
 print(f'grid {COLS}x{ROWS}; missing={len(missing)}; overlaps={dupes}; max_overlap_m={max_overlap:.6f}',flush=True)
 assert not missing, f'Uncovered terrain samples: {missing[:30]}; no extrapolation permitted'
 # Adjacent triangle seam overlaps are expected, but reject inconsistent surfaces.
 assert max_overlap<.20, f'Terrain seams differ >20 cm: {max_overlap}'
 heights=[round((v-ORIGIN[2])*1000) for v in values]
 result={
  'schemaVersion':1,'kind':'official-terrain-tin-resampled','attribution':'Datenquelle: Stadt Linz, 3d.linz.at – Geländemodell 2025','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/',
  'sourceCatalog':'https://www.linz.at/stadtentwicklung/linz3d.php','sources':[{'url':f'https://data.linz.gv.at/katalog/geodata/3d_geo_daten/2025/{tile}/{tile}.gml','sha256':sha} for tile,sha in TILES.items()],
  'coordinateNote':'CityGML srsName unknown; same projected Linz tile numbering and bounds as official EPSG:31255 imagery. Origin/axes match building prototype. No extrapolation; original TIN barycentric interpolation rounded to mm.',
  'boundsEN':BOUNDS,'originENH':ORIGIN,'cols':COLS,'rows':ROWS,'heightScaleM':.001,'rowDirection':'northToSouth','heightsMm':heights,
  'audit':{'sourceTriangles':seen,'candidateTriangles':selected,'coveredSamples':len(values),'missingSamples':0,'overlapSamples':dupes,'maxOverlapM':round(max_overlap,6),'heightMinM':round(min(values),4),'heightMaxM':round(max(values),4),'renderTriangles':NSEG_X*NSEG_Y*2,'samplingStepEastM':SX,'samplingStepNorthM':SY},
 }
 a.output.write_text(json.dumps(result,separators=(',',':'),ensure_ascii=False)+'\n')
 print(json.dumps(result['audit'],indent=2));print('SHA256',sha256(a.output),a.output.stat().st_size)
if __name__=='__main__':main()
