#!/usr/bin/env python3
"""Check emitted local assets for schema/provenance/coordinate consistency.
Seam and approximate ground differences are diagnostics, not collision approval.
"""
import collections,glob,json,math,statistics
from pathlib import Path
D=Path(__file__).parent
idx=json.loads((D/'city-tile-index.json').read_text());E,N,H=idx['originENH'];assert idx['originENH']==[76309.319,347127.651,248.0]
assert len({t['id'] for t in idx['tiles']})==len(idx['tiles']);assert all('terrain' in t for t in idx['tiles']);byid={t['id']:t for t in idx['tiles']};ts={};n=0;ids=collections.Counter();records=[];seams=[]
for p in sorted(D.glob('H_*-terrain.json')):
 d=json.loads(p.read_text());ts[d['tile'][2:]]=d;assert len(d['heightsMm'])==d['cols']*d['rows'] and all(isinstance(v,int) for v in d['heightsMm']);assert d['boundsEN']==byid[d['tile'][2:]]['boundsEN'];assert d['source']['url']==byid[d['tile'][2:]]['terrain']['url'];assert d['license']=='CC BY 4.0';assert len(d['source']['sha256'])==64;n+=d['audit']['sourceTriangles']
for i,t in ts.items():
 for j,s in ts.items():
  if i>=j:continue
  a,b=t['boundsEN'],s['boundsEN'];r=t['rows'];c=t['cols'];u=t['heightsMm'];v=s['heightsMm']
  if a[0]==b[0] and a[1]==b[3]:x=u[-c:];y=v[:c]
  elif a[0]==b[0] and a[3]==b[1]:x=u[:c];y=v[-c:]
  elif a[1]==b[1] and a[2]==b[0]:x=u[c-1::c];y=v[::c]
  elif a[1]==b[1] and a[0]==b[2]:x=u[::c];y=v[c-1::c]
  else:continue
  ds=[abs(q-w) for q,w in zip(x,y)];seams.append({'tiles':[i,j],'maxMm':max(ds),'n':len(ds),'nAbove20cm':sum(v>200 for v in ds),'medianMm':statistics.median(ds),'indicesAbove20cm':[i for i,v in enumerate(ds) if v>200]})
for p in sorted(D.glob('M_*-visual.json')):
 d=json.loads(p.read_text());assert len(d['buildings'])==d['audit']['renderBuildings'];assert sum(d['audit']['skipped'].values())+len(d['buildings'])==d['audit']['sourceBuildings'];assert d['boundsEN']==byid[d['tile'][2:]]['boundsEN'];assert d['source']['url']==byid[d['tile'][2:]]['building']['url'];assert d['license']=='CC BY 4.0';assert len(d['source']['sha256'])==64;t=ts.get(d['tile'][2:]);delta=[];count=0
 for b in d['buildings']:
  assert b['roofY']>b['groundY'];assert all(math.isfinite(v) for v in (b['roofY'],b['groundY']));ids[b['sourceId']]+=1
  for f in b['footprints']:
   assert len(f)>=1
   for ring in f:
    assert len(ring)>=3 and all(len(p)==2 and all(math.isfinite(v) for v in p) for p in ring);count+=len(ring)
  if t:
   f=max(b['footprints'],key=lambda f:len(f[0]))[0];x=sum(p[0] for p in f)/len(f)+E; y=N-sum(p[1] for p in f)/len(f); q=t['boundsEN'];i=(x-q[0])/(q[2]-q[0])*(t['cols']-1);j=(q[3]-y)/(q[3]-q[1])*(t['rows']-1)
   if 0<=i<t['cols']-1 and 0<=j<t['rows']-1:
    I=int(i);J=int(j);a=i-I;c=j-J;g=t['heightsMm'];w=t['cols'];h=((1-c)*((1-a)*g[J*w+I]+a*g[J*w+I+1])+c*((1-a)*g[(J+1)*w+I]+a*g[(J+1)*w+I+1]))*.001;delta.append(b['groundY']-h)
 rec={'name':d['tile'],'sourceBuildings':d['audit']['sourceBuildings'],'visualBuildings':len(d['buildings']),'ringVertices':count}
 if delta:rec['diagnosticGroundMinMinusCoarseTerrainCentroid']={'n':len(delta),'medianM':round(statistics.median(delta),3),'minM':round(min(delta),3),'maxM':round(max(delta),3),'within1m':sum(abs(v)<=1 for v in delta)}
 records.append(rec)
assert all(v==1 for v in ids.values());assert sum(v['visualBuildings'] for v in records)==len(ids)
print(json.dumps({'indexTiles':len(idx['tiles']),'indexedTerrainSources':sum('terrain' in t for t in idx['tiles']),'indexedBuildingSources':sum('building' in t for t in idx['tiles']),'terrainChunks':len(ts),'sourceTriangles':n,'samples':sum(t['audit']['coveredSamples'] for t in ts.values()),'uniqueVisualBuildings':len(ids),'visualChunks':records,'seams':seams,'physicsApproved':False},indent=2))
