"""Only replace the seven Blender collections in the offline mall module."""
from pathlib import Path
import json

root = Path(__file__).resolve().parent
data = (root / 'work/assets.json').read_text('utf-8').strip()
required = {'crescent', 'tart', 'gun', 'goggles', 'field', 'plane', 'sling'}
assert set(json.loads(data)) == required and '\n' not in data
script = root.parent / 'mall10.js'
text = script.read_text('utf-8')
marker = ' const master45='
assert text.count(marker) == 1
a = text.index(marker) + len(marker)
b = text.index(';\n', a)
assert set(json.loads(text[a:b])) == required
if data != text[a:b]:
    script.write_text(text[:a] + data + text[b:], 'utf-8')
