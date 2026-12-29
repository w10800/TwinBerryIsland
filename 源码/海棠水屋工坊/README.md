# 月牙湾水屋 · 围读榻、茶席与露台

`salon45.blend` 是 Blender 4.5 LTS 的可编辑模型。L 为中舍二层的转角读书榻，R 为南舍茶椅，M 为水疗亭躺椅，T 为提梁茶具。每组都保留近景 H 和远景 L。低模集合默认隐藏，导出会同时读取两档。编辑物体网格时保留名称前缀、材质、织物法线和原点。

在本目录使用带 bpy 的 Python 和 Node 运行。

```sh
python -B export.py
node pack.cjs
python3 -B ../build.py
```

交换模型写到 `work/salon45.glb`。打包会读取 GLB 和 `salon45.tpl`，输出 `../salon45.js` 与 `geometry.json`，不依赖外部字体和网络。`studio.py` 会重建初始模型，已有手工编辑时仅执行上述命令。

实体尺寸、茶岛与座椅定位、帆片、海棠折屏、围读书龛和露台活动在 `../water10.js`。查看中舍窗边能否翻阅小志、南舍二层的观海视线，以及水疗亭顶层的躺椅进出。根目录验收命令为 `node 源码/检查工具/districts.cjs cove shore103`。
