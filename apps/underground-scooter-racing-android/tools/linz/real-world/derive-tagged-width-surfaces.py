#!/usr/bin/env python3
"""Visual-only polygons derived from original OSM explicit width+surface centerlines.
No claim these are surveyed road outlines; true source polygons always take precedence."""
import collections,gzip,json,hashlib,pathlib,sys
from shapely.geometry import LineString,Polygon, MultiPolygon,box
from shapely.ops import unary_union
from shapely import make_valid
from shapely.geometry.polygon import orient
R=pathlib.Path(__file__).parent
source=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else R/'work/data'
real=json.load(open(source/'street-surfaces.json'));data=json.loads(gzip.decompress(b''.join(p.read_bytes() for p in sorted((source/'roads').glob('part-*')))))
assert data['origin']==real['origin'] or all(data['origin'][k]==real['origin'][k] for k in ('crs','easting','northing'))
water=json.load(gzip.open(source/'water/linz-water.json.gz'))
def polys(g):
 if g.geom_type=='Polygon': yield g
 elif hasattr(g,'geoms'):
  for x in g.geoms:yield from polys(x)
def source_poly(p):return make_valid(Polygon(p['outer'],p['holes']))
actual=unary_union([source_poly(p) for a in real['areas'] for p in a['polygons']]);wet=unary_union([make_valid(Polygon(p['outer']['points'],[h['points'] for h in p.get('holes',[])])) for a in water['areas'] for p in a['polygons']]);exclusion=unary_union([actual,wet])
# Preserve material distinction; actual areas & water override all derived regions. Curves/joins
# follow original centerline plus mapped width only. At a mixed-material crossing, asphalt wins
# over pavement, which wins over concrete: actual material boundary is not surveyed.
material={'asphalt':'asphalt','sett':'sett','paving_stones':'paving_stones','cobblestone':'cobblestone','concrete':'concrete','concrete:plates':'concrete:plates','concrete:lanes':'concrete:lanes','bricks':'bricks','unhewn_cobblestone':'unhewn_cobblestone'}
buffers=collections.defaultdict(list);used=collections.defaultdict(list)
for w in data['ways']:
 t=w['tags'];s=t.get('surface');
 if w['kind'] not in ['road','path'] or w.get('widthInferred',True) or s not in material or w.get('bridge') or w.get('tunnel') or int(w.get('layer') or 0)!=0 or t.get('covered')=='yes' or t.get('indoor')=='yes':continue
 width=w.get('width');
 if not isinstance(width,(int,float)) or not .4<=width<=30 or not t.get('width'):continue
 coords=[tuple(data['nodes'][n][1:3]) for n in w['nodes']];
 if len(coords)<2:continue
 line=LineString(coords)
 if line.length<.05:continue
 b=line.buffer(width/2,quad_segs=3,cap_style='flat',join_style='mitre',mitre_limit=2.0)
 if not b.is_empty:buffers[s].append(b);used[s].append({'osmWayId':w['id'],'part':w.get('part',0),'widthMetres':width,'surface':s,'lengthMetres':round(line.length,3),'sourceWidthTag':t['width']})
areas=[];taken=exclusion; area=0
for s in ('asphalt','sett','paving_stones','cobblestone','unhewn_cobblestone','bricks','concrete','concrete:plates','concrete:lanes'):
 if not buffers[s]:continue
 union=make_valid(unary_union(buffers[s]).difference(taken));taken=unary_union([taken,union]);
 for n,p in enumerate(polys(union)):
  if p.area<=.03:continue
  # Numeric derived vertices retain micron coordinate resolution to avoid area drift.
  p=orient(p,sign=1); ring=lambda a:[[round(x,6),round(z,6)] for x,z in list(a.coords)[:-1]]
  areas.append({'osmId':f'derived-width:{s}:{n}','osmType':'derived-width-buffer','kind':'derived:tagged-width','surface':s,'tags':{'surface':s,'widthSource':'OSM explicit width tags, not surveyed outline'},'polygons':[{'outer':ring(p.exterior),'holes':[ring(h) for h in p.interiors]}],'areaSqMeters':round(p.area,6)});area+=p.area
assert areas and any(a['surface']=='sett' for a in areas)
out={**real,'source':{**real['source'],'supplement':'Visual-only widths explicitly tagged on same OSM centerline snapshot; not surveyed boundaries. Exact existing OSM polygons/water excluded. Mixed-material crossings use declared priority; actual material edge not known.'},'areas':real['areas']+areas,'stats':{**real['stats'],'sourcePolygonAreas':len(real['areas']),'derivedWidthAreas':len(areas),'derivedWidthSqMetres':round(area,6),'derivedSourceWays':sum(len(v) for v in used.values()),'derivedBySurface':{s:len(v) for s,v in used.items()}}}
path=R/'street-surfaces-plus-widths.json';path.write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False));
(R/'derived-width-source-manifest.json').write_text(json.dumps({'schemaVersion':1,'source':data['source'],'geometry':'buffer centerline using width explicitly tagged in original OSM; flat caps, miter joins, no inferred widths; exact OSM surface and water polygons subtracted; same material unions; priority asphalt, sett, paving_stones, cobblestone, unhewn_cobblestone, bricks, concrete','rawGraphSHA256':hashlib.sha256(gzip.decompress(b''.join(p.read_bytes() for p in sorted((source/'roads').glob('part-*'))))).hexdigest(),'sourceWays':used,'derivedPolygonCount':len(areas),'areaSqMeters':round(area,6)},ensure_ascii=False,indent=2));
# Independent topology assertions: no overlap with true mapped polygons or water; no sliver inflation.
derived=[source_poly(p) for a in areas for p in a['polygons']];merged=unary_union(derived);overlap=merged.intersection(exclusion).area;assert overlap<.02,(overlap,area);assert abs(sum(p.area for p in derived)-merged.area)<.02;print(out['stats'],'actual/water overlap',overlap,'bytes',path.stat().st_size)
b=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0);parts=R/'street-surfaces-plus-widths';parts.mkdir(exist_ok=True)
for n,i in enumerate(range(0,len(b),140000)):(parts/f'part-{n:03}').write_bytes(b[i:i+140000]);print('parts',len(b),hashlib.sha256(b).hexdigest())
