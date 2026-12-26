from pathlib import Path
folder=Path(__file__).resolve().parent
p=folder.parent
def src(f):return (folder/f).read_text(encoding='utf8')
parts=['textures','province','scene','precision','volumes','models','horizon','boulders','horizon-lod','geology','flowers','nursery','textile','finishes','joinery','canopy','upper','villas','botany','engine','people','wardrobe','actors','kayak','suite','bay','spring','gardens','ridgekit','relief','landscape','cataract','life','network','citizen','clock','destinations','journey','stations','print','nightfall','wheel','interior-kit','indoor','atrium','luge','river','summit','lagoon','crags','nightglass','massif','trails','resort','estates9','builder9','quarters9','coast9','orchard9','parcels','harbor9','roads9','lantern9','shuttle9','transit','littoral','physics','vehicles','foam','travel','commons','guests9','cartography','atlas','understory','density','contact','airlight','optics','lightfield','bounce','irradiance','camera','outfit9','overlook','civilian','commerce','play','ambience','mobile']
code='\n;\n'.join(src(a+'.js') for a in parts)
lib='<!--'+src('LICENSE.txt')+'-->\n<script>'+src('three.min.js')+'</script>'
html=src('layout.html').replace('/*styles*/',src('game.css')+'\n'+src('journey.css')+'\n'+src('ninth.css')+'\n'+src('builder9.css')).replace('<!--LIB-->',lib).replace('/*data*/',src('site.json')).replace('/*catalog*/',src('civic.json')).replace('/*modules*/',code)
(p/'双莓岛_一起度假.html').write_text(html,encoding='utf8')
print('已生成',p/'双莓岛_一起度假.html')
