"""Reproducible, untextured solarCity geometry prototype from official Linz CityGML.
Requires GEOS C library >=3.10 supporting constrained Delaunay triangulation.
"""
import sys,math,json,gzip,hashlib,ctypes as C,ctypes.util,xml.etree.ElementTree as ET,collections
source=sys.stdin.buffer.read() if len(sys.argv)<2 or sys.argv[1]=='-' else open(sys.argv[1],'rb').read()
sha=hashlib.sha256(source).hexdigest()
assert sha=='6dcd7a6408a1442583a7892eab2ce76833875f22ea27b064859a3cf5a51c9aec', 'Unexpected source revision; verify dataset and license before changing the pinned hash.'
origin=(76309.319,347127.651,248.0)
radius=120.0
root=ET.fromstring(source)
local=lambda t:t.rsplit('}',1)[-1]
stats=collections.Counter()
g=C.CDLL(ctypes.util.find_library('geos_c'))
def f(name,restype,*argtypes):
 fn=getattr(g,name);fn.restype=restype;fn.argtypes=argtypes;return fn
p=C.c_void_p;i=C.c_int;d=C.c_double;u=C.c_uint
f('initGEOS',None,p,p)(None,None)
reader=f('GEOSWKTReader_create',p)()
read=f('GEOSWKTReader_read',p,p,C.c_char_p);destroy=f('GEOSGeom_destroy',None,p)
valid=f('GEOSisValid',C.c_byte,p);triang=f('GEOSConstrainedDelaunayTriangulation',p,p)
num=f('GEOSGetNumGeometries',i,p);gn=f('GEOSGetGeometryN',p,p,i);ext=f('GEOSGetExteriorRing',p,p)
seq=f('GEOSGeom_getCoordSeq',p,p);size=f('GEOSCoordSeq_getSize',i,p,C.POINTER(u))
getx=f('GEOSCoordSeq_getX',i,p,u,C.POINTER(d));gety=f('GEOSCoordSeq_getY',i,p,u,C.POINTER(d))
area_f=f('GEOSArea',i,p,C.POINTER(d))
def area(geom):
 value=d();assert area_f(geom,C.byref(value));return value.value
def getrings(poly):
 rings=[]
 for ring in poly.iter():
  if local(ring.tag)!='LinearRing':continue
  pos=next((x for x in ring.iter() if local(x.tag)=='posList'),None)
  if pos is None:raise ValueError('missing posList')
  v=list(map(float,pos.text.split()))
  if len(v)%3 or not all(math.isfinite(x) for x in v):raise ValueError('invalid triplets')
  points=[]
  for j in range(0,len(v),3):
   q=tuple(v[j:j+3])
   if not points or q!=points[-1]: points.append(q)
  if points and points[0]==points[-1]:points.pop()
  if len(points)<3:raise ValueError('short ring')
  rings.append(points)
 if not rings:raise ValueError('no rings')
 return rings
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def normal(r):
 q=r[0];n=[0.,0.,0.]
 for j,a in enumerate(r):
  b=r[(j+1)%len(r)];c=cross(sub(a,q),sub(b,q))
  for k in range(3):n[k]+=c[k]
 return tuple(n)
def project(q,keep):return tuple(q[k] for k in keep)
def ring_string(r,keep):return '('+','.join('%.9f %.9f'%project(q,keep) for q in r+[r[0]])+')'
def triangles(rings):
 n=normal(rings[0]);drop=max(range(3),key=lambda j:abs(n[j]))
 if abs(n[drop])<1e-8:raise ValueError('zero area')
 keep=[k for k in range(3) if k!=drop]; lookup={}
 for r in rings:
  for q in r:
   key=project(q,keep)
   if key in lookup and lookup[key]!=q:raise ValueError('ambiguous projection')
   lookup[key]=q
 wkt='POLYGON('+','.join(ring_string(r,keep) for r in rings)+')'
 geom=read(reader,wkt.encode('ascii'))
 if not geom:raise ValueError('WKT read failed')
 result=None;out=[]
 try:
  if valid(geom)!=1:raise ValueError('invalid polygon')
  a=area(geom)
  if a<1e-8:raise ValueError('small area')
  result=triang(geom)
  if not result:raise ValueError('CDT failed')
  if abs(a-area(result))>max(1e-6,a*1e-7):raise ValueError('area mismatch')
  for j in range(num(result)):
   piece=gn(result,j);coords=seq(ext(piece));count=u()
   assert size(coords,C.byref(count))
   if count.value!=4:raise ValueError('nontriangle')
   tri=[]
   for k in range(3):
    x=d();y=d();assert getx(coords,k,C.byref(x));assert gety(coords,k,C.byref(y))
    key=(x.value,y.value)
    if key not in lookup:raise ValueError('unexpected inserted vertex')
    tri.append(lookup[key])
   if dot(cross(sub(tri[1],tri[0]),sub(tri[2],tri[0])),n)<0:tri[1],tri[2]=tri[2],tri[1]
   out.append(tri)
  return out
 finally:
  if result:destroy(result)
  destroy(geom)
parent={child:par for par in root.iter() for child in par}
buckets=collections.defaultdict(lambda:{'positions':[],'indices':[],'lookup':{}})
def append(tri,material):
 bucket=buckets[material]
 for p in tri:
  q=(round(p[0]-origin[0],3),round(p[2]-origin[2],3),round(origin[1]-p[1],3))
  if q not in bucket['lookup']:
   bucket['lookup'][q]=len(bucket['positions'])//3;bucket['positions'].extend(q)
  bucket['indices'].append(bucket['lookup'][q])
for building in (b for b in root.iter() if local(b.tag)=='Building'):
 bpolys=[];points=[]
 for poly in building.iter():
  if local(poly.tag)!='Polygon':continue
  try:rings=getrings(poly)
  except ValueError as ex:stats['read rejected '+str(ex)]+=1;continue
  points.extend(q for ring in rings for q in ring)
  material='other';anc=parent.get(poly)
  while anc is not None and anc is not building:
   tag=local(anc.tag)
   if tag in {'RoofSurface','WallSurface','GroundSurface','ClosureSurface'}:material=tag;break
   anc=parent.get(anc)
  bpolys.append((rings,material))
 if not points:continue
 stats['buildings with geometry']+=1
 lo=[min(q[k] for q in points) for k in (0,1)];hi=[max(q[k] for q in points) for k in (0,1)]
 dx=max(lo[0]-origin[0],0,origin[0]-hi[0]);dy=max(lo[1]-origin[1],0,origin[1]-hi[1])
 if math.hypot(dx,dy)>radius:continue
 stats['selected buildings']+=1
 for rings,material in bpolys:
  stats['selected polygons']+=1
  try:tr=triangles(rings)
  except ValueError as ex:stats['skipped '+str(ex)]+=1;continue
  stats['triangulated polygons']+=1;stats['triangles']+=len(tr)
  if len(rings)>1:stats['triangulated with holes']+=1
  for t in tr:append(t,material)
for b in buckets.values():b.pop('lookup')
result={'schemaVersion':1,'dataSource':'Stadt Linz','attribution':'Datenquelle: 3d.linz.at','attributionUrl':'https://3d.linz.at/','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/','sourceUrl':'https://data.linz.gv.at/katalog/geodata/3d_geo_daten/2025/M_5335223/M_5335223.gml','sourceSha256':sha,'originEPSG31255':origin,'radiusMetres':radius,'notes':'Local coordinate conversion, selected buildings and triangulated polygons; untextured visual prototype; geometry not a drivable world; source srsName unknown, inferred from official city metadata and georeference check.','groups':buckets}
payload=json.dumps(result,separators=(',',':'),allow_nan=False).encode()
budget={'stats':dict(stats),'sha256':sha,'sourceBytes':len(source),'jsonBytes':len(payload),'gzipBytes':len(gzip.compress(payload,mtime=0)),'groups':{k:[len(v['positions'])//3,len(v['indices'])//3] for k,v in buckets.items()}}
print(json.dumps(budget,indent=2),file=sys.stderr)
if len(sys.argv)>2 and sys.argv[2]=='--mesh':sys.stdout.buffer.write(payload)
