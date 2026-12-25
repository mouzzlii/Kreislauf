import os,re,sys,shutil,hashlib,json
from pathlib import Path
src=Path(sys.argv[1]).resolve(); stage=Path(sys.argv[2]).resolve()
if stage.exists():raise RuntimeError('output stage already exists')
shutil.copytree(src,stage,ignore=shutil.ignore_patterns('.godot','*.import','*.uid'))
source_sha={}
for p in sorted(stage.rglob('*')):
 if p.is_file() and p.suffix.lower() in ('.glb','.jpg','.jpeg'):
  rel=p.relative_to(stage).as_posix()
  source_sha[rel]={'size':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'packed':rel+'.bin'}
  p.rename(p.with_name(p.name+'.bin'))
for p in stage.rglob('*.gd'):
 s=p.read_text()
 for rel in source_sha:s=s.replace('res://'+rel+'"','res://'+rel+'.bin"')
 # Raw, self-contained GLBs: retain exact bytes and parse from buffer rather than
 # requiring an auto-imported resource in the distributed application.
 s=re.sub(r'([A-Za-z_][A-Za-z_0-9]*)\.append_from_file\(([^,\n]+),\s*([A-Za-z_][A-Za-z_0-9]*)\)',r'\1.append_from_buffer(FileAccess.get_file_as_bytes(\2), "res://", \3)',s)
 p.write_text(s)
shutil.copyfile(Path(__file__).parent/'export_presets.cfg',stage/'export_presets.cfg')
p=stage/'export_presets.cfg'; p.write_text(p.read_text().replace('*.json,*.md,*.txt','*.bin,*.json,*.md,*.txt'))
if len(sys.argv)>3:
 shutil.copytree(Path(sys.argv[3]).resolve(),stage/'licenses',dirs_exist_ok=True)
# Android platform requires this setting even though textures load from raw assets.
f=stage/'project.godot'; t=f.read_text()
if 'textures/vram_compression/import_etc2_astc' not in t:t=t.replace('[rendering]','[rendering]\ntextures/vram_compression/import_etc2_astc=true',1)
f.write_text(t)
(stage/'RAW-ASSET-SHA256.json').write_text(json.dumps(source_sha,indent=2))
print(json.dumps(source_sha,indent=2))
