from pathlib import Path
import hashlib,json
import numpy as np
from scipy.ndimage import label,find_objects,binary_dilation
from PIL import Image
R=Path(__file__).parent
SPEC=[('tree_small_02','leaves_diff','leaves_alpha','broadleaf-card.png',(0,0,392,306)),('pine_tree_01','twig_diff','twig_alpha','conifer-card.png',(667,350,958,530))]
M=json.loads((R/'linz-tree-assets-manifest.json').read_text());M['outputs']=[o for o in M['outputs'] if not o['file'].endswith('-card.png')]
for slug,kd,ka,out,bbox in SPEC:
 d=Image.open(R/f'{slug}_{kd}_1k.jpg').convert('RGB');a=np.array(Image.open(R/f'{slug}_{ka}_1k.jpg').convert('L'));labels,count=label(a>=127);objects=find_objects(labels)
 matches=[]
 for i,o in enumerate(objects,1):
  ys,xs=o
  if (xs.start,ys.start,xs.stop,ys.stop)==bbox:matches.append(i)
 assert len(matches)==1,(slug,matches)
 component=(labels==matches[0]);mask=binary_dilation(component,iterations=2);croppedAlpha=Image.fromarray(np.where(mask,a,0).astype(np.uint8));rgba=d.copy();rgba.putalpha(croppedAlpha);rgba=rgba.crop(bbox);rgba.thumbnail((242,242),Image.Resampling.LANCZOS)
 card=Image.new('RGBA',(256,256),(0,0,0,0));card.paste(rgba,((256-rgba.width)//2,(256-rgba.height)//2));p=R/out;card.save(p,optimize=True)
 coverage=np.count_nonzero(np.array(card)[:,:,3]>=128)/65536
 M['outputs'].append({'file':out,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'source':[slug,kd,ka],'operation':'Isolate real opaque leaf/twig connected component in original UV alpha map; preserve source RGB and matching alpha + 2px antialias support; crop bbox, resize <=242px, pad transparent to 256x256. No generative modification; unused opaque UV padding removed.','sourceAlphaComponentBBox':bbox,'sourceAlphaThreshold':127,'componentId':matches[0],'pixelSize':[256,256],'alphaOpaqueFraction':coverage})
 print(out,coverage,p.stat().st_size,M['outputs'][-1]['sha256'],flush=True)
(R/'linz-tree-assets-manifest.json').write_text(json.dumps(M,indent=2)+'\n')
