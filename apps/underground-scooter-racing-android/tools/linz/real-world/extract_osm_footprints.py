#!/usr/bin/env python3
"""Extract genuine Linz OSM building polygons (including multipolygon holes).
Separate ODbL 1.0 adapted database, never merged into CC-BY CityGML assets.
Height only from explicitly tagged simple metric values. No generated heights.
Requires osmium 4.4.0, pyproj 3.8.0. See OSM-BUILDINGS-LICENSE.md.
"""
import argparse,collections,gzip,hashlib,json,math,pathlib,re
import osmium, pyproj
BOUNDS=(14.25,48.235,14.375,48.34)
ORIGIN=(76309.319,347127.651,248.)
TRANSFORM=pyproj.Transformer.from_crs(4326,31255,always_xy=True)
SOURCE='https://download.bbbike.org/osm/bbbike/Linz/Linz.osm.pbf'

def metric(s):
 if s is None:return None
 m=re.fullmatch(r'\s*(\d+(?:[.,]\d+)?)\s*m?\s*',s)
 if not m:return None
 v=float(m.group(1).replace(',','.'));return v if 0<=v<=300 else None

def levels(s):
 if s is None or not re.fullmatch(r'\s*[0-9]+(?:\.[0-9]+)?\s*',s):return None
 v=float(s);return v if 0<=v<=100 else None

def geographic(r):
 if any(not n.location.valid() for n in r):return []
 out=[]
 for n in r:
  p=(n.lon,n.lat)
  if not out or p!=out[-1]:out.append(p)
 if len(out)>1 and out[0]==out[-1]:out.pop()
 return out

def relevant(r):
 return bool(r) and min(v[0] for v in r)<=BOUNDS[2] and max(v[0] for v in r)>=BOUNDS[0] and min(v[1] for v in r)<=BOUNDS[3] and max(v[1] for v in r)>=BOUNDS[1]

def project(r):
 if len(r)<3:return None
 es,ns=TRANSFORM.transform(*zip(*r));pts=[]
 for e,n in zip(es,ns):
  p=[round(e-ORIGIN[0],3),round(ORIGIN[1]-n,3)]
  if not pts or p!=pts[-1]:pts.append(p)
 if len(pts)>1 and pts[0]==pts[-1]:pts.pop()
 if len(pts)<3 or not all(math.isfinite(x) for p in pts for x in p):return None
 a=sum(pts[i][0]*pts[(i+1)%len(pts)][1]-pts[(i+1)%len(pts)][0]*pts[i][1] for i in range(len(pts)))
 if abs(a)<.02:return None
 return pts

class Extract(osmium.SimpleHandler):
 def __init__(self):super().__init__();self.records=[];self.stats=collections.Counter();self.ids=set()
 def area(self,a):
  tags=dict(a.tags);kind=tags.get('building')
  if not kind or kind in ('no','construction','proposed','demolished','razed','ruins'):return
  polys=[]
  for outer in a.outer_rings():
   geo=geographic(outer)
   if not relevant(geo):continue
   ext=project(geo)
   if ext is None:self.stats['invalidOuter']+=1;continue
   holes=[];valid=True
   for inner in a.inner_rings(outer):
    p=project(geographic(inner))
    if p is None:self.stats['invalidHole']+=1;valid=False;break
    holes.append(p)
   if valid:polys.append([ext,*holes])
  if not polys:return
  sid=('way/' if a.from_way() else 'relation/')+str(a.orig_id())
  assert sid not in self.ids;self.ids.add(sid)
  h=metric(tags.get('height'));l=levels(tags.get('building:levels'));mh=metric(tags.get('min_height'))
  rec={'id':sid,'building':kind,'polygons':polys}
  if h is not None and h>0:rec['heightM']=h;self.stats['heightTagged']+=1
  if l is not None:rec['levelsTagged']=l;self.stats['levelsTagged']+=1
  if mh is not None:rec['minHeightM']=mh
  if 'roof:shape' in tags:rec['roofShape']=tags['roof:shape']
  if 'layer' in tags:rec['layer']=tags['layer']
  if 'name' in tags:rec['name']=tags['name']
  self.records.append(rec);self.stats['polygons']+=len(polys);self.stats['holes']+=sum(len(p)-1 for p in polys);self.stats['vertices']+=sum(len(r) for p in polys for r in p)

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('pbf',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=pathlib.Path('.'));a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 ex=Extract();ex.apply_file(str(a.pbf),locations=True,idx='flex_mem');ex.records.sort(key=lambda r:r['id']);assert len(ex.records)>10000
 sourcehash=hashlib.sha256(a.pbf.read_bytes()).hexdigest()
 d={'schemaVersion':1,'kind':'osm-building-footprint-adapted-db','attribution':'© OpenStreetMap contributors; extract by BBBike','copyright':'https://www.openstreetmap.org/copyright','license':'ODbL 1.0','licenseUrl':'https://opendatacommons.org/licenses/odbl/1-0/','source':{'url':SOURCE,'sha256':sourcehash,'sizeBytes':a.pbf.stat().st_size},'boundsWGS84':BOUNDS,'originENH':ORIGIN,'crs':'EPSG:31255','localAxes':'x east, z south; meters','warning':'Exact source polygon rings may cross requested bbox, with holes. Height and levels fields are source tags only; absence is unknown. This database does not guarantee completeness, above-ground collision clearance, exact surveys, or realistic building appearance. Do not mix with separate CC BY Linz CityGML database.','audit':{'buildingAreas':len(ex.records),**ex.stats},'buildings':ex.records}
 raw=(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n').encode();(a.out/'linz-osm-buildings.json').write_bytes(raw);(a.out/'linz-osm-buildings.json.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));print(d['audit']);print('bytes',len(raw),'gzip',(a.out/'linz-osm-buildings.json.gz').stat().st_size)
