import os,subprocess,struct,zlib,sys,hashlib
from pathlib import Path
base='https://github.com/godotengine/godot-builds/releases/download/4.8-stable/Godot_v4.8-stable_export_templates.tpz'
tail=Path('tail.bin').read_bytes()
p=tail.find(b'PK\x01\x02')
targets=set(sys.argv[1:])
while tail[p:p+4]==b'PK\x01\x02':
 q=struct.unpack_from('<4s6H3I5H2I',tail,p); _,_,_,_,method,_,_,crc,cs,us,n,e,c,_,_,_,off=q
 name=tail[p+46:p+46+n].decode().removeprefix('templates/')
 p+=46+n+e+c
 if name not in targets:continue
 out=Path('home/.local/share/godot/export_templates/4.8.stable')/name
 if out.exists() and out.stat().st_size==us:continue
 part=Path(name+'.range')
 print('fetch',name,cs,us,flush=True)
 subprocess.run(['curl','-fsSL','--retry','2','--max-time','240','-H',f'Range: bytes={off}-{off+cs+511}',base,'-o',str(part)],check=True)
 raw=part.read_bytes(); assert raw[:4]==b'PK\x03\x04' and len(raw)==cs+512, (len(raw),cs)
 q=struct.unpack_from('<4s5H3I2H',raw,0); n,e=q[-2:]; skip=30+n+e
 assert raw[30:30+n].decode()=='templates/'+name
 payload=raw[skip:skip+cs]; data=payload if method==0 else zlib.decompress(payload,-15)
 assert len(data)==us and zlib.crc32(data)==crc
 out.write_bytes(data);part.unlink()
 print(name,'CRC verified',hex(crc),'SHA256',hashlib.sha256(data).hexdigest(),flush=True)
