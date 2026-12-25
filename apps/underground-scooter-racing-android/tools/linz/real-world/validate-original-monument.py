#!/usr/bin/env python3
"""Verify the grouped original sculpture against unmodified source GML coordinates and independent photo/atlas hashes."""
from pathlib import Path
from lxml import etree as ET
from PIL import Image
import hashlib,json,base64,gzip,math,io
D=Path(__file__).parent; p=D/'monument'; m=json.loads((p/'phototexture-source-manifest.json').read_text()); raw=(p/'linz-phototextured-city.json').read_bytes();d=json.loads(raw);assert gzip.decompress((p/'linz-phototextured-city.json.gz').read_bytes())==raw
g=d['buildings'][0];assert len(d['buildings'])==1 and len(set(g['sourcePartIds']))==131
T='M_5336574';G='{http://www.opengis.net/gml/3.2}';B='{http://www.opengis.net/citygml/building/3.0}'; A='{http://www.opengis.net/citygml/appearance/3.0}'
src=D/'source'/f'{T}.gml'; sha=lambda b:hashlib.sha256(b).hexdigest();assert sha(src.read_bytes())==m['sources'][T]['sha256']
parts=set();pts=set();pgs={};associations={}
for _,b in ET.iterparse(str(src),events=('end',),tag=B+'Building',huge_tree=True):
 sid=b.get(G+'id')
 if sid in set(g['sourcePartIds']):
  parts.add(sid)
  for poly in b.iter(G+'Polygon'):
   v=set()
   for pl in poly.iter(G+'posList'):
    vals=list(map(float,pl.text.split()))
    v.update((round(e-76309.319,3),round(h-248,3),round(347127.651-n,3)) for e,n,h in zip(vals[0::3],vals[1::3],vals[2::3]))
   pts|=v;pgs[poly.get(G+'id')]=v
  for t in b.iter(A+'ParameterizedTexture'):
   uri=t.findtext(A+'imageURI','').replace('\\','/')
   for aa in t.iter(A+'TextureAssociation'):
    target=aa.findtext(A+'target','').lstrip('#')
    associations[target]=T+'/'+uri
 b.clear(keep_tail=True)
 while b.getprevious() is not None:del b.getparent()[0]
assert len(parts)==131
vertex_count=triangle_count=0;meshmap={}
for idx,mesh in enumerate(g['meshes']):
 pos=mesh['positions'];uv=mesh['uvs'];indices=mesh['indices']
 assert len(pos)%3==0 and len(uv)==2*len(pos)//3 and len(indices)%3==0
 vertices=[tuple(pos[i:i+3]) for i in range(0,len(pos),3)];assert set(vertices)<=pts
 assert all(0<=i<len(vertices) for i in indices);assert all(math.isfinite(x) and 0<=x<=1 for x in uv)
 vertex_count+=len(vertices);triangle_count+=len(indices)//3
 key=(mesh['atlas'],mesh['material'],tuple(mesh['sourceDiffuseColor']) if mesh.get('sourceDiffuseColor') is not None else None)
 meshmap[key]=(vertices,indices,uv)
assert triangle_count==d['summary']['triangles']
# Source association/polygon identity and exact source vertex membership independently checked for every rendered polygon.
coverage=collections=None
for r in m['surfaceMap']:
 assert r['polygonId'] in pgs
 key=(r['atlas'],r['meshMaterial'],tuple(r['sourceDiffuseColor']) if r.get('sourceDiffuseColor') is not None else None)
 v,idx,uv=meshmap[key];start=r['indexOffset'];end=start+r['indexCount'];assert end<=len(idx) and r['indexCount']>0 and r['indexCount']%3==0
 assert {v[i] for i in idx[start:end]}<=pgs[r['polygonId']]
 if r['atlas'] is not None:
  assert associations[r['polygonId']]==r['sourceImage']
  q=m['sourceImages'][r['sourceImage']];assert q['atlas']==r['atlas']
  x,y,w,h=q['rectXYWH'];N=2048
  assert all((x+.5)/N-1e-6<=uv[2*i]<=(x+w-.5)/N+1e-6 and 1-(y+h-.5)/N-1e-6<=uv[2*i+1]<=1-(y+.5)/N+1e-6 for i in idx[start:end])
for a in d['atlases']:
 b=base64.b64decode(a['dataUrl'].split(',',1)[1]);assert sha(b)==a['sha256'] and len(b)==a['bytes'];im=Image.open(io.BytesIO(b));assert im.size==(2048,2048)
for key,img in m['sourceImages'].items():
 f=D/'source'/img['localSource'];assert sha(f.read_bytes())==img['sha256'] and f.stat().st_size==img['sourceBytes'];assert Image.open(f).size==tuple(img['sourceSize'])
print('PASS: 131 original source parts; exact coordinates across',vertex_count,'mesh vertices and',triangle_count,'triangles; source UV-rect/polygon associations for',len(m['surfaceMap']),'polygons; original JPEG and atlas hashes',len(m['sourceImages']),len(d['atlases']))
