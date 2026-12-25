import struct,subprocess,zlib,hashlib,json,sys,pathlib
p=pathlib.Path(__file__).parent
records=json.load(open(p/'entries.json')); name=sys.argv[1]
n,comp,raw,off=next(r for r in records if r[0]==name)
url='https://e-gov.ooe.gv.at/at.gv.ooe.intramapgem/dop/downloads/40101/40101_DGM_tif.zip'
f=p/(name+'.range'); subprocess.run(['curl','-sL','--fail','--max-time','90','-r',f'{off}-{off+comp+1023}',url,'-o',str(f)],check=True)
d=f.read_bytes(); hdr=struct.unpack_from('<4s5H3L2H',d,0); assert hdr[0]==b'PK\x03\x04',hdr
nl,el=hdr[-2:]; s=30+nl+el;assert d[30:30+nl].decode()==name
out=zlib.decompress(d[s:s+comp],-15) if hdr[3]==8 else d[s:s+comp]
assert len(out)==raw and (zlib.crc32(out)&0xffffffff)==hdr[6],(len(out),raw,hdr)
q=p/name;q.write_bytes(out); print(name,'raw',len(out),'sha256',hashlib.sha256(out).hexdigest(),'CRC',hex(hdr[6]))
