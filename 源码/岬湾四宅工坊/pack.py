"""Replace the single Blender asset block. Leave the four independent roofs intact."""
from pathlib import Path
import json
base = Path(__file__).resolve().parent
parts = (base / 'work/sky_parts.json').read_text('utf8').strip()
assert set(json.loads(parts)) == {'A','D','C1','C2'} and '\n' not in parts
code = base.parent / 'villas10.js'
source = code.read_text('utf8')
prefix = ' const skyCabinet45='
assert source.count(prefix) == 1
a = source.index(prefix) + len(prefix)
b = source.index(';\n', a)
assert set(json.loads(source[a:b])) == set(json.loads(parts))
output = source[:a] + parts + source[b:]
if source != output:
    code.write_text(output,'utf8')
