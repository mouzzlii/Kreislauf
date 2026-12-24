#!/usr/bin/env python3
"""Extract actual mapped OSM fixture points (no invented positions, textures or advert content)."""
import argparse, collections, gzip, hashlib, json, math, pathlib, re
import osmium, pyproj

BOUNDS={'south':48.235,'west':14.25,'north':48.34,'east':14.375}
ORIGIN={'crs':'EPSG:31255','easting':76309.319,'northing':347127.651,'elevation':248,'xPositive':'east','zPositive':'south'}
SOURCE='https://download.bbbike.org/osm/bbbike/Linz/Linz.osm.pbf'
EXPECTED_SHA='8394df0a8889e4a612c7721a82fb8d89d3b1ddfb585dd3d0b35027d1a35aa1bb'
LICENSE='https://opendatacommons.org/licenses/odbl/1-0/'
TRANSFORM=pyproj.Transformer.from_crs(4326,31255,always_xy=True)
AD_TYPES={'board','column','billboard'}
LANDMARK_TOURISM={'attraction','museum','gallery','artwork','viewpoint','zoo','aquarium','theme_park'}
LANDMARK_AMENITY={'townhall','arts_centre','theatre','library','community_centre','place_of_worship','marketplace','university','college','cinema'}
SHOP_AMENITY={'restaurant','cafe','bar','pub','fast_food','ice_cream','biergarten','food_court','bank','pharmacy','marketplace'}
# Exclude personal contact details, volunteered editing comments and address metadata not needed for 3D fixture display.
DROP_EXACT={'phone','email','fax','contact','website','url','note','fixme','FIXME','description','old_name','alt_name','opening_hours','check_date:opening_hours'}
DROP_PREFIX=('contact:','addr:','note:','fixme:','description:','old_name:','alt_name:','name:etymology','source:geometry','source:position','operator:contact:')
CARDINAL={'N':0,'NNE':22.5,'NE':45,'ENE':67.5,'E':90,'ESE':112.5,'SE':135,'SSE':157.5,'S':180,'SSW':202.5,'SW':225,'WSW':247.5,'W':270,'WNW':292.5,'NW':315,'NNW':337.5}

def truth(v): return v not in (None,'','no','false','0')
def categories(t):
 c=[];a=t.get('amenity');h=t.get('highway');r=t.get('railway');m=t.get('man_made')
 if any((k=='traffic_sign' or k.startswith('traffic_sign:')) and truth(v) for k,v in t.items()):c.append('traffic-sign')
 if h=='traffic_signals' or t.get('crossing')=='traffic_signals' or t.get('crossing:signals')=='yes':c.append('traffic-signal')
 if h=='street_lamp' or m=='street_lamp':c.append('street-lamp')
 if a=='bench':c.append('bench')
 if a=='bicycle_parking':c.append('bicycle-parking')
 if t.get('barrier')=='bollard':c.append('bollard')
 ad=t.get('advertising')
 if truth(ad) or m=='advertising':c.append('advertising-'+ad if ad in AD_TYPES else 'advertising-other')
 if a=='waste_basket':c.append('waste-basket')
 if a=='drinking_water':c.append('drinking-water')
 if a=='fountain':c.append('fountain')
 if a=='post_box':c.append('post-box')
 if a=='shelter':c.append('shelter')
 if h=='bus_stop' or (t.get('public_transport')=='platform' and t.get('bus')=='yes'):c.append('bus-stop')
 if r=='tram_stop' or (t.get('public_transport')=='platform' and t.get('tram')=='yes'):c.append('tram-stop')
 if t.get('tourism')=='information':c.append('tourism-information')
 if a=='clock':c.append('clock')
 if a=='telephone':c.append('telephone')
 if a=='bicycle_repair_station':c.append('bicycle-repair-station')
 if a=='vending_machine':c.append('vending-machine')
 # Only public, named landmark/retail POIs, no private residences or personal contact records.
 if t.get('name') and t.get('access') not in ('private','no','customers','permit','restricted'):
  if t.get('tourism') in LANDMARK_TOURISM or truth(t.get('historic')) or a in LANDMARK_AMENITY:c.append('landmark')
  if (truth(t.get('shop')) and t.get('shop') not in ('vacant','disused','closed','construction','yes')) or a in SHOP_AMENITY:c.append('named-shop')
 return list(dict.fromkeys(c))

def keep_tags(t):return {k:v for k,v in sorted(t.items()) if k not in DROP_EXACT and not any(k.startswith(p) for p in DROP_PREFIX)}

def metric(v):
 if v is None:return None
 m=re.fullmatch(r'\s*(\d+(?:[.,]\d+)?)\s*m?\s*',v)
 if not m:return None
 x=float(m.group(1).replace(',','.'));return x if 0<x<=100 else None

def bearing(v):
 if not v:return None
 vv=v.strip().upper()
 if vv in CARDINAL:return CARDINAL[vv]
 try:n=float(vv)
 except ValueError:return None
 return n%360 if math.isfinite(n) and 0<=n<=360 else None

def int_or_none(v):
 try:return int(v)
 except (ValueError,TypeError):return None

class Extract(osmium.SimpleHandler):
 def __init__(self):super().__init__();self.points={};self.context=collections.defaultdict(list);self.dropped=collections.Counter();self.selected_counts=collections.Counter()
 def node(self,n):
  if not n.location.valid() or not (BOUNDS['west']<=n.location.lon<=BOUNDS['east'] and BOUNDS['south']<=n.location.lat<=BOUNDS['north']):return
  raw=dict(n.tags);c=categories(raw)
  if not c:return
  t=keep_tags(raw);self.dropped.update(set(raw)-set(t));self.selected_counts.update(c)
  orient={k:v for k,v in t.items() if k=='direction' or k.startswith('direction:') or k=='orientation' or k.endswith(':direction') or k in ('azimuth','bearing')}
  dirs=[(k,t[k]) for k in ('direction','traffic_sign:direction','traffic_signals:direction','orientation','azimuth','bearing') if k in t]
  dk,val=dirs[0] if dirs else (None,None);b=bearing(val)
  dims={k:metric(t.get(k)) for k in ('width','height','length','diameter','min_height')}
  self.points[n.id]={'osmNodeId':n.id,'kind':c[0],'categories':c,'lon':n.location.lon,'lat':n.location.lat,'tags':t,'direction':val,'orientationTags':orient,'bearingDegrees':b,'bearingSourceTag':dk if b is not None else None,'bearingMeaning':'source numeric/cardinal direction; does not establish exact physical facing of a sign or lamp' if b is not None else None,'widthMeters':dims['width'],'heightMeters':dims['height'],'lengthMeters':dims['length'],'diameterMeters':dims['diameter'],'minHeightMeters':dims['min_height'],'dimensionsSource':'explicit simple metric tags only; null means unspecified','locationRole':'mapped-standalone-node'}
 def way(self,w):
  h,r=w.tags.get('highway'),w.tags.get('railway')
  if not h and not r:return
  for i,node in enumerate(w.nodes):
   if node.ref not in self.points:continue
   self.context[node.ref].append({'osmWayId':w.id,'nodeIndex':i,'nodeCount':len(w.nodes),'highway':h,'railway':r,'name':w.tags.get('name'),'layer':int_or_none(w.tags.get('layer')),'layerTag':w.tags.get('layer'),'bridgeTag':w.tags.get('bridge'),'tunnelTag':w.tags.get('tunnel'),'onewayTag':w.tags.get('oneway')})

def main():
 ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('pbf');ap.add_argument('output');args=ap.parse_args()
 pbf=pathlib.Path(args.pbf);sha=hashlib.sha256(pbf.read_bytes()).hexdigest()
 if sha!=EXPECTED_SHA:raise RuntimeError('Source PBF checksum differs; deliberately review and update extraction provenance before using a new source.')
 e=Extract();e.apply_file(str(pbf))
 points=[e.points[i] for i in sorted(e.points)];es,ns=TRANSFORM.transform([p['lon'] for p in points],[p['lat'] for p in points]);
 for p,x,y in zip(points,es,ns):
  p['x']=round(x-ORIGIN['easting'],3);p['z']=round(ORIGIN['northing']-y,3);ctx=sorted(e.context.get(p['osmNodeId'],[]),key=lambda c:(c['osmWayId'],c['nodeIndex']));p['roadContext']=ctx
  if any(k['highway'] for k in ctx):p['locationRole']='road-network-node'
  elif any(k['railway'] for k in ctx):p['locationRole']='rail-network-node'
  if p['kind'].startswith('advertising-') or any(k.startswith('advertising-') for k in p['categories']):p['adContentStatus']='unknown; source depicts fixture location/type only, no current poster artwork or advertiser relationship'
 op=TRANSFORM.get_last_used_operation();data={'version':1,'origin':ORIGIN,'bounds':BOUNDS,'source':{'url':SOURCE,'downloadSha256':sha,'extractLastModified':'2026-12-19T16:39:50Z','license':LICENSE,'attribution':'© OpenStreetMap contributors; extract by BBBike','copyright':'https://www.openstreetmap.org/copyright','coordinateTransformation':op.description,'coordinatePipeline':op.definition,'coordinateAccuracyMeters':op.accuracy,'pyprojVersion':pyproj.__version__,'projVersion':pyproj.proj_version_str,'note':'No generated or offset positions. Exact original OSM mapped point coordinates, not survey-level verification of physical assets. Some signs/signals and stops are network-reference points, not physical posts, and unknown size/direction remains unknown. No trees, inferred objects, billboard content, or personal contact details. All retained tag strings are original source values.'},'points':points,'stats':{'pointCount':len(points),'byKind':dict(sorted(collections.Counter(p['kind'] for p in points).items())),'byCategory':dict(sorted(e.selected_counts.items())),'locationRoles':dict(sorted(collections.Counter(p['locationRole'] for p in points).items())),'explicitBearingCount':sum(p['bearingDegrees'] is not None for p in points),'explicitWidthCount':sum(p['widthMeters'] is not None for p in points),'explicitHeightCount':sum(p['heightMeters'] is not None for p in points),'droppedTagKeyCounts':dict(sorted(e.dropped.items()))}}
 out=pathlib.Path(args.output);out.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8');gz=out.with_suffix(out.suffix+'.gz');gz.write_bytes(gzip.compress(out.read_bytes(),compresslevel=9,mtime=0))
 print(json.dumps(data['stats'],indent=2,ensure_ascii=False));
 for kind in data['stats']['byKind']:
  p=next(x for x in points if x['kind']==kind)
  print('sample',kind,'node',p['osmNodeId'],'x,z',p['x'],p['z'],'role',p['locationRole'],'tag extracts',{k:p['tags'][k] for k in ('highway','amenity','barrier','traffic_sign','traffic_sign:forward','advertising','direction','name','shop','railway','tourism','width','height') if k in p['tags']})
 print('JSON',out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest(),'gzip',gz.stat().st_size,hashlib.sha256(gz.read_bytes()).hexdigest())
if __name__=='__main__':main()
