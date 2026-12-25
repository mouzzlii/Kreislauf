#!/usr/bin/env python3
'''Repackage our own original offline Capacitor native preview with current web bundle.
Application ID, all manifest ID-derived values and resource package are updated;
fully qualified MainActivity and native DEX remain intentionally unchanged (Android
supports different applicationId and namespace). No native APIs are added.
'''
import argparse, hashlib, json, pathlib, struct, zipfile
OLD='at.doubleyou.undergroundscooterracing.linzpreview'
NEW=OLD+'9'
LABEL='Scooter Linz Preview 9.1'
OLDLABEL='Underground Scooter Racing Linz Preview'
VERSION='0.9.12-linz9.1'
VERSION_CODE=2
BASE_SHA='3d2afb21367a4803036d77b97bec07403028716661c249a8f287dfa6c9307d92'

def pool_read(data,start):
    typ,h,size,count,styles,flags,sstart,ststart=struct.unpack_from('<HH6I',data,start)
    assert typ==1 and h==28 and styles==0 and ststart==0 and not (flags & ~0x100),'unsupported source string pool'
    values=[]; utf8=bool(flags&0x100)
    for i in range(count):
        p=start+sstart+struct.unpack_from('<I',data,start+h+4*i)[0]
        if utf8:
            def length(p):
                a=data[p]; return (((a&127)<<8|data[p+1]),p+2) if a&128 else (a,p+1)
            units,p=length(p);bl,p=length(p); v=data[p:p+bl].decode('utf8'); assert data[p+bl]==0 and units==len(v.encode('utf-16le'))//2
        else:
            units=struct.unpack_from('<H',data,p)[0];p+=2
            if units&0x8000: units=((units&0x7fff)<<16)|struct.unpack_from('<H',data,p)[0];p+=2
            v=data[p:p+2*units].decode('utf-16le');assert data[p+2*units:p+2*units+2]==b'\0\0'
        values.append(v)
    return size,flags,values

def pool_build(flags,values):
    body=bytearray(); offsets=[]
    def len8(n):
        assert 0<=n<32768
        return bytes([n]) if n<128 else bytes([(n>>8)|0x80,n&255])
    for v in values:
        offsets.append(len(body)); wide=v.encode('utf-16le'); n=len(wide)//2
        if flags&0x100:
            enc=v.encode('utf8');body.extend(len8(n)+len8(len(enc))+enc+b'\0')
        else:
            body.extend((struct.pack('<H',n) if n<32768 else struct.pack('<HH',(n>>16)|0x8000,n&65535))+wide+b'\0\0')
    while len(body)%4:body.append(0)
    start=28+4*len(offsets)
    out=struct.pack('<HH6I',1,28,start+len(body),len(offsets),0,flags,start,0)+struct.pack('<%dI'%len(offsets),*offsets)+body
    _,_,check=pool_read(out,0); assert check==values
    return out

def root_chunk(data,typ,offset,old_size,pool):
    t,h,total=struct.unpack_from('<HHI',data,0);assert t==typ and total==len(data) and h==offset
    result=bytearray(data[:offset]+pool+data[offset+old_size:]);struct.pack_into('<I',result,4,len(result));return result

def patch_manifest(data):
    size,flags,vals=pool_read(data,8)
    swaps={OLD:NEW, OLD+'.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION':NEW+'.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION', OLD+'.androidx-startup':NEW+'.androidx-startup', OLD+'.fileprovider':NEW+'.fileprovider','1.0':VERSION}
    for k in swaps: assert vals.count(k)==1,(k,vals.count(k))
    assert vals.count(OLD+'.MainActivity')==1
    pool=pool_build(flags,[swaps.get(v,v) for v in vals])
    result=root_chunk(data,3,8,size,pool)
    # The source has a typed integer versionCode=1; bump to 2 on its single root attribute.
    pos=8+len(pool); changed=0
    while pos<len(result):
        kind,header,length=struct.unpack_from('<HHI',result,pos); assert length>=header>0
        if kind==0x102:
            assert header==16
            ext=pos+header
            ns,name,attrstart,attrsize,count,_,_,_=struct.unpack_from('<II6H',result,ext)
            if vals[name]=='manifest':
                assert attrsize==20
                for i in range(count):
                    off=ext+attrstart+i*attrsize
                    _,attr,raw,vsize,vres,vtype,vdata=struct.unpack_from('<IIIHBBI',result,off)
                    if vals[attr]=='versionCode':
                        assert vsize==8 and vres==0 and vtype==0x10 and vdata==1 and raw==0xffffffff
                        struct.pack_into('<I',result,off+16,VERSION_CODE); changed+=1
        pos+=length
    assert changed==1
    return bytes(result)

def patch_resources(data):
    size,flags,vals=pool_read(data,12)
    swaps={OLD:NEW,OLDLABEL:LABEL}
    for k in swaps: assert vals.count(k)==1,(k,vals.count(k))
    pool=pool_build(flags,[swaps.get(v,v) for v in vals]);result=root_chunk(data,2,12,size,pool)
    p=12+len(pool);typ,h,chunk_size,pkgid=struct.unpack_from('<HHII',result,p)
    assert typ==0x200 and h==288 and pkgid==0x7f and p+chunk_size==len(result)
    assert result[p+12:p+268].decode('utf-16le').split('\0')[0]==OLD
    result[p+12:p+268]=NEW.encode('utf-16le').ljust(256,b'\0'); return bytes(result)

def sha(b): return hashlib.sha256(b).hexdigest()

def pack(old,www,out):
    assert sha(old.read_bytes())==BASE_SHA,'base APK mismatch'
    required=['index.html','boot.js','game.bundle.js','story.json','world.json','real-linz.html']
    for f in required: assert (www/f).is_file(),f'missing web file {f}'
    public={p.relative_to(www).as_posix():p for p in www.rglob('*') if p.is_file()}
    original_static={}; entries={}
    with zipfile.ZipFile(old) as z, zipfile.ZipFile(out,'w',allowZip64=False) as q:
        assert z.testzip() is None
        for i in z.infolist():
            n=i.filename; b=z.read(n)
            if n.startswith('assets/public/') or n in ('META-INF/MANIFEST.MF','META-INF/CERT.SF','META-INF/CERT.RSA') or (n.startswith('META-INF/') and n.rsplit('.',1)[-1].upper() in ['SF','RSA','DSA','EC']): continue
            if n=='AndroidManifest.xml': b=patch_manifest(b)
            elif n=='resources.arsc': b=patch_resources(b);i.compress_type=zipfile.ZIP_STORED
            elif n=='assets/capacitor.config.json':
                cfg=json.loads(b); assert cfg['appId']==OLD; cfg['appId']=NEW;cfg['appName']=LABEL;b=(json.dumps(cfg,indent=2)+'\n').encode()
            else: original_static[n]=sha(b)
            q.writestr(i,b); entries[n]=sha(b)
        for n,p in sorted(public.items()):
            b=p.read_bytes(); key='assets/public/'+n; q.writestr(key,b,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9);entries[key]=sha(b)
        for n in ('cordova.js','cordova_plugins.js'):
            if n not in public:q.writestr('assets/public/'+n,b'',compress_type=zipfile.ZIP_DEFLATED);entries['assets/public/'+n]=sha(b'')
    with zipfile.ZipFile(out) as q:
        assert len(q.namelist())==len(set(q.namelist())) and q.testzip() is None
        for n,h in entries.items(): assert sha(q.read(n))==h,n
        for n,h in original_static.items():assert sha(q.read(n))==h,n
        assert all(sha(q.read('assets/public/'+n))==sha(p.read_bytes()) for n,p in public.items())
    return {'nativeBaseSha256':BASE_SHA,'appId':NEW,'format':'repack of unchanged original native Capacitor shell, no Gradle recompile','unchangedEntries':len(original_static),'nativeStaticHashes':original_static,'packagedEntries':entries,'webFiles':len(public),'versionName':VERSION,'versionCode':VERSION_CODE}

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('base',type=pathlib.Path);p.add_argument('www',type=pathlib.Path);p.add_argument('output',type=pathlib.Path);p.add_argument('audit',type=pathlib.Path);a=p.parse_args()
    r=pack(a.base,a.www,a.output);a.audit.write_text(json.dumps(r,indent=2)+'\n');print({k:v for k,v in r.items() if not isinstance(v,dict)})
