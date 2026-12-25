#!/usr/bin/env python3
"""Build rail ribbons and a local Bim route from licensed OSM layer-0 ways.
Terrain sampling uses the exact indexed adaptive native GLB, not source DGM
reinterpolation. No derived railway/bridge heights are claimed measured.
"""
import argparse, json, math, hashlib, struct
from pathlib import Path
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('project',type=Path);a=ap.parse_args();root=a.project;sector=json.loads((root/'sector.json').read_text());source_bytes=(root/'osm-tram-sector.json').read_bytes();src=json.loads(source_bytes);bounds=src['sectorBounds'];x0=bounds['minX'];z0=bounds['minZ'];x1=bounds['maxX'];z1=bounds['maxZ']
blob=(root/'city.glb').read_bytes();assert hashlib.sha256(blob).hexdigest()==sector['glbSha256'];n=struct.unpack_from('<I',blob,12)[0];doc=json.loads(blob[20:20+n]);buf=blob[28+n:]
def get(i):
 q=doc['accessors'][i];b=doc['bufferViews'][q['bufferView']];return np.frombuffer(buf,{5126:'<f4',5125:'<u4'}[q['componentType']],count=q['count']*{'SCALAR':1,'VEC2':2,'VEC3':3}[q['type']],offset=b.get('byteOffset',0)).reshape(q['count'],-1)
p=next(m['primitives'][0] for m in doc['meshes'] if m['name']=='terrain');v=get(p['attributes']['POSITION']).astype(float);tri=v[get(p['indices']).reshape(-1,3)];cell=np.clip(((tri.mean(axis=1)[:,[0,2]]-[x0,z0])/2).astype(int),0,204);bins={}
for i,t in enumerate(cell):bins.setdefault(tuple(t),[]).append(i)
def ground(x,z):
 c=tuple(np.clip(np.floor((np.array([x,z])-[x0,z0])/2).astype(int),0,204));tt=tri[bins[c]];aa=tt[:,:,0];bb=tt[:,:,2];den=(bb[:,1]-bb[:,2])*(aa[:,0]-aa[:,2])+(aa[:,2]-aa[:,1])*(bb[:,0]-bb[:,2]);u=((bb[:,1]-bb[:,2])*(x-aa[:,2])+(aa[:,2]-aa[:,1])*(z-bb[:,2]))/den;w=((bb[:,2]-bb[:,0])*(x-aa[:,2])+(aa[:,0]-aa[:,2])*(z-bb[:,2]))/den;t=1-u-w;ok=np.flatnonzero((u>=-.0001)&(w>=-.0001)&(t>=-.0001));
 if not len(ok):raise ValueError((x,z,c))
 k=ok[0];return float(u[k]*tt[k,0,1]+w[k]*tt[k,1,1]+t[k]*tt[k,2,1])
# 0.9m is the source tagged gauge. Rail width and height are modeled aesthetic values.
gauge=.9;half_width=.035;lift=.047;rails=[];total_length=0.;surface_error=[]
def clipped(a,b,margin):
 ax,az=a;bx,bz=b;dx=bx-ax;dz=bz-az;lo=0.;hi=1.
 for p,q in ((-dx,ax-x0-margin),(dx,x1-margin-ax),(-dz,az-z0-margin),(dz,z1-margin-az)):
  if abs(p)<1e-12:
   if q<0:return None
  else:
   k=q/p
   if p<0:lo=max(lo,k)
   else:hi=min(hi,k)
   if lo>hi:return None
 return ((ax+lo*dx,az+lo*dz),(ax+hi*dx,az+hi*dz))
def path_parts(nodes,margin):
 parts=[];part=[]
 for a,b in zip(nodes,nodes[1:]):
  raw=clipped((a['x'],a['z']),(b['x'],b['z']),margin)
  if raw is None:continue
  q,r=raw
  if math.dist(q,r)<1e-6:continue
  if not part or math.dist(q,part[-1])>1e-5:
   if part:parts.append(part)
   part=[q]
  part.append(r)
 if part:parts.append(part)
 return parts

def offset_line(points,distance):
 pts=np.array(points);dirs=np.diff(pts,axis=0);dirs/=np.linalg.norm(dirs,axis=1)[:,None];left=np.stack((-dirs[:,1],dirs[:,0]),axis=1);n=[left[0]]
 for a,b in zip(left,left[1:]):
  v=a+b;v/=np.linalg.norm(v);n.append(v/max(.75,float(v@b)))
 n.append(left[-1]);return pts+np.array(n)*distance

def strip(points,side):
 # Build the two rail edges using the same directional miter; independently
 # sample exact visible ground; recursively split until center/edge midpoint
 # deviation < 4mm. No millimetric survey claim: original OSM transform 1.5m.
 e0=offset_line(points,side*gauge/2-half_width);e1=offset_line(points,side*gauge/2+half_width)
 def p3(p):return (float(p[0]),ground(*p)+lift,float(p[1]))
 def subdiv(a,b,c,d,pa,pb,pc,pd,depth=0):
  ma=(a+c)*.5;mb=(b+d)*.5;pm=p3(ma);pn=p3(mb);mid=(ma+mb)*.5;center=ground(*mid)+lift;err=max(abs(pm[1]-(pa[1]+pc[1])*.5),abs(pn[1]-(pb[1]+pd[1])*.5),abs(center-(pa[1]+pd[1])*.5),abs(center-(pb[1]+pc[1])*.5))
  if depth<12 and (max(np.linalg.norm(c-a),np.linalg.norm(d-b))>.60 or err>.004):
   yield from subdiv(a,b,ma,mb,pa,pb,pm,pn,depth+1);yield from subdiv(ma,mb,c,d,pm,pn,pc,pd,depth+1)
  else:
   surface_error.append(err);yield [pa,pb,pc,pd]
 verts=[]
 for a,b,c,d in zip(e0,e1,e0[1:],e1[1:]):
  for quad in subdiv(a,b,c,d,p3(a),p3(b),p3(c),p3(d)):
   if not verts:verts.extend(quad[:2])
   verts.extend(quad[2:])
 return verts
for way in src['trackWays']:
 assert way['layer']==0 and not way['bridge'] and not way['tunnel'] and way['tags'].get('gauge')=='900'
 for p in path_parts(way['sourceNodes'],.8):
  length=sum(math.dist(a,b) for a,b in zip(p,p[1:]));total_length+=length
  for side in (-1,1):
   r=strip(p,side);rails.append({'osmWayId':way['osmWayId'],'side':side,'pairedEdgeVertices':[[round(q,5) for q in xyz] for xyz in r]})
route=next(r for r in src['routes'] if r['osmRelationId']==32253);path=path_parts(route['groundRuns'][0],2.0);assert len(path)==1;path=path[0];stops={s['osmId']:s for s in src['stops']};target=stops[904551601];samples=[];dist=0.;stop_dist=None
for i,(a,b) in enumerate(zip(path,path[1:])):
 d=math.dist(a,b);n=math.ceil(d/.5)
 for k in range(n+1):
  if i and k==0:continue
  u=k/n;x=a[0]+u*(b[0]-a[0]);z=a[1]+u*(b[1]-a[1]);samples.append([round(dist+u*d,5),round(x,5),round(ground(x,z),5),round(z,5)])
  if math.hypot(x-target['x'],z-target['z'])<.0001:stop_dist=dist+u*d
 dist+=d
assert stop_dist is not None and 21<stop_dist<dist-21
out={'schema':1,'sourceSha256':hashlib.sha256(source_bytes).hexdigest(),'terrainGlbSha256':sector['glbSha256'],'gaugeM':gauge,'railWidthM':2*half_width,'railSurfaceOffsetM':lift,'railSegments':rails,'centerlineLengthM':round(total_length,5),'maxRailQuadInterpolationDeviationM':max(surface_error),'route':{'osmRelationId':32253,'mode':'fictional reversible local demonstrator; no real timetable','stopOsmId':904551601,'stopName':'Hauptplatz','sourceStopLayer':target['sourceLayer'],'stopDistanceM':stop_dist,'lengthM':dist,'samples':samples},'note':'ODbL-derived data and CC BY DGM. Rails rendered only; the track path excludes bridge and tunnel. Gauge sourced 900mm; exact physical deck heights/stop platform geometry not surveyed.'}
(root/'tram-render.json').write_text(json.dumps(out,separators=(',',':'))+'\n');print(json.dumps({'railStrips':len(rails),'railEdgeVertices':sum(len(r['pairedEdgeVertices']) for r in rails),'centerlineLengthM':total_length,'maxRailQuadDeviationM':max(surface_error),'routeLengthM':dist,'stopM':stop_dist,'routeSamples':len(samples),'dataSha256':hashlib.sha256((root/'tram-render.json').read_bytes()).hexdigest()},indent=2));assert max(surface_error)<.025
