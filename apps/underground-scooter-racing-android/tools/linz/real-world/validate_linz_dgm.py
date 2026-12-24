#!/usr/bin/env python3
"""Independent direct source crop readback and numeric sampler validation."""
import base64,gzip,hashlib,json,math,pathlib,random,subprocess,sys,tempfile
from linz_dgm_sampler import Terrain
P=pathlib.Path(sys.argv[1]);J=pathlib.Path(sys.argv[2]);T=Terrain(J);D=T.D;G=D['grid'];raw=base64.b64decode(G['float32LEBase64']);assert hashlib.sha256(P.read_bytes()).hexdigest()==D['source']['tiffSha256'];g=json.loads(subprocess.check_output(['gdalinfo','-json',str(P)]))['geoTransform'];assert g==D['source']['sourceGeoTransform'];i0,j0,c,r=G['sourcePixelWindow'];assert c==T.cols and r==T.rows
# Independent source→ENVI crop, bypassing generated GeoTIFF, compare every original Float32 byte.
with tempfile.TemporaryDirectory() as d:
 f=pathlib.Path(d)/'source-check.f32';subprocess.run(['gdal_translate','-q','-srcwin',str(i0),str(j0),str(c),str(r),'-of','ENVI','-co','INTERLEAVE=BSQ',str(P),str(f)],check=True);assert 'byte order = 0' in f.with_suffix('.hdr').read_text();assert f.read_bytes()==raw,'Direct source crop byte mismatch'
# Additional independent GDAL per-point values at source pixels.
rng=random.Random(31255);coords=[(0,0),(c-1,0),(0,r-1),(c-1,r-1),(c//2,r//2)]+[(rng.randrange(c),rng.randrange(r)) for _ in range(128)];stdin=''.join(f'{i+i0} {j+j0}\n' for i,j in coords);v=subprocess.check_output(['gdallocationinfo','-valonly',str(P)],input=stdin.encode()).decode().strip().splitlines();assert len(v)==len(coords)
for (i,j),h in zip(coords,v):
 assert abs(T.at_grid(i,j)-float(h))<1e-9;assert abs(T.sample(T.x0+i*T.step,T.z0+j*T.step)-float(h))<1e-8
for i,j in coords:
 if i+1<c and j+1<r:
  ref=(T.at_grid(i,j)+T.at_grid(i+1,j)+T.at_grid(i,j+1)+T.at_grid(i+1,j+1))/4;assert abs(T.sample(T.x0+(i+.5)*10,T.z0+(j+.5)*10)-ref)<1e-9
assert T.sample(T.x0-.0001,T.z0) is None and T.sample(T.x1+.0001,T.z1) is None and T.sample(T.x0,T.z0-.0001) is None and T.sample(T.x1,T.z1+.0001) is None
assert min(T.values)==D['stats']['heightMinMeters'] and max(T.values)==D['stats']['heightMaxMeters'];assert sum(math.isfinite(x) and abs(x)<1e30 for x in T.values)==D['stats']['validSamples'];GZ=J.with_suffix(J.suffix+'.gz');assert gzip.decompress(GZ.read_bytes())==J.read_bytes() and GZ.read_bytes()[4:8]==bytes(4)
print(f'PASS every original Float32 source sample byte exactly equal: {T.cols}×{T.rows} ({len(T.values):,}), {len(coords)} independent GDAL original pixel and exact-center checks, bilinear midpoint checks, out-of-bounds refusal, min/max/nodata and deterministic gzip. No terrain extrapolation or road-deck inference.')
