import os,sys,struct,json,glob,base64,io,hashlib
import numpy as np
from PIL import Image
src=sys.argv[1]
g=json.load(open('geometry.json'));s=json.load(open('slice-source.json'))
root='project'
os.makedirs(root,exist_ok=True)
od=os.path.join(src,'data/ortho')
visual=os.path.join(src,'data/visual-assets')
materials=os.path.abspath(os.path.join(src,'../../../source/materials'))
def readasset(f):
 p=os.path.join(od,f)
 return open(p,'rb').read() if os.path.isfile(p) else b''.join(open(x,'rb').read() for x in sorted(glob.glob(p+'.parts/part-*')))
tiles=json.load(open(os.path.join(od,'ortho-manifest.json')))['tiles']
over=json.load(open(os.path.join(od,'overview-manifest.json')))
overview=over.get('overview',over.get('tiles',[over])[0])
b=g['terrainBounds']; W=H=2048; target=Image.new('RGB',(W,H),(120,125,108)); used=[]
for t in [overview]+tiles:
 q=t['bounds'];x0=max(b['minX'],q['minX']);x1=min(b['maxX'],q['maxX']);z0=max(b['minZ'],q['minZ']);z1=min(b['maxZ'],q['maxZ'])
 if x1<=x0 or z1<=z0:continue
 im=Image.open(io.BytesIO(readasset(t['file']))).convert('RGB')
 box=tuple(round(v) for v in [(x0-b['minX'])/ (b['maxX']-b['minX'])*W,(z0-b['minZ'])/(b['maxZ']-b['minZ'])*H,(x1-b['minX'])/(b['maxX']-b['minX'])*W,(z1-b['minZ'])/(b['maxZ']-b['minZ'])*H])
 if box[2]<=box[0] or box[3]<=box[1]:continue
 sub=im.transform((box[2]-box[0],box[3]-box[1]),Image.Transform.EXTENT,((x0-q['minX'])/(q['maxX']-q['minX'])*im.width,(z0-q['minZ'])/(q['maxZ']-q['minZ'])*im.height,(x1-q['minX'])/(q['maxX']-q['minX'])*im.width,(z1-q['minZ'])/(q['maxZ']-q['minZ'])*im.height),resample=Image.Resampling.BICUBIC)
 target.paste(sub,(box[0],box[1]));used.append(t['id'])
out=io.BytesIO();target.save(out,format='JPEG',quality=92,optimize=True);ground=out.getvalue()
doc={'asset':{'version':'2.0','generator':'Linz measured data native slicer'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'materials':[],'accessors':[],'bufferViews':[],'buffers':[{}],'textures':[],'images':[],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}]}
blob=bytearray()
def view(data,target=None):
 while len(blob)%4:blob.append(0)
 q={'buffer':0,'byteOffset':len(blob),'byteLength':len(data)}
 if target:q['target']=target
 blob.extend(data);doc['bufferViews'].append(q);return len(doc['bufferViews'])-1
def acc(a,ctype,shape,target):
 a=np.asarray(a,dtype='<f4' if ctype==5126 else '<u4').reshape(-1,shape)
 q={'bufferView':view(a.tobytes(),target),'componentType':ctype,'count':len(a),'type':{1:'SCALAR',2:'VEC2',3:'VEC3'}[shape]}
 if shape==3 and target==34962:q.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
 doc['accessors'].append(q);return len(doc['accessors'])-1
texmap={}
def filebytes(folder,name):
 p=os.path.join(folder,name)
 return open(p,'rb').read() if os.path.isfile(p) else b''.join(open(x,'rb').read() for x in sorted(glob.glob(p+'.parts/part-*')))
def texture(key,data,mime='image/jpeg'):
 if key in texmap:return texmap[key]
 i=len(doc['images']);doc['images'].append({'bufferView':view(data),'mimeType':mime,'name':key})
 j=len(doc['textures']);doc['textures'].append({'source':i,'sampler':0,'name':key});texmap[key]=j;return j
def pbrmap(folder,name):return texture(name,filebytes(folder,name))
def roughao(folder,rough,ao=None):
 # glTF stores occlusion in R, roughness in G, metallic in B. Preserve source luminance.
 key=f'orm_{rough}_{ao or "white"}'
 if key in texmap:return texmap[key]
 r=Image.open(io.BytesIO(filebytes(folder,rough))).convert('L')
 a=Image.open(io.BytesIO(filebytes(folder,ao))).convert('L').resize(r.size,Image.Resampling.LANCZOS) if ao else Image.new('L',r.size,255)
 im=Image.merge('RGB',(a,r,Image.new('L',r.size,0)));out=io.BytesIO();im.save(out,format='PNG',optimize=True)
 return texture(key,out.getvalue(),'image/png')
for obj in g['groups']:
 k=obj['mat']['kind'];pbr={'metallicFactor':0,'roughnessFactor':.91};extra={}
 if k=='photo':
  no=obj['mat']['atlas'];tex=base64.b64decode(s['atlases'][no]['dataUrl'].split(',',1)[1]);pbr['baseColorTexture']={'index':texture('photo_atlas_'+str(no),tex)}
 elif k=='terrain':pbr['baseColorTexture']={'index':texture('source_ortho',ground)};pbr['roughnessFactor']=1
 elif k=='plain':pbr['baseColorFactor']=obj['mat']['rgb']+[1]
 elif k=='surface':
  # Registered original aerial photos supply actual colour and visible markings; generic PBR only adds local relief.
  pbr['baseColorTexture']={'index':texture('source_ortho',ground)}
  key=obj['mat']['surface'];folder=materials if key=='path' else visual
  normal,rough,ao={'sett':('sett-normal.jpg','sett-rough.jpg','sett-ao.jpg'),'road':('road-clean-normal.jpg','road-clean-rough.jpg',None),'path':('paving-normal.jpg','paving-rough.jpg',None)}[key]
  orm=roughao(folder,rough,ao);pbr['roughnessFactor']=1;pbr['metallicRoughnessTexture']={'index':orm,'texCoord':1}
  extra['normalTexture']={'index':pbrmap(folder,normal),'texCoord':1,'scale':.66 if key=='sett' else .36}
  if ao:extra['occlusionTexture']={'index':orm,'texCoord':1,'strength':.55}
 elif k=='shell':
  pbr['baseColorFactor']=[.72,.69,.63,1]
  pbr['baseColorTexture']={'index':pbrmap(visual,'clean-plaster.jpg')}
  extra['normalTexture']={'index':pbrmap(visual,'clean-plaster-normal.jpg'),'scale':.45}
 elif k=='roof':
  pbr['baseColorFactor']=[.75,.73,.68,1]
  pbr['baseColorTexture']={'index':pbrmap(materials,'roof-diff.jpg')}
  extra['normalTexture']={'index':pbrmap(materials,'roof-normal.jpg'),'scale':.4}
  pbr['metallicRoughnessTexture']={'index':roughao(materials,'roof-rough.jpg')}
 elif k=='collision-only':
  pbr['baseColorFactor']=[0,0,0,0];extra['alphaMode']='BLEND'
 mat=len(doc['materials']);doc['materials'].append({'name':obj['key'],'doubleSided':True,'pbrMetallicRoughness':pbr,**extra})
 attrs={'POSITION':acc(obj['p'],5126,3,34962),'NORMAL':acc(obj['n'],5126,3,34962),'TEXCOORD_0':acc(obj['uv'],5126,2,34962)}
 if obj.get('uv1'):attrs['TEXCOORD_1']=acc(obj['uv1'],5126,2,34962)
 mesh=len(doc['meshes']);doc['meshes'].append({'name':obj['key'],'primitives':[{'attributes':attrs,'indices':acc(obj['i'],5125,1,34963),'material':mat,'mode':4}]})
 node=len(doc['nodes']);doc['nodes'].append({'name':obj['key'],'mesh':mesh});doc['scenes'][0]['nodes'].append(node)
while len(blob)%4:blob.append(0)
doc['buffers'][0]['byteLength']=len(blob)
j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
glb=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(blob))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(blob),b'BIN\0')+blob
open(os.path.join(root,'city.glb'),'wb').write(glb)
summary={k:g[k] for k in ['origin','terrainBounds','spawn','textured','massing','surfaceEvidence','monument']};summary.update(meshes=len(g['groups']),triangles=sum(len(i['i'])//3 for i in g['groups']),orthoCropSources=used,textureAtlases=len(g['atlasUse']),glbSha256=hashlib.sha256(glb).hexdigest(),glbBytes=len(glb),collisionNodePolicy={'visualOnlyPrefixes':['surface_','monument_'],'alwaysCollideHideNodes':['monument_collision'],'otherMeshes':'legacy mesh triangles'},groundAppearance='registered genuine orthophoto base with generic CC0 normal/roughness/AO relief; do not claim exact street-level texture')
json.dump(summary,open(os.path.join(root,'sector.json'),'w'),indent=2);print(json.dumps(summary,indent=2))
