# 果丘 · 双莓果酱厨房

两个可编辑工程使用 Blender 4.5 LTS。第一份 `果丘保藏工房.blend` 包含厚壁木勺、铜锅、玻璃罐、盖子与果箱等。第二份 `执勺与旋盖.blend` 包含两手、袖口和握持分组。手掌取自项目已有成人角色资产，出处见根目录的「材质来源.txt」。

在本目录用带 bpy 的 Python 复导。

```sh
python -B export.py
python -B pack.py
python -B check_grip.py
python3 -B ../build.py
```

导出器把器皿与操作员的分件信息放入 `work/`。合成器使用 `kitchen.js.in` 和 `operator.js.in` 生成 `../jam42.js`。柜面支撑、人物站位、计分与进出活动在 `../orchard9.js`。保留勺口零点、手腕局部坐标、`hand45` 和 `wrist45` 分组。重建初始稿的 `kitchen.py` 和 `grip_source.py` 会写入工程文件，导出手工编辑版本时无需执行。

验收时靠近操作台按 E。到合适火候后，右手舀酱，左手提盖并旋紧。连按、第三次命中后等待封盖完成、中途退出和重新开始，都应保持罐子与手部对应，避免留下残余的流束或旧罐盖。
