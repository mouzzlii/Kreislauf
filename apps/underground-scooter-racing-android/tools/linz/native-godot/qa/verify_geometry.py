#!/usr/bin/env python3
"""Independent GLB byte/source check; never trusts generator's report. Usage: verify_geometry.py PROJECT REPO_REAL_WORLD [--baseline]."""
import argparse, base64, collections, gzip, hashlib, json, pathlib, struct, numpy as np
ap=argparse.ArgumentParser();ap.add_argument('project',type=pathlib.Path);ap.add_argument('source',type=pathlib.Path);ap.add_argument('--baseline',action='store_true');a=ap.parse_args()
sector=json.loads((a.project/'sector.json').read_text());origin=np.array(sector['origin']);raw=(a.project/'city.glb').read_bytes();assert hashlib.sha256(raw).hexdigest()==sector['glbSha256'];assert len(raw)==sector['glbBytes'];magic,v,total=struct.unpack_from('<III',raw);assert (magic,v,total)==(0x46546c67,2,len(raw));length,kind=struct.unpack_from('<II',raw,12);assert kind==0x4e4f534a;doc=json.loads(raw[20:20+length]);blen,bkind=struct.unpack_from('<II',raw,20+length);assert bkind==0x004e4942;buf=raw[28+length:28+length+blen];assert len(buf)==blen

def data_pack(name):
 return json.loads(gzip.decompress(b''.join(p.read_bytes() for p in sorted((a.source/'data'/name).glob('part-*')))))
def access(i):
 at=doc['accessors'][i];bv=doc['bufferViews'][at['bufferView']];dtype={5126:'<f4',5125:'<u4',5123:'<u2'}[at['componentType']];dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[at['type']];assert 'byteStride' not in bv;return np.frombuffer(buf,dtype=dtype,count=at['count']*dim,offset=bv.get('byteOffset',0)+at.get('byteOffset',0)).reshape(-1,dim)
meshes={};tri_total=0
for m in doc['meshes']:
 parts=[]
 for p in m['primitives']:
  assert p.get('mode',4)==4;vv=access(p['attributes']['POSITION']);ix=access(p['indices']).reshape(-1,3); assert np.isfinite(vv).all() and (ix<len(vv)).all();parts.append((vv,ix,p));tri_total+=len(ix)
 meshes[m['name']]=parts
assert len(meshes)==sector['meshes'] and tri_total==sector['triangles'],(len(meshes),tri_total)
dgm=data_pack('dgm10m');g=dgm['grid'];db=base64.b64decode(g['float32LEBase64']);assert hashlib.sha256(db).hexdigest()==g['float32Sha256'];h=np.frombuffer(db,'<f4').reshape(g['rows'],g['cols']).astype(float)-dgm['origin']['elevation']
def sample(xx,zz):
 x=(xx-g['firstSampleX'])/10;z=(zz-g['firstSampleZ'])/10;c=np.floor(x).astype(int);r=np.floor(z).astype(int);u=x-c;v=z-r
 return np.where(u+v<=1,h[r,c]*(1-u-v)+h[r,c+1]*u+h[r+1,c]*v,h[r+1,c+1]*(u+v-1)+h[r+1,c]*(1-u)+h[r,c+1]*(1-v))
def ground_errors(v):
 w=v.astype(float)+origin;return w[:,1]-sample(w[:,0],w[:,2])
v,ix,p=meshes['terrain'][0]; e=ground_errors(v); assert abs(e).max()<.0002,(e.min(),e.max());
# At sampled interior triangle points (not just vertices!), the actual GLB terrain must equal DGM triangular interpolation.
tri=v[ix]; mid=tri.mean(axis=1); ee=ground_errors(mid);assert abs(ee).max()<.0002,(ee.min(),ee.max())
report={'glb_sha256':sector['glbSha256'],'mesh_count':len(meshes),'triangle_count':tri_total,'terrain_vertices':len(v),'terrain_triangles':len(ix),'terrain_max_abs_height_error_m':float(max(abs(e).max(),abs(ee).max())),'spawn_DGM_error_m':float(ground_errors(np.array([sector['spawn']]))[0])};assert abs(report['spawn_DGM_error_m'])<.0002
if not a.baseline:
 mon=data_pack('phototexture-monument')['buildings'][0];src=collections.Counter();dst=collections.Counter()
 def tri_key(vv,ix):
  # Match all original source triangles to GLB positions, after exact meter translation and 1mm quantization.
  mm=np.rint(vv.astype(float)*1000).astype(np.int64)
  for i in ix.tolist():yield tuple(sorted(tuple(mm[j]) for j in i))
 for m in mon['meshes']:
  vv=np.asarray(m['positions'],float).reshape(-1,3)-origin;ix=np.asarray(m['indices']).reshape(-1,3);src.update(tri_key(vv,ix))
 for name,parts in meshes.items():
  if name.startswith('monument_') and 'collision' not in name:
   for vv,ix,p in parts:dst.update(tri_key(vv,ix))
 assert src==dst,{'source_triangles':sum(src.values()),'output_triangles':sum(dst.values()),'missing_triangles':sum((src-dst).values()),'extra_triangles':sum((dst-src).values())}
 report['monument_exact_source_triangles']=sum(dst.values()); report['monument_parts']=len(mon['sourcePartIds']);assert report['monument_parts']==131
 for n,parts in meshes.items():
  if not n.startswith('surface_'):continue
  for vv,ix,p in parts:
   v=vv[ix].reshape(-1,3);e=ground_errors(v);assert e.min()>-.03 and e.max()<.12,(n,float(e.min()),float(e.max())); assert 'TEXCOORD_0' in p['attributes'];mat=doc['materials'][p['material']];assert 'baseColorTexture' in mat['pbrMetallicRoughness'],(n,mat)
   report.setdefault('surface_meshes',{})[n]={'triangles':len(ix),'height_error_min_m':float(e.min()),'height_error_max_m':float(e.max())}
 assert report.get('surface_meshes');assert any('monument_collision' in n for n in meshes)
print(json.dumps(report,indent=2)); print('INDEPENDENT GEOMETRY PASS')
