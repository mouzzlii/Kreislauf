#!/usr/bin/env python3
"""Independent readback of all retained OSM geographic node IDs / way fragments and exact projection."""
import collections, hashlib, json, math, pathlib, sys
import osmium, pyproj

P=pathlib.Path(sys.argv[1]);D=json.loads(pathlib.Path(sys.argv[2]).read_bytes());N=D['nodes'];W=D['ways'];ids={n[0]:n[1:] for n in N};refs=collections.defaultdict(list);errors=[];read_nodes={};read_ways=set()
assert hashlib.sha256(P.read_bytes()).hexdigest()==D['source']['downloadSha256']
for w in W:refs[w['id']].append(w)
class Audit(osmium.SimpleHandler):
 def node(self,n):
  if n.id in ids:
   assert n.location.valid();read_nodes[n.id]=(n.location.lon,n.location.lat)
 def way(self,w):
  if w.id not in refs:return
  orig=[n.ref for n in w.nodes];positions=collections.defaultdict(list)
  for i,node in enumerate(orig):positions[node].append(i)
  for f in refs[w.id]:
   seq=[N[i][0] for i in f['nodes']];first=seq[0]
   if not any(orig[i:i+len(seq)]==seq for i in positions[first]):errors.append((w.id,f['part'],'noncontiguous original node sequence'))
   for k,v in f['tags'].items():
    if w.tags.get(k)!=v:errors.append((w.id,f['part'],k,v,w.tags.get(k)))
  read_ways.add(w.id)
Audit().apply_file(str(P));assert len(read_nodes)==len(ids),(len(read_nodes),len(ids));assert len(read_ways)==len(refs),(len(read_ways),len(refs));assert not errors,errors[:10]
T=pyproj.Transformer.from_crs(4326,31255,always_xy=True);keys=list(read_nodes);loc=[read_nodes[k] for k in keys];east,north=T.transform([p[0] for p in loc],[p[1] for p in loc]);origin=D['origin'];maxerr=max(math.hypot(ids[i][0]-(x-origin['easting']),ids[i][1]-(origin['northing']-y)) for i,x,y in zip(keys,east,north));assert maxerr<0.00072,maxerr
print(f'PASS original PBF readback: {len(read_nodes):,} source node IDs, {len(read_ways):,} exact original ways / {len(W):,} contiguous fragments and source tags. Projection max rounded storage error {maxerr:.7f} m (not source geodetic accuracy).')
