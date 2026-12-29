"""Update only the marked geometry literal after a Blender re-export."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parent
target=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'wharf10.js'
s=target.read_text();code=(root/'shipyard.in').read_text().replace('/*harbour-geometry*/{}',(root/'loft.json').read_text())
a=' // <boatshop45>\n';b=' // </boatshop45>\n'
if a in s:
    s=s[:s.index(a)]+a+code+b+s[s.index(b)+len(b):]
else:
    raise SystemExit('wharf10.js 缺少 boatshop45 标记')
target.write_text(s)
