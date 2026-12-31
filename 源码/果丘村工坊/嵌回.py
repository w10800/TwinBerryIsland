"""Re-embed Blender output in a working copy of orchard9.js."""
from pathlib import Path
import sys, json, base64
source, target = map(Path,sys.argv[1:])
items=json.loads(source.read_text())
assert set(items)==set('crock jug sack loaf cup runner spindle shuttle'.split())
for n,k,stream in items.values():
    assert n>0 and k>0 and k%3==0 and len(base64.b64decode(stream,validate=True))==14*n+2*k
text=target.read_text()
prefix=' const villageRooms=[],craftParts=\n'
suffix='\n;\n const farms='
a=text.index(prefix)+len(prefix)
b=text.index(suffix,a)
target.write_text(text[:a]+json.dumps(items,separators=(',',':'))+text[b:])
