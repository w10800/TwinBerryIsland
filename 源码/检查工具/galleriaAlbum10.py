"""Index galleriaPhotos10.cjs captures for a local offline walkthrough."""
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import quote

root = Path(__file__).resolve().parents[2]
folder = Path(sys.argv[1]).resolve()
game = root / '双莓岛_一起度假.html'
survey = json.loads((folder / 'survey.json').read_text())
rows = {}
for line in (root / 'docs' / '商场建筑参考.md').read_text().splitlines():
    parts = [x.strip() for x in line.strip('|').split('|')]
    if len(parts) == 4 and '[' in parts[2]:
        rows[parts[0]] = parts[2:]
assert len(survey) == len(rows) == 28
labels = {'day':'街区全景', 'roof':'建筑近景', 'hall':'中庭', 'dusk':'暮色', 'night':'夜航', 'entry':'主入口',
          'sky':'过街天桥', 'garden':'露天花园桥', 'stairs':'扶梯', 'avenue':'主干道', 'balcony':'楼上回廊', 'underpass':'地下展廊',
          'west':'西园树庭', 'market':'庭中小店', 'shop':'店内', 'store':'珠宝香氛', 'dining':'餐厅', 'play':'娱乐厅',
          'book':'书店', 'tech':'数码店', 'fashion':'时装店', 'cafe':'茶与咖啡', 'home':'家居馆'}
extra = {}
for file in folder.glob('*.jpg'):
    key,_,name = file.stem.partition('-')
    if name in labels:
        assert file.stat().st_size>15000, file
        extra.setdefault(key,[]).append(name)
for row in survey:
    reference, note = rows[row['district']]
    row['refs'] = re.findall(r'\[([^\]]+)\]\(([^)]+)\)',reference)
    row['note'] = note
    row['views'] = [k for k in labels if k in extra.get(row['key'],())]
    assert len(row['views'])>=3, row['key']
link = quote(os.path.relpath(game, folder),safe='/')
movie = folder / '双莓岛_商场实机漫游.mp4'
watch = '' if not movie.is_file() else '<button id="watch">▷　60 秒实机漫游</button>'
screen = '' if not watch else ('<dialog id="theatre"><div><strong>晴川东岸与两岛商场</strong>'
    '<button id="stop" aria-label="关闭影片">关闭　×</button></div>'
    '<video id="reel" controls muted playsinline preload="none" src="'+quote(movie.name)+'"></video></dialog>')
html = """<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>双莓岛 · 商场漫游</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#153b34;background:#f7f5ed;font:15px/1.65 "PingFang SC","Microsoft YaHei",sans-serif}
button,select,input{font:inherit;color:inherit}button,a{cursor:pointer}button{border:0;background:none}a{color:#2c6962;text-underline-offset:4px}
.wrap{max-width:1500px;margin:auto;padding:0 4vw 34px}
header{display:flex;align-items:center;justify-content:space-between;padding:22px 0 14px;border-bottom:1px solid #a1afa4}
header b{font:700 21px Georgia,"Songti SC",serif;letter-spacing:2px}header span{font-size:12px;letter-spacing:.16em}
main{display:grid;grid-template-columns:228px 1fr;gap:3vw;align-items:start;margin-top:24px}
aside{position:sticky;top:20px}input,select{background:#fffefa;border:1px solid #b3c0b4;border-radius:8px;width:100%;padding:9px 12px}
nav{overflow-y:auto;max-height:calc(100vh - 172px);margin-top:10px;padding:0 4px 0 0;scrollbar-width:thin}
nav button{display:grid;grid-template-columns:32px 1fr;width:100%;text-align:left;border-bottom:1px solid #d9ded2;align-items:center;padding:8px 10px}
nav i{font:italic 17px Georgia;opacity:.7}nav small{display:block;opacity:.83;font-size:12px}nav button:hover,.links button:hover{background:#e9e9dc}
nav button[aria-current=true]{background:#154c42;color:white;border-radius:8px}
article{min-width:0}.row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
h1{margin:0 0 4px;font:600 clamp(25px,3vw,43px)/1.2 "Songti SC",serif}
#en{letter-spacing:.16em;color:#936836;font:13px Georgia}#go{background:#134d44;color:white;padding:10px 19px;border-radius:7px;text-decoration:none}
figure{margin:16px 0 0}img{width:100%;display:block;border-radius:10px;aspect-ratio:5/3;object-fit:cover;background:#c5d1bd}
#tabs{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#tabs button{padding:5px 13px;font-weight:550;border-radius:7px;font-size:14px}
#tabs [aria-current=true]{background:#dce8df;color:#134d44}#full{font-size:13px}
#stats{display:flex;gap:15px 30px;flex-wrap:wrap;margin:18px 0;padding:14px 4px;border-block:1px solid #b9c5bc;color:#556962;font-size:14px}
#stats b{color:#1f4b3e;font:24px Georgia;margin-right:6px}p{margin:9px 0}
footer{color:#65766c;font-size:13px;margin-top:22px}select{display:none}#ref{font-size:13px}
@media(max-width:760px){.wrap{padding-inline:14px}header{padding:13px 0}header span{font-size:10px;letter-spacing:.03em}
main{display:block;margin-top:12px}aside{position:static}nav,input{display:none}select{display:block;margin:0 0 17px}#go{padding:7px 11px;font-size:13px}
#stats{gap:7px 14px;display:grid;grid-template-columns:repeat(3,1fr);padding:10px 4px}#stats b{font-size:21px}
#tabs button{padding:4px 8px}figure{margin-top:13px}#en{font-size:10px}}
header{flex-wrap:wrap;gap:10px}header span{margin-right:auto}
#watch{background:transparent;color:#15493c;border:1px solid #548677;padding:7px 15px;border-radius:24px;font-size:14px}
#watch:hover{background:#e2ebdf}#theatre{background:#0b201c;color:#fff9ea;max-width:94vw;width:min(1280px,92vw);max-height:96dvh;border:none;border-radius:12px;padding:0}
#theatre::backdrop{background:#051814c9}#theatre div{display:flex;justify-content:space-between;align-items:center;padding:12px 16px}
#theatre button{color:inherit}#theatre video{display:block;width:100%;max-height:calc(96dvh - 72px)}
@media(max-width:590px){header span{display:none}#watch{font-size:12px;padding:6px 11px}header b{font-size:17px}}
</style>
__SCREEN__<div class="wrap"><header><b>双莓岛　商场漫游</b><span>28 区 · 实机取景</span>__WATCH__</header>
<main><aside><input id="find" type="search" aria-label="搜索城区或商场" placeholder="搜索城区或商场"><select id="pick" aria-label="选择商场"></select><nav id="list"></nav></aside>
<article><div class="row"><div><h1 id="title"></h1><div id="en"></div></div><a id="go">进游戏逛这座商场　↗</a></div>
<figure><a id="imageLink" target="_blank"><img id="photo"></a>
<figcaption class="row"><div class="links" id="tabs"></div><a id="full" target="_blank">查看原图 ↗</a></figcaption></figure>
<div id="stats"></div><p id="story"></p><p id="market"></p><div id="ref"></div>
<footer>从室内照片可跳到相应的店门、分馆楼层或过街通道。游戏时间跟随存档。按 M 搜“大商场”，选中一处，点“体验”可查分馆、楼层和店铺。三层连桥跨街，首层入口有导览。照片取自离线游戏，打开建筑参考需要联网。</footer>
</article></main></div><script>
const places=__INFO__,labels=__LABELS__,url='__PATH__',el=k=>document.getElementById(k);
let selected=0,frame='day';
const pad=n=>String(n+1).padStart(2,'0');
function button(parent,label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b}
const links=places.map((p,i)=>{
 const b=button(el('list'),'',()=>show(i));
 b.innerHTML='<i>'+pad(i)+'</i><span><b>'+p.title+'</b><small>'+p.district+'</small></span>';
 el('pick').add(new Option(pad(i)+'　'+p.district+' · '+p.title,i));return b
});
function show(i,view=frame){
 const p=places[selected=i];frame=p.views.includes(view)?view:p.views[0];
 el('pick').value=i;links.forEach((b,n)=>b.setAttribute('aria-current',i===n));
 el('title').textContent=p.title+' · '+p.district;el('en').textContent=p.en+'　/　'+p.theme;
 el('photo').alt=el('title').textContent+' · '+labels[frame];
 el('photo').src=el('imageLink').href=el('full').href=p.key+'-'+frame+'.jpg';
 el('tabs').replaceChildren();for(const v of p.views)button(el('tabs'),labels[v],()=>show(i,v)).setAttribute('aria-current',v===frame);
 const dest=p.targets?.[frame];
 el('go').href=url+'#place='+p.id+(dest?'&gallery='+encodeURIComponent(dest[0]):'');
 el('go').textContent=dest?'进游戏去「'+dest[1]+'」　↗':'进游戏到正门　↗';
 el('stats').innerHTML=[[p.count,'格用地'],[p.buildings,'个分馆'],[p.courts,'座中庭'],[p.shops,'家店铺'],[p.lifts,'部电梯'],[p.links,'条连桥']].map(a=>'<span><b>'+a[0]+'</b>'+a[1]+'</span>').join('');
 el('story').textContent=p.note+(p.passage?'  这座商场还可以从 B1 的「'+p.passage+'」步行过街。':'');el('market').textContent='可以先去「'+p.market+'」，再沿回廊找'+p.shopKinds.slice(0,5).join('、')+'。';
 el('ref').textContent='建筑参考　';for(const [name,href] of p.refs){const a=document.createElement('a');a.href=href;a.textContent=name;a.target='_blank';a.rel='noopener';el('ref').append(a,'　')}
 history.replaceState(null,'','#'+p.key+'/'+frame)
}
el('pick').onchange=e=>show(+e.target.value);el('find').oninput=e=>{const s=e.target.value.trim().toLowerCase();links.forEach((b,i)=>b.style.display=[places[i].title,places[i].district,places[i].en].join(' ').toLowerCase().includes(s)?'':'none')};
if(el('watch')){
 const d=el('theatre'),video=el('reel');
 el('watch').onclick=()=>{d.showModal();video.play().catch(()=>{})};
 el('stop').onclick=()=>d.close();d.onclose=()=>video.pause()
}
document.addEventListener('keydown',e=>{if(el('theatre')?.open||e.target.matches('input,select'))return;const tabs=places[selected].views,j=tabs.indexOf(frame);
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')show(selected,tabs[(j+tabs.length+(e.key==='ArrowRight'?1:-1))%tabs.length])});
const [key,v]=location.hash.slice(1).split('/');show(Math.max(0,places.findIndex(p=>p.key===key)),v);
</script></html>"""
html=html.replace('__SCREEN__',screen).replace('__WATCH__',watch)
html=html.replace('__INFO__',json.dumps(survey,ensure_ascii=False).replace('</','<\\/')).replace('__LABELS__',json.dumps(labels,ensure_ascii=False)).replace('__PATH__',link)
(folder/'商场漫游.html').write_text(html,encoding='utf8')
print('已索引',len(survey),'处',sum(len(p['views']) for p in survey),'张实机照片')
