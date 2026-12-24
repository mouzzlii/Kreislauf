#!/usr/bin/env python3
"""Independent ODbL building subset along confirmed game corridor (150 m buffer).
CC BY city-model exclusion is a separate *renderer* configuration, not an OSM database edit.
"""
import argparse,collections,glob,gzip,hashlib,json,math,pathlib
D=pathlib.Path(__file__).parent
LEGS=['solarCity->Ebelsberg','Ebelsberg->Kleinmünchen','Kleinmünchen->Hauptplatz','Hauptplatz->Urfahr']
def dist2(p,a,b):
 dx=b[0]-a[0];dy=b[1]-a[1];dd=dx*dx+dy*dy
 t=0 if dd==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/dd));return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2

def cross(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
def intersects(a,b,c,d):return max(min(a[0],b[0]),min(c[0],d[0]))<=min(max(a[0],b[0]),max(c[0],d[0])) and max(min(a[1],b[1]),min(c[1],d[1]))<=min(max(a[1],b[1]),max(c[1],d[1])) and cross(a,b,c)*cross(a,b,d)<=0 and cross(c,d,a)*cross(c,d,b)<=0

def in_ring(p,r):
 x,y=p;inside=False
 for a,b in zip(r,r[1:]+r[:1]):
  if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:inside=not inside
 return inside

def near_ring(seg,ring,r2):
 a,b=seg
 if in_ring(a,ring) or in_ring(b,ring):return True
 for c,d in zip(ring,ring[1:]+ring[:1]):
  if intersects(a,b,c,d) or min(dist2(a,c,d),dist2(b,c,d),dist2(c,a,b),dist2(d,a,b))<=r2:return True
 return False

def bbox(r):return [min(v[0] for v in r),min(v[1] for v in r),max(v[0] for v in r),max(v[1] for v in r)]
def grid(bb,size):
 return [(x,z) for x in range(math.floor(bb[0]/size),math.floor(bb[2]/size)+1) for z in range(math.floor(bb[1]/size),math.floor(bb[3]/size)+1)]
def write(path,d):return path.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('graph',type=pathlib.Path);p.add_argument('--radius',type=float,default=150);p.add_argument('--out',type=pathlib.Path,default=D);a=p.parse_args();assert 100<=a.radius<=180
 db=json.loads((D/'linz-osm-buildings.json').read_text());g=json.loads(a.graph.read_text());assert db['source']['sha256']==g['source']['downloadSha256'];nodes=g['nodes'];assert db['originENH']==[g['origin']['easting'],g['origin']['northing'],g['origin']['elevation']];segs=[];route=[];length=0
 for k in LEGS:
  r=g['verifiedRoutes'][k];length+=r['lengthMeters'];locs=[tuple(nodes[i][1:]) for i in r['nodes']];segs.extend(zip(locs,locs[1:]));route.extend(locs)
 bucket=collections.defaultdict(list);R=a.radius;r2=R*R;size=150
 for i,s in enumerate(segs):
  b=bbox(s)
  for cell in grid([b[0]-R,b[1]-R,b[2]+R,b[3]+R],size):bucket[cell].append(i)
 result=[];stats=collections.Counter();
 for b in db['buildings']:
  near=False
  for poly in b['polygons']:
   ids={i for c in grid(bbox(poly[0]),size) for i in bucket.get(c,())}
   if any(near_ring(segs[i],poly[0],r2) for i in ids):near=True;break
  if near:
   r=dict(b); # independent ODbL source geometry; no CC BY geometry blended here
   h=b.get('heightM');levels=b.get('levelsTagged')
   if h is not None:kind='sourceHeight';visual=h
   elif levels is not None and levels>0:kind='estimatedFromTaggedLevels';visual=levels*3.1
   elif b['building'] in ('garage','garages','shed','hut','carport','roof','service'):kind='schematicDefault';visual=3.0
   elif b['building'] in ('industrial','warehouse','retail','commercial','supermarket'):kind='schematicDefault';visual=7.0
   else:kind='schematicDefault';visual=7.0
   r['heightM']=h;r['renderHeightM']=round(max(.5,min(100,visual)),2);r['renderHeightBasis']=kind;stats[kind]+=1;result.append(r)
 assert result and len({b['id'] for b in result})==len(result)
 d={k:v for k,v in db.items() if k not in ('buildings','audit','warning')};d.update({'kind':'osm-building-route-footprints-adapted-db','parentDatabaseSha256':hashlib.sha256((D/'linz-osm-buildings.json').read_bytes()).hexdigest(),'routeGraphSha256':hashlib.sha256(a.graph.read_bytes()).hexdigest(),'selection':{'routeLegs':LEGS,'routeLengthMeters':round(length,3),'bufferMeters':R,'method':'polygon outer boundary distance/route-point-in-polygon (original complete source polygon selection)'},'warning':'Schematic visual extrusion height where explicit metric height absent; estimates not survey heights. Keep separate from official CityGML. Render configuration may suppress overlap with separately drawn official visual tiles; independent ODbL geometry still retained here. Not collision-grade.','audit':{'buildingAreas':len(result),'heightBasis':stats},'buildings':result})
 raw=(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n').encode();(a.out/'linz-osm-route-buildings.json').write_bytes(raw);(a.out/'linz-osm-route-buildings.json.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
 # Independent renderer-only layer visibility mask, non-editing. Use polygon bounds
 # overlap in renderer (skip if intersects any official shown tile), not ODbL export removal.
 masks=[]
 for x in sorted(D.glob('M_*-visual.json')):
  s=json.loads(x.read_text());e0,n0,e1,n1=s['boundsEN'];E,N,H=s['originENH'];masks.append({'tile':s['tile'],'boundsXZ':[round(e0-E,3),round(N-n1,3),round(e1-E,3),round(N-n0,3)]})
 write(a.out/'official-visual-coverage-render-mask.json',{'note':'Renderer only: hide OSM schematic massing when its polygon bbox overlaps a currently loaded official visual chunk tile. Do not remove independent ODbL records. Actual CC BY seed coverage is incomplete; avoid duplicate massing conservatively, not an assertion that all buildings in tile exist.','source':'Stadt Linz, 3d.linz.at','license':'CC BY 4.0','tiles':masks})
 print('route',length,'segments',len(segs),'buildings',len(result),'height basis',stats,'raw',len(raw),'gzip',(a.out/'linz-osm-route-buildings.json.gz').stat().st_size)
