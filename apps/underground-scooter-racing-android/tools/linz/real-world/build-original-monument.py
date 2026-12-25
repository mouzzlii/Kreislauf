#!/usr/bin/env python3
"""Actual published LoD3 Dreifaltigkeitssäule in one grouped render mesh; no synthetic geometry or texture."""
import sys,pathlib,collections,concurrent.futures,hashlib,json,gzip,base64,io
import citygml_original as c
from PIL import Image
D=pathlib.Path(__file__).parent
source=D/'source';out=D/'monument';out.mkdir(exist_ok=True)
tile='M_5336574';path,meta=c.get_source(tile,source)
pieces=[];stats=collections.Counter();excluded=[];imageset=collections.Counter()
for _,b in c.ET.iterparse(str(path),events=('end',),tag=c.B+'Building',huge_tree=True):
 sid=b.get(c.G+'id')
 if sid.startswith('Dreifaltigkeitssaeule_'):
  try:r=c.collect_building(b,tile,stats);pieces.append(r);imageset.update(f['image'] for f in r['surfaces'] if f['image']);print('piece',sid,r['audit']['sourcePolygons'],r['audit']['triangulatedPolygons'],flush=True)
  except Exception as e:excluded.append([sid,str(e)]);print('ERROR geometry',sid,e,flush=True)
 b.clear(keep_tail=True)
 while b.getprevious() is not None:del b.getparent()[0]
assert len(pieces)==131 and not excluded,(len(pieces),excluded)
ids=[p['sourceId'] for p in pieces];assert set(ids)=={f'Dreifaltigkeitssaeule_{i}' for i in range(131)}
keys=sorted(imageset);print('textures',len(keys),'assignments',sum(imageset.values()),flush=True)
images=[];missing=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=14) as pool:
 futs={pool.submit(c.download_image,k,source,384):k for k in keys}
 for fut in concurrent.futures.as_completed(futs):
  k=futs[fut]
  try:images.append(fut.result())
  except Exception as e:missing.append((k,str(e)));print('missing texture',k,e,flush=True)
assert images
pages,placements=c.atlas_pack(images);atlases=[]
for pi,page in enumerate(pages):
 stream=io.BytesIO();page['im'].save(stream,format='JPEG',quality=87,optimize=True,subsampling=0);raw=stream.getvalue();(out/f'linz-atlas-{pi}.jpg').write_bytes(raw)
 atlases.append({'id':pi,'size':[c.SIZE,c.SIZE],'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'dataUrl':'data:image/jpeg;base64,'+base64.b64encode(raw).decode()})
sourceimages={key:{**m,**placements[key]} for key,im,m in images}
lo=[min(p['boundsXYZ'][i] for p in pieces) for i in range(3)];hi=[max(p['boundsXYZ'][i+3] for p in pieces) for i in range(3)]
# Keep original source-part identity and exact source geometry; combine draw calls by actual atlas/material.
parts=[{k:v for k,v in p.items() if k!='surfaces'} for p in pieces]
audit=collections.Counter()
for p in pieces:audit.update(p['audit'])
group={'sourceId':'Dreifaltigkeitssaeule_0','sourcePartIds':ids,'sourceName':'Dreifaltigkeitssäule','tile':tile,'boundsXYZ':lo+hi,'centerXZ':[(lo[0]+hi[0])/2,(lo[2]+hi[2])/2],'groundY':lo[1],'groundBasis':'sourceGeometryMinimum','audit':dict(audit),'surfaces':[f for p in pieces for f in p['surfaces']]}
surfaceaudit=c.mesh_build(group,placements)
totals={'sourceParts':len(parts),'sourcePolygons':audit['sourcePolygons'],'renderPolygons':audit['triangulatedPolygons'],'triangles':sum(len(m['indices'])//3 for m in group['meshes']),'texturedTriangles':sum(len(m['indices'])//3 for m in group['meshes'] if m['atlas'] is not None),'texturedPolygons':sum(1 for r in surfaceaudit if r['atlas'] is not None),'sourcePhotoUris':len(keys),'imagesFetched':len(images),'missingImages':len(missing),'atlases':len(atlases),'meshGroups':len(group['meshes'])}
m={'schemaVersion':1,'kind':'source-phototextured-citygml-mesh','source':'Stadt Linz','attribution':'Datenquelle: 3d.linz.at','attributionUrl':'https://3d.linz.at/','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/','sourceCatalog':'https://www.linz.at/stadtentwicklung/linz3d.php','coordinateNote':'Projected EPSG31255 origin ENH (76309.319,347127.651,248); original actual source elevations retained; conservative horizontal projected collision only.','originENH':c.ORIGIN,'localAxes':'x east, y up, z south; meters','sources':{tile:meta},'sourceParts':parts,'sourceImages':sourceimages,'missingImages':missing,'atlasSettings':{'size':c.SIZE,'padding':c.PAD,'maxSourceEdge':384,'jpegQuality':87,'sourceUv':'bottom-origin, <=.01 beyond edge clamped, >.01 association omitted','atlasUv':'top-down page rect converted to bottom-origin texture UV'},'modifications':'131 original CityGML component meshes grouped by source atlas/material for mobile. No geometric simplification or fabricated textures. Polygon source rings triangulated where needed, original vertex positions rounded mm. Actual source images resized <=384 pixels maximum edge and atlas packed. Invalid UV associations omitted with actual source material color where present. Source part IDs retained for coarse geometry replacement.','summary':totals,'surfaceMap':surfaceaudit}
(out/'phototexture-source-manifest.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n')
data={k:v for k,v in m.items() if k not in ('sourceParts','sourceImages','surfaceMap','missingImages')};data.update({'atlases':atlases,'buildings':[group]});raw=(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n').encode()
(out/'linz-phototextured-city.json').write_bytes(raw);(out/'linz-phototextured-city.json.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));print('SUMMARY',totals,'BOX',lo+hi,'bytes',len(raw),'gzip',(out/'linz-phototextured-city.json.gz').stat().st_size,flush=True)
assert not missing and totals['texturedTriangles']>10000 and totals['renderPolygons']>90000
