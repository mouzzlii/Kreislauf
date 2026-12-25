#!/usr/bin/env python3
"""Reproject native 410 m sector terrain onto original DORIS 0.5m samples.
2m render/collision grid refines to 0.5m at high residuals; no image generation,
vertical shifts of official buildings, or claimed measured road-deck geometry.
Existing pavement triangles are spatially clipped onto matching terrain triangles.
"""
import argparse, gzip, hashlib, json, math, struct
from pathlib import Path
import numpy as np
ap=argparse.ArgumentParser(); ap.add_argument('original_project',type=Path); ap.add_argument('dgm_dir',type=Path);ap.add_argument('output_project',type=Path); a=ap.parse_args()
sector=json.loads((a.original_project/'sector.json').read_text()); manifest=json.loads((a.dgm_dir/'Linz-Hauptplatz-DGM05m-manifest.json').read_text());samples=gzip.decompress((a.dgm_dir/'Linz-Hauptplatz-DGM05m.f32.gz').read_bytes()); assert hashlib.sha256(samples).hexdigest()==manifest['sha256Float32LE']; grid=np.frombuffer(samples,dtype='<f4').reshape(manifest['rows'],manifest['cols']).astype(np.float64)-manifest['origin']['H'];assert np.isfinite(grid).all() and grid.max()<30 and grid.min()>0
origin=np.asarray(sector['origin']);bounds=sector['terrainBounds'];assert bounds==manifest['localBoundsXZ'];x0=bounds['minX']-origin[0];z0=bounds['minZ']-origin[2];step=2.;h=grid[::4,::4];nz,nx=h.shape; assert nx==nz==206; assert (nx-1)*step==bounds['maxX']-bounds['minX'];assert (nz-1)*step==bounds['maxZ']-bounds['minZ']
# GLB replacement keeps every original non-terrain accessor and image byte-for-byte.
raw=(a.original_project/'city.glb').read_bytes();assert hashlib.sha256(raw).hexdigest()==sector['glbSha256'];magic,v,total=struct.unpack_from('<III',raw); assert magic==0x46546c67 and v==2 and total==len(raw);n,k=struct.unpack_from('<II',raw,12);assert k==0x4e4f534a;doc=json.loads(raw[20:20+n]);sz,bk=struct.unpack_from('<II',raw,20+n);assert bk==0x004e4942;old=raw[28+n:28+n+sz];blob=bytearray(old)
def access(i):
 q=doc['accessors'][i]; bv=doc['bufferViews'][q['bufferView']]; dt={5126:'<f4',5125:'<u4',5123:'<u2'}[q['componentType']];dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[q['type']];assert 'byteStride' not in bv;return np.frombuffer(old,dtype=dt,count=q['count']*dim,offset=bv.get('byteOffset',0)+q.get('byteOffset',0)).reshape(-1,dim)
def acc(arr,n,index=False):
 ar=np.asarray(arr,dtype='<u4' if index else '<f4').reshape(-1,n); assert len(ar)>0 and np.isfinite(ar).all();blob.extend(b'\0'*(-len(blob)%4)); bi=len(doc['bufferViews']);doc['bufferViews'].append({'buffer':0,'byteOffset':len(blob),'byteLength':ar.nbytes,'target':34963 if index else 34962});blob.extend(ar.tobytes()); ai=len(doc['accessors']);q={'bufferView':bi,'componentType':5125 if index else 5126,'count':len(ar),'type':{1:'SCALAR',2:'VEC2',3:'VEC3'}[n]};
 if n==3:q.update(min=ar.min(axis=0).tolist(),max=ar.max(axis=0).tolist())
 doc['accessors'].append(q); return ai
# 2m base cells; subdivide at original 0.5m posts wherever coarse interpolation
# exceeds 0.18m. Transition cells share all refined edge vertices, connected by
# a true source center. Iterate until transition error <= 0.25m everywhere.
N=nx-1
rr,cc=np.indices((N,N));flag=np.zeros((N,N),dtype=bool)
for iz in range(5):
 for ix0 in range(5):
  u=ix0/4;v=iz/4
  est=(1-u-v)*h[:-1,:-1]+u*h[:-1,1:]+v*h[1:,:-1] if u+v<=1 else (u+v-1)*h[1:,1:]+(1-u)*h[1:,:-1]+(1-v)*h[:-1,1:]
  flag|=abs(est-grid[rr*4+iz,cc*4+ix0])>.18

def marked(c,r):return 0<=c<N and 0<=r<N and bool(flag[r,c])
def topology(c,r):
 if marked(c,r):return [tri for j in range(4) for i in range(4) for tri in (((i,j),(i,j+1),(i+1,j)),((i,j+1),(i+1,j+1),(i+1,j)))]
 sides=(marked(c-1,r),marked(c,r+1),marked(c+1,r),marked(c,r-1))
 if not any(sides):return [((0,0),(0,4),(4,0)),((0,4),(4,4),(4,0))]
 corners=((0,0),(0,4),(4,4),(4,0));edge=[]
 for i,fine in enumerate(sides):
  ax,az=corners[i];bx,bz=corners[(i+1)%4];edge.extend((ax+(bx-ax)*j//4,az+(bz-az)*j//4) for j in range(4 if fine else 1))
 return [((2,2),edge[i],edge[(i+1)%len(edge)]) for i in range(len(edge))]
def bary(t,x,z):
 (a,b),(c,d),(e,f)=t;den=(d-f)*(a-e)+(e-c)*(b-f);l=((d-f)*(x-e)+(e-c)*(z-f))/den;m=((f-b)*(x-e)+(a-e)*(z-f))/den;return l,m,1-l-m
def cell_height(c,r,x,z):
 for t in topology(c,r):
  w=bary(t,x,z)
  if min(w)>=-1e-8:return sum(g*grid[r*4+iz,c*4+ix] for g,(ix,iz) in zip(w,t))
 raise ValueError((c,r,x,z))
for attempt in range(N*N):
 transitions=set()
 for r,c in np.argwhere(flag):
  for dc,dr in ((-1,0),(1,0),(0,-1),(0,1)):
   x,z=int(c)+dc,int(r)+dr
   if 0<=x<N and 0<=z<N and not marked(x,z):transitions.add((x,z))
 extra=[]
 for c,r in transitions:
  if max(abs(cell_height(c,r,x,z)-grid[r*4+z,c*4+x]) for x in range(5) for z in range(5))>.25:extra.append((c,r))
 if not extra:break
 for c,r in extra:flag[r,c]=True
else:raise RuntimeError('refinement failed')
point_ids={}; verts=[];uv=[];indices=[];cells={}
def vid(x,z):
 key=(x,z)
 if key not in point_ids:point_ids[key]=len(verts);verts.append((x0+x*.5,grid[z,x],z0+z*.5));uv.append((x/820,z/820))
 return point_ids[key]
for r in range(N):
 for c in range(N):
  tt=topology(c,r);cells[c,r]=tt
  for t in tt:indices.extend(vid(c*4+x,r*4+z) for x,z in t)
verts=np.asarray(verts);ix=np.asarray(indices);norm=np.zeros_like(verts);tri=verts[ix.reshape(-1,3)];face=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);assert face[:,1].min()>0
for k in range(3):np.add.at(norm,ix.reshape(-1,3)[:,k],face)
norm/=np.linalg.norm(norm,axis=1,keepdims=True)
def sample(x,z):
 gx=(x-x0)/step;gz=(z-z0)/step;c=max(0,min(N-1,int(math.floor(gx))));r=max(0,min(N-1,int(math.floor(gz))));u=max(0.,min(4.,(gx-c)*4));v=max(0.,min(4.,(gz-r)*4));return cell_height(c,r,u,v)
print('ADAPTIVE',int(flag.sum()),len(transitions),'triangles',len(ix)//3,'verts',len(verts))
mesh={m['name']:m['primitives'][0] for m in doc['meshes']};t=mesh['terrain'];t['attributes']={'POSITION':acc(verts,3),'NORMAL':acc(norm,3),'TEXCOORD_0':acc(uv,2)};t['indices']=acc(ix,1,True)
# clip in local grid coordinates: polygon vertices carry x,z and both UV pairs.
def clip(poly,f):
 if len(poly)<3:return []
 out=[]; p=poly[-1]; fp=f(p)
 for c in poly:
  fc=f(c)
  if (fp>=-1e-10)!=(fc>=-1e-10):
   t=fp/(fp-fc);out.append(tuple(v+t*(w-v) for v,w in zip(p,c)))
  if fc>=-1e-10:out.append(c)
  p,fp=c,fc
 return out
def area(a,b,c):return ((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*.5
def cellclip(p,c,r):
 for f in (lambda v:v[0]-c,lambda v:c+1-v[0],lambda v:v[1]-r,lambda v:r+1-v[1]):
  p=clip(p,f)
  if len(p)<3:return []
 return p
sreports={}
for name,p in mesh.items():
 if not name.startswith('surface_'):continue
 aa=p['attributes'];pos=access(aa['POSITION']);u0=access(aa['TEXCOORD_0']);u1=access(aa['TEXCOORD_1']);original=access(p['indices']).reshape(-1,3); lines=np.concatenate((((pos[:,0:1]-x0)/step),((pos[:,2:3]-z0)/step),u0,u1),axis=1).astype(float);outv=[];outn=[];outu=[];outu1=[];outi=[];seen={};orig_area=0.;out_area=0.
 # 3cm lift is constant in y, so both rendering and collision match at every point; no overlay collider.
 def vertex(v,c,r,t):
  gx,gz,uu,vv,u2,v2=v;wx=x0+gx*step;wz=z0+gz*step;w=bary(t,(gx-c)*4,(gz-r)*4);normalize=sum(g*norm[point_ids[(c*4+xx,r*4+zz)]] for g,(xx,zz) in zip(w,t));normalize/=np.linalg.norm(normalize)
  key=tuple(round(float(x),7) for x in v)
  if key not in seen:
   seen[key]=len(outv);outv.append((wx,sample(wx,wz)+.03,wz));outn.append(normalize.tolist());outu.append((uu,vv));outu1.append((u2,v2))
  return seen[key]
 for tri in original:
  poly=list(map(tuple,lines[tri]));orig_area+=abs(area(*poly))*step*step
  minx=max(0,int(math.floor(min(v[0] for v in poly))));maxx=min(nx-2,int(math.floor(max(v[0] for v in poly))));minz=max(0,int(math.floor(min(v[1] for v in poly))));maxz=min(nz-2,int(math.floor(max(v[1] for v in poly))))
  for r in range(minz,maxz+1):
   for c in range(minx,maxx+1):
    pcell=cellclip(poly,c,r)
    if len(pcell)<3:continue
    for t in cells[c,r]:
     q=pcell
     tr=[(c+xx/4,r+zz/4) for xx,zz in t]
     for m0,m1 in zip(tr,tr[1:]+tr[:1]):
      q=clip(q,lambda v:-(m1[0]-m0[0])*(v[1]-m0[1])+(m1[1]-m0[1])*(v[0]-m0[0]))
      if len(q)<3:break
     if len(q)<3:continue
     for j in range(1,len(q)-1):
      ar=area(q[0],q[j],q[j+1]);
      if abs(ar)<1e-10:continue
      out_area+=abs(ar)*step*step;out_i=[vertex(v,c,r,t) for v in (q[0],q[j],q[j+1])]
      if len(set(out_i))==3:outi.extend(out_i)
 assert abs(orig_area-out_area)<.05,(name,orig_area,out_area)
 p['attributes']={'POSITION':acc(outv,3),'NORMAL':acc(outn,3),'TEXCOORD_0':acc(outu,2),'TEXCOORD_1':acc(outu1,2)};p['indices']=acc(outi,1,True);sreports[name]={'original_triangles':len(original),'new_triangles':len(outi)//3,'original_area_m2':orig_area,'new_area_m2':out_area,'vertical_lift_m':.03}
# Repack original byte buffer and new accessors. (Original accessors remain valid for provenance.)
blob.extend(b'\0'*(-len(blob)%4));doc['buffers'][0]['byteLength']=len(blob);j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4);out=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(blob))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(blob),b'BIN\0')+blob
old_spawn_y=sector['spawn'][1];sector['spawn'][1]=float(sample(sector['spawn'][0],sector['spawn'][2]));sector['glbSha256']=hashlib.sha256(out).hexdigest();sector['glbBytes']=len(out);sector['triangles']=sum(doc['accessors'][p['indices']]['count']//3 for p in mesh.values());sector['terrainUpgrade']={'source':manifest['source'],'catalog':manifest['catalog'],'rawSha256':manifest['sha256Float32LE'],'sourceSpacingM':.5,'renderCollisionSpacingM':[.5,2.0],'refinedCells':int(flag.sum()),'transitionCells':len(transitions),'renderVertices':len(verts),'renderTriangles':len(ix)//3,'sourceNodesPreserved':True,'surfaceClipping':sreports,'spawnHeightOldM':old_spawn_y,'spawnHeightNewM':sector['spawn'][1],'heightRangeRelativeM':[float(verts[:,1].min()),float(verts[:,1].max())],'limitations':'Bare-earth terrain; no measured curbs/road-decks; source mesh geometry remains untouched.'}
(a.output_project/'city.glb').write_bytes(out);(a.output_project/'sector.json').write_text(json.dumps(sector,indent=2));print(json.dumps(sector['terrainUpgrade'],indent=2));print('NEW_GLB',sector['glbBytes'],sector['glbSha256'])
