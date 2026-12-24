#!/usr/bin/env python3
"""Independent checks of exported graph and actual named original tram line runs."""
import collections, gzip, hashlib, json, math, pathlib, sys
p=pathlib.Path(sys.argv[1]);D=json.loads(p.read_bytes());N=D['nodes'];W=D['ways'];A=D['anchors'];R=D['verifiedRoutes'];assert D['origin']['crs']=='EPSG:31255';assert D['origin']['zPositive']=='south';assert 'pipeline' in D['source']['coordinatePipeline']
assert len(set(n[0] for n in N))==len(N)==D['stats']['nodes'];assert len(set((w['id'],w['part']) for w in W))==len(W)==D['stats']['ways']
E=collections.defaultdict(list);T=collections.defaultdict(list)
for w in W:
 assert len(w['nodes'])>=2 and w['oneway'] in (-1,0,1)
 assert all(0<=i<len(N) for i in w['nodes']); assert w['width']>0
 for a,b in zip(w['nodes'],w['nodes'][1:]):
  assert a!=b
  if w['kind']=='tram':T[a,b].append(w);T[b,a].append(w)
  if w['drivable']:
   assert w['kind']!='tram' and not w['tunnel'] and w['tags'].get('bicycle')!='use_sidepath'
   if w['oneway'] in(0,1): E[a,b].append(w)
   if w['oneway'] in(0,-1): E[b,a].append(w)
for name,a in A.items():assert N[a['node']][0]==a['osmNodeId'] and a['snapDistance']<=100, (name,a['snapDistance'])
for k,r in R.items():
 start,end=k.split('->'); ns=r['nodes'];assert ns[0]==A[start]['node'] and ns[-1]==A[end]['node']
 assert all((a,b) in E for a,b in zip(ns,ns[1:])),k
 dist=sum(math.dist(N[a][1:],N[b][1:]) for a,b in zip(ns,ns[1:]));assert abs(dist-r['lengthMeters'])<0.001,(k,dist)
line2=[r for r in D['tramRoutes'] if r['ref']=='2'];assert set(r['id'] for r in line2)=={32253,1149418};
for r in line2:
 assert len(r['continuousRuns'])==1,(r['id'],len(r['continuousRuns']))
 run=r['continuousRuns'][0]; ns=run['nodes']; ways={m['osmId'] for m in r['members'] if m['type']=='w'}
 assert all(any(w['id'] in ways for w in T[a,b]) for a,b in zip(ns,ns[1:]))
 assert abs(sum(math.dist(N[a][1:],N[b][1:]) for a,b in zip(ns,ns[1:]))-run['lengthMeters'])<0.001
 print('Line 2 actual route',r['id'],round(run['lengthMeters'],1),'m',len(ns),'source nodes')
for route in ('solarCity->Urfahr','Urfahr->solarCity','Hauptplatz->Nibelungenbrücke','Nibelungenbrücke->Urfahr'):
 r=R[route];ns=r['nodes'];birds=[w for a,b in zip(ns,ns[1:]) for w in E[a,b] if w['bridge']];assert birds,route;print(route,round(r['lengthMeters'],1),'m, bridge segments',len(birds))
gz=p.with_suffix(p.suffix+'.gz');assert gzip.decompress(gz.read_bytes())==p.read_bytes();assert gz.read_bytes()[4:8]==bytes(4)
print('PASS: unique source node IDs, original way-part topology, route direction and strict access, anchors, bridge use, tram relation continuity and lossless deterministic gzip.',len(N),len(W),len(R),len(A),'SHA256',hashlib.sha256(p.read_bytes()).hexdigest(),'gzip',gz.stat().st_size,hashlib.sha256(gz.read_bytes()).hexdigest())
