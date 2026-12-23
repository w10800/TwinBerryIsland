from pathlib import Path
import sys,json
folder=Path(__file__).resolve().parent
p=folder.parent
def src(f):return (folder/f).read_text(encoding='utf8')
parts=['textures','scene','villas','botany','engine','actors','kayak','suite','bay','gardens','life','network','atlas','optics','irradiance','camera','play','ambience']
code='\n;\n'.join(src(a+'.js') for a in parts)
lib='<!--'+src('LICENSE.txt')+'-->\n<script>'+src('three.min.js')+'</script>'
html=src('layout.html').replace('/*styles*/',src('game.css')).replace('<!--LIB-->',lib).replace('/*data*/',src('site.json')).replace('/*modules*/',code)
(p/'双莓岛_一起度假.html').write_text(html,encoding='utf8')
print('已生成',p/'双莓岛_一起度假.html')
