#!/usr/bin/env python3
"""Read-only integrity and coordinate audit; deliberately no gameplay-physics approval."""
from pathlib import Path
import math, json, statistics, hashlib
here=Path(__file__).resolve().parent
terrain_path=here/'solar-terrain.json'
assert hashlib.sha256(terrain_path.read_bytes()).hexdigest()=='817fa4b3b64f4565697dd88a6426e03be452464c899018e73272af9c5893f461'
t=json.loads(terrain_path.read_text())
m=json.loads((here.parent/'solarcity-prototype.json').read_text())
assert t['originENH']==m['originEPSG31255']
assert t['boundsEN']==[76226.4,346997.4,76500.2,347277.2]
assert t['rowDirection']=='northToSouth'
c,r=t['cols'],t['rows'];w,s,e,n=t['boundsEN'];E,N,H=t['originENH'];g=t['heightsMm']
assert len(g)==c*r==19458==t['audit']['coveredSamples']
assert t['audit']['missingSamples']==0
assert 2*(c-1)*(r-1)==t['audit']['renderTriangles']==38360
assert all(type(x) is int for x in g)
assert abs(min(g)*t['heightScaleM']+H-t['audit']['heightMinM'])<=.0006
assert abs(max(g)*t['heightScaleM']+H-t['audit']['heightMaxM'])<=.0006
dx=(e-w)/(c-1);dz=(n-s)/(r-1)
# Positive Y triangle normals for (a,c,b), (b,c,d) on +X and +Z grid; no degenerate triangles.
assert 0<dx<=2 and 0<dz<=2
assert dx*dz>0
p=m['groups']['GroundSurface']['positions'];diff=[]
for x,y,z in zip(p[::3],p[1::3],p[2::3]):
 u=(x+E-w)/(e-w)*(c-1);v=(n-(N-z))/(n-s)*(r-1)
 assert 0<=u<=c-1 and 0<=v<=r-1
 i,j=min(c-2,math.floor(u)),min(r-2,math.floor(v));u-=i;v-=j
 a,b,k,d=g[j*c+i],g[j*c+i+1],g[(j+1)*c+i],g[(j+1)*c+i+1]
 y_t=(a+(b-a)*u+(k-a)*v if u+v<=1 else d+(k-d)*(1-u)+(b-d)*(1-v))*t['heightScaleM']
 diff.append(y-y_t)
print('Integrity PASS: all terrain samples sourced, all cells valid, same origin and axes.')
print(f'GroundSurface sample comparison ({len(diff)} vertices): median model-minus-terrain {statistics.median(diff):+.3f}m, range {min(diff):+.3f} to {max(diff):+.3f}m, {sum(abs(x)<=1 for x in diff)} within 1m.')
print('NOT APPROVED for physics: GroundSurface vertical discrepancy requires independent validation before deriving collision heights.')
