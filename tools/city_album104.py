"""Rebuild the offline city handbook from game captures and the public directory."""
import json
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parents[1]
media = root / "docs" / "城居104"
output = root / "实机预览"
output.mkdir(exist_ok=True)
page = (root / "tools" / "city_album104.in").read_text(encoding="utf-8")
items = json.loads((media / "照片.json").read_text(encoding="utf-8"))
index = json.loads((media / "地址.json").read_text(encoding="utf-8"))
lookup = {r[0]: r for r in index}
assert len(index) == len(lookup) == 1256
assert sum(r[1] == 11 for r in index) == 155
assert sum(len(r[5]) for r in index) == 3841
assert len(items) == 60 and sum(len(row) > 9 for row in items) == 24
assert sum(len(f[4]) for r in index if r[1] == 9 for f in r[5]) == 7918
assert not any(row[1] == 8 for row in index)
assert len(items) == len({x[0] for x in items})
def embed(shot):
    assert shot.replace("_", "").replace("-", "").isalnum()
    payload = (media / (shot + ".jpg")).read_bytes()
    assert payload[:2] == b"\xff\xd8" and payload[-2:] == b"\xff\xd9"
    return "data:image/jpeg;base64," + b64encode(payload).decode("ascii")


for row in items:
    shot, name, floor = row[:3]
    assert name in lookup
    matches = [f for f in lookup[name][5] if f[0] == floor]
    if len(row) > 9:
        wing, shop, before = row[7:10]
        if wing:
            matches = [f for f in matches if f[3] == wing]
            assert len(matches) == 1
        if shop:
            assert any(p[0] == shop for f in matches for p in f[4]), shop
        row[9] = embed(before)
    assert not floor or matches, name
    row[0] = embed(shot)
for key, rows in (("/*PHOTO_DATA*/", items), ("/*PLACES*/", index)):
    assert page.count(key) == 1
    text = json.dumps(rows, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    page = page.replace(key, text)
target = output / "00_10.4_城市手册.html"
target.write_text(page, encoding="utf-8")
print(f"{target.name}　{len(items)} 张照片，{len(index)} 处地址")
