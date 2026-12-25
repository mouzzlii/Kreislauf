#!/usr/bin/env python3
"""Extract real selected Stadt Linz CityGML LoD3 surfaces and source photographic textures.
Requires Python lxml, Pillow, GEOS C >=3.10; no runtime network or paid services.
Use source GML files in ./source; exact source hash pins recorded below.
"""
import argparse,base64,collections,concurrent.futures,ctypes as C,ctypes.util,hashlib,io,json,math,os,pathlib,re,urllib.request,gzip
from lxml import etree as ET
from PIL import Image
D=pathlib.Path(__file__).parent
BASE='https://data.linz.gv.at/katalog/geodata/3d_geo_daten/2025/'
ORIGIN=(76309.319,347127.651,248.)
G='{http://www.opengis.net/gml/3.2}';B='{http://www.opengis.net/citygml/building/3.0}';APP='{http://www.opengis.net/citygml/appearance/3.0}';CON='{http://www.opengis.net/citygml/construction/3.0}'
SELECTION={'M_5336574': ['_43381_Geb_LoD3_170', 'g_9.03_5_148_3', 'g_7.16_rest_3_10', 'Hauptplatz_34', 'Hauptplatz_14_1', 'Hauptplatz_15_16_0', 'g_7.16_rest_3_11', 'Hauptplatz_17', 'Hauptplatz_18_1', 'Hauptplatz_31_32_0', 'Hauptplatz_18_0', 'Hauptplatz_31_32_1', 'Hauptplatz_31_32_2', 'Hauptplatz_19_1', 'g_linz_testgebiet_270707_5_1', 'g_9.03_5_44', 'g_7.16_rest_1_1', 'g_9.03_5_32_0', 'g_9.03_5_31_0', 'Hauptplatz_23', 'g_9.03_5_20', 'Schmidtorstrasse_3_2']}
LANDSTRASSE={'M_5336652': ['g_8.30_330_0', 'g_8.30_330_1', 'g_8.30_330_2', 'g_8.30_330_3']}
# Keep selected actual source meshes separate from coarse LOD1 and ODbL building footprints.
# Full GML download not included in asset; source byte hash checked against pinned manifest values.
PIN={'M_5336574':'d9c9a8d1b77617ea0c55ed007b03a3495c027e3689460071e889aa98fd2c4957','M_5336652':'6542ea1469e468628f54b12bd594893bb8343eecaf1eb627ed3ebd8ab3942789'}
SIZE=2048;PAD=4

def sha(path):
 h=hashlib.sha256()
 with path.open('rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()
def get_source(tile,source):
 p=source/(tile+'.gml');u=f'{BASE}{tile}/{tile}.gml'
 if not p.exists():
  with urllib.request.urlopen(u,timeout=120) as r,p.open('wb') as f:
   for b in iter(lambda:r.read(1024*1024),b''):f.write(b)
 h=sha(p)
 if PIN:assert h==PIN[tile],(tile,h)
 return p,{'url':u,'sha256':h,'bytes':p.stat().st_size}

g=C.CDLL(ctypes.util.find_library('geos_c'))
def f(name,restype,*argtypes):fn=getattr(g,name);fn.restype=restype;fn.argtypes=argtypes;return fn
p=C.c_void_p;i=C.c_int;d=C.c_double;u=C.c_uint
f('initGEOS',None,p,p)(None,None)
reader=f('GEOSWKTReader_create',p)();read=f('GEOSWKTReader_read',p,p,C.c_char_p);destroy=f('GEOSGeom_destroy',None,p)
valid=f('GEOSisValid',C.c_byte,p);triang=f('GEOSConstrainedDelaunayTriangulation',p,p)
num=f('GEOSGetNumGeometries',i,p);gn=f('GEOSGetGeometryN',p,p,i);ext=f('GEOSGetExteriorRing',p,p);seq=f('GEOSGeom_getCoordSeq',p,p);size=f('GEOSCoordSeq_getSize',i,p,C.POINTER(u));getx=f('GEOSCoordSeq_getX',i,p,u,C.POINTER(d));gety=f('GEOSCoordSeq_getY',i,p,u,C.POINTER(d));area_f=f('GEOSArea',i,p,C.POINTER(d))
def area(geom):v=d();assert area_f(geom,C.byref(v));return v.value
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def normal(r):
 q=r[0];n=[0.,0.,0.]
 for j,a in enumerate(r):
  b=r[(j+1)%len(r)];c=cross(sub(a,q),sub(b,q))
  for k in range(3):n[k]+=c[k]
 return tuple(n)
def triangulate(rings):
 if len(rings)==1 and len(rings[0])==3 and len(set(rings[0]))==3 and sum(x*x for x in normal(rings[0]))>1e-16:return [rings[0]]
 n=normal(rings[0]);drop=max(range(3),key=lambda j:abs(n[j]));keep=[k for k in range(3) if k!=drop]
 if abs(n[drop])<1e-8:raise ValueError('zero area')
 project=lambda q:tuple(q[k] for k in keep);lookup={}
 for r in rings:
  for q in r:
   key=project(q)
   if key in lookup and lookup[key]!=q:raise ValueError('ambiguous projection')
   lookup[key]=q
 wkt='POLYGON('+','.join('('+','.join('%.9f %.9f'%project(q) for q in r+[r[0]])+')' for r in rings)+')';geom=read(reader,wkt.encode('ascii'))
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
   coords=seq(ext(gn(result,j)));count=u();assert size(coords,C.byref(count));assert count.value==4
   t=[]
   for k in range(3):
    x=d();y=d();assert getx(coords,k,C.byref(x));assert gety(coords,k,C.byref(y));key=(x.value,y.value)
    if key not in lookup:raise ValueError('unexpected inserted vertex')
    t.append(lookup[key])
   if dot(cross(sub(t[1],t[0]),sub(t[2],t[0])),n)<0:t[1],t[2]=t[2],t[1]
   out.append(t)
  return out
 finally:
  if result:destroy(result)
  destroy(geom)

def local(q):return [round(q[0]-ORIGIN[0],3),round(q[2]-ORIGIN[2],3),round(ORIGIN[1]-q[1],3)]
def source_material(poly,b):
 a=poly.getparent()
 while a is not None and a is not b:
  n=a.tag.rsplit('}',1)[-1]
  if n in {'RoofSurface','WallSurface','GroundSurface','ClosureSurface','OuterFloorSurface','OuterCeilingSurface','WindowSurface','DoorSurface'}:return n
  a=a.getparent()
 return 'OtherSurface'
def skins(b):
 out={};stats=collections.Counter()
 for t in b.iter(APP+'ParameterizedTexture'):
  uri=t.findtext(APP+'imageURI','').replace('\\','/')
  if not re.fullmatch(r'images/[0-9A-Za-z_.-]+\.jpe?g',uri,re.I):stats['nonlocalTexture']+=1;continue
  for a in t.iter(APP+'TextureAssociation'):
   target=a.findtext(APP+'target','').lstrip('#');coords=list(a.iter(APP+'textureCoordinates'));rings=list(a.iter(APP+'ring'))
   if not target or len(coords)!=len(rings):stats['invalidAssociation']+=1;continue
   mapping={}
   for ring,coord in zip(rings,coords):
    key=ring.text.strip().lstrip('#');v=list(map(float,coord.text.split()))
    if len(v)%2 or not all(math.isfinite(x) for x in v):mapping={};break
    mapping[key]=list(zip(v[0::2],v[1::2]))
   if not mapping:stats['invalidAssociation']+=1;continue
   if target in out:stats['duplicateAssociation']+=1;continue
   out[target]=(uri,mapping)
 return out,stats

def source_colors(b):
 out={}
 for m in b.iter(APP+'X3DMaterial'):
  raw=m.findtext(APP+'diffuseColor','')
  try:c=tuple(float(v) for v in raw.split())
  except ValueError:continue
  if len(c)!=3 or not all(math.isfinite(v) and 0<=v<=1 for v in c):continue
  for t in m.iter(APP+'target'):
   if t.text:out.setdefault(t.text.strip().lstrip('#'),c)
 return out

def ring_info(poly,uvmap):
 rings=[];uvlookup={};uvvalid=uvmap is not None;clamped=0
 for ring in poly.iter(G+'LinearRing'):
  ri=ring.get(G+'id');pos=next(ring.iter(G+'posList'),None)
  if pos is None:raise ValueError('missing posList')
  v=list(map(float,pos.text.split()));assert len(v)%3==0
  pts=list(zip(v[0::3],v[1::3],v[2::3]));assert all(math.isfinite(z) for p in pts for z in p)
  uv=uvmap.get(ri,[]) if uvmap else []
  if uvvalid and len(uv)!=len(pts):uvvalid=False
  cleaned=[]
  for j,q in enumerate(pts):
   if uvvalid:
    w=uv[j]
    # Near-edge source numerical drift can be safely clamped; larger excursion
    # retains geometry but disables atlas association instead of sampling another image.
    if min(w)<-.01 or max(w)>1.01:uvvalid=False
    else:
     wc=tuple(max(0,min(1,z)) for z in w)
     if wc!=w:clamped+=1
     if q in uvlookup and any(abs(a-b)>1e-6 for a,b in zip(wc,uvlookup[q])):uvvalid=False
     else:uvlookup[q]=wc
   if not cleaned or cleaned[-1]!=q:cleaned.append(q)
  if cleaned and cleaned[0]==cleaned[-1]:cleaned.pop()
  if len(cleaned)<3:raise ValueError('short ring')
  rings.append(cleaned)
 if not rings:raise ValueError('no rings')
 return rings,uvlookup if uvvalid else None,clamped

def collect_building(b,tile,stats):
 sid=b.get(G+'id');skin,st=skins(b);colors=source_colors(b);stats.update(st);points=[];grounds=[];surfaces=[];seen=set();audit=collections.Counter()
 for poly in b.iter(G+'Polygon'):
  pid=poly.get(G+'id');mat=source_material(poly,b);audit['sourcePolygons']+=1
  if pid in seen:audit['duplicatePolygon']+=1;continue
  seen.add(pid);a=skin.get(pid)
  try:
   rings,uv,clamped=ring_info(poly,a[1] if a else None);points.extend(p for r in rings for p in r)
   if mat=='GroundSurface':grounds.extend(p[2] for r in rings for p in r)
   tr=triangulate(rings)
  except (ValueError,AssertionError) as err:audit['rejectedPolygon:'+str(err)]+=1;continue
  uri=a[0] if a and uv else None
  if a and not uv:audit['rejectedUV']+=1
  audit['triangulatedPolygons']+=1;audit['triangles']+=len(tr)
  if uri:audit['texturedPolygons']+=1;audit['texturedTriangles']+=len(tr);audit['clampedUV']+=clamped;audit['textured'+mat]+=1
  surfaces.append({'id':pid,'material':mat,'image':tile+'/'+uri if uri else None,'triangles':tr,'uv':uv or {},'sourceColor':colors.get(pid)})
 if not points or not surfaces:raise ValueError(f'No geometry {sid}')
 xyz=[local(p) for p in points];lo=[min(p[i] for p in xyz) for i in range(3)];hi=[max(p[i] for p in xyz) for i in range(3)]
 return {'sourceId':sid,'tile':tile,'boundsXYZ':lo+hi,'centerXZ':[round((lo[0]+hi[0])/2,3),round((lo[2]+hi[2])/2,3)],'groundY':round(min(grounds)-ORIGIN[2],3) if grounds else lo[1],'groundBasis':'sourceGroundSurfaceMinimum' if grounds else 'sourceGeometryMinimum','audit':dict(audit),'surfaces':surfaces}

def download_image(key,source,max_edge):
 tile,uri=key.split('/',1);url=f'{BASE}{tile}/{uri}';p=source/'textures'/tile/pathlib.Path(uri).name;p.parent.mkdir(parents=True,exist_ok=True)
 if not p.exists():
  for attempt in range(2):
   try:
    with urllib.request.urlopen(url,timeout=40) as r:raw=r.read()
    assert len(raw)>100 and raw[:2]==b'\xff\xd8';p.write_bytes(raw);break
   except Exception as e:
    if attempt:raise RuntimeError(f'{key}: {e}') from e
 h=sha(p);im=Image.open(p).convert('RGB');orig=im.size
 im.thumbnail((max_edge,max_edge),Image.Resampling.LANCZOS)
 return key,im,{'url':url,'sha256':h,'sourceBytes':p.stat().st_size,'sourceSize':orig,'atlasImageSize':im.size,'localSource':str(p.relative_to(source))}

def atlas_pack(images):
 # Shelf pack pages. Retain all original source pixels up to maxEdge, replicate
 # edge texels into padding to prevent neighbor texture bleed after remap.
 pages=[];placements={}
 for key,im,_ in sorted(images,key=lambda v:(-v[1].height,-v[1].width,v[0])):
  w,h=im.size;slot=None
  for pi,page in enumerate(pages):
   for shelf in page['shelves']:
    if h+PAD*2<=shelf['h'] and shelf['x']+w+PAD*2<=SIZE:
     slot=(pi,shelf['x'],shelf['y']);shelf['x']+=w+PAD*2;break
   if slot:break
   if page['height']+h+PAD*2<=SIZE:
    slot=(pi,0,page['height']);page['shelves'].append({'x':w+PAD*2,'y':page['height'],'h':h+PAD*2});page['height']+=h+PAD*2;break
  if slot is None:
   page={'im':Image.new('RGB',(SIZE,SIZE),(80,80,80)),'shelves':[{'x':w+PAD*2,'y':0,'h':h+PAD*2}],'height':h+PAD*2};pages.append(page);slot=(len(pages)-1,0,0)
  pi,x,y=slot;canvas=pages[pi]['im'];x+=PAD;y+=PAD;canvas.paste(im,(x,y));
  canvas.paste(im.crop((0,0,1,h)).resize((PAD,h)),(x-PAD,y));canvas.paste(im.crop((w-1,0,w,h)).resize((PAD,h)),(x+w,y));canvas.paste(im.crop((0,0,w,1)).resize((w,PAD)),(x,y-PAD));canvas.paste(im.crop((0,h-1,w,h)).resize((w,PAD)),(x,y+h));
  for dx,dy,px,py in [(-PAD,-PAD,0,0),(w,-PAD,w-1,0),(-PAD,h,0,h-1),(w,h,w-1,h-1)]:canvas.paste(im.crop((px,py,px+1,py+1)).resize((PAD,PAD)),(x+dx,y+dy))
  placements[key]={'atlas':pi,'rectXYWH':[x,y,w,h]}
 return pages,placements

def atlas_uv(uv,rect):
 x,y,w,h=rect;u,v=uv
 # CityGML texture coordinates are s,t with bottom image origin. Atlas JPEG is
 # top-down; Three's TextureLoader default flipY=true restores this convention.
 return [round((x+.5+u*(w-1))/SIZE,7),round(1-(y+.5+(1-v)*(h-1))/SIZE,7)]

def mesh_build(building,placements):
 buckets={};auditrows=[]
 for surf in building.pop('surfaces'):
  placement=placements.get(surf['image']);atlas=placement['atlas'] if placement else None
  # Separate flat material class for visually credible roofs/walls where source has no texture.
  color=surf['sourceColor'] if atlas is None else None;k=(atlas,'phototexture' if atlas is not None else surf['material'],color);bucket=buckets.setdefault(k,{'atlas':atlas,'material':k[1],'sourceDiffuseColor':color,'positions':[],'uvs':[],'indices':[],'lookup':{}})
  off=len(bucket['indices'])
  for t in surf['triangles']:
   for q in t:
    xyz=local(q);uv=atlas_uv(surf['uv'][q],placement['rectXYWH']) if placement else [0,0];key=tuple(xyz+uv)
    if key not in bucket['lookup']:bucket['lookup'][key]=len(bucket['positions'])//3;bucket['positions'].extend(xyz);bucket['uvs'].extend(uv)
    bucket['indices'].append(bucket['lookup'][key])
  auditrows.append({'polygonId':surf['id'],'material':surf['material'],'sourceImage':surf['image'] if placement else None,'sourceImageCandidate':surf['image'],'sourceDiffuseColor':surf['sourceColor'] if atlas is None else None,'atlas':atlas,'meshMaterial':k[1],'indexOffset':off,'indexCount':len(bucket['indices'])-off})
 building['meshes']=[]
 for bucket in buckets.values():bucket.pop('lookup');building['meshes'].append(bucket)
 return auditrows

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--source',type=pathlib.Path,default=D/'source');ap.add_argument('--out',type=pathlib.Path,default=D);ap.add_argument('--texture-max-edge',type=int,default=768);ap.add_argument('--jpeg-quality',type=int,default=86);ap.add_argument('--landstrasse',action='store_true');ap.add_argument('--workers',type=int,default=10);ap.add_argument('--graph',type=pathlib.Path,default=D.parent/'linz-geodata/linz-corridor.json');a=ap.parse_args();a.source.mkdir(parents=True,exist_ok=True);a.out.mkdir(parents=True,exist_ok=True)
 srcfiles={};buildings=[];stats=collections.Counter();
 selection=LANDSTRASSE if a.landstrasse else SELECTION
 for tile,ids in selection.items():
  path,meta=get_source(tile,a.source);srcfiles[tile]=meta;found=set()
  for _,b in ET.iterparse(str(path),events=('end',),tag=B+'Building',huge_tree=True):
   sid=b.get(G+'id')
   if sid in ids:
    rec=collect_building(b,tile,stats);buildings.append(rec);found.add(sid);print('BUILDING',tile,sid,rec['audit'],flush=True)
   b.clear(keep_tail=True)
   while b.getprevious() is not None:del b.getparent()[0]
   if len(found)==len(ids):break
  assert found==set(ids),(tile,set(ids)-found)
 # Prioritize real original street-facing wall images rather than rooftop photos.
 graph=json.loads(a.graph.read_bytes());segs=[]
 for name in ['solarCity->Ebelsberg','Ebelsberg->Kleinmünchen','Kleinmünchen->Hauptplatz','Hauptplatz->Urfahr','Hauptbahnhof->Landstraße','Landstraße->Taubenmarkt','Taubenmarkt->Hauptplatz']:
  pts=[graph['nodes'][i][1:] for i in graph['verifiedRoutes'][name]['nodes']];segs.extend(zip(pts,pts[1:]))
 def nearest(p):
  best=(float('inf'),0.,0.)
  for x,y in segs:
   dx=y[0]-x[0];dz=y[1]-x[1];dd=dx*dx+dz*dz;t=0 if not dd else max(0,min(1,((p[0]-x[0])*dx+(p[1]-x[1])*dz)/dd));nx=x[0]+t*dx-p[0];nz=x[1]+t*dz-p[1];d=nx*nx+nz*nz
   if d<best[0]:best=(d,nx,nz)
  return math.sqrt(best[0]),best[1],best[2]
 chosen=set();selection_audit={}
 for b in buildings:
  scores=collections.defaultdict(float)
  for f in b['surfaces']:
   if not f['image'] or f['material'] not in ('WallSurface','WindowSurface','DoorSurface'):continue
   for tri in f['triangles']:
    q=[local(v) for v in tri];center=(sum(v[0] for v in q)/3,sum(v[2] for v in q)/3);dist,dx,dz=nearest(center);n=cross(sub(q[1],q[0]),sub(q[2],q[0]));area=.5*math.sqrt(dot(n,n));h=math.hypot(n[0],n[2]);facing=abs(n[0]*dx+n[2]*dz)/(h*max(.001,dist)) if h else 0; scores[f['image']]+=area*(.25+.75*min(1,facing))/(dist+20.)
  cap=24 if b['sourceId']=='_43381_Geb_LoD3_170' else 16 if b['sourceId']=='Hauptplatz_14_1' else 14 if b['sourceId']=='g_8.30_330_0' else 12
  chosen_here=[k for k,_ in sorted(scores.items(),key=lambda z:(-z[1],z[0]))[:cap]];chosen.update(chosen_here);selection_audit[b['tile']+'/'+b['sourceId']]={'sourceWallImages':len(scores),'selectedWallImages':len(chosen_here),'selectionPolicy':'original WallSurface/WindowSurface/DoorSurface image priority by source polygon area and measured route-facing/distance; capped per building. All original geometry retained.'}
 keys=sorted(chosen);print('actual selected facade image refs',len(keys),flush=True)
 images=[];missing=[]
 def fetch(k):return download_image(k,a.source,a.texture_max_edge)
 with concurrent.futures.ThreadPoolExecutor(max_workers=a.workers) as pool:
  futs={pool.submit(fetch,k):k for k in keys}
  for fut in concurrent.futures.as_completed(futs):
   k=futs[fut]
   try:images.append(fut.result())
   except Exception as x:missing.append((k,str(x)));print('missing texture',k,x,flush=True)
 assert len(images)>10;pages,placements=atlas_pack(images);atlases=[]
 for pi,page in enumerate(pages):
  stream=io.BytesIO();page['im'].save(stream,format='JPEG',quality=a.jpeg_quality,optimize=True,subsampling=0);raw=stream.getvalue();p=a.out/f'linz-atlas-{pi}.jpg';p.write_bytes(raw);atlases.append({'id':pi,'size':[SIZE,SIZE],'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'dataUrl':'data:image/jpeg;base64,'+base64.b64encode(raw).decode()})
 sourceimages={key:{**meta,**placements[key]} for key,im,meta in images};surfacemap={}
 for b in buildings:surfacemap[b['tile']+'/'+b['sourceId']]=mesh_build(b,placements)
 totals={'buildings':len(buildings),'sourcePolygons':sum(b['audit']['sourcePolygons'] for b in buildings),'renderPolygons':sum(b['audit']['triangulatedPolygons'] for b in buildings),'triangles':sum(len(m['indices'])//3 for b in buildings for m in b['meshes']),'texturedTriangles':sum(len(m['indices'])//3 for b in buildings for m in b['meshes'] if m['atlas'] is not None),'sourceWallTexturedPolygons':sum(1 for rows in surfacemap.values() for r in rows if r['material']=='WallSurface' and r['atlas'] is not None),'sourceWallTextureAvailablePolygons':sum(b['audit'].get('texturedWallSurface',0) for b in buildings),'actualSourceColorMeshes':sum(1 for b in buildings for m in b['meshes'] if m.get('sourceDiffuseColor') is not None),'atlases':len(atlases),'imagesFetched':len(images),'imageSourceBytes':sum(v['sourceBytes'] for v in sourceimages.values()),'atlasBytes':sum(t['bytes'] for t in atlases)}
 manifest={'schemaVersion':1,'kind':'source-phototextured-citygml-mesh','source':'Stadt Linz','attribution':'Datenquelle: 3d.linz.at','attributionUrl':'https://3d.linz.at/','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/','sourceCatalog':'https://www.linz.at/stadtentwicklung/linz3d.php','coordinateNote':'Projected EPSG31255 inferred from official city metadata; CityGML srsName unknown. Source height relative to H248 unchanged; no verified roadway elevation or collision clearance.','originENH':ORIGIN,'localAxes':'x east, y up, z south; meters','sources':srcfiles,'selection':selection,'sourceImages':sourceimages,'missingImages':missing,'textureSelectionAudit':selection_audit,'atlasSettings':{'size':SIZE,'padding':PAD,'maxSourceEdge':a.texture_max_edge,'jpegQuality':a.jpeg_quality,'sourceUv':'bottom-origin, <=.01 beyond edge clamped, >.01 association omitted','atlasUv':'top-down page rect converted to bottom-origin texture UV; Three TextureLoader default flipY=true'},'modifications':'Original selected source polygon rings triangulated with projected constrained Delaunay, no inserted points, source winding preserved, local coordinates rounded mm. Original actual facade images ranked by near-route geometry, capped per building to mobile budget; rooftop-only/less visible photos intentionally omitted (original source geometry preserved). Actual image resized maximum edge and atlas packed. Invalid UV/polygons audited; source X3DMaterial diffuse RGB retained where untextured, otherwise flat fallback. Visual-only buildings.','summary':totals,'surfaceMap':surfacemap}
 (a.out/'phototexture-source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+'\n')
 data={k:v for k,v in manifest.items() if k not in ('sourceImages','surfaceMap','missingImages')};data.update({'atlases':atlases,'buildings':buildings});raw=(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n').encode();out=a.out/'linz-phototextured-city.json';out.write_bytes(raw);(a.out/'linz-phototextured-city.json.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));print('SUMMARY',totals,'bytes',len(raw),'gzip',(a.out/'linz-phototextured-city.json.gz').stat().st_size,flush=True)
 assert totals['sourceWallTexturedPolygons']>20 and totals['texturedTriangles']>50
if __name__=='__main__':main()
