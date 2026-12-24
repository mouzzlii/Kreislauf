#!/usr/bin/env python3
import hashlib,json,pathlib,subprocess
root=pathlib.Path(__file__).resolve().parent
origin={'crs':'EPSG:31255','easting':76309.319,'northing':347127.651,'zPositive':'south','xPositive':'east'}
source={'provider':'Stadt Linz','dataset':'Orthofotos 2023 (Linz)','catalog':'https://data.europa.eu/data/datasets/e8be16cf-1dcb-42d5-b0e6-c4172419d761','license':'https://creativecommons.org/licenses/by/4.0/','attribution':'Datenquelle: Stadt Linz, Orthofotos 2023 (CC BY 4.0)','downloadBase':'https://data.linz.gv.at/katalog/geodata/orthofotos/2023/','sourcePixelSizeMeters':.2,'changes':'RGB source imagery resampled by averaging to 640×512 JPEG, quality 86. Original extent preserved. No new or synthesized imagery.'}
parts=[]
for j in sorted(root.glob('ortho-*.jpg')):
 id=j.stem.removeprefix('ortho-');raw=root/'raw'/f'{id}.tif';tfw=raw.with_suffix('.tfw');d=json.loads(raw.with_suffix('.gdal.json').read_text());g=d['geoTransform']; w,h=d['size']; assert abs(g[1]-.2)<1e-10 and abs(g[5]+.2)<1e-10 and g[2]==g[4]==0,(id,g); assert len(d['bands'])>=3
 world=tuple(float(v) for v in tfw.read_text().split()); assert abs(world[0]-.2)<1e-9 and abs(world[3]+.2)<1e-9 and abs(world[4]-(g[0]+.1))<1e-6 and abs(world[5]-(g[3]-.1))<1e-6,(id,world,g)
 e0,n1=g[0],g[3];e1,n0=e0+w*.2,n1-h*.2;out=json.loads(subprocess.check_output(['gdalinfo','-json',str(j)]));assert out['size']==[640,512] and len(out['bands'])==3
 sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
 tilesource={**source,'tiff':source['downloadBase']+id+'.tif','tfw':source['downloadBase']+id+'.tfw','tiffSha256':sha(raw),'tfwSha256':sha(tfw),'tiffBytes':raw.stat().st_size}
 parts.append({'id':id,'file':j.name,'bounds':{'minX':round(e0-origin['easting'],3),'maxX':round(e1-origin['easting'],3),'minZ':round(origin['northing']-n1,3),'maxZ':round(origin['northing']-n0,3)},'epsgBounds':{'west':e0,'east':e1,'south':n0,'north':n1},'width':640,'height':512,'pixelSizeMeters':(e1-e0)/640,'pixelSizeMetersX':(e1-e0)/640,'pixelSizeMetersY':(n1-n0)/512,'source':tilesource,'sha256':sha(j),'bytes':j.stat().st_size})
print('tiles',len(parts),'bytes',sum(t['bytes'] for t in parts));
if len(parts)<1:raise RuntimeError('No verified ortho tile')
manifest={'version':1,'origin':origin,'source':source,'tiles':parts,'note':'North-up source, local image top maps to minZ. Top-down actual photographs, not physical terrain or façade textures; aerial dates differ from building datasets and changes are expected. Source tile extent exactly preserved.'}
(root/'ortho-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
for t in parts: print(t['id'],t['epsgBounds'],t['pixelSizeMeters'],t['sha256'])
