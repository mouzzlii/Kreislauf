#!/usr/bin/env python3
"""Package bounded, reviewed Panoramax source still photos. Pixel content unchanged.
Requires pyproj (EPSG:31255) and Pillow for dimension/pixel-equivalence verification.
Source JPEG EXIF/XMP is removed losslessly (APP1 only); public source appears in manifest.
Do not use as 360° panorama, live camera, or automatically generate a route around persons.
"""
import argparse, base64, hashlib, io, json, math, pathlib, shutil
from PIL import Image, ImageChops
from pyproj import Transformer
P=pathlib.Path(__file__).resolve().parent
SOURCE=P/'raw'
SELECTED=[
 ('innenstadt-ost','Eisenbahngasse', 'sd', 'Innenstadt östlich des Hauptplatzes, gewöhnlicher Straßenzug, kein Hauptplatz-Panoramabild.', 'Manuelle Sichtprüfung: keine sichtbaren Gesichter, keine vollständig lesbaren Kennzeichen; entfernte oder verdeckte Kennzeichen. Kein garantierter vollständiger Datenschutz-Audit.'),
 ('hbf-nord','Figulystraße / Gärtnerstraße','sd','Straßenkreuzung nördlich des Hauptbahnhofes; kein Foto des Hauptbahnhofes.', 'Manuelle Sichtprüfung: erkennbare Unschärfe an Fahrzeugkennzeichen und Personen; keine vollständig lesbaren Kennzeichen oder erkennbaren Gesichter. Kein garantierter vollständiger Datenschutz-Audit.'),
 ('hbf-sued','Waldeggstraße','thumb','Verkehrsknoten westlich des Hauptbahnhofes; offizielles 500-Pixel-Vorschaubild, weil SD-Kennzeichen nicht abschließend prüfbar war.', 'Nur die vom Anbieter bereitgestellte 500-Pixel-Vorschau wird eingebunden; keine vollständig lesbaren Kennzeichen oder erkennbaren Gesichter bei dieser Auflösung. SD ausdrücklich ausgeschlossen.')]

def sha(raw): return hashlib.sha256(raw).hexdigest()

def strip_exif(raw):
 """Preserve compressed JPEG scan bytes; remove APP1 segments before first SOS."""
 assert raw.startswith(b'\xff\xd8');out=bytearray(raw[:2]);pos=2;removed=0
 while pos<len(raw):
  start=pos;assert raw[pos]==255;pos+=1
  while pos<len(raw) and raw[pos]==255:pos+=1
  marker=raw[pos];pos+=1
  if marker==0xda:out.extend(raw[start:]);return bytes(out),removed
  assert marker not in [0xd8,0xd9,0x01] and not 0xd0<=marker<=0xd7
  length=int.from_bytes(raw[pos:pos+2],'big');assert length>=2;end=pos+length;assert end<=len(raw)
  if marker==0xe1:removed+=1
  else:out.extend(raw[start:end])
  pos=end
 raise ValueError('JPEG missing first scan')

def nearest_segment(graph,x,z):
 best=None
 for w in graph['ways']:
  if w['kind']=='tram' or not w.get('drivable'):continue
  for a,b in zip(w['nodes'],w['nodes'][1:]):
   _,ax,az=graph['nodes'][a];_,bx,bz=graph['nodes'][b];dx=bx-ax;dz=bz-az;s=dx*dx+dz*dz
   t=max(0,min(1,((x-ax)*dx+(z-az)*dz)/s)) if s else 0;px,pz=ax+t*dx,az+t*dz;dist=math.hypot(x-px,z-pz)
   if best is None or dist<best[0]:best=(dist,w,a,b,px,pz)
 return best

def main():
 ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--graph',type=pathlib.Path,default=P.parent/'linz-geodata'/'linz-corridor.json');a=ap.parse_args();g=json.loads(a.graph.read_text());o=g['origin'];assert o['crs']=='EPSG:31255' and o['zPositive']=='south';tr=Transformer.from_crs(4326,31255,always_xy=True);photos=[];files=[];out=P/'photos';out.mkdir(exist_ok=True)
 for key,label,asset,description,privacy in SELECTED:
  d=json.loads((SOURCE/f'{key}-item.json').read_text());props=d['properties'];assert props['license']=='CC-BY-SA-4.0';assert props['geovisio:visibility']=='anyone';assert props['geovisio:status']=='ready';assert '360' not in str(props.get('pers:interior_orientation',{}))
  author=d['providers'][0]['name'];assert author=='[NzN]suriv';item=next(l['href'] for l in d['links'] if l['rel']=='self');license_url=next(l['href'] for l in d['links'] if l['rel']=='license');assert license_url=='https://creativecommons.org/licenses/by-sa/4.0/'
  asset_obj=d['assets'][asset];assert asset_obj['type']=='image/jpeg' and asset_obj['href'].startswith('https://panoramax.openstreetmap.fr/');raw=(SOURCE/f'{key}-{asset}.jpg').read_bytes();sanitized,removed=strip_exif(raw)
  before=Image.open(io.BytesIO(raw)).convert('RGB');after=Image.open(io.BytesIO(sanitized)).convert('RGB');assert before.size==after.size and ImageChops.difference(before,after).getbbox() is None
  assert not Image.open(io.BytesIO(sanitized)).getexif();w,h=after.size;assert (w,h) in [(2048,1150),(500,281)]
  name=f'{key}.jpg';(out/name).write_bytes(sanitized);lon,lat=d['geometry']['coordinates'];e,n=tr.transform(lon,lat);x,z=e-o['easting'],o['northing']-n;dist,way,na,nb,sx,sz=nearest_segment(g,x,z);assert dist<5
  change=('Nur EXIF/XMP-Metadaten entfernt; Bildpixel unverändert.' if removed else 'Unveränderte Anbieter-Vorschau.')
  row={'id':d['id'],'key':key,'label':label,'description':description,'location':{'lon':lon,'lat':lat,'x':round(x,3),'z':round(z,3),'nearestWay':way['name'],'nearestWayId':way['id'],'nearestNodeIndices':[na,nb],'snapX':round(sx,3),'snapZ':round(sz,3),'snapDistanceM':round(dist,3),'horizontalAccuracyM':props.get('quality:horizontal_accuracy')},'headingDegrees':props['view:azimuth'],'headingBasis':'Panoramax STAC view:azimuth as supplied; no orientation calibration','capturedAt':props['datetime'],'creator':author,'attribution':f'© Panoramax / {author} / CC BY-SA 4.0','license':props['license'],'licenseUrl':license_url,'sourceItemUrl':item,'sourcePhotoUrl':asset_obj['href'],'sourceInstanceUrl':'https://panoramax.openstreetmap.fr','collection':d['collection'],'sourceAssetRole':asset,'privacyCheck':privacy,'changes':change,'mode':'static-photo','asset':{'fileName':f'photos/{name}','width':w,'height':h,'bytes':len(sanitized),'sha256':sha(sanitized),'sourceBytes':len(raw),'sourceSha256':sha(raw),'exifSegmentsRemoved':removed,'dataUrl':'data:image/jpeg;base64,'+base64.b64encode(sanitized).decode('ascii')}}
  photos.append(row);files.append(name);print(label,row['location']['x'],row['location']['z'],'source nearest:',way['name'],dist,'photo px',w,h,'unchanged pixel',len(sanitized),sha(sanitized),flush=True)
 top={'version':1,'kind':'optional-static-street-photo-collection','name':'Originalfotos Linz – ausgewählte Straßenzüge','origin':o,'scope':'3 tatsächlich vorhandene Foto-Punkte; keine 360°-Panoramen, keine Live-Aufnahmen, kein lückenloser Street View, keine neue/abgeleitete 3D-Geometrie. Benutzer ruft Foto ausdrücklich auf; Spielgrafik bleibt getrennt.','license':'CC-BY-SA-4.0','licenseUrl':'https://creativecommons.org/licenses/by-sa/4.0/','sourceDocs':'https://docs.panoramax.fr/how-to-contribute/use-panoramax/','sourcePrivacy':'https://panoramax.fr/mentions-legales','displayAttributionRequired':True,'photos':photos}
 (P/'street-photos.json').write_text(json.dumps(top,ensure_ascii=False,separators=(',',':'))+'\n');print('Package bytes',(P/'street-photos.json').stat().st_size)
 for p in photos:del p['asset']['dataUrl']
 (P/'street-photo-source-manifest.json').write_text(json.dumps(top,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
