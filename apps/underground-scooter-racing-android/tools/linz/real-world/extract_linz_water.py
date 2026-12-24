#!/usr/bin/env python3
"""Extract actual OSM water area polygons including multipolygon relations and holes.
No inferred waterway widths or generated centerline buffers. Exact original OSM polygon rings;
EPSG:31255 aligned with road/building origin, clip in the renderer if desired.
"""
import collections, gzip, hashlib, json, pathlib, sys, math
import osmium
import pyproj
from extract_linz_corridor import BOUNDS, ORIGIN, TRANSFORM

def bounds_intersect(ring):
 return bool(ring) and min(p[1] for p in ring)<=BOUNDS['east'] and max(p[1] for p in ring)>=BOUNDS['west'] and min(p[2] for p in ring)<=BOUNDS['north'] and max(p[2] for p in ring)>=BOUNDS['south']

def signed_area(r):return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]))/2

def point_inside(pt,ring):
 c=False; x,y=pt
 for (a,b),(u,v) in zip(ring,ring[1:]):
  if (b>y)!=(v>y) and x<(u-a)*(y-b)/(v-b)+a:c=not c
 return c

def get_ring(r):return [(n.ref,n.lon,n.lat) for n in r if n.location.valid()]

def project_ring(r):
 if len(r)<4 or r[0][0]!=r[-1][0]:return None
 e,n=TRANSFORM.transform([p[1] for p in r],[p[2] for p in r]);coords=[[round(a-ORIGIN['easting'],3),round(ORIGIN['northing']-b,3)] for a,b in zip(e,n)]
 if coords[0]!=coords[-1] or abs(signed_area(coords))<0.01:return None
 return {'points':coords,'osmNodeIds':[p[0] for p in r]}

class Water(osmium.SimpleHandler):
 def __init__(self):super().__init__();self.areas=[];self.skipped=[];self.centerlines=[]
 def way(self,w):
  name=w.tags.get('name','')
  if name not in ('Donau','Traun') or w.tags.get('waterway')!='river':return
  raw=get_ring(w.nodes)
  if not bounds_intersect(raw):return
  east,north=TRANSFORM.transform([p[1] for p in raw],[p[2] for p in raw]);points=[[round(x-ORIGIN['easting'],3),round(ORIGIN['northing']-y,3)] for x,y in zip(east,north)]
  self.centerlines.append({'id':w.id,'name':name,'points':points,'osmNodeIds':[p[0] for p in raw]})
 def area(self,a):
  t=dict(a.tags)
  if t.get('natural')!='water' and t.get('waterway')!='riverbank':return
  if t.get('intermittent')=='yes':seasonal=True
  else:seasonal=False
  parts=[]
  for outer in a.outer_rings():
   ring=get_ring(outer)
   if not bounds_intersect(ring):continue
   p=project_ring(ring)
   if not p:self.skipped.append((a.orig_id(),'outer'));continue
   holes=[]
   for inner in a.inner_rings(outer):
    h=project_ring(get_ring(inner))
    if h:holes.append(h)
    else:self.skipped.append((a.orig_id(),'inner'))
   parts.append({'outer':p,'holes':holes,'areaM2':round(abs(signed_area(p['points']))-sum(abs(signed_area(h['points'])) for h in holes),2)})
  if parts:
   self.areas.append({'id':a.orig_id(),'osmType':'way' if a.from_way() else 'relation','name':t.get('name',''),'water':t.get('water','river' if t.get('waterway')=='riverbank' else 'unspecified'),'seasonal':seasonal,'tags':{k:t[k] for k in ('natural','waterway','water','name','intermittent','salt','tidal','landuse') if k in t},'polygons':parts})

def main():
 pbf=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);meta=json.loads(pathlib.Path(sys.argv[3]).read_text())['source']
 assert hashlib.sha256(pbf.read_bytes()).hexdigest()==meta['downloadSha256'];h=Water();h.apply_file(str(pbf),locations=True,idx='flex_mem')
 h.areas.sort(key=lambda a:(a['osmType'],a['id']));h.centerlines.sort(key=lambda c:c['id'])
 # Infer display label only where sampled original named river centerline falls inside an actual area.
 # Never overwrite original polygon `name`/`tags` and never fabricate a water width.
 for a in h.areas:
  if a['name'] or a['water']!='river':continue
  matches=collections.defaultdict(list)
  for line in h.centerlines:
   hits=0
   for p,q in zip(line['points'],line['points'][1:]):
    n=max(1,math.ceil(math.dist(p,q)/25))
    for i in range(n):
     f=(i+.5)/n;pt=[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]
     if any(point_inside(pt,poly['outer']['points']) and not any(point_inside(pt,hole['points']) for hole in poly['holes']) for poly in a['polygons']):hits+=1
   if hits:matches[line['name']].append({'osmWayId':line['id'],'sampleCount':hits})
  if matches:
   name,proof=max(matches.items(),key=lambda x:sum(p['sampleCount'] for p in x[1]));n=sum(p['sampleCount'] for p in proof)
   if n>=3:a['identifiedName']=name;a['identificationEvidence']={'method':'25m maximum interval named original OSM centerline interior samples (display label only)','totalInteriorSamples':n,'centerlineWays':proof}
 meta['note']='Exact original water multipolygon/way rings including holes, with projected coordinates. Bounding-box selection is on intersecting ring bounds, so some full rings extend beyond game area. No water elevations or guessed widths.'
 d={'version':1,'origin':ORIGIN,'bounds':BOUNDS,'source':meta,'areas':h.areas,'namedCenterlines':h.centerlines,'stats':{'areas':len(h.areas),'polygons':sum(len(a['polygons']) for a in h.areas),'holes':sum(len(p['holes']) for a in h.areas for p in a['polygons']),'points':sum(len(p['outer']['points'])+sum(len(v['points']) for v in p['holes']) for a in h.areas for p in a['polygons']),'names':dict(collections.Counter(a['name'] for a in h.areas if a['name'])),'skippedInvalidRings':h.skipped}}
 for a in d['areas']:
  for p in a['polygons']:
   assert p['areaM2']>0 and p['outer']['points'][0]==p['outer']['points'][-1] and p['outer']['osmNodeIds'][0]==p['outer']['osmNodeIds'][-1]
 assert any(a.get('identifiedName')=='Donau' or a['name']=='Donau' for a in d['areas']), 'Donau polygon cannot be verified from named centerline'
 assert any(a.get('identifiedName')=='Traun' or a['name']=='Traun' for a in d['areas']), 'Traun polygon cannot be verified'
 out.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8'); gz=out.with_suffix(out.suffix+'.gz');gz.write_bytes(gzip.compress(out.read_bytes(),compresslevel=9,mtime=0))
 print(json.dumps(d['stats'],ensure_ascii=False,indent=2));print('named rivers:',[(a['osmType'],a['id'],a['name'],len(a['polygons']),round(sum(p['areaM2'] for p in a['polygons']))) for a in h.areas if a['name'] in ('Donau','Traun') or a.get('identifiedName') in ('Donau','Traun')]);print('bytes',out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest(),'gzip',gz.stat().st_size,hashlib.sha256(gz.read_bytes()).hexdigest())
if __name__=='__main__':main()
