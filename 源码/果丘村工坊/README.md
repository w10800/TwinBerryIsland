# 风车果丘村作

Blender 4.5.18 LTS。可编辑工程为 `风车村作.blend`，分八个物件组，单位米。参数母版 `村作.py` 复用项目原有 `住宅工坊/潮汐木作.py` 的型材、扫掠、角点法向、UV 及 14 字节顶点导出。衣物、床品、曲木座、卫浴、灯具和器皿直接共用游戏里已有的 HomeCraft104，不增加第二份同款家具数据。

在源码副本内，用已配好 bpy 的 Python 单线程复导。示例把工作结果写到当前临时源码副本，先备份手动修改过的工程。

```sh
OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 python -B 果丘村工坊/村作.py --out village42.json --blend 风车村作_复导.blend
python3 -B 果丘村工坊/嵌回.py village42.json orchard9.js
node --check orchard9.js
```

每件槽号沿用原木作色表。crock 为染缸，jug 为带盖蜜罐，sack 为带麦粒及绕绳的面袋，loaf 为带切花的面包，cup 为茶杯，runner 为金属箍石磨，spindle 为压榨桶与螺杆，shuttle 为木架织机。转盘、传动、布面、托盘、手柄、齿轮和操作动作由 orchard9.js 的米制装配控制。模型坐标朝向与母库统一为游戏 +Y 向上、+Z 向前。

游戏原有加载次序不变。首次进入果丘附近才解码几何，物件按相机所在位置进入或退出实例批次，门洞、屋顶、室内结构和碰撞不依赖镜头。改母件外形后请同步复核操作点、支撑和人物活动半径。
