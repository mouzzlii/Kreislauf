#!/usr/bin/env python3
"""Stadt Linz 2025 CityGML tile index and compact visual LOD chunks.
No runtime remote calls, no fabricated terrain/footprints. EPSG31255 horizontal
inferred and checked against CityGML envelopes. Vertical datum unconfirmed.
"""
import argparse, concurrent.futures, hashlib, json, math, pathlib, re, subprocess, urllib.request, xml.etree.ElementTree as ET
BASE='https://data.linz.gv.at/katalog/geodata/3d_geo_daten/2025/'
ORIGIN=(76309.319,347127.651,248.)
COMMON={"attribution":"Datenquelle: Stadt Linz, 3d.linz.at – 3D Geodaten 2025","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","catalog":"https://www.linz.at/stadtentwicklung/linz3d.php","horizontalCRS":"EPSG:31255 inferred; checked against source envelope positions","verticalDatum":"unconfirmed; visual-only","originENH":ORIGIN,"localAxes":"x east, y up, z south; meters"}

def get(url):
 return urllib.request.urlopen(url,timeout=60).read()
def tile_bounds(name):
 m=re.fullmatch(r'[MH]_(\d\d)(\d\d)(\d\d)([1-4])',name)
 if not m: raise ValueError(name)
 majorE,majorN,num,q=map(int,m.groups());col,row=(num-1)%8,(num-1)//8
 if not 1<=num<=80: raise ValueError(name)
 x=(majorE-46)*10000+col*1250+625*((q-1)%2)
 y=(majorN-1)*10000+9000-row*1000+500*(q<=2)
 return [x,y,x+625,y+500]
def xy(e,n):return [round(e-ORIGIN[0],3),round(ORIGIN[1]-n,3)]
def intersects(a,b):return a[0]<b[2] and a[2]>b[0] and a[1]<b[3] and a[3]>b[1]
def envelopes(root):
 a=next(x for x in root.iter() if x.tag.endswith('}Envelope'))
 return [list(map(float,x.text.split())) for x in list(a) if x.tag.endswith(('}lowerCorner','}upperCorner'))]
def validate_envelope(name,env):
 b=tile_bounds(name);lo,hi=env
 assert all(math.isfinite(x) for x in lo+hi)
 # Terrain generally clips to tile; building members can cross the nominal boundary.
 if name[0]=='H':
  assert all(abs(q-z)<=5 for q,z in zip([lo[0],lo[1],hi[0],hi[1]], b)),(name,env,b)
 else:
  assert intersects([lo[0],lo[1],hi[0],hi[1]],b),(name,env,b)
def write_json(path,d):path.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
def make_manifest(out,bounds):
 listing=get(BASE);names=sorted(set(re.findall(r'href="\./([HM]_\d{7})/"',listing.decode())))
 assert len(names)>800 and 'M_5335223' in names
 selected={}
 for name in names:
  b=tile_bounds(name)
  if not intersects(b,bounds):continue
  k=name[2:];t=selected.setdefault(k,{"id":k,"boundsEN":b,"boundsXZ":[*xy(b[0],b[3]),*xy(b[2],b[1])]})
  t["terrain" if name[0]=='H' else "building"]={"name":name,"url":f'{BASE}{name}/{name}.gml'}
 obj={**COMMON,"schemaVersion":1,"kind":"official-source-tile-index","requestedBoundsEN":bounds,"sourceListingUrl":BASE,"sourceListingSha256":hashlib.sha256(listing).hexdigest(),"allListedFolders":len(names),"tileIndexNote":"Only listed 2025 source folders; nominal cadastral tile bounds inferred from confirmed terrain header dimensions, not arbitrary 2022 CSV URLs. Listed availability is not a local download; building envelopes may cross boundaries.","tiles":list(selected.values())}
 write_json(out/'city-tile-index.json',obj)
 return obj

def localtag(x):return x.tag.rsplit('}',1)[-1]
def polygons(element):return [x for x in element.iter() if localtag(x)=='Polygon']
def rings(poly):
 result=[]
 for ring in poly.iter():
  if localtag(ring)!='LinearRing':continue
  node=next((x for x in ring.iter() if localtag(x)=='posList'),None)
  if node is None:continue
  v=list(map(float,node.text.split())); assert not len(v)%3
  pts=[tuple(v[i:i+3]) for i in range(0,len(v),3)]
  if pts[0]==pts[-1]:pts.pop()
  if len(pts)>=3 and abs(sum(pts[i][0]*pts[(i+1)%len(pts)][1]-pts[(i+1)%len(pts)][0]*pts[i][1] for i in range(len(pts))))>0.02:result.append(pts)
 return result

def building_chunk(out,name):
 url=f'{BASE}{name}/{name}.gml';src=get(url);sha=hashlib.sha256(src).hexdigest();root=ET.fromstring(src);env=envelopes(root);validate_envelope(name,env)
 b=tile_bounds(name);records=[];skips={"noGround":0,"noRoof":0,"notOwner":0,"invalidHeight":0};buildings=[e for e in root.iter() if localtag(e)=='Building']
 for e in buildings:
  # Source GroundSurface polygons preserve actual polygon shapes and courtyards.
  foot=[r for s in e.iter() if localtag(s)=='GroundSurface' for p in polygons(s) if (r:=rings(p))]
  if not foot:skips['noGround']+=1;continue
  roof=[v for s in e.iter() if localtag(s)=='RoofSurface' for p in polygons(s) for ring in rings(p) for v in ring]
  if not roof:skips['noRoof']+=1;continue
  pts=[p for f in foot for p in f[0]];lo,hi=min(p[2] for p in pts),max(p[2] for p in roof)
  center=[sum(p[i] for p in pts)/len(pts) for i in [0,1]]
  # Assign by owner tile; some source tiles overlap across edges, so avoid repeated geometry.
  if not (b[0]<=center[0]<b[2] and b[1]<=center[1]<b[3]):skips['notOwner']+=1;continue
  if not (0.25<hi-lo<250):skips['invalidHeight']+=1;continue
  item={"groundY":round(lo-ORIGIN[2],3),"roofY":round(hi-ORIGIN[2],3),"footprints":[[list(map(lambda p:xy(*p[:2]),r)) for r in f] for f in foot]}
  bid=next((v for k,v in e.attrib.items() if k.endswith('}id')),None)
  if bid:item['sourceId']=bid
  records.append(item)
 assert len(records)>0,(name,skips)
 obj={**COMMON,"schemaVersion":1,"kind":"visual-building-lod1-footprint-extrusion","source":{"url":url,"sha256":sha,"sizeBytes":len(src),"envelopeENH":env},"tile":name,"boundsEN":b,"warning":"Approximate visual extrusion using actual GroundSurface polygon rings and source roof maximum heights; not exact LoD3, no collision clearance or vertical datum guarantee. Footprint ground polygons may include subterranean parts; do not use directly for driving physics.","audit":{"sourceBuildings":len(buildings),"renderBuildings":len(records),"skipped":skips},"buildings":records}
 write_json(out/f'{name}-visual.json',obj)
 print(name,obj['audit'],(out/f'{name}-visual.json').stat().st_size,flush=True)
 return obj

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--out',type=pathlib.Path,default=pathlib.Path('.'));p.add_argument('--bounds-en',nargs=4,type=float,default=[68000,344000,77000,356500]);p.add_argument('--buildings',nargs='*',default=[]);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 m=make_manifest(a.out,a.bounds_en);print('index tiles',len(m['tiles']),'building sources',sum('building' in t for t in m['tiles']),'terrain sources',sum('terrain' in t for t in m['tiles']),flush=True)
 assert all(any(t.get('building',{}).get('name')==x for t in m['tiles']) for x in a.buildings)
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(lambda n:building_chunk(a.out,n),a.buildings))
