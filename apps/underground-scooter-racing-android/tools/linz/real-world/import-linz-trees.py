#!/usr/bin/env python3
"""Import actual 2026-07-01 official Linz municipal tree register OGD CSV.
Requires Python 3 and system gdaltransform for cross-check and local projection.
No generated positions, no private data, no runtime remote API. Source values kept uncorrected; QA flags guide schematic renderer.
"""
import argparse,collections,csv,gzip,hashlib,json,math,pathlib,statistics,subprocess
D=pathlib.Path(__file__).parent
SOURCE='https://data.linz.gv.at/katalog/umwelt/baumkataster/2026/SGS_Baumkataster_OGD_20260701.csv'
PIN='43da693c56c0944754d55035490ddd2290dd9202e2f6ea974370477e04e4edce'
ORIGIN=(76309.319,347127.651,248.)
BOUNDS=(67997.702,344320.617,77469.344,356293.063)
COLUMNS=['x','z','heightM','crownDiameterM','trunkCircumCm','type','taxonomyIndex','sourceArea','sourceTreeNr','sourceRow','sourceXPos','sourceYPos','qaFlags','renderEligible']
FLAGS={'heightUnknownOrOutsideRendererRange':1,'crownUnknownOrOutsideRendererRange':2,'trunkUnknownOrOutsideRendererRange':4,'duplicateSourceAreaTreeId':8,'sharedRoundedSourcePosition':16,'sourceAreaMissing':32}
LEGS=['solarCity->Ebelsberg','Ebelsberg->Kleinmünchen','Kleinmünchen->Hauptplatz','Hauptplatz->Urfahr']
def n(x):
 try:return float(x.strip().replace(',','.'))
 except (ValueError,TypeError):return None

def clean(x):return None if x.strip() in ('','-') else x.strip()
def dist2(p,a,b):
 dx=b[0]-a[0];dy=b[1]-a[1];dd=dx*dx+dy*dy;t=0 if dd==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/dd));return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2

def write(path,d):
 b=(json.dumps(d,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n').encode();path.write_bytes(b);path.with_suffix(path.suffix+'.gz').write_bytes(gzip.compress(b,compresslevel=9,mtime=0));return len(b),path.with_suffix(path.suffix+'.gz').stat().st_size

def main():
 p=argparse.ArgumentParser();p.add_argument('csv',type=pathlib.Path);p.add_argument('graph',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=D);p.add_argument('--route-buffer',type=float,default=180);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 sha=hashlib.sha256(a.csv.read_bytes()).hexdigest();assert sha==PIN,sha
 rows=list(csv.DictReader(a.csv.open(encoding='utf-8-sig'),delimiter=';'));assert len(rows)==27004 and {r['DatumExport'] for r in rows}=={'20260701'}
 g=json.loads(a.graph.read_bytes());assert [g['origin']['easting'],g['origin']['northing'],g['origin']['elevation']]==list(ORIGIN)
 inp='\n'.join(f"{r['lon']} {r['lat']}" for r in rows)+'\n';t=subprocess.run(['gdaltransform','-s_srs','EPSG:4326','-t_srs','EPSG:31255'],input=inp,text=True,capture_output=True,check=True);loc=[tuple(map(float,x.split()[:2])) for x in t.stdout.splitlines()];assert len(loc)==len(rows)
 errors=[math.hypot(x-float(r['XPos']),y-float(r['YPos'])) for (x,y),r in zip(loc,rows)];assert max(errors)<.72
 idcounts=collections.Counter((r['Flaeche'],r['BaumNr']) for r in rows);poscounts=collections.Counter((r['XPos'],r['YPos']) for r in rows)
 taxonomy=[];taxindex={};records=[];flagcounts=collections.Counter();R=a.route_buffer;r2=R*R;segs=[];routeLength=0
 for k in LEGS:
  b=g['verifiedRoutes'][k];routeLength+=b['lengthMeters'];pts=[g['nodes'][i][1:] for i in b['nodes']];segs.extend(zip(pts,pts[1:]))
 size=200;bucket=collections.defaultdict(list)
 for i,(p,q) in enumerate(segs):
  for x in range(math.floor((min(p[0],q[0])-R)/size),math.floor((max(p[0],q[0])+R)/size)+1):
   for z in range(math.floor((min(p[1],q[1])-R)/size),math.floor((max(p[1],q[1])+R)/size)+1):bucket[(x,z)].append(i)
 route=[]
 for row,r,(e,y) in zip(range(2,len(rows)+2),rows,loc):
  E,N=n(r['XPos']),n(r['YPos']);assert E is not None and N is not None
  if not (BOUNDS[0]<=E<=BOUNDS[2] and BOUNDS[1]<=N<=BOUNDS[3]):continue
  # WGS84 source is higher precision than integer projected display columns;
  # independent GDAL conversion recovers position within published rounding error.
  x,z=round(e-ORIGIN[0],2),round(ORIGIN[1]-y,2)
  tax=tuple(clean(r[k]) for k in ('Gattung','Art','Sorte','NameDeutsch'))
  if tax not in taxindex:taxindex[tax]=len(taxonomy);taxonomy.append(tax)
  h,c,t=n(r['Hoehe']),n(r['Schirmdurchmesser']),n(r['Stammumfang']);flags=0
  if not (h is not None and 0<h<=65):flags|=FLAGS['heightUnknownOrOutsideRendererRange']
  if not (c is not None and 0<c<=45):flags|=FLAGS['crownUnknownOrOutsideRendererRange']
  if not (t is not None and 0<t<=1500):flags|=FLAGS['trunkUnknownOrOutsideRendererRange']
  if idcounts[(r['Flaeche'],r['BaumNr'])]>1:flags|=FLAGS['duplicateSourceAreaTreeId']
  if poscounts[(r['XPos'],r['YPos'])]>1:flags|=FLAGS['sharedRoundedSourcePosition']
  if not r['Flaeche'].strip():flags|=FLAGS['sourceAreaMissing']
  for k,v in FLAGS.items():
   if flags&v:flagcounts[k]+=1
  assert r['Typ'] in ('L','N')
  rec=[x,z,h,c,t,r['Typ'],taxindex[tax],clean(r['Flaeche']),clean(r['BaumNr']),row,int(E),int(N),flags,not bool(flags&3)]
  records.append(rec)
  # Exact original road graph segment distance, no invented locations.
  ids=bucket.get((math.floor(x/size),math.floor(z/size)),[])
  if any(dist2((x,z),*segs[i])<=r2 for i in ids):route.append(rec)
 assert len(records)==26681
 common={'schemaVersion':1,'kind':'official-linz-tree-register','source':{'url':SOURCE,'sha256':sha,'bytes':a.csv.stat().st_size,'dateExport':'2026-07-01','publisher':'Stadt Linz – Stadtgrün und Straßenbetreuung','catalog':'https://data.linz.gv.at/katalog/umwelt/baumkataster/','europeanListing':'https://data.europa.eu/data/datasets/f660cf3f-afa9-4816-aafb-0098a36ca57d','officialCurrentAlias':'https://data.linz.gv.at/katalog/umwelt/baumkataster/Baumkataster.csv','officialCurrentAliasVerifiedSameSha256':PIN,'catalogMetadataSha256':'e753cbcd95e6861182f95978db7a50256eb2f837dd13d626c91b7f29498469c5'},'attribution':'Datenquelle: Stadt Linz, Baumkataster (OGD, 01.07.2026)','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/','licenseEvidence':'Current official EU Hub dataset f660cf3f-afa9-4816-aafb-0098a36ca57d (modified 2026-01-28) https://data.europa.eu/api/hub/search/datasets/f660cf3f-afa9-4816-aafb-0098a36ca57d explicitly CC BY 4.0 for current raw Baumkataster.csv and 2026 distribution. Current alias byte-identical to dated 2026-07-01 source. Separate Baum-WebGIS UI not used.','originENH':ORIGIN,'crs':'EPSG:31255','localAxes':'x east, z south; meters','boundsEN':BOUNDS,'coordinateMethod':'GDAL transform source WGS84 lon/lat to EPSG31255 local X/Z, rounded 0.01m; original integer municipal E/N retained for independent cross-check. Coordinate precision not accuracy.','columns':COLUMNS,'taxonomyColumns':['genus','species','variety','germanName'],'taxonomy':taxonomy,'typeLegend':{'L':'deciduous','N':'conifer/needle tree'},'qaFlags':FLAGS,'renderEligibility':'heightM strictly >0 and <=65 and crownDiameterM strictly >0 and <=45. Raw invalid or unknown values remain in record; renderer should not invent measurements, may skip or explicitly label approximate schematic. Trunk circumference outside >0..1500 cm flagged, not eligibility. Area/tree ID not unique; sourceRow identity retained. Shared integer coordinates flagged; exact WGS projected coordinates kept.','auditSource':{'sourceRows':len(rows),'insideBbox':len(records),'outsideBbox':len(rows)-len(records),'uniqueIdPairs':len(idcounts),'duplicateIdPairs':sum(v>1 for v in idcounts.values()),'uniqueRoundedSourcePositions':len(poscounts),'allCoordinateChecks':len(errors),'projectionDifferenceM':{'min':round(min(errors),6),'median':round(statistics.median(errors),6),'max':round(max(errors),6)},'bboxQaFlags':dict(flagcounts)},'note':'Actual municipally maintained tree point observations and source measurements, not photographs or an exhaustive inventory of all private trees/forests. No coordinate or missing dimension invented. Schematic tree shape can be drawn from real type and recorded height/crown. Year/date export not planting date.'}
 for name,recs,sel in [('linz-trees-official.json',records,{'type':'full game bounding rectangle'}),('linz-trees-route.json',route,{'type':'strict route centerline buffer','radiusM':R,'routeLegs':LEGS,'routeLengthMeters':round(routeLength,3),'sourceGraphSha256':hashlib.sha256(a.graph.read_bytes()).hexdigest()})]:
  d={**common,'selection':sel,'audit':{'records':len(recs),'renderEligible':sum(r[-1] for r in recs),'deciduous':sum(r[5]=='L' for r in recs),'conifer':sum(r[5]=='N' for r in recs),'uniqueGlobalSourceRows':len({r[9] for r in recs}),'taxonomyCount':len({r[6] for r in recs})},'trees':recs};assert d['audit']['records']==d['audit']['uniqueGlobalSourceRows'];print(name,d['audit'],write(a.out/name,d))
 print('source audit',common['auditSource'])
if __name__=='__main__':main()
