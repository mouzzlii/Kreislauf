from osgeo import gdal,osr
import numpy as np,json,hashlib,gzip,pathlib,base64,argparse
gdal.UseExceptions()
p=pathlib.Path(__file__).parent
parser=argparse.ArgumentParser();parser.add_argument('--sector',type=pathlib.Path,default=p.parent/'project/sector.json');parser.add_argument('--dgm10-parts',type=pathlib.Path,default=p.parent.parent/'real-world/data/dgm10m');args=parser.parse_args()
src=p/'G-T5336-57.tif';d=gdal.Open(str(src)); gt=d.GetGeoTransform()
sec=json.load(open(args.sector)); b=sec['terrainBounds']
E0,N0,H0=76309.319,347127.651,248
emin,emax=E0+b['minX'],E0+b['maxX'];nmin,nmax=N0-b['maxZ'],N0-b['minZ'];step=.5
col=round((emin-(gt[0]+step/2))/step);row=round(((gt[3]-step/2)-nmax)/step)
w=round((emax-emin)/step)+1;h=round((nmax-nmin)/step)+1
assert (w,h)==(821,821)
a=d.ReadAsArray(col,row,w,h).astype('<f4'); assert np.isfinite(a).all() and (a<1000).all()
out=p/'Linz-Hauptplatz-DGM05m.tif'
gdal.Translate(str(out),d,srcWin=[col,row,w,h],format='GTiff',creationOptions=['COMPRESS=DEFLATE','PREDICTOR=3','TILED=YES'])
raw=a.tobytes(order='C')
meta={'source':'Land Oberösterreich, DORIS — Digitales Geländemodell 0,5m (CC BY 4.0)','catalog':'https://www.data.gv.at/datasets/68cfe491-7cdf-4781-a1f1-603cd0738abd','sourceZip':'https://e-gov.ooe.gv.at/at.gv.ooe.intramapgem/dop/downloads/40101/40101_DGM_tif.zip','zipEntry':src.name,'sourceSha256':hashlib.sha256(src.read_bytes()).hexdigest(),'license':'https://creativecommons.org/licenses/by/4.0/','horizontalCRS':'EPSG:31255','verticalCRS':'EPSG:5778 (source catalog)','sourceGeoTransform':list(gt),'cropGeoTransform':list(gdal.Open(str(out)).GetGeoTransform()),'origin':{'E':E0,'N':N0,'H':H0},'cols':w,'rows':h,'sampleSpacingM':step,'firstSampleEN':[emin,nmax],'localBoundsXZ':b,'validPixels':w*h,'minAbsoluteM':float(a.min()),'maxAbsoluteM':float(a.max()),'sha256Float32LE':hashlib.sha256(raw).hexdigest(),'sha256Tif':hashlib.sha256(out.read_bytes()).hexdigest(),'status':'Exact source raster crop; no measured road-deck claim; prepared, NOT integrated into existing game.'}
# compare existing 10m to same exact coordinate source raster grid.
parts=sorted(args.dgm10_parts.glob('part-*'))
d10=json.loads(gzip.decompress(b''.join(q.read_bytes() for q in parts)))
g=d10['grid']; ar=np.frombuffer(base64.b64decode(g['float32LEBase64']),dtype='<f4').reshape(g['rows'],g['cols'])
# all 10m nodes in crop exact coordinate centers
v=[]
for i in range(0,h,20):
 z=b['minZ']+i*.5;r=round((z-g['firstSampleZ'])/10)
 for j in range(0,w,20):
  x=b['minX']+j*.5;c=round((x-g['firstSampleX'])/10)
  assert abs(g['firstSampleZ']+r*10-z)<1e-6 and abs(g['firstSampleX']+c*10-x)<1e-6
  v.append(float(a[i,j]-ar[r,c]))
v=np.array(v);meta['comparisonTo10mAt1764IdenticalNodeCoords']={'count':len(v),'minDeltaM':float(v.min()),'maxDeltaM':float(v.max()),'medianDeltaM':float(np.median(v)),'p95AbsoluteDeltaM':float(np.quantile(np.abs(v),.95))}
(p/'Linz-Hauptplatz-DGM05m-manifest.json').write_text(json.dumps(meta,indent=2,ensure_ascii=False)+'\n')
(p/'Linz-Hauptplatz-DGM05m.f32.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
print(json.dumps(meta,indent=2))
