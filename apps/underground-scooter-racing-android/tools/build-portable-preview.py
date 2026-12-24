from pathlib import Path
import base64,re,json,sys
app=Path(__file__).resolve().parents[1];src=(app/'../../public/underground-scooter-racing').resolve();dest=Path(sys.argv[1]) if len(sys.argv)>1 else Path('Underground-Scooter-Racing-Linz-Preview.html')
def uri(path,mime):return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
html=(src/'index.html').read_text();bundle=(src/'game.bundle.js').read_text();boot=(src/'boot.js').read_text();
for file,mime in [('story.json','application/json'),('world.json','application/json'),('materials/asphalt.jpg','image/jpeg')]:
 old='./'+file;assert bundle.count(old)==1,(old,bundle.count(old));bundle=bundle.replace(old,uri(src/file,mime))
old='./app-icon.jpg';assert html.count(old)==4;html=html.replace(old,uri(src/'app-icon.jpg','image/jpeg'))
materials={p.name:uri(p,'image/jpeg') for p in (src/'materials').glob('*.jpg') if p.name!='asphalt.jpg'};assert len(materials)==9
start=boot.index('  var script = document.createElement');boot=boot[:start]+"  phase='inline bundle';\n  setTimeout(function(){if(!window.__USR_GAME_BOOTED__) showStartError(new Error('Das Spiel hat noch keinen erfolgreichen Bildaufbau abgeschlossen.'),'startup-timeout');},30000);\n})();\n"
real=(src/'real-linz.html').read_text()
# Escape inline-script end tags and HTML parser special characters, then lazily load via srcdoc.
real_json=json.dumps(real,ensure_ascii=True).replace('<','\\u003c')
block='<script>window.__USR_REAL_LINZ_HTML__='+real_json+';window.__USR_EMBEDDED_MATERIALS__='+json.dumps(materials,separators=(',',':'))+';'+boot.replace('</script','<\\/script')+'</script><script>'+bundle.replace('</script','<\\/script')+'</script>'
html,n=re.subn(r'<script\s+src=[\"\'](?:\./)?boot\.js(?:\?[^\"\']*)?[\"\'][^>]*>\s*</script>',lambda _:block,html);assert n==1,n
dest.write_text(html)
print(dest,dest.stat().st_size)
