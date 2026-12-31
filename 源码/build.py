import json
import sys
from pathlib import Path
from base64 import b64encode
folder=Path(__file__).resolve().parent
p=folder.parent
def src(f):return (folder/f).read_text(encoding='utf8')
parts=['textures','province','scene','precision','volumes','models','veranda10','windowLight10','horizon','boulders','horizon-lod','geology','flowers','nursery','textile','finishes','joinery','canopy','upper','villas','palms10','botany','engine','people','style103','wardrobe','portrait103','人物素材/islanders103','faceArt103','atelier103','actors','kayak','suite','spring','gardens','asphalt10','ridgekit','art103','forms10','watershed','relief','woodland10','landscape','saddle10','cataract','pedestrian10','life','network','citizen','wealth104','clock','estuaryFlow10','destinations','journey','stations','print','nightfall','pantry10','pour103','goods10','garment10','甜点素材/plated103','patisserie103','shopfront10','counterGoods36','bay','splash10','cove36','salon45','water10','villas10','capeFrame10','tide10','library10','wheel','interior-kit','indoor','atrium','luge','cave104','river','summit','lagoon','crags','nightglass','massif','trails','atelier10','marquetry103','陈设素材/bistro103','windowSet103','陈设素材/screens103','windowScreens103','serviceCounter42','freshStock43','resort','barista103','drip103','mall10','teaRoom103','deskRoom103','hotel103','bayLinen103','陈设素材/crescent45','crescentJoinery45','gateway10','baybed36','lagunaSalon45','moonDeck46','retreat10','baycourt10','estates9','builder9','quarters9','coast9','jam42','orchard9','parcels','harbor9','roads9','workdesk36','wharf10','canal10','pourCraft103','islets10','outlying10','rivercity10','galley44','airCraft104','airConcourse104','airport10','airtour10','express10','ferry10','filmHarbor45','portside10','blocklife10','arch36','arcade10','cable10','forestwalk10','karst10','lake10','lakeCraft1042','shoreStudio1042','lakeside10','civicQuarter10','lantern9','east10','fairKit36','night10','cabinCrew10','shuttle9','shuttle10','salons10','elevated10','circles10','dogleg10','doubleWay10','boulevard10','slowstreets10','galleriaArt10','galleriaPlan10','sailWalk10','blocks10','grades10','fitout10','medallions10','inside10','townRoofs10','frontage10','townways10','townFaces10','townBlocks10','suiteLife10','officeObjects104','towerKits104','boroughs10','oasis10','ripple10','terrace10','petal10','kite10','glasswork10','twinAssets104','twinFurniture104','twinDesk104','twinRooms104','twinOffices104','twin10','ravineSurface10','ravine10','桥廊素材/skyStudio104','podiumOffices104','podium10','inn10','plazaEdges10','squares10','footbridge10','courtyards10','groves10','townLight10','galleriaShops10','qingchuan10','galleriaDesign10','galleriaGarden10','galleriaLife10','galleriaArcade104','galleriaRooms1042','galleriaFinish10','galleriaBuild10','galleriaPassage10','galleria10','galleriaApron10','cityLand104','communitySites104','communityPark104','communityWalk104','community104','placeCommunity104','azureAssets104','azureGallery104','blueport10','waterfront104','roads100','forecourt10','bayKit1042','airService1042','coastlink100','liner100','reefGate10','coastRide10','riverRide10','passroad10','observ42','lakeWalk100','lakeLinks100','pearlBanks10','quayPlant10','innGarden10','pearlParks10','flowerAxis10','estuaryTown10','tideLandings10','bank103','pocketVale10','airportOverlook10','ecology10','lakeShore10','escarpment10','starIsle10','jadeWest10','incline10','transit','summitArt104','littoral','grotto10','vesselTea42','pearlCruise10','jadeAB10','jadeCD10','jadeE10','jadeP10','pearlA10','pearlB10','pearlAtelier104','pearlRooms104','pearlD10','pearlP10','reefHouse10','reefTanks10','reefFauna10','reefGallery10','riverOfficeArt104','riverOffices104','riverGate10','riverClub10','riverSuites10','shoreVenues10','riverRooms1042','quayLight10','meadowSport10','meadowBotany10','meadowRide10','meadowWorkshop10','picnicLink10','meadowPicnic10','meadowLines10','markings10','meadowParks10','anchorPlants10','songbird10','woodlandGardens10','moonDate103','waterDate103','skyDate103','flowerDate103','lagunaDate103','datePose103','bankMeshes104','bankHalls104','hospitalAssets104','hospitalPlan104','hospitalKit104','hospitalShell104','hospitalRooms104','hospitalFacade104','hospitalPlay104','hospital104','busCraft104','busHall104','physics','schoolKit104','schoolStudy104','school104','cityAssembly104','lavaLedges10','jet10','vehicles','foam','travel','riverRun10','lift10','homeList104','homeCraft104','homes104','placeHomes104','commons','guests9','shoreLife10','fieldGuests10','clients10','staff103','crowd10','bankTraffic10','车辆素材/coach104','traffic10','car104','doors10','streetSignals10','lines10','connections10','cartography','atlas','understory','density','contact','airlight','staging10','optics','lightfield','courtfield10','bounce','irradiance','camera','outfit9','bayFloors103','bayDirectory103','roadCards103','roadViews103','overlook','lodging10','civilian','commerce','shelter10','foley10','closet103','player104','scope104','residence104','summitVisit104','cityWalk104','platform104','cityGuide104','play','far10','ambience','mobile']
# Keep module order deterministic. Give the browser a turn to decode maps,
# paint a real progress bar and reclaim completed builders between districts.
stages={
    'textures': ('正在准备海岸材质…', 2), 'scene': ('正在绘制岛屿与海岸…', 5),
    'villas': ('', 8), 'engine': ('正在布置月牙湾…', 11),
    'ridgekit': ('正在铺设山径…', 14), 'life': ('', 18),
    'bay': ('正在搭建滨海街区…', 21), 'villas10': ('', 24),
    'indoor': ('正在布置山居与水屋…', 27), 'massif': ('', 30),
    'resort': ('正在准备酒店和商场…', 33), 'retreat10': ('', 36),
    'parcels': ('正在布置海港与农场…', 39), 'outlying10': ('', 42),
    'portside10': ('正在连接机场与港口…', 45), 'karst10': ('', 48),
    'lantern9': ('正在点亮街巷和广场…', 51), 'boroughs10': ('', 54),
    'oasis10': ('正在布置城市公园…', 59), 'squares10': ('', 62),
    'coastlink100': ('正在接通桥梁与道路…', 65), 'pearlBanks10': ('', 68),
    'ecology10': ('正在栽种沿岸植物…', 71), 'transit': ('', 74),
    'jadeAB10': ('正在布置湖畔与江心洲…', 76), 'reefHouse10': ('', 79),
    'meadowSport10': ('正在准备林间活动…', 81), 'physics': ('', 84),
    'crowd10': ('正在安排岛民和班车…', 86), 'atlas': ('', 88),
    'camera': ('正在准备取景和入住信息…', 90), 'play': ('', 92)
}
assert set(stages).issubset(parts)
def assemble(name):
    if name=='summitArt104':
        module=src(name+'.js')
        art=p/'本机素材'/'山巅'
        if not art.is_dir() or '--portable' in sys.argv:
            return module
        files=list(art.glob('*.mesh.json'))
        if len(files)!=1:raise ValueError('本机山巅只装配一份网格')
        mesh=json.loads(files[0].read_text(encoding='utf8'))
        site=json.loads((art/'位置.json').read_text(encoding='utf8'))
        data=json.dumps(dict(near=mesh['near'],site=site),ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
        assert module.count('/* localSculpture104 */null')==1
        return module.replace('/* localSculpture104 */null', data)

    if name=='art103':
        # Texture files stay independently replaceable in the source tree.
        catalog=json.loads(src('art/collection.json'))
        assert len(catalog)==len({r[0] for r in catalog})
        for row in catalog:
            stem=row[0]
            if not stem.isascii() or not stem.isalnum():
                raise ValueError(stem)
            row.append(b64encode((folder/'art'/(stem+'.webp')).read_bytes()).decode('ascii'))
        return src('art103.js').replace('/*edition103*/[]',json.dumps(catalog,ensure_ascii=False))
    if name == '人物素材/islanders103':
        plate=b64encode((folder/'人物素材/face103.webp').read_bytes()).decode('ascii')
        return src(name+'.js')+"\nmakeup.studio=modelMap('岛民妆面','"+plate+"',false,true);"

    if name not in stages:
        return src(name+'.js')
    label,percent=stages[name]
    pack='packScene9.sweep();\n' if name in {
        'villas10','resort','retreat10','parcels','lantern9','oasis10',
        'coastlink100','pearlBanks10','transit','meadowSport10','physics'
    } else ''
    return pack+f"await startup10('{label}',{percent});\n"+src(name+'.js')
# Offline photo and light tools assemble their own camera and export
# closures. Let them use the exact artwork bytes of the playable page.
if len(sys.argv) == 3 and sys.argv[1] == '--module':
    if sys.argv[2] not in parts:
        raise SystemExit('未知场景模块')
    sys.stdout.buffer.write(assemble(sys.argv[2]).encode('utf8'))
    raise SystemExit(0)
code='\n;\n'.join(assemble(a) for a in parts)
lib='<!--'+src('LICENSE.txt')+'-->\n<script>'+src('three.min.js')+'</script>'
cover=b64encode((folder/'arrival10.webp').read_bytes()).decode('ascii')
backdrop=':root{--arrival10:url("data:image/webp;base64,'+cover+'")}'
html=src('layout.html').replace('/*cover*/',backdrop).replace('/*styles*/',src('game.css')+'\n'+src('journey.css')+'\n'+src('galleria10.css')+'\n'+src('ninth.css')+'\n'+src('connections10.css')+'\n'+src('builder9.css')+'\n'+src('closet103.css')+'\n'+src('player104.css')+'\n'+src('city104.css')).replace('<!--LIB-->',lib).replace('/*data*/',src('site.json')).replace('/*catalog*/',src('civic.json')).replace('/*modules*/',code)
(p/'双莓岛_一起度假.html').write_text(html,encoding='utf8')
print('已生成',p/'双莓岛_一起度假.html')
