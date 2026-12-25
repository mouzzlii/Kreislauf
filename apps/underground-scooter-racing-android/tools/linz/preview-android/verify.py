import hashlib,json,pathlib,sys,zipfile
p,a,prefix=sys.argv[1:]; audit=json.load(open(a));h=lambda b:hashlib.sha256(b).hexdigest();x=pathlib.Path(prefix+'-manifest.txt').read_text();b=pathlib.Path(prefix+'-badging.txt').read_text();r=pathlib.Path(prefix+'-resources.txt').read_text();s=pathlib.Path(prefix+'-signature.txt').read_text(); old='at.doubleyou.undergroundscooterracing.linzpreview';new=old+'9'
assert f"package: name='{new}' versionCode='2' versionName='0.9.12-linz9.1'" in b
assert "application-label:'Scooter Linz Preview 9.1'" in b
assert f'A: package="{new}"' in x
assert f'"{old}.MainActivity"' in x and f'"{new}.MainActivity"' not in x
assert f'"{new}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"' in x and f'"{old}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"' not in x
for suffix in ('.fileprovider','.androidx-startup'): assert f'"{new+suffix}"' in x and f'"{old+suffix}"' not in x
assert f"name={new}" in r, 'resource package not matched'
for v in ('v1 scheme','v2 scheme','v3 scheme'): assert any(v in line and ': true' in line for line in s.splitlines()),v
with zipfile.ZipFile(p) as z:
 assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
 for n,sha in audit['packagedEntries'].items(): assert h(z.read(n))==sha,n
 assert z.getinfo('resources.arsc').compress_type==zipfile.ZIP_STORED
 cfg=json.loads(z.read('assets/capacitor.config.json'));assert cfg['appId']==new and cfg['appName']=='Scooter Linz Preview 9.1'
 assert z.read('assets/public/real-linz.html').startswith(b'<!') or b'<html' in z.read('assets/public/real-linz.html')[:1000]
 print('Verified exact entries:',len(audit['packagedEntries']))
 print('Preserved native entries:',audit['unchangedEntries'])
 print('SHA256:',h(pathlib.Path(p).read_bytes()),'bytes:',pathlib.Path(p).stat().st_size)
 print('Manifest, package ID, resources label, permissions, authorities, activity FQCN, config, v1/v2/v3 and payload all verified.')
