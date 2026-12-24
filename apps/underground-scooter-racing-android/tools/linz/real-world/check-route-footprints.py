#!/usr/bin/env python3
import json,gzip,math,pathlib,collections
D=pathlib.Path(__file__).parent
raw=(D/'linz-osm-route-buildings.json').read_bytes();assert gzip.decompress((D/'linz-osm-route-buildings.json.gz').read_bytes())==raw;d=json.loads(raw);mask=json.loads((D/'official-visual-coverage-render-mask.json').read_text());full={x['id']:x for x in json.loads((D/'linz-osm-buildings.json').read_bytes())['buildings']};assert len({b['id'] for b in d['buildings']})==len(d['buildings']);hide=0;show=0;areas=collections.Counter();kinds=collections.Counter()
for b in d['buildings']:
 o=full[b['id']];assert b['polygons']==o['polygons'] and b['heightM']==o.get('heightM');assert b['renderHeightBasis']=='sourceHeight' if b.get('heightM') else b['renderHeightBasis']!='sourceHeight';assert 0.5<=b['renderHeightM']<=100;kinds[b['renderHeightBasis']]+=1
 for p in b['polygons']:
  q=[min(x[0] for x in p[0]),min(x[1] for x in p[0]),max(x[0] for x in p[0]),max(x[1] for x in p[0])]
  hit=[t['tile'] for t in mask['tiles'] if not (q[2]<t['boundsXZ'][0] or q[0]>t['boundsXZ'][2] or q[3]<t['boundsXZ'][1] or q[1]>t['boundsXZ'][3])]
  if hit:hide+=1;areas.update(hit)
  else:show+=1
assert dict(kinds)==d['audit']['heightBasis'];print(json.dumps({'verifiedSourceAreas':len(d['buildings']),'verifiedSourcePolygons':show+hide,'visibleWithAllNominalMasks':show,'masked':hide,'masks':areas,'heightBasis':kinds,'independentOsmDataModifiedByMask':False},indent=2))
