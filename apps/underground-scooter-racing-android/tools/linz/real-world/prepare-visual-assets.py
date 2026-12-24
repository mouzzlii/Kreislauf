#!/usr/bin/env python3
"""Reproducible, non-generative CC0 image preparation for local game materials."""
from pathlib import Path
import hashlib,io,json,urllib.request
from PIL import Image
R=Path(__file__).parent/'assets';R.mkdir(exist_ok=True)
SPEC=[
 ('kloppenheim_03_puresky','tonemapped',None,'sky-photo.jpg',(1024,512)),
 ('leafy_grass','Diffuse','jpg','grass-detail.jpg',(512,512)),
 ('white_plaster_02','Diffuse','jpg','clean-plaster.jpg',(512,512)),
 ('white_plaster_02','nor_gl','jpg','clean-plaster-normal.jpg',(256,256)),
 ('grass_path_2','Diffuse','jpg','gravel-detail.jpg',(512,512)),
]
header={'User-Agent':'USR-Linz-visual-polish-asset-qa/1.0'}
def fetch(url):
 return urllib.request.urlopen(urllib.request.Request(url,headers=header),timeout=45).read()
def metadata(slug,kind):
 p=R/f'{slug}-{kind}.json'
 if not p.exists():p.write_bytes(fetch(f'https://api.polyhaven.com/{kind}/{slug}'))
 return json.loads(p.read_bytes())
M={'version':1,'license':'CC0-1.0','licenseURL':'https://polyhaven.com/en/license','note':'Generic authenticated reuse of licensed existing source textures; not a photograph of Linz sky, exact windows, ground material or individual buildings. Clean plaster+schematic facade window shader only for unphototextured geometry. Actual city photos untouched. No generative imagery; existing source pixels reduced only.','assets':[]}
for slug,key,fmt,out,limit in SPEC:
 d=metadata(slug,'files');i=metadata(slug,'info');m=d[key] if fmt is None else d[key]['1k'][fmt];p=R/Path(m['url']).name
 raw=p.read_bytes() if p.exists() else fetch(m['url']);assert len(raw)==m['size'] and hashlib.md5(raw).hexdigest()==m['md5'],(slug,key,'published file metadata mismatch');p.write_bytes(raw)
 im=Image.open(io.BytesIO(raw)).convert('RGB');sourceSize=list(im.size);im.thumbnail(limit,Image.Resampling.LANCZOS);o=R/out;im.save(o,quality=84,optimize=True)
 entry={'asset':slug,'name':i.get('name'),'contributors':i.get('authors'),'page':f'https://polyhaven.com/a/{slug}','publisherInfo':f'https://api.polyhaven.com/info/{slug}','publisherFileMetadata':f'https://api.polyhaven.com/files/{slug}','sourceURL':m['url'],'sourceBytes':len(raw),'sourceSHA256':hashlib.sha256(raw).hexdigest(),'publisherMD5':m['md5'],'sourceImageSize':sourceSize,'output':out,'outputBytes':o.stat().st_size,'outputSHA256':hashlib.sha256(o.read_bytes()).hexdigest(),'outputImageSize':list(im.size),'operation':'Lanczos downsample of original artist asset (tonemapped original JPG for sky); convert RGB JPEG quality 84, optimize. No generated content.','colorSpace':'linear data normal map' if key=='nor_gl' else 'sRGB'}
 M['assets'].append(entry);print(out,entry['outputBytes'],entry['outputSHA256'])
(R/'visual-asset-manifest.json').write_text(json.dumps(M,indent=2)+'\n')
