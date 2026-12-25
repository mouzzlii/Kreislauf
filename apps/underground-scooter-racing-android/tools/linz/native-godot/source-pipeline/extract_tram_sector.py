#!/usr/bin/env python3
"""Re-extract native Hauptplatz tram data from canonical ODbL roads parts.
Reads actual existing (gzip) corridor database, preserves way/OSM node IDs, layer,
bridge/tunnel and source route sequence. Does not claim measurement accuracy.
"""
import argparse,gzip,hashlib,json
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('roads_parts',type=Path);ap.add_argument('reference',type=Path);a=ap.parse_args();ref=json.loads(a.reference.read_text());parts=sorted(a.roads_parts.glob('part-*'));assert len(parts)==12
raw=[]
for p,sha in zip(parts,ref['sourcePartGitBlobShas']):
 b=p.read_bytes();assert hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()==sha;raw.append(b)
src=json.loads(gzip.decompress(b''.join(raw)));assert src['source']==ref['source'] and src['origin']==ref['origin'];ox,_,oz=ref['sectorOrigin'];bounds=ref['sectorBounds']
def node(i):
 n,x,z=src['nodes'][i];return {'id':n,'x':round(x-ox,3),'z':round(z-oz,3)}
def crosses(a,b):
 dx=b['x']-a['x'];dz=b['z']-a['z'];lo=0.;hi=1.
 for p,q in ((-dx,a['x']-bounds['minX']),(dx,bounds['maxX']-a['x']),(-dz,a['z']-bounds['minZ']),(dz,bounds['maxZ']-a['z'])):
  if p==0:
   if q<0:return False
  else:
   k=q/p
   if p<0:lo=max(lo,k)
   else:hi=min(hi,k)
   if lo>hi:return False
 return True
eligible=[w for w in src['ways'] if w['kind']=='tram' and w['layer']==0 and not w['bridge'] and not w['tunnel']];edge={};ways=[]
for w in eligible:
 runs=[];run=[]
 for x,y in zip(w['nodes'],w['nodes'][1:]):
  edge[(x,y)]=edge[(y,x)]=w
  a,b=node(x),node(y)
  if crosses(a,b):
   if not run:run=[a]
   run.append(b)
  elif run:runs.append(run);run=[]
 if run:runs.append(run)
 for run in runs:ways.append({'osmWayId':w['id'],'part':w['part'],'tags':w['tags'],'layer':w['layer'],'bridge':w['bridge'],'tunnel':w['tunnel'],'sourceNodes':run})
assert ways==ref['trackWays']
routes=[]
for r in src['tramRoutes']:
 if r['id'] not in (32253,1149418):continue
 runs=[];run=[];nodes=r['continuousRuns'][0]['nodes']
 for x,y in zip(nodes,nodes[1:]):
  a,b=node(x),node(y)
  if (x,y) in edge and crosses(a,b):
   if not run:run=[a]
   b['edgeFromPreviousWayId']=edge[(x,y)]['id'];run.append(b)
  elif run:runs.append(run);run=[]
 if run:runs.append(run)
 routes.append({'osmRelationId':r['id'],'ref':r['ref'],'from':r['from'],'to':r['to'],'groundRuns':runs})
assert routes==ref['routes'];stops=[]
for s in src['tramStops']:
 x=round(s['x']-ox,3);z=round(s['z']-oz,3)
 if bounds['minX']<=x<=bounds['maxX'] and bounds['minZ']<=z<=bounds['maxZ']:stops.append({'osmId':s['osmId'],'name':s['name'],'x':x,'z':z,'sourceLayer':s['layer']})
assert stops==ref['stops']; print('EXACT_SOURCE_SUBSET_PASS ways=%d segments=%d routes=%d stops=%d'%(len(ways),sum(len(w['sourceNodes'])-1 for w in ways),len(routes),len(stops)))
