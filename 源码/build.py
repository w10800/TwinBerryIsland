from pathlib import Path
folder=Path(__file__).resolve().parent
p=folder.parent
def src(f):return (folder/f).read_text(encoding='utf8')
parts=['textures','scene','volumes','models','horizon','boulders','geology','flowers','nursery','textile','finishes','joinery','canopy','upper','villas','botany','engine','people','wardrobe','actors','kayak','suite','bay','spring','gardens','life','physics','vehicles','foam','travel','network','destinations','atlas','understory','density','contact','optics','lightfield','bounce','irradiance','camera','play','ambience','mobile']
code='\n;\n'.join(src(a+'.js') for a in parts)
lib='<!--'+src('LICENSE.txt')+'-->\n<script>'+src('three.min.js')+'</script>'
html=src('layout.html').replace('/*styles*/',src('game.css')).replace('<!--LIB-->',lib).replace('/*data*/',src('site.json')).replace('/*modules*/',code)
(p/'双莓岛_一起度假.html').write_text(html,encoding='utf8')
print('已生成',p/'双莓岛_一起度假.html')
