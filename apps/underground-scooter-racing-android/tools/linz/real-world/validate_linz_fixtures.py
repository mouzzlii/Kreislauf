#!/usr/bin/env python3
"""Independent original PBF readback for exported point coordinates, retained tags and network roles."""
import collections, gzip, hashlib, json, math, pathlib, sys
import osmium, pyproj
P=pathlib.Path(sys.argv[1]);F=pathlib.Path(sys.argv[2]);D=json.loads(F.read_bytes());points=D['points'];byId={p['osmNodeId']:p for p in points};assert len(byId)==len(points)==D['stats']['pointCount'];assert hashlib.sha256(P.read_bytes()).hexdigest()==D['source']['downloadSha256'];seen={};ctx=collections.defaultdict(list);errors=[];B=D['bounds'];O=D['origin']
# Independent original node/way readback, not using extractor classification or coordinate functions.
class Audit(osmium.SimpleHandler):
 def node(self,n):
  p=byId.get(n.id)
  if p is None:return
  if not n.location.valid() or p['lon']!=n.location.lon or p['lat']!=n.location.lat:errors.append((n.id,'original position differs'));return
  raw=dict(n.tags)
  for k,v in p['tags'].items():
   if raw.get(k)!=v:errors.append((n.id,k,'source tag differs'))
  if p['kind'].startswith('advertising-'):
   assert p['adContentStatus'].startswith('unknown;') and 'advertising' in raw
  if p['bearingDegrees'] is not None:assert p['bearingSourceTag'] in raw
  assert (B['west']<=p['lon']<=B['east'] and B['south']<=p['lat']<=B['north'])
  seen[n.id]=(n.location.lon,n.location.lat)
 def way(self,w):
  h,r=w.tags.get('highway'),w.tags.get('railway')
  if not h and not r:return
  for i,node in enumerate(w.nodes):
   if node.ref not in byId:continue
   ctx[node.ref].append((w.id,i,len(w.nodes),h,r,w.tags.get('name'),w.tags.get('layer'),w.tags.get('bridge'),w.tags.get('tunnel'),w.tags.get('oneway')))
Audit().apply_file(str(P));assert len(seen)==len(points),(len(seen),len(points));assert not errors,errors[:10]
for p in points:
 raw=sorted(ctx[p['osmNodeId']],key=lambda c:(c[0],c[1]));export=[(c['osmWayId'],c['nodeIndex'],c['nodeCount'],c['highway'],c['railway'],c['name'],c['layerTag'],c['bridgeTag'],c['tunnelTag'],c['onewayTag']) for c in p['roadContext']];assert export==raw,(p['osmNodeId'],'context differs')
 role='road-network-node' if any(c[3] for c in raw) else 'rail-network-node' if any(c[4] for c in raw) else 'mapped-standalone-node';assert role==p['locationRole'];assert p['kind'] in p['categories'] and all(k!='tree' for k in p['categories'])
T=pyproj.Transformer.from_crs(4326,31255,always_xy=True);es,ns=T.transform([p['lon'] for p in points],[p['lat'] for p in points]);err=max(math.hypot((e-O['easting'])-p['x'],(O['northing']-n)-p['z']) for p,e,n in zip(points,es,ns));assert err<=0.00072,err
assert dict(collections.Counter(p['kind'] for p in points))==D['stats']['byKind'];assert dict(collections.Counter(k for p in points for k in p['categories']))==D['stats']['byCategory'];gz=F.with_suffix(F.suffix+'.gz');assert gzip.decompress(gz.read_bytes())==F.read_bytes();assert gz.read_bytes()[4:8]==bytes(4)
print(f'PASS original PBF readback: {len(points):,} exact mapped fixture nodes, source coordinates and retained tags, {sum(len(p["roadContext"]) for p in points):,} original road/rail contexts, all roles and categories/counts, no tree category, projection max stored coordinate rounding error {err:.7f} m (not geodetic/physical accuracy), deterministic gzip lossless.')
