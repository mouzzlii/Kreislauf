#!/usr/bin/env python3
"""Real OSM bridge outline polygons, no assigned deck heights or invented safe driving surfaces."""
import collections,gzip,hashlib,json,math,pathlib,sys
import osmium,pyproj
SOURCE='https://download.bbbike.org/osm/bbbike/Linz/Linz.osm.pbf';ZIP_SHA='8394df0a8889e4a612c7721a82fb8d89d3b1ddfb585dd3d0b35027d1a35aa1bb';ORIGIN={'crs':'EPSG:31255','easting':76309.319,'northing':347127.651,'zPositive':'south','xPositive':'east'};B={'south':48.235,'west':14.25,'north':48.34,'east':14.375};T=pyproj.Transformer.from_crs(4326,31255,always_xy=True)

def sha(p):return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
def signed_area(p):return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]))/2

def raw_ring(r):return [(n.ref,n.lon,n.lat) for n in r if n.location.valid()]
def intersects_bbox(r):return bool(r) and min(v[1] for v in r)<=B['east'] and max(v[1] for v in r)>=B['west'] and min(v[2] for v in r)<=B['north'] and max(v[2] for v in r)>=B['south']

def project_ring(r):
 if len(r)<4 or r[0][0]!=r[-1][0]:return None
 e,n=T.transform([p[1] for p in r],[p[2] for p in r]);pts=[[round(x-ORIGIN['easting'],3),round(ORIGIN['northing']-y,3)] for x,y in zip(e,n)];
 if abs(signed_area(pts))<.01:return None
 return {'points':pts,'osmNodeIds':[p[0] for p in r]}
class Extract(osmium.SimpleHandler):
 def __init__(self):super().__init__();self.areas=[];self.skipped=[]
 def area(self,a):
  t=dict(a.tags)
  if t.get('man_made')!='bridge' and not (t.get('bridge') not in (None,'no') and t.get('area')=='yes'):return
  parts=[]
  for outer in a.outer_rings():
   r=raw_ring(outer)
   if not intersects_bbox(r):continue
   rr=project_ring(r)
   if rr is None:self.skipped.append([a.orig_id(),'outer']);continue
   holes=[]
   for inner in a.inner_rings(outer):
    p=project_ring(raw_ring(inner))
    if p is None:self.skipped.append([a.orig_id(),'hole']);continue
    holes.append(p)
   pts=rr['points'];area=abs(signed_area(pts))-sum(abs(signed_area(h['points'])) for h in holes);assert area>0
   parts.append({'outer':rr,'holes':holes,'areaM2':round(area,3),'boundsXZ':[min(v[0] for v in pts),min(v[1] for v in pts),max(v[0] for v in pts),max(v[1] for v in pts)]})
  if parts:self.areas.append({'osmId':a.orig_id(),'osmType':'way' if a.from_way() else 'relation','name':t.get('name',''),'kind':'mapped-bridge-outline','layerTag':t.get('layer'),'structureTag':t.get('bridge:structure'),'sourceTags':dict(sorted(t.items())),'polygons':parts,'deckHeightM':None,'driveableWidthM':None,'warning':'Source bridge outline in plan view only; no verified deck elevation, curb/lane access widths or clearance. Does not grant drive permission.'})

def cross(a,b):return a[0]*b[1]-a[1]*b[0]
def sub(a,b):return a[0]-b[0],a[1]-b[1]
def dot(a,b):return a[0]*b[0]+a[1]*b[1]
def bounds_overlap(a,b,q):return max(a[0],b[0])>=q[0] and min(a[0],b[0])<=q[2] and max(a[1],b[1])>=q[1] and min(a[1],b[1])<=q[3]
def on_segment(p,a,b):
 q=sub(p,a);r=sub(b,a);return abs(cross(q,r))<1e-7*max(1.,math.hypot(*r)) and -1e-7<=dot(q,r)<=dot(r,r)+1e-7

def inside(p,ring):
 x,y=p;t=False
 for a,b in zip(ring,ring[1:]):
  if on_segment(p,a,b):return True
  if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:t=not t
 return t

def intersections(a,b,c,d):
 r=sub(b,a);s=sub(d,c);q=sub(c,a);den=cross(r,s)
 if abs(den)<1e-10:
  if abs(cross(q,r))>1e-7:return []
  n=dot(r,r)
  if n<1e-15:return []
  return [min(1,max(0,t)) for t in (dot(sub(c,a),r)/n,dot(sub(d,a),r)/n) if -1e-9<=t<=1+1e-9]
 t=cross(q,s)/den;u=cross(q,r)/den
 return [min(1,max(0,t))] if -1e-9<=t<=1+1e-9 and -1e-9<=u<=1+1e-9 else []

def seg_intervals(a,b,p):
 if not bounds_overlap(a,b,p['boundsXZ']):return []
 outer=p['outer']['points'];holes=[h['points'] for h in p['holes']];cuts=[0.,1.]
 for r in [outer,*holes]:
  for c,d in zip(r,r[1:]):cuts.extend(intersections(a,b,c,d))
 cuts=sorted(set(round(t,12) for t in cuts));out=[]
 for x,y in zip(cuts,cuts[1:]):
  if y-x<1e-12:continue
  q=((a[0]+(b[0]-a[0])*(x+y)/2),(a[1]+(b[1]-a[1])*(x+y)/2))
  if inside(q,outer) and not any(inside(q,r) for r in holes):out.append([x,y])
 return out

def merge_intervals(v):
 out=[]
 for a,b in sorted(v):
  if out and a<=out[-1][1]+1e-10:out[-1][1]=max(out[-1][1],b)
  else:out.append([a,b])
 return out

def audit_route_intersections(D,roads):
 E=collections.defaultdict(list);N=roads['nodes'];cache={}
 for w in roads['ways']:
  if not (w['drivable'] and w['bridge']):continue
  for a,b in zip(w['nodes'],w['nodes'][1:]):
   if w['oneway'] in(0,1):E[a,b].append(w)
   if w['oneway'] in(0,-1):E[b,a].append(w)
 audits={}
 for key,route in roads['verifiedRoutes'].items():
  records=[]
  for a,b in zip(route['nodes'],route['nodes'][1:]):
   if (a,b) not in E:continue
   w=E[a,b];pa=N[a][1:];pb=N[b][1:];d=math.dist(pa,pb);links=[];allInts=[]
   for shape in D['areas']:
    ints=merge_intervals([i for p in shape['polygons'] for i in seg_intervals(pa,pb,p)])
    if not ints:continue
    fraction=sum(y-x for x,y in ints);allInts.extend(ints);links.append({'osmBridgeId':shape['osmId'],'osmType':shape['osmType'],'name':shape['name'],'fractionOfSourceCenterlineWithinOutline':round(fraction,6),'lengthInsideM':round(d*fraction,3)})
   union=merge_intervals(allInts);fraction=sum(y-x for x,y in union)
   records.append({'osmWayIds':[x['id'] for x in w],'osmFromNodeId':N[a][0],'osmToNodeId':N[b][0],'endpointsXZ':[pa,pb],'centerlineLengthM':round(d,3),'sourceWidthMeters':[None if x['widthInferred'] else x['width'] for x in w],'actualSourceOutlineLinks':links,'fractionOfCenterlineInAnyMappedBridgeOutline':round(fraction,6),'lengthInsideOutlineM':round(d*fraction,3),'deckHeightM':None})
  audits[key]={'bridgeSegments':len(records),'segmentsWithAnyOutline':sum(bool(x['actualSourceOutlineLinks']) for x in records),'totalBridgeCenterlineLengthM':round(sum(x['centerlineLengthM'] for x in records),3),'totalCenterlineInsideActualMappedOutlinesM':round(sum(x['lengthInsideOutlineM'] for x in records),3),'segments':records}
 return audits

def main():
 src=pathlib.Path(sys.argv[1]);roads=json.loads(pathlib.Path(sys.argv[2]).read_bytes());out=pathlib.Path(sys.argv[3]);assert sha(src)==ZIP_SHA;E=Extract();E.apply_file(str(src),locations=True,idx='flex_mem');E.areas.sort(key=lambda a:(a['osmType'],a['osmId']));assert any(a['osmId']==85676904 and a['name']=='Nibelungenbrücke' for a in E.areas);op=T.get_last_used_operation();D={'version':1,'kind':'osm-mapped-bridge-outlines','origin':ORIGIN,'bounds':B,'source':{'url':SOURCE,'downloadSha256':ZIP_SHA,'license':'https://opendatacommons.org/licenses/odbl/1-0/','attribution':'© OpenStreetMap contributors; extract by BBBike','copyright':'https://www.openstreetmap.org/copyright','coordinateTransformation':op.description,'coordinatePipeline':op.definition,'coordinateAccuracyMeters':op.accuracy,'note':'Exact actual original projected polygon rings only. No deck height, inferred deck geometry or drive authorization. Source geometric metadata may be incomplete.'},'areas':E.areas,'stats':{'outlines':len(E.areas),'polygons':sum(len(a['polygons']) for a in E.areas),'holes':sum(len(p['holes']) for a in E.areas for p in a['polygons']),'points':sum(len(p['outer']['points'])+sum(len(v['points']) for v in p['holes']) for a in E.areas for p in a['polygons']),'skippedInvalidRings':E.skipped}}
 D['routeOutlineAudit']=audit_route_intersections(D,roads);out.write_text(json.dumps(D,ensure_ascii=False,separators=(',',':'))+'\n');gz=out.with_suffix(out.suffix+'.gz');gz.write_bytes(gzip.compress(out.read_bytes(),compresslevel=9,mtime=0));print('stats',D['stats']);n=next(a for a in E.areas if a['osmId']==85676904);print('Nibelungenbrücke',[(p['areaM2'],p['boundsXZ'],len(p['outer']['points'])) for p in n['polygons']]);
 for key in ('solarCity->Urfahr','Urfahr->solarCity','Hauptplatz->Urfahr'):
  r=D['routeOutlineAudit'][key];print(key,{k:v for k,v in r.items() if k!='segments'});print('target sidepath overlap',[s for s in r['segments'] if 117357064 in s['osmWayIds'] or 117353948 in s['osmWayIds']]);
 print('bytes',out.stat().st_size,sha(out),'gzip',gz.stat().st_size,sha(gz));assert gzip.decompress(gz.read_bytes())==out.read_bytes()
if __name__=='__main__':main()
