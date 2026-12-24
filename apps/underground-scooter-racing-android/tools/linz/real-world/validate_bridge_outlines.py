#!/usr/bin/env python3
"""Read all actual bridge polygon source node sequences from original PBF; verify projections and overlap tests."""
import collections,gzip,hashlib,json,math,pathlib,sys
import osmium,pyproj
from extract_osm_bridge_outlines import seg_intervals,merge_intervals
P=pathlib.Path(sys.argv[1]);J=pathlib.Path(sys.argv[2]);D=json.loads(J.read_bytes());byId={(a['osmType'],a['osmId']):a for a in D['areas']};seen={};T=pyproj.Transformer.from_crs(4326,31255,always_xy=True);o=D['origin'];assert len(byId)==D['stats']['outlines']==len(D['areas']);assert hashlib.sha256(P.read_bytes()).hexdigest()==D['source']['downloadSha256'];errors=[];maxerr=0.
class Audit(osmium.SimpleHandler):
 def area(self,a):
  key=('way' if a.from_way() else 'relation',a.orig_id());q=byId.get(key)
  if q is None:return
  assert q['sourceTags']==dict(a.tags);original={}
  for outer in a.outer_rings():
   rings=[[(n.ref,n.lon,n.lat) for n in r if n.location.valid()] for r in [outer,*list(a.inner_rings(outer))]];original[tuple(n[0] for n in rings[0])]=rings
  global maxerr
  for part in q['polygons']:
   rings=original[tuple(part['outer']['osmNodeIds'])];bySeq={tuple(n[0] for n in r):r for r in rings};assert len(bySeq)==1+len(part['holes'])
   for r in [part['outer'],*part['holes']]:
    arr=bySeq[tuple(r['osmNodeIds'])];assert len(arr)==len(r['points']);assert r['osmNodeIds'][0]==r['osmNodeIds'][-1] and r['points'][0]==r['points'][-1];assert all(x!=y for x,y in zip(r['points'],r['points'][1:]))
    e,n=T.transform([q[1] for q in arr],[q[2] for q in arr]);maxerr=max(maxerr,max(math.hypot(x-o['easting']-p[0],o['northing']-y-p[1]) for x,y,p in zip(e,n,r['points'])))
  assert q['deckHeightM'] is None and q['driveableWidthM'] is None;seen[key]=True
Audit().apply_file(str(P),locations=True,idx='flex_mem');assert len(seen)==len(byId) and maxerr<.00072
# Independent expected geometric interval tests (not rendered or map assets).
shape={'outer':{'points':[[0,0],[10,0],[10,10],[0,10],[0,0]]},'holes':[{'points':[[4,4],[6,4],[6,6],[4,6],[4,4]]}],'boundsXZ':[0,0,10,10]}
assert seg_intervals([-5,5],[15,5],shape)==[[.25,.45],[.55,.75]]
assert seg_intervals([1,1],[9,1],shape)==[[0.,1.]]
assert seg_intervals([-5,-5],[-1,-1],shape)==[]
assert seg_intervals([-5,0],[15,0],shape)==[[.25,.75]]
assert seg_intervals([4.5,4.5],[5.5,5.5],shape)==[]
assert merge_intervals([[0,.5],[.4,1]])==[[0,1]]
n=byId['way',85676904];assert n['layerTag']=='1' and n['name']=='Nibelungenbrücke';poly=n['polygons'][0]
for key,id in [('solarCity->Urfahr',117357064),('Urfahr->solarCity',117353948)]:
 r=next(s for s in D['routeOutlineAudit'][key]['segments'] if id in s['osmWayIds']);assert r['deckHeightM'] is None and r['sourceWidthMeters']==[None];assert abs(sum(b-a for a,b in seg_intervals(*r['endpointsXZ'],poly))-1.)<1e-9
G=J.with_suffix(J.suffix+'.gz');assert gzip.decompress(G.read_bytes())==J.read_bytes() and G.read_bytes()[4:8]==bytes(4)
print(f'PASS {len(seen)} exact original OSM bridge ways/relations, source ring sequences/holes/tags, projection rounding error {maxerr:.7f}m, segment/polygon geometric interval tests incl hole/boundary, both actual Nibelungenbrücke sidepaths fully inside source outline, unknown deck/width kept null, gzip exact.')
