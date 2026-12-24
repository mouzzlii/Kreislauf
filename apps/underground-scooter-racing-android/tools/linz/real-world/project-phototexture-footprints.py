#!/usr/bin/env python3
"""Conservative horizontal silhouettes of real original CityGML mesh triangles.
Projected geometry is NOT a measured physical ground footprint/collision truth.
Run with system Python GDAL/OGR GEOS bindings; no input mesh mutation.
"""
import argparse,hashlib,json,math,pathlib
from osgeo import ogr

def poly(points):
 r=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in points:r.AddPoint_2D(x,z)
 r.AddPoint_2D(*points[0]);p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(r);return p

def rings(g):
 if g.GetGeometryName()=='POLYGON':
  rr=[]
  for i in range(g.GetGeometryCount()):
   r=g.GetGeometryRef(i);pts=[]
   for j in range(r.GetPointCount()-1):
    p=r.GetPoint(j);q=[round(p[0],6),round(p[1],6)]
    if not pts or q!=pts[-1]:pts.append(q)
   if len(pts)>=3:rr.append(pts)
  return [rr] if rr else []
 if g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):return [p for i in range(g.GetGeometryCount()) for p in rings(g.GetGeometryRef(i))]
 return []

def project(b):
 coll=ogr.Geometry(ogr.wkbMultiPolygon);n=0
 for m in b['meshes']:
  pp=m['positions'];idx=m['indices']
  for k in range(0,len(idx),3):
   v=[(pp[i*3],pp[i*3+2]) for i in idx[k:k+3]]
   a=(v[1][0]-v[0][0])*(v[2][1]-v[0][1])-(v[2][0]-v[0][0])*(v[1][1]-v[0][1])
   if abs(a)<1e-7:continue
   coll.AddGeometry(poly(v));n+=1
 if n==0:raise ValueError(b['sourceId']+' no nondegenerate projected source triangles')
 merged=coll.UnionCascaded();assert merged and not merged.IsEmpty() and merged.IsValid(),b['sourceId']
 ps=rings(merged);assert ps
 # Compare rounded polygon area and union result; rounding to 1 micron local coordinate.
 chk=ogr.Geometry(ogr.wkbMultiPolygon)
 for p in ps:
  a=ogr.Geometry(ogr.wkbPolygon)
  for r in p:a.AddGeometry(poly(r).GetGeometryRef(0).Clone())
  chk.AddGeometry(a)
 assert abs(chk.GetArea()-merged.GetArea())<max(.01,merged.GetArea()*1e-7)
 lo=b['boundsXYZ'];bb=(lo[3]-lo[0])*(lo[5]-lo[2]);ratio=merged.GetArea()/bb
 return {'tile':b['tile'],'sourceId':b['sourceId'],'partIds':[],'footprints':ps,'footprintBasis':'sourceMeshHorizontalProjection','groundBasis':b['groundBasis'],'groundY':b['groundY'],'audit':{'sourceProjectedTriangles':n,'projectionAreaM2':round(merged.GetArea(),3),'sourceBoundingBoxAreaM2':round(bb,3),'ratioToBbox':round(ratio,4),'polygons':len(ps),'holes':sum(len(p)-1 for p in ps)}}

if __name__=='__main__':
 a=argparse.ArgumentParser();a.add_argument('asset',type=pathlib.Path);a.add_argument('output',type=pathlib.Path);o=a.parse_args();raw=o.asset.read_bytes();data=json.loads(raw);bs=[project(b) for b in data['buildings']]
 result={'schemaVersion':1,'kind':'official-textured-building-projected-silhouettes','sourceAssetSha256':hashlib.sha256(raw).hexdigest(),'license':'CC BY 4.0','attribution':'Datenquelle: 3d.linz.at','sourceCatalog':'https://www.linz.at/stadtentwicklung/linz3d.php','originENH':data['originENH'],'warning':'Conservative horizontal union of exact non-degenerate original rendered source triangles; walls/roof/eaves/overhang may project beyond true ground. Source has no explicit GroundSurface or nested BuildingPart for selected core. NOT collision-grade, do not claim measured physical footprint. Sidecar leaves original mesh unchanged.','buildings':bs};o.output.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
 for b in bs:print(b['sourceId'],b['audit'])
