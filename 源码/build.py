from pathlib import Path
from base64 import b64encode
folder=Path(__file__).resolve().parent
p=folder.parent
def src(f):return (folder/f).read_text(encoding='utf8')
parts=['textures','province','scene','precision','volumes','models','horizon','boulders','horizon-lod','geology','flowers','nursery','textile','finishes','joinery','canopy','upper','villas','palms10','botany','engine','people','wardrobe','actors','kayak','suite','spring','gardens','ridgekit','watershed','relief','woodland10','landscape','saddle10','cataract','life','network','citizen','clock','destinations','journey','stations','print','nightfall','bay','splash10','water10','villas10','tide10','library10','wheel','interior-kit','indoor','atrium','luge','river','summit','lagoon','crags','nightglass','massif','trails','atelier10','resort','mall10','gateway10','retreat10','baycourt10','estates9','builder9','quarters9','coast9','orchard9','parcels','harbor9','roads9','wharf10','canal10','islets10','outlying10','rivercity10','airport10','airtour10','express10','ferry10','portside10','blocklife10','arcade10','cable10','forestwalk10','lake10','lakeside10','civicQuarter10','lantern9','east10','night10','shuttle9','shuttle10','salons10','boroughs10','blueport10','roads100','forecourt10','coastlink100','liner100','coastRide10','riverRide10','lakeWalk100','lakeLinks100','ecology10','lakeShore10','escarpment10','transit','littoral','grotto10','physics','jet10','vehicles','foam','travel','lift10','commons','guests9','crowd10','lines10','connections10','cartography','atlas','understory','density','contact','airlight','staging10','optics','lightfield','bounce','irradiance','camera','outfit9','overlook','lodging10','civilian','commerce','play','far10','ambience','mobile']
code='\n;\n'.join(src(a+'.js') for a in parts)
lib='<!--'+src('LICENSE.txt')+'-->\n<script>'+src('three.min.js')+'</script>'
cover=b64encode((folder/'arrival10.webp').read_bytes()).decode('ascii')
backdrop=':root{--arrival10:url("data:image/webp;base64,'+cover+'")}'
html=src('layout.html').replace('/*cover*/',backdrop).replace('/*styles*/',src('game.css')+'\n'+src('journey.css')+'\n'+src('ninth.css')+'\n'+src('connections10.css')+'\n'+src('builder9.css')).replace('<!--LIB-->',lib).replace('/*data*/',src('site.json')).replace('/*catalog*/',src('civic.json')).replace('/*modules*/',code)
(p/'双莓岛_一起度假.html').write_text(html,encoding='utf8')
print('已生成',p/'双莓岛_一起度假.html')
