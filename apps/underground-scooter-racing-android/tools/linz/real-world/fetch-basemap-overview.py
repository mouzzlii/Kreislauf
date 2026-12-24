#!/usr/bin/env python3
"""Bounded official basemap.at orthofoto WMTS overview (56 tiles, level 14).
CC BY 4.0, official provider explicitly permits offline downloading. No dynamic requests by game.
"""
import concurrent.futures, hashlib, json, math, pathlib, subprocess, time
root=pathlib.Path(__file__).resolve().parent;raw=root/'overview-raw';raw.mkdir(exist_ok=True)
Z=14;HALF=math.pi*6378137;STEP=2*HALF/2**Z;PIX=STEP/256
X0,X1,Y0,Y1=8840,8846,5672,5679
BASE='https://maps.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857'
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()

def fetch(x,y):
 p=raw/f'{Z}-{y}-{x}.jpg';url=f'{BASE}/{Z}/{y}/{x}.jpeg';world=p.with_suffix('.jgw');headers=p.with_suffix('.headers')
 if not p.exists():
  subprocess.run(['curl','-fsSL','--retry','2','--max-time','60','-D',str(headers),url,'-o',str(p)+'.partial'],check=True);pathlib.Path(str(p)+'.partial').rename(p);time.sleep(.12)
 d=json.loads(subprocess.check_output(['gdalinfo','-json',str(p)]));assert d['size']==[256,256] and len(d['bands'])==3,(x,y,d['size'],len(d['bands']))
 left=-HALF+x*STEP;top=HALF-y*STEP;world.write_text(f'{PIX:.15f}\n0\n0\n{-PIX:.15f}\n{left+PIX/2:.10f}\n{top-PIX/2:.10f}\n')
 hdr=[v.strip() for v in headers.read_text().splitlines() if v.lower().startswith(('last-modified:', 'etag:'))] if headers.exists() else []
 return {'x':x,'y':y,'level':Z,'url':url,'sha256':sha(p),'bytes':p.stat().st_size,'headers':hdr}

def main():
 coords=[(x,y) for y in range(Y0,Y1+1) for x in range(X0,X1+1)]
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool: sources=list(pool.map(lambda p:fetch(*p),coords))
 print('downloaded',len(sources),'tiles',sum(s['bytes'] for s in sources),'bytes',flush=True)
 images=[str(raw/f'{Z}-{y}-{x}.jpg') for x,y in coords];vrt=raw/'source.vrt';mosaic=raw/'overview-31255.tif';out=root/'ortho-overview-basemap.jpg'
 subprocess.run(['gdalbuildvrt','-overwrite','-q','-a_srs','EPSG:3857',str(vrt),*images],check=True)
 eastMin,northMin,eastMax,northMax=67992,344320,77472,356296;px=8
 subprocess.run(['gdalwarp','-overwrite','-q','-s_srs','EPSG:3857','-t_srs','EPSG:31255','-te',str(eastMin),str(northMin),str(eastMax),str(northMax),'-tr',str(px),str(px),'-r','bilinear','-dstalpha','-of','GTiff',str(vrt),str(mosaic)],check=True)
 d=json.loads(subprocess.check_output(['gdalinfo','-json','-stats',str(mosaic)]));alpha=d['bands'][3];assert alpha['minimum']==255==alpha['maximum'],(alpha['minimum'],alpha['maximum'])
 subprocess.run(['gdal_translate','-q','-b','1','-b','2','-b','3','-of','JPEG','-co','QUALITY=88',str(mosaic),str(out)],check=True)
 origin={'crs':'EPSG:31255','easting':76309.319,'northing':347127.651,'zPositive':'south','xPositive':'east'}
 info={'id':'basemap-level14-full-overview','kind':'overview','file':out.name,'origin':origin,'bounds':{'minX':round(eastMin-origin['easting'],3),'maxX':round(eastMax-origin['easting'],3),'minZ':round(origin['northing']-northMax,3),'maxZ':round(origin['northing']-northMin,3)},'epsgBounds':{'west':eastMin,'east':eastMax,'south':northMin,'north':northMax},'width':d['size'][0],'height':d['size'][1],'pixelSizeMeters':px,'pixelSizeMetersX':px,'pixelSizeMetersY':px,'sha256':sha(out),'bytes':out.stat().st_size,'alphaCoverage':[alpha['minimum'],alpha['maximum']], 'source':{'provider':'basemap.at (Wiener Stadtverwaltung und österreichische Länder)','attribution':'Datenquelle: basemap.at','attributionLink':'https://basemap.at/','license':'https://creativecommons.org/licenses/by/4.0/','catalog':'https://www.data.gv.at/katalog/dataset/254757be-69ef-4a6c-a4c1-1432815d7522','termsOfUse':'https://basemap.at/en/#TermsOfUse','product':'ORTHOFOTO WMTS level 14 (official layer bmaporthofoto30cm)','capabilities':'https://maps.wien.gv.at/basemap/1.0.0/WMTSCapabilities.xml','latestPublishedProductUpdate':'2026-09-14; actual local imagery flight dates not proven; https://basemap.at/release-infos/','retrieved':'2026-12-24','sourceCrs':'EPSG:3857','sourceMercatorMetersPerPixel':PIX,'changes':'56 source tiles mosaicked, warped to EPSG:31255 at 8m square pixels, RGB JPEG compression. No guessed or generated imagery.'},'sourceTiles':sources}
 (root/'overview-manifest.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n');print({k:v for k,v in info.items() if k not in ('sourceTiles','source')})
if __name__=='__main__':main()
