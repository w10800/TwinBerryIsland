# 月澜湾 · 回湾扶手与坐榻

可编辑工程为 `月澜_回湾扶手与坐榻.blend`。Cove、Leaf、Dune 和 Shore 各有背围和坐垫两只闭合控制笼。四种原型设计宽度分别为 1.366、1.981、2.776 和 3.621 米。编辑时可调整轮廓、滚边及主面，保留对象的名称、`part45`、`width45`、`kind45` 属性。每件的地板中心为组装原点。

## 从母版复导

在本目录使用带 bpy 4.5.18 的 Python 和 Node。

```sh
python -B atelier.py export
python -B roundtrip.py
node export.cjs
python3 -B ../build.py
```

`work/` 中会生成分档模型、GLB 和回导记录。GLB 包含两档共 16 个对象。重导脚本检查三角形、UV、法线、切线及坐标。模板 `salon.in` 控制织纹和近远档切换，生成文件为 `../lagunaSalon45.js`。原型位置、底座、衣帽间、洗漱区、阅读灯、室内墙和自动门在 `../retreat10.js`。使用 `atelier.py build` 会重做初始母版，请先另存需要保留的改稿。

检查 501 客房时从门外、临窗椅和两席之间看过去，验证屏风与盥洗过厅能挡住直视，并分别从浴室内外走近压花玻璃门。
