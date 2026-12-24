#!/usr/bin/env python3
"""Extract OSM road/path/tram geometry for an original Linz game, by physical node identity.
Requires osmium 4.4.0, pyproj 3.8.0. No imagery, no synthetic geometry; bbox cuts at existing nodes.
Adapted source database subject to ODbL 1.0; see accompanying LICENSE-and-PROVENANCE.md.
"""
import argparse, collections, gzip, hashlib, heapq, json, math, pathlib, re
import osmium
import pyproj

SOURCE='https://download.bbbike.org/osm/bbbike/Linz/Linz.osm.pbf'
LICENSE='https://opendatacommons.org/licenses/odbl/1-0/'
BOUNDS={'south':48.235,'west':14.25,'north':48.34,'east':14.375}
ORIGIN={'crs':'EPSG:31255','easting':76309.319,'northing':347127.651,'elevation':248,'zPositive':'south','xPositive':'east'}
TRANSFORM=pyproj.Transformer.from_crs(4326,31255,always_xy=True)
ROADS={'primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','unclassified','residential','living_street','service','road','track','cycleway','path','footway','pedestrian'}
PATHS={'cycleway','path','footway','pedestrian'}
ALLOW={'yes','designated','permissive','destination'}
DENY={'no','private','customers','delivery','agricultural','forestry','permit','restricted'}
ANCHORS={'solarCity':236806715,'Ebelsberg':1348722434,'Kleinmünchen':843484950,'Hauptplatz':860701215,'Urfahr':4920896752,'Lunaplatz':1368901143,'solarCity-Zentrum':144532415,'Ebelsberg Bahnhof':144532431,'Ebelsberg Ort':890314042,'Remise Kleinmünchen':44790452,'Hauptbahnhof':898076781,'Taubenmarkt':1108410984,'Rudolfstraße':25250283,'Wildbergstraße':25250286,'Dauphinestraße':890415319,'Nibelungenbrücke':1321705110,'Wiener Straße':32219960,'Landstraße':1109446492}
DEFAULT_WIDTH={'primary':8.0,'primary_link':5.0,'secondary':7.0,'secondary_link':5.0,'tertiary':6.2,'tertiary_link':5.0,'residential':5.5,'living_street':4.5,'service':3.3,'track':3.0,'cycleway':2.5,'path':2.0,'footway':2.0,'pedestrian':4.0,'unclassified':5.0,'road':4.8}
TAGS=['highway','railway','access','bicycle','vehicle','motor_vehicle','motorroad','foot','oneway','oneway:bicycle','width','lanes','lanes:forward','lanes:backward','surface','smoothness','lit','covered','tracktype','cycleway','cycleway:left','cycleway:right','cycleway:both','bridge','tunnel','layer','name','ref','maxspeed','service','segregated','junction','embankment','cutting','railway:track_ref','gauge','bicycle:forward','bicycle:backward','construction','proposed']

def as_num(s,default=0):
 try:return int(s)
 except (ValueError,TypeError):return default

def truth_tag(value):return value not in (None,'','no','false','0')

def route_kind(tags):
 h,r=tags.get('highway'),tags.get('railway')
 if r=='tram' and tags.get('service','') not in ('yard','siding','spur') and not truth_tag(tags.get('abandoned')): return 'tram'
 if h not in ROADS or tags.get('motorroad')=='yes' or tags.get('area')=='yes': return None
 if tags.get('bicycle') in DENY:return None
 if tags.get('bicycle') not in ALLOW and (tags.get('access') in DENY or tags.get('vehicle') in DENY):return None
 if h in ('path','footway','pedestrian') and tags.get('bicycle') not in ALLOW:return None
 return 'path' if h in PATHS else 'road'

def bbox_intersects(a,b):
 # Liang–Barsky segment against geographic bbox; do not generate fake join nodes.
 x,y=a; dx,dy=b[0]-x,b[1]-y; u0,u1=0.,1.
 for p,q in ((-dx,x-BOUNDS['west']),(dx,BOUNDS['east']-x),(-dy,y-BOUNDS['south']),(dy,BOUNDS['north']-y)):
  if p==0:
   if q<0:return False
  else:
   u=q/p
   if p<0:u0=max(u0,u)
   else:u1=min(u1,u)
  if u0>u1:return False
 return True

def parse_width(s,default):
 # Only use simple actual metric widths; explicitly record inference.
 if s is not None:
  match=re.fullmatch(r'\s*(\d+(?:[.,]\d+)?)\s*m?\s*',s)
  if match:
   v=float(match.group(1).replace(',','.'))
   if 0.5<=v<=60:return v,False
 return default,True

def to_direction(tags,kind):
 # 1 forwards, -1 reverse, 0 bidirectional. OSM junction=roundabout defaults oneway.
 v=tags.get('oneway')
 if kind!='tram':
  b=tags.get('oneway:bicycle')
  if b is not None:v=b
  elif any('opposite' in tags.get(k,'') for k in ('cycleway','cycleway:left','cycleway:right','cycleway:both')):v='no'
 if v in ('yes','true','1') or (v is None and tags.get('junction') in ('roundabout','circular')):return 1
 if v=='-1':return -1
 return 0

class Extract(osmium.SimpleHandler):
 def __init__(self):
  super().__init__();self.coords={};self.ways=[];self.landmarks={};self.tramstops=[];self.rels=[]
 def node(self,n):
  if n.id in ANCHORS.values() and n.location.valid():self.landmarks[n.id]=(n.location.lon,n.location.lat,n.tags.get('name',''))
  if n.tags.get('railway')=='tram_stop' and n.location.valid() and BOUNDS['west']<=n.location.lon<=BOUNDS['east'] and BOUNDS['south']<=n.location.lat<=BOUNDS['north']:
   self.tramstops.append((n.id,n.tags.get('name',''),n.location.lon,n.location.lat,as_num(n.tags.get('layer'))))
 def way(self,w):
  tags=dict(w.tags);kind=route_kind(tags)
  if kind is None or len(w.nodes)<2:return
  nd=[(n.ref,n.lon,n.lat) if n.location.valid() else None for n in w.nodes]
  # Retain exact original endpoints of every segment intersecting bbox. Separate disconnected runs.
  current=[];groups=[]
  for a,b in zip(nd,nd[1:]):
   if a and b and a[0]!=b[0] and bbox_intersects(a[1:],b[1:]):
    if current and current[-1][0]==a[0]:current.append(b)
    else:
     if current:groups.append(current)
     current=[a,b]
   elif current:groups.append(current);current=[]
  if current:groups.append(current)
  if not groups:return
  for part,group in enumerate(groups):
   for node_id,lon,lat in group:self.coords[node_id]=(lon,lat)
   h=tags.get('highway','');r=tags.get('railway',''); lanes=max(1,as_num(tags.get('lanes'),2 if kind=='road' else 1));oneway=to_direction(tags,kind)
   default=3.0 if kind=='tram' else max(DEFAULT_WIDTH.get(h,4.0),min(24.0,lanes*2.7)) if kind=='road' and tags.get('lanes') else DEFAULT_WIDTH.get(h,4.0)
   width,inferred=parse_width(tags.get('width'),default)
   layer=as_num(tags.get('layer'),1 if truth_tag(tags.get('bridge')) else -1 if truth_tag(tags.get('tunnel')) else 0)
   self.ways.append({'id':w.id,'part':part,'kind':kind,'highway':h,'railway':r,'name':tags.get('name',''),'layer':layer,'bridge':truth_tag(tags.get('bridge')),'tunnel':truth_tag(tags.get('tunnel')),'drivable':kind!='tram' and not truth_tag(tags.get('tunnel')) and tags.get('bicycle')!='use_sidepath','oneway':oneway,'width':round(width,2),'widthInferred':inferred,'lanes':lanes,'nodes':[n[0] for n in group], 'tags':{k:tags[k] for k in TAGS if k in tags}})
 def relation(self,r):
  if r.tags.get('type')=='route' and r.tags.get('route')=='tram':
   self.rels.append({'id':r.id,'ref':r.tags.get('ref',''),'name':r.tags.get('name',''),'from':r.tags.get('from',''),'to':r.tags.get('to',''),'network':r.tags.get('network',''),'members':[(m.type,m.ref,m.role) for m in r.members]})

def local_coords(lon,lat):
 e,n=TRANSFORM.transform(lon,lat)
 return (round(e-ORIGIN['easting'],3),round(ORIGIN['northing']-n,3))

def make_graph(nodes,ways):
 adj=collections.defaultdict(dict);und=collections.defaultdict(set)
 for w in ways:
  if not w['drivable']:continue
  for a,b in zip(w['nodes'],w['nodes'][1:]):
   if a==b:continue
   d=math.dist(nodes[a][1:],nodes[b][1:]);und[a].add(b);und[b].add(a)
   if w['oneway'] in (0,1):adj[a][b]=min(d,adj[a].get(b,float('inf')))
   if w['oneway'] in (0,-1):adj[b][a]=min(d,adj[b].get(a,float('inf')))
 return adj,und

def components(und):
 remaining=set(und);out=[]
 while remaining:
  root=remaining.pop();comp={root};stack=[root]
  while stack:
   for nxt in und[stack.pop()]:
    if nxt in remaining:remaining.remove(nxt);comp.add(nxt);stack.append(nxt)
  out.append(comp)
 return sorted(out,key=len,reverse=True)

def shortest(adj,start,goal):
 heap=[(0.,start)];best={start:0.};pred={}
 while heap:
  cost,cur=heapq.heappop(heap)
  if cur==goal:
   path=[cur]
   while cur!=start:cur=pred[cur];path.append(cur)
   return cost,path[::-1]
  if cost!=best[cur]:continue
  for nxt,d in adj[cur].items():
   c=cost+d
   if c<best.get(nxt,float('inf')):best[nxt]=c;pred[nxt]=cur;heapq.heappush(heap,(c,nxt))
 return None,None

def main():
 ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('pbf');ap.add_argument('output');args=ap.parse_args()
 pbf=pathlib.Path(args.pbf); sha=hashlib.sha256(pbf.read_bytes()).hexdigest()
 e=Extract();e.apply_file(str(pbf),locations=True,idx='flex_mem')
 ordered=sorted(e.coords);idx={v:i for i,v in enumerate(ordered)}
 # Batch pyproj for repeatable output and speed; round to millimeters only.
 coords=[e.coords[i] for i in ordered];east,north=TRANSFORM.transform([c[0] for c in coords],[c[1] for c in coords]);nodes=[[v,round(x-ORIGIN['easting'],3),round(ORIGIN['northing']-y,3)] for v,x,y in zip(ordered,east,north)]
 for w in e.ways:w['nodes']=[idx[v] for v in w['nodes']]
 e.ways.sort(key=lambda w:(w['id'],w['part']))
 adj,und=make_graph(nodes,e.ways); comps=components(und); largest=comps[0]
 anchors={}
 for name,osmId in ANCHORS.items():
  if osmId not in e.landmarks:raise RuntimeError('Missing actual OSM landmark '+name)
  lon,lat,source_name=e.landmarks[osmId];xy=local_coords(lon,lat)
  node=min(largest,key=lambda i:(math.dist(xy,nodes[i][1:]),i));dist=math.dist(xy,nodes[node][1:]);
  anchors[name]={'node':node,'osmNodeId':nodes[node][0],'referenceOsmId':osmId,'referenceName':source_name,'lat':lat,'lon':lon,'snapDistance':round(dist,2),'referenceNode':idx.get(osmId),'x':nodes[node][1],'z':nodes[node][2]}
 routes={};
 for start,goal in [('solarCity','Ebelsberg'),('Ebelsberg','Kleinmünchen'),('Kleinmünchen','Hauptplatz'),('Hauptplatz','Urfahr'),('solarCity','Urfahr'),('Urfahr','solarCity'),('Hauptplatz','Nibelungenbrücke'),('Nibelungenbrücke','Urfahr'),('solarCity-Zentrum','Lunaplatz'),('solarCity','Ebelsberg Bahnhof'),('Ebelsberg Bahnhof','Ebelsberg Ort'),('Ebelsberg Ort','Remise Kleinmünchen'),('Remise Kleinmünchen','Wiener Straße'),('Wiener Straße','Hauptbahnhof'),('Hauptbahnhof','Landstraße'),('Landstraße','Taubenmarkt'),('Taubenmarkt','Hauptplatz'),('Hauptplatz','Rudolfstraße'),('Rudolfstraße','Wildbergstraße')]:
  length,route=shortest(adj,anchors[start]['node'],anchors[goal]['node'])
  if not route:raise RuntimeError(f'No directed path {start}->{goal}')
  routes[f'{start}->{goal}']={'lengthMeters':round(length,3),'nodes':route}
 tram_ways=collections.defaultdict(list)
 for w in e.ways:
  if w['kind']=='tram':tram_ways[w['id']].append(w)
 tram_way_ids=set(tram_ways)
 tram_routes=[]
 for r in sorted(e.rels,key=lambda r:r['id']):
  if not any(t=='w' and i in tram_way_ids for t,i,role in r['members']):continue
  r['members']=[{'type':t,'osmId':i,'role':role,**({'node':idx[i]} if t=='n' and i in idx else {})} for t,i,role in r['members'] if (t=='w' and i in tram_way_ids) or (t=='n' and i in idx)]
  # Preserve only actual relation way sequences. Split if clipped parts disconnect.
  seq=[w for m in r['members'] if m['type']=='w' for w in tram_ways[m['osmId']]];runs=[];run=[]
  for j,w in enumerate(seq):
   path=w['nodes'][:]
   if run and run[-1]==path[0]:run.extend(path[1:]);continue
   if run and run[-1]==path[-1]:run.extend(path[-2::-1]);continue
   if run:runs.append(run)
   if j+1<len(seq):
    n=seq[j+1]['nodes'];ends={n[0],n[-1]}
    if path[0] in ends and path[-1] not in ends:path.reverse()
   run=path
  if run:runs.append(run)
  r['continuousRuns']=[{'nodes':run,'lengthMeters':round(sum(math.dist(nodes[a][1:],nodes[b][1:]) for a,b in zip(run,run[1:])),3)} for run in runs]
  tram_routes.append(r)
 tramstops=[{'osmId':i,'name':name,'node':idx.get(i),'x':local_coords(lon,lat)[0],'z':local_coords(lon,lat)[1],'layer':layer} for i,name,lon,lat,layer in sorted(e.tramstops)]
 info={'version':1,'source':{'url':SOURCE,'license':LICENSE,'attribution':'© OpenStreetMap contributors; extract by BBBike','copyright':'https://www.openstreetmap.org/copyright','downloadSha256':sha,'extractLastModified':'2026-12-19T16:39:50Z','coordinateTransformation':TRANSFORM.get_last_used_operation().description,'coordinatePipeline':TRANSFORM.get_last_used_operation().definition,'coordinateAccuracyMeters':TRANSFORM.get_last_used_operation().accuracy,'pyprojVersion':pyproj.__version__,'projVersion':pyproj.proj_version_str,'note':'Source OSM data adapted under ODbL. Not a real-world navigation product; widths marked inferred are estimates. Geometry is cut at original way-node segments; isolated stubs may remain, no geometric-only crossing connections. Verified play routes exclude tunnel segments and bicycle=use_sidepath; those ways remain for map display. Layer is from OSM tags, not physical terrain height; game access is not legal route advice.'},'origin':ORIGIN,'bounds':BOUNDS,'localBounds':{'minX':min(n[1] for n in nodes),'maxX':max(n[1] for n in nodes),'minZ':min(n[2] for n in nodes),'maxZ':max(n[2] for n in nodes)},'nodes':nodes,'ways':e.ways,'anchors':anchors,'verifiedRoutes':routes,'tramStops':tramstops,'tramRoutes':tram_routes,'stats':{'nodes':len(nodes),'ways':len(e.ways),'roadKinds':dict(collections.Counter(w['kind'] for w in e.ways)),'driveNodes':len(und),'largestConnectedNodes':len(largest),'components':len(comps),'bridges':sum(w['bridge'] for w in e.ways),'tunnels':sum(w['tunnel'] for w in e.ways),'tramStops':len(tramstops),'tramRoutes':len(tram_routes)}}
 out=pathlib.Path(args.output);out.write_text(json.dumps(info,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
 out.with_suffix(out.suffix+'.gz').write_bytes(gzip.compress(out.read_bytes(),compresslevel=9,mtime=0))
 print(json.dumps({k:info[k] for k in ('source','origin','bounds','localBounds','stats','anchors')},ensure_ascii=False,indent=2));print('routes',[(k,v['lengthMeters'],len(v['nodes'])) for k,v in routes.items()]);print('bytes',out.stat().st_size,'sha256',hashlib.sha256(out.read_bytes()).hexdigest())
if __name__=='__main__':main()
