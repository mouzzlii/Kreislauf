#!/usr/bin/env python3
"""Summarize exact fixture database hashes, sign kinds and bounded coverage samples."""
import collections, hashlib, json, math, pathlib, sys
root=pathlib.Path(__file__).resolve().parent;source=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else root/'linz-fixtures.json';D=json.loads(source.read_bytes());P=D['points'];G=source.with_suffix(source.suffix+'.gz');corridor=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else root.parent/'linz-geodata'/'linz-corridor.json';anchors=json.loads(corridor.read_bytes())['anchors']
signs=[p for p in P if 'traffic-sign' in p['categories']];ads=[p for p in P if any(k.startswith('advertising-') for k in p['categories'])];val=collections.Counter()
for p in signs:
 for k,v in p['tags'].items():
  if k in ('traffic_sign','traffic_sign:forward','traffic_sign:backward','traffic_sign:both'):val[(k,v)]+=1
near={}
for name in ('solarCity','Ebelsberg','Kleinmünchen','Hauptplatz','Urfahr'):
 a=anchors[name];q=[v for v in P if math.dist((v['x'],v['z']),(a['x'],a['z']))<=250];c=collections.Counter(v['kind'] for v in q);near[name]={'radiusM':250,'points':len(q),'signNodes':c.get('traffic-sign',0),'adNodes':sum(n for k,n in c.items() if k.startswith('advertising-')),'byKind':dict(sorted(c.items()))}
manifest={'version':1,'origin':D['origin'],'bounds':D['bounds'],'source':D['source'],'files':[{'file':p.name,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in [source,G]],'stats':D['stats'],'trafficSigns':{'byTagValue':[{'key':k,'value':v,'count':n} for (k,v),n in val.most_common()],'standaloneMapped':sum(p['locationRole']=='mapped-standalone-node' for p in signs),'networkReference':sum(p['locationRole']!='mapped-standalone-node' for p in signs)},'advertisingByOriginalSubtype':dict(collections.Counter(p['tags'].get('advertising','unspecified') for p in ads)),'coverageSamples':near,'licenseFile':'LICENSE-OSM-FIXTURES.md'}
(root/'fixture-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');print('fixture-manifest SHA256',hashlib.sha256((root/'fixture-manifest.json').read_bytes()).hexdigest())
