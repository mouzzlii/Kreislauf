#!/usr/bin/env python3
"""Independent checks of Bim placement against the actual GLB and OSM subset."""
import argparse,json,math,hashlib,struct
from pathlib import Path
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('project',type=Path);a=ap.parse_args();p=a.project;raw=(p/'city.glb').read_bytes();src_bytes=(p/'osm-tram-sector.json').read_bytes();src=json.loads(src_bytes);d=json.loads((p/'tram-render.json').read_text());assert hashlib.sha256(raw).hexdigest()==d['terrainGlbSha256']=='77939165f8b0406967c7f2854434f795b06877b54beec72365d1858ecd3660b9';assert hashlib.sha256(src_bytes).hexdigest()==d['sourceSha256'];assert d['gaugeM']==.9
n=struct.unpack_from('<I',raw,12)[0];doc=json.loads(raw[20:20+n]);buf=raw[28+n:]
def get(i):
 a=doc['accessors'][i];b=doc['bufferViews'][a['bufferView']];return np.frombuffer(buf,{5126:'<f4',5125:'<u4'}[a['componentType']],count=a['count']*{'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']],offset=b.get('byteOffset',0)).reshape(a['count'],-1)
m=next(x['primitives'][0] for x in doc['meshes'] if x['name']=='terrain');v=get(m['attributes']['POSITION']).astype(float);t=v[get(m['indices']).reshape(-1,3)];b=src['sectorBounds'];o=np.array([b['minX'],b['minZ']]);cells=np.clip(np.floor((t.mean(axis=1)[:,[0,2]]-o)/2).astype(int),0,204);bins={}
for i,j in enumerate(cells):bins.setdefault(tuple(j),[]).append(i)
def hgt(point):
 c=tuple(np.clip(np.floor((point-o)/2).astype(int),0,204));tt=t[bins[c]]
 for tri in tt:
  xz=tri[:,[0,2]];a=xz[1]-xz[0];b=xz[2]-xz[0];c=point-xz[0];den=a[0]*b[1]-a[1]*b[0];u=(c[0]*b[1]-c[1]*b[0])/den;v=(a[0]*c[1]-a[1]*c[0])/den
  if min(u,v,1-u-v)>-.0001:return float(tri[0,1]*(1-u-v)+tri[1,1]*u+tri[2,1]*v)
 raise ValueError(point)
def near(line,points):
 a=line[:-1];dif=line[1:]-a;norm=(dif*dif).sum(axis=1);dd=points[:,None,:]-a[None,:,:];u=np.clip((dd*dif[None,:,:]).sum(axis=2)/norm[None,:],0,1);return np.min(np.linalg.norm(dd-u[:,:,None]*dif[None,:,:],axis=2),axis=1)
ways={w['osmWayId']:np.array([[n['x'],n['z']] for n in w['sourceNodes']]) for w in src['trackWays']};assert len(ways)==13;actual_edges={frozenset((a['id'],b['id'])):w['osmWayId'] for w in src['trackWays'] for a,b in zip(w['sourceNodes'],w['sourceNodes'][1:])};assert len(actual_edges)==88
for r in src['routes']:
 for run in r['groundRuns']:
  for a,b in zip(run,run[1:]): assert actual_edges[frozenset((a['id'],b['id']))]==b['edgeFromPreviousWayId']
rail_vertex_error=[];rail_mid_error=[];widths=[];offsets=[]
for strip in d['railSegments']:
 a=np.array(strip['pairedEdgeVertices']);q=a[:,[0,2]].reshape(-1,2,2);center=q.mean(axis=1);w=np.linalg.norm(q[:,1]-q[:,0],axis=1);widths.extend(w);offsets.extend(near(ways[strip['osmWayId']],center));rail_vertex_error.extend([abs(p[1]-hgt(p[[0,2]])-.047) for p in a]);quad=a.reshape(-1,2,3)
 for p,q in zip(quad,quad[1:]):
  for tri in ((p[0],q[0],p[1]),(p[1],q[0],q[1])):
   c=np.mean(tri,axis=0);rail_mid_error.append(abs(c[1]-hgt(c[[0,2]])-.047))
assert len(d['railSegments'])==26 and max(rail_vertex_error)<.00015 and max(rail_mid_error)<.008;assert min(widths)>.069 and max(widths)<.10;assert min(offsets)>.40 and max(offsets)<.62
r=d['route'];a=np.asarray(r['samples']);line=next(x for x in src['routes'] if x['osmRelationId']==r['osmRelationId'])['groundRuns'][0];line=np.array([[p['x'],p['z']] for p in line]);e=near(line,a[:,[1,3]]);assert max(e)<.00002;err=abs(a[:,2]-np.array([hgt(q) for q in a[:,[1,3]]]));assert max(err)<.00015;s=next(x for x in src['stops'] if x['osmId']==r['stopOsmId']);stop=a[np.argmin(abs(a[:,0]-r['stopDistanceM']))];assert math.hypot(stop[1]-s['x'],stop[3]-s['z'])<.00002;assert abs(a[-1,0]-r['lengthM'])<.00002
print(json.dumps({'source_way_count':len(ways),'original_edge_count':len(actual_edges),'rail_strips':len(d['railSegments']),'rail_vertices':len(rail_vertex_error),'rail_max_vertical_error_m':max(rail_vertex_error),'rail_max_centroid_error_m':max(rail_mid_error),'rail_width_m':[min(widths),max(widths)],'centerline_offset_m':[min(offsets),max(offsets)],'route_source_segment_deviation_m':float(max(e)),'route_height_error_m':float(max(err)),'verified_stop_osm_id':r['stopOsmId'],'verified_stop_source_layer':s['sourceLayer']},indent=2));print('TRAM_GEOMETRY_PASS')
