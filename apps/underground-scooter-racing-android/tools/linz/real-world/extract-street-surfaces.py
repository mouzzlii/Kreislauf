#!/usr/bin/env python3
"""Extract actual OSM surface areas from verified BBBike Linz snapshot. No road buffering, simplification or fabricated widths."""
import sys,json,hashlib,collections
from pathlib import Path
import osmium
from shapely import wkb
from shapely.geometry import box
from shapely.ops import transform
from pyproj import Transformer
src,out=map(Path,sys.argv[1:]); expected='8394df0a8889e4a612c7721a82fb8d89d3b1ddfb585dd3d0b35027d1a35aa1bb'
sha=hashlib.sha256(src.read_bytes()).hexdigest(); assert sha==expected
crs='EPSG:31255'; e0=76309.319; n0=347127.651
proj=Transformer.from_crs('EPSG:4326',crs,always_xy=True)
# Main city-wide corridor: central Linz from Hauptbahnhof to Urfahr, actual area geometries retained unclipped.
bounds=box(-6600,-6700,-4600,-3450)
factory=osmium.geom.WKBFactory()
areas=[];rejected=collections.Counter()
def local(lon,lat):
 e,n=proj.transform(lon,lat)
 try:return [v-e0 for v in e],[n0-v for v in n]
 except TypeError:return e-e0,n0-n
def ring(r):return [[round(x,3),round(z,3)] for x,z in list(r.coords)[:-1]]
class Handler(osmium.SimpleHandler):
 def area(self,a):
  t=dict(a.tags); highway=t.get('highway');ah=t.get('area:highway');area=t.get('area');place=t.get('place');surface=t.get('surface')
  # Explicit surface polygons only: no inferred strip geometry or park/suburb boundaries.
  if area=='no' or t.get('building') or t.get('landuse') in ('residential','commercial','industrial') or t.get('natural') or t.get('waterway') or t.get('water') or t.get('tunnel') not in (None,'no') or t.get('covered')=='yes' or t.get('bridge') not in (None,'no') or t.get('layer','0') not in ('0','+0','-0'):return
  material=surface or t.get('material')
  if ah:kind='area:highway:'+ah
  elif highway and (area=='yes' or not a.from_way()):kind='highway:'+highway
  elif place=='square' and (area=='yes' or material):kind='place:square'
  elif t.get('amenity') in ('marketplace','parking') and material and area!='no':kind='amenity:'+t['amenity']
  elif t.get('leisure')=='playground' and area=='yes' and material:kind='leisure:playground'
  else:return
  try:g=transform(local,wkb.loads(factory.create_multipolygon(a),hex=True))
  except Exception as exc:rejected['geometry_parse']+=1;return
  if not g.intersects(bounds):return
  if not g.is_valid or g.is_empty:rejected['invalid']+=1;return
  if g.area<0.25:rejected['tiny']+=1;return
  # Only full actual OSM polygon, including holes; unrounded original source transformed by EPSG.
  polygons=[{'outer':ring(p.exterior),'holes':[ring(interior) for interior in p.interiors]} for p in g.geoms]
  keep={k:t[k] for k in ('name','highway','area:highway','area','surface','surface:colour','material','place','amenity','leisure','smoothness','lit','access','bicycle','foot','motor_vehicle') if k in t}
  areas.append({'osmId':a.orig_id(),'osmType':'way' if a.from_way() else 'relation','kind':kind,'surface':material or 'unknown','tags':keep,'polygons':polygons,'areaSqMeters':round(g.area,3)})
Handler().apply_file(str(src),locations=True,idx='flex_mem')
areas.sort(key=lambda t:(t['osmType'],t['osmId']))
data={'version':1,'origin':{'crs':crs,'easting':e0,'northing':n0,'zPositive':'south','xPositive':'east'},'selectionBounds':{'minX':-6600,'maxX':-4600,'minZ':-6700,'maxZ':-3450},'source':{'provider':'OpenStreetMap contributors via BBBike','url':'https://download.bbbike.org/osm/bbbike/Linz/Linz.osm.pbf','sha256':sha,'license':'https://opendatacommons.org/licenses/odbl/1-0/','attribution':'© OpenStreetMap-Mitwirkende, ODbL','changes':'Explicit mapped area geometries only; transformed EPSG:31255 and rounded local coordinates to 1mm; original topology, holes and material tags retained. No inferred curb/pavement/road widths. Unknown surfaces remain unknown. Entire features retained when intersecting selection bounds.'},'areas':areas,'stats':{'areas':len(areas),'surfaces':dict(collections.Counter(a['surface'] for a in areas)),'kinds':dict(collections.Counter(a['kind'] for a in areas)),'rejected':dict(rejected),'polygons':sum(len(a['polygons']) for a in areas),'holes':sum(len(p['holes']) for a in areas for p in a['polygons'])}}
out.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
print(json.dumps(data['stats'],indent=2));print('Largest named areas:')
for a in sorted(areas,key=lambda a:-a['areaSqMeters'])[:20]:print(a['osmType'],a['osmId'],a['kind'],a['surface'],a['tags'].get('name'),a['areaSqMeters'])
