# 岬湾四宅的屋顶器具

随附的 `SkyCabinet45.blend` 可修改草莓岬的咖啡器具、落日水院的日晷、椰林东院的园艺工具和西院的折射镜。四个陈列组以米为单位。另有不参与导出的校样场景。屋面、软帘、坐具、花架和活动逻辑在上层 `villas10.js`。

使用带有 Blender 4.5 bpy 的 Python，在本目录执行以下命令。

```sh
python -B sky_studio.py --export
python3 -B pack.py
```

第一步重新读取保存的工程，在 work 目录生成网格和统计。可在 --export 后加 --preview 渲染器具校样。第二步仅更新四组网格数据。改动器具尺寸时复核桌面高度、落点和路线。

在仓库根目录运行 `python3 源码/build.py` 并以 `node 源码/检查工具/districts.cjs craft103 dates103` 核对宅院及约会。从导览选草莓岬 4 楼、落日水院 3 楼、椰林东院 3 楼和椰林西院 3 楼。晴天观察日晷，夜间请两位玩家一起到观星座看星图。
