#!/usr/bin/env python3
"""Independent exact-source replay of official tree and poster-location asset rows.
No network calls. Requires Python stdlib only. Geometry numeric precision is not survey accuracy.
"""
import collections,csv,gzip,hashlib,html.parser,json,math,pathlib
D=pathlib.Path(__file__).parent
sha=lambda b:hashlib.sha256(b).hexdigest()
class Plain(html.parser.HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.b=[]
 def handle_data(self,d):self.b.append(d)
def plain(h):p=Plain();p.feed(h);return ' '.join(' '.join(p.b).split())
def num(x):
 try:return float(x.strip().replace(',','.'))
 except ValueError:return None
def clean(x):return None if x.strip() in ('','-') else x.strip()
raw=(D/'source/SGS_Baumkataster_OGD_20260701.csv').read_bytes();assert (D/'source/Baumkataster-current.csv').read_bytes()==raw
rows=list(csv.DictReader(raw.decode('utf-8-sig').splitlines(),delimiter=';'));assert len(rows)==27004
manifest=json.loads((D/'tree-source-manifest.json').read_bytes());assert manifest['sourceVersionedCsvSha256']==sha(raw)==manifest['sourceCurrentAliasSha256'];assert manifest['sourceLicense']=='CC BY 4.0';assert sha((D/'source/Baumkataster-EU-catalog.json').read_bytes())==manifest['catalogMetadataSha256']
ids={};out={}
for name in ['linz-trees-official.json','linz-trees-route.json']:
 b=(D/name).read_bytes();assert gzip.decompress((D/(name+'.gz')).read_bytes())==b;assert sha(b)==manifest['artifacts'][name]['sha256'];d=json.loads(b);assert d['source']['sha256']==sha(raw) and d['license']=='CC BY 4.0';E,N,H=d['originENH'];C=d['columns'];seen=set();delta=[]
 for r in d['trees']:
  a=dict(zip(C,r));row=a['sourceRow'];src=rows[row-2];assert row not in seen;seen.add(row);assert a['sourceArea']==clean(src['Flaeche']) and a['sourceTreeNr']==clean(src['BaumNr']);assert a['type']==src['Typ'];assert a['sourceXPos']==int(src['XPos']) and a['sourceYPos']==int(src['YPos']);assert a['heightM']==num(src['Hoehe']) and a['crownDiameterM']==num(src['Schirmdurchmesser']) and a['trunkCircumCm']==num(src['Stammumfang']);assert d['taxonomy'][a['taxonomyIndex']]==[clean(src[k]) for k in ('Gattung','Art','Sorte','NameDeutsch')];diff=math.hypot(a['x']-(float(src['XPos'])-E),a['z']-(N-float(src['YPos'])));assert diff<.72;delta.append(diff);assert a['renderEligible']==(a['heightM'] is not None and 0<a['heightM']<=65 and a['crownDiameterM'] is not None and 0<a['crownDiameterM']<=45)
  if name=='linz-trees-official.json':ids[row]=r
  else:assert ids[row]==r
 out[name]={'sourceRowsVerified':len(seen),'maxDifferenceFromIntegerENM':round(max(delta),6),'renderEligible':d['audit']['renderEligible'],'allDimensionsUnchanged':True}
board=json.loads((D/'linz-public-plakatflaechen.json').read_bytes());fraw=(D/'source/plakat-poi.geojson').read_bytes();assert sha(fraw)==board['sourceMetadata']['poiGeoJSON']['sha256'];assert sha((D/'source/plakat-configuration.json').read_bytes())==board['sourceMetadata']['configuration']['sha256'];assert sha((D/'source/plakat-wmts-capabilities.xml').read_bytes())==board['sourceMetadata']['wmtsCapabilities']['sha256'];rawfs={f['properties']['id']:f for f in json.loads(fraw)['features']};assert len(rawfs)==len(board['boards'])==30;E,N,H=board['originENH'];seen=set()
for b in board['boards']:
 f=rawfs[b['id']];assert b['id'] not in seen;seen.add(b['id']);e,n=f['geometry']['coordinates'];assert f['geometry']['type']=='Point' and f['properties']['poiLayer']==b['sourceLayerId'] and b['name']==plain(f['properties']['tooltip']);assert b['sourceEasting']==e and b['sourceNorthing']==n and b['x']==round(e-E,3) and b['z']==round(N-n,3);assert b['sourceFacingDegrees'] is None and b['sourceWidthM'] is None and b['sourceHeightM'] is None and b['actualAdContent'] is None
out['linz-public-plakatflaechen.json']={'sourcePointsVerified':len(seen),'allSourceCoordinatesExact':True,'unpublishedPanelGeometryAndContentNull':True,'insideGameBounds':board['audit']['insideGameBounds'],'within180mStrictRoute':board['audit']['within180mStrictRoute']};print(json.dumps(out,indent=2))
