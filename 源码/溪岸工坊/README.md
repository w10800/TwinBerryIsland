# 一叶溪的岸线与泥汀

打开 `一叶溪·泥汀与露根.blend` 可编辑水边的根系、草丛和泥滩。保留组名和原点。使用 Blender 4.5 的 Python 环境在工坊内运行 `python -B studio.py export`，脚本会读取保存的模型、更新清单，并按 `bank103.template.js` 重建上层的 `bank103.js`。build 参数会覆盖现有母版。

`node verify.cjs` 在完整 Git 仓库中按 a3071bf 的溪流和支承线复核。如在无历史的源码包中运行，请在命令后指定该版本的源码目录。测试不读取游戏存档。重新构建游戏后，可在根目录用 `node 源码/检查工具/districts.cjs materials103` 核对溪岸、苇叶和人物脚下的通行。
