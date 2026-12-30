#!/usr/bin/env python3
"""Rebuild the 10.3 edition's local, self-contained guide to the release files."""
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = root / "实机预览"
out.mkdir(exist_ok=True)
page = (root / "tools/preview_index.in").read_text(encoding="utf-8")
for name in ("road103-banyan", "road103-egret", "bay103-twins", "bay103-mast"):
    key = "{{" + name + "}}"
    assert page.count(key) == 1
    data = b64encode((root / "docs" / (name + ".jpg")).read_bytes()).decode("ascii")
    page = page.replace(key, "data:image/jpeg;base64," + data)
assert "{{" not in page
target = out / "00_10.3_旅行指南.html"
target.write_text(page, encoding="utf-8")
print(target.name, target.stat().st_size)
