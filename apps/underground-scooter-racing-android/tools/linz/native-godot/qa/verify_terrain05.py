#!/usr/bin/env python3
"""Independent numerical verifier: read actual GLBs and source samples, no import of builder."""
import argparse,gzip,hashlib,json,struct
from pathlib import Path
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('project',type=Path);ap.add_argument('baseline',type=Path);ap.add_argument('dgm',type=Path);a=ap.parse_args()
sec=json.loads((a.project/'sector.json').read_text());m=json.loads((a.dgm/'Linz-Hauptplatz-DGM05m-manifest.json').read_text());r=gzip.decompress((a.dgm/'Linz-Hauptplatz-DGM05m.f32.gz').read_bytes());assert hashlib.sha256(r).hexdigest()==m['sha256Float32LE'];src=np.frombuffer(r,'<f4').reshape(821,821).astype(float)-m['origin']['H'];sub=src[::4,::4];o=sec['origin'];b=m['localBoundsXZ'];x0=b['minX']-o[0];z0=b['minZ']-o[2];step=2

def glb(root):
 bytes=(root/'city.glb').read_bytes();size,kind=struct.unpack_from('<II',bytes,12);assert kind==0x4e4f534a;doc=json.loads(bytes[20:20+size]);n,v=struct.unpack_from('<II',bytes,20+size);assert v==0x004e4942;buf=bytes[28+size:28+size+n];assert len(buf)==n
 def read(i):
  q=doc['accessors'][i];bs=doc['bufferViews'][q['bufferView']];return np.frombuffer(buf,{5126:'<f4',5125:'<u4'}[q['componentType']],count=q['count']*{'SCALAR':1,'VEC2':2,'VEC3':3}[q['type']],offset=bs.get('byteOffset',0)).reshape(q['count'],-1)
 return bytes,doc,buf,read,{m['name']:m['primitives'][0] for m in doc['meshes']}
raw,doc,buf,get,meshes=glb(a.project);old,od,ob,og,oms=glb(a.baseline);assert hashlib.sha256(raw).hexdigest()==sec['glbSha256'];assert len(raw)==sec['glbBytes'];assert buf[:len(ob)]==ob;assert doc['materials']==od['materials'] and doc['images']==od['images'] and doc['textures']==od['textures'];assert set(meshes)==set(oms)
for name,p in meshes.items():
 if name!='terrain' and not name.startswith('surface_'): assert p==oms[name],name
 ix=get(p['indices']);verts=get(p['attributes']['POSITION']);assert ix.min()>=0 and ix.max()<len(verts) and np.isfinite(verts).all()

# Read the actual indexed mesh; derive cell and edge topology independently.
terrain=meshes['terrain'];v=get(terrain['attributes']['POSITION']);ix=get(terrain['indices']).reshape(-1,3);q=sec['terrainUpgrade'];assert len(v)==q['renderVertices'] and len(ix)==q['renderTriangles'];coords=np.rint((v[:,[0,2]]-[x0,z0])/.5).astype(int);assert np.max(abs(v[:,[0,2]]-([x0,z0]+coords*.5)))<.00003;assert np.array_equal(v[:,1],src[coords[:,1],coords[:,0]].astype('f4'));assert len(np.unique(coords,axis=0))==len(v)
tri=coords[ix];area2=((tri[:,1,0]-tri[:,0,0])*(tri[:,2,1]-tri[:,0,1])-(tri[:,1,1]-tri[:,0,1])*(tri[:,2,0]-tri[:,0,0]));assert np.all(area2<0);assert -area2.sum()==2*820*820
edges=np.sort(np.concatenate([ix[:,[0,1]],ix[:,[1,2]],ix[:,[2,0]]]),axis=1);unique,edgecounts=np.unique(edges,axis=0,return_counts=True);assert np.all((edgecounts==1)|(edgecounts==2));bound=coords[unique[edgecounts==1]];assert np.all((bound[:,:,0]==0).all(axis=1)|(bound[:,:,0]==820).all(axis=1)|(bound[:,:,1]==0).all(axis=1)|(bound[:,:,1]==820).all(axis=1)), 'terrain crack';assert np.sum(abs(bound[:,0]-bound[:,1]))==4*820
cell=np.clip((tri.mean(axis=1)/4).astype(int),0,204);cellid=cell[:,1]*205+cell[:,0];assert np.all((tri>=cell[:,None,:]*4)&(tri<=cell[:,None,:]*4+4));area=np.bincount(cellid,weights=-area2,minlength=205*205);assert np.all(area==32)
counts=np.bincount(cellid,minlength=205*205);order=np.argsort(cellid);starts=np.concatenate(([0],np.cumsum(counts)));detailed=set(np.flatnonzero(counts!=2));# The 2-triangle baseline cell must use the exact expected diagonal.
for cid in np.flatnonzero(counts==2):
 c=cid%205;r=cid//205;tt=tri[order[starts[cid]:starts[cid+1]]]-[c*4,r*4];std={tuple(sorted(((0,0),(0,4),(4,0)))),tuple(sorted(((0,4),(4,4),(4,0))))};assert {tuple(sorted(map(tuple,t))) for t in tt}==std

def sample(v):
 x=np.clip((v[:,0]-x0)/2,0,205);z=np.clip((v[:,2]-z0)/2,0,205);c=np.minimum(204,np.floor(x).astype('int'));r=np.minimum(204,np.floor(z).astype('int'));u=x-c;w=z-r;out=np.where(u+w<=1,(1-u-w)*sub[r,c]+u*sub[r,c+1]+w*sub[r+1,c],(u+w-1)*sub[r+1,c+1]+(1-u)*sub[r+1,c]+(1-w)*sub[r,c+1]);cid=r*205+c;sort=np.argsort(cid);bounds=np.searchsorted(cid[sort],np.arange(205*205+1))
 for k in detailed:
  inds=sort[bounds[k]:bounds[k+1]]
  if len(inds)==0:continue
  ux=x[inds]*4;uz=z[inds]*4;done=np.zeros(len(inds),dtype=bool)
  for tid in order[starts[k]:starts[k+1]]:
   t=tri[tid];(a,b),(c,d),(e,f)=t;den=(d-f)*(a-e)+(e-c)*(b-f);l=((d-f)*(ux-e)+(e-c)*(uz-f))/den;m=((f-b)*(ux-e)+(a-e)*(uz-f))/den;n=1-l-m;take=(l>=-1e-4)&(m>=-1e-4)&(n>=-1e-4)&~done;hgt=src[t[:,1],t[:,0]];out[inds[take]]=l[take]*hgt[0]+m[take]*hgt[1]+n[take]*hgt[2];done|=take
  assert done.all(),(k,inds[~done])
 return out

d=sample(v[ix].mean(axis=1))-v[ix].mean(axis=1)[:,1];assert np.max(abs(d))<.001
xx,zz=np.meshgrid(x0+np.arange(821)*.5,z0+np.arange(821)*.5);all_nodes=np.stack((xx,src,zz),axis=-1).reshape(-1,3);err=sample(all_nodes)-all_nodes[:,1];print('DGM_SOURCE_674041 residual_m',np.percentile(abs(err),[50,95,99,100]).tolist());assert max(abs(err))<=.2501
print('DGM_EDGE_TOPOLOGY_PASS edges=%d interior=%d perimeter=%d area_m2=168100'%(len(unique),int((edgecounts==2).sum()),len(bound)))
report={'terrain_vertex_count':len(v),'terrain_triangle_count':len(ix),'terrain_max_centroid_error_m':float(max(abs(d))),'dense_source_abs_error_p95_m':float(np.percentile(abs(err),95)),'dense_source_max_error_m':float(max(abs(err))),'watertight_planar_topology':True,'refined_or_transition_cells':len(detailed)}
for name,p in meshes.items():
 if not name.startswith('surface_'):continue
 a=get(p['attributes']['POSITION']);ix=get(p['indices']).reshape(-1,3);surface_tri=a[ix];all_v=np.concatenate((a,surface_tri.mean(axis=1),(.2*surface_tri[:,0]+.3*surface_tri[:,1]+.5*surface_tri[:,2])));delta=all_v[:,1]-sample(all_v);assert abs(delta-.03).max()<.001,(name,delta.min(),delta.max());uv=get(p['attributes']['TEXCOORD_0']);assert np.max(abs(uv[:,0]-(a[:,0]-x0)/410))<.00001 and np.max(abs(uv[:,1]-(a[:,2]-z0)/410))<.00001;report[name]={'triangles':len(ix),'lift_range_m':[float(delta.min()),float(delta.max())]}
spawn=np.asarray([sec['spawn']]);assert abs(spawn[0,1]-sample(spawn)[0])<.00001;assert sum(len(get(p['indices']))//3 for p in meshes.values())==sec['triangles'];print(json.dumps(report,indent=2));print('INDEPENDENT_DGM05_PASS')
