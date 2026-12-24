import hashlib,io,json,pathlib,subprocess,sys
from PIL import Image
out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
assets=[('wall','concrete_wall_003',3,'Dimitrios Savva (photography); Rico Cilliers (processing)',{'diff':'1277cc6bcfc8e4f074f9852fbf19b2d3','nor_gl':'ba9639f62ebd5434f5bd8fb97415c1ad','rough':'ab6b1e23e0040d5e467d27d10fad998e'}),('paving','concrete_pavement_02',1.8,'Charlotte Baglioni',{'diff':'bdee8d4deebb78609414453a5fb299e2','nor_gl':'2c8ea332b4274e8728c5aa0ecf467d26','rough':'13784e8a94bc8c6d4c34e908df7646b3'}),('roof','roof_tiles',2,'Stephan Seeliger',{'diff':'525e8cac13027e36f47844f3240fdde8','nor_gl':'4123966e766370bd7d4b107c97a2ed97','rough':'e51bb9f619ec07ea6a38b2daab56cbb8'})]
manifest=[]
for prefix,asset,meters,author,expected in assets:
 for source,suffix,dim,quality in [('diff','diff',512,82),('nor_gl','normal',256,90),('rough','rough',256,82)]:
  url=f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{asset}/{asset}_{source}_1k.jpg'
  data=subprocess.check_output(['curl','-fsSL','--retry','2','--retry-delay','1','--max-time','60',url]);actual=hashlib.md5(data).hexdigest()
  if actual!=expected[source]:raise ValueError(f'Unexpected official file MD5 for {url}: {actual}')
  im=Image.open(io.BytesIO(data));im.load();im=im.convert('L' if source=='rough' else 'RGB').resize((dim,dim),Image.Resampling.LANCZOS)
  path=out/f'{prefix}-{suffix}.jpg';kw={'quality':quality,'optimize':True};kw.update({'subsampling':0} if source=='nor_gl' else {})
  im.save(path,format='JPEG',**kw);result=path.read_bytes()
  manifest.append(dict(file=path.name,asset=asset,author=author,asset_url=f'https://polyhaven.com/a/{asset}',source_api=f'https://api.polyhaven.com/files/{asset}',source_url=url,source_md5=actual,source_sha256=hashlib.sha256(data).hexdigest(),license='CC0',license_url='https://polyhaven.com/license',physical_width_m=meters,width=dim,height=dim,modification='Lanczos resize and JPEG re-encode',bytes=len(result),sha256=hashlib.sha256(result).hexdigest(),colorspace='sRGB' if source=='diff' else 'linear'))
  print(path.name,len(result))
(out/'surface-materials.json').write_text(json.dumps({'assets':manifest},indent=2)+'\n')
print('TOTAL',sum(x['bytes'] for x in manifest))
