#!/usr/bin/env python3
"""Read exact official free posting-location Point features from Stadt Linz public WebGIS JSON.
Uses same read-only Configuration and Map/Poi API exposed by normal PublicMaps client.
No content images, logo, dimensions, bearing, inferred coordinates, or commercial inventory.
"""
import argparse,datetime,hashlib,html.parser,json,math,pathlib,re,urllib.parse,urllib.request,xml.etree.ElementTree as ET
D=pathlib.Path(__file__).parent
BASE='https://webgis.linz.at/GMSC/PUBLIC/'
ORIGIN=(76309.319,347127.651,248.)
BOUNDS=(67997.702,344320.617,77469.344,356293.063)
LEGS=['solarCity->Ebelsberg','Ebelsberg->Kleinmünchen','Kleinmünchen->Hauptplatz','Hauptplatz->Urfahr']
class Text(html.parser.HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.buf=[]
 def handle_data(self,d):self.buf.append(d)
def plain(h):p=Text();p.feed(h);return ' '.join(' '.join(p.buf).split())
def fetch(u,path):
 with urllib.request.urlopen(urllib.request.Request(u,headers={'Accept':'application/json, application/xml, text/xml;q=0.9,*/*;q=0.6'}),timeout=35) as f:
  b=f.read();meta={'url':u,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'httpDate':f.headers.get('Date'),'lastModified':f.headers.get('Last-Modified'),'contentType':f.headers.get('Content-Type'),'retrievedUtc':datetime.datetime.now(datetime.timezone.utc).isoformat()};path.write_bytes(b);return b,meta
def dist2(p,a,b):
 dx=b[0]-a[0];dy=b[1]-a[1];dd=dx*dx+dy*dy;t=0 if dd==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/dd));return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('graph',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=D);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True);source=a.out/'source';source.mkdir(exist_ok=True)
 config_url=BASE+'Configuration?'+urllib.parse.urlencode({'site':'GMSC','project':'Plakatierflaechen','language':'de-de'});raw,cfgmeta=fetch(config_url,source/'plakat-configuration.json');cfg=json.loads(raw);assert cfg['projectName']=='Plakatierflaechen' and cfg['site']=='GMSC';v=next(x for x in cfg['mapViews'] if x['id']==cfg['defaultMapViewId']);assert v['hasPoiLayer'];
 caps_url=v['baseMap']['config']['capabilitiesUrl'];raw,capsmeta=fetch(caps_url,source/'plakat-wmts-capabilities.xml');caproot=ET.fromstring(raw);crs={x.text for x in caproot.iter() if x.tag.endswith('}SupportedCRS')};assert 'urn:ogc:def:crs:EPSG::31255' in crs,crs
 # Ordinary city-wide viewport at official overview zoom 0. No repeated tile harvesting.
 box=v['bounds'];centerE=(box['left']+box['right'])/2;centerN=(box['bottom']+box['top'])/2
 poi_url=BASE+'Map/Poi?'+urllib.parse.urlencode({'site':'GMSC','mapViewId':v['id'],'centerX':int(centerE),'centerY':int(centerN),'zoom':0,'resX':300,'resY':300});raw,poimeta=fetch(poi_url,source/'plakat-poi.geojson');fc=json.loads(raw);assert fc['type']=='FeatureCollection';assert len(fc['features'])==30,len(fc['features'])
 g=json.loads(a.graph.read_bytes());segs=[]
 for k in LEGS:
  pts=[g['nodes'][i][1:] for i in g['verifiedRoutes'][k]['nodes']];segs.extend(zip(pts,pts[1:]))
 records=[]
 for f in fc['features']:
  assert f['geometry']['type']=='Point';e,n=f['geometry']['coordinates'];assert box['left']<=e<=box['right'] and box['bottom']<=n<=box['top'];pr=f['properties'];label=plain(pr['tooltip']);assert label and len(label)<200
  x,z=round(e-ORIGIN[0],3),round(ORIGIN[1]-n,3)
  records.append({'id':pr['id'],'sourceLayerId':pr['poiLayer'],'name':label,'kind':'public-community-poster-location','x':x,'z':z,'sourceEasting':e,'sourceNorthing':n,'insideGameBounds':BOUNDS[0]<=e<=BOUNDS[2] and BOUNDS[1]<=n<=BOUNDS[3],'distanceToStrictRouteM':round(math.sqrt(min(dist2((x,z),p,q) for p,q in segs)),2),'sourceFacingDegrees':None,'sourceWidthM':None,'sourceHeightM':None,'actualAdContent':None})
 assert len({r['id'] for r in records})==30 and len({(r['sourceEasting'],r['sourceNorthing']) for r in records})==30 and len({r['name'] for r in records})==30
 records.sort(key=lambda r:r['name']);out={'schemaVersion':1,'kind':'official-linz-public-plakatflaechen','source':'Stadt Linz – freie Plakatflächen','attribution':'Datenquelle: webgis.linz.at','attributionUrl':'https://webgis.linz.at/','mapUrl':'https://webgis.linz.at/plakatflaechen','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/','licenseEvidence':'https://www.linz.at/stadtentwicklung/123541.php','officialList':'https://www.linz.at/medienservice/2025/202512_133761.php','sourceMetadata':{'configuration':cfgmeta,'wmtsCapabilities':capsmeta,'poiGeoJSON':poimeta},'crs':'EPSG:31255 confirmed by official WMTS SupportedCRS and source map point coordinates','originENH':ORIGIN,'localAxes':'x east, z south; meters','boundsEN':BOUNDS,'note':'Official publicly mapped free community posting locations; not surveyed panel geometry, actual facing, physical dimensions or content, not commercial ad inventory. Precise numerical coordinates are source marker locations, not positional accuracy guarantee. Show schematic blank fixture or map marker with actual source point; do not claim real advertisement content or booking. Route distance only derived for game filtering.','audit':{'sourceLocations':len(records),'uniqueIDs':30,'uniqueSourcePoints':30,'insideGameBounds':sum(r['insideGameBounds'] for r in records),'within180mStrictRoute':sum(r['distanceToStrictRouteM']<=180 for r in records)},'boards':records}
 (a.out/'linz-public-plakatflaechen.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n');print(out['audit']);print('all source points:');
 for r in records:print(r['name'],r['x'],r['z'],r['insideGameBounds'],r['distanceToStrictRouteM'])
