"""Assemble the original sail grids and both current service tiers offline."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
out=root.parent/'moonDeck46.js'
template=(root/'sky.in').read_text('utf-8')
def grid(file,token):
    p=root/'work'/file
    if p.is_file():
        value=p.read_text('utf-8')
    elif out.is_file() and token in out.read_text('utf-8'):
        # The committed module carries an exact copy of both inline grids.
        # This is useful for an isolated fabric or shader material revision.
        value=out.read_text('utf-8').split(token,1)[1].split(';',1)[0]
    else:
        raise FileNotFoundError('请先从对应 Blender 母版复导 '+file)
    assert len(json.loads(value))==2
    return value
for key,v in [
   ('__GLAZE47__',(root/'glaze.inc').read_text('utf-8')),
   ('__SETTING47__',(root/'table.inc').read_text('utf-8')),
   ('__LOFT__',grid('veils.json','const patterns=')),
   ('__TEA47__',grid('tea.json','const teaForms47='))]:
    assert template.count(key)==1,key
    template=template.replace(key,v)
out.write_text(template,'utf-8')
