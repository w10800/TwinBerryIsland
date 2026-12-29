# 双莓岛人物工坊

在游戏里按 **U**，或从 **L / B → 更换形象** 进入衣橱。全身、半身、面容可旋转查看，试走共用游戏里的骨架和步态。衣橱用独立角色预览，确认保存前不会替换场景角色。

日常构建在仓库根目录运行 `python3 源码/build.py`。素材已经在分支里，游戏离线可用。只有编辑、重做和导出角色才需要 Blender。

## 离线试镜

可单独装配角色，避免试衣时加载岛屿。下面第二个参数是可选的本地 PNG 参考图。带参考图的页面仅用于本地对照，不会送进日常游戏构建。省略参考图时也能独立使用。

```sh
node 源码/人物工坊/lookbook.cjs /tmp/双莓岛试镜.html
```

试镜页与游戏共用 `Outfit9.resolve`、人物网格、骨骼、材质和脚步求解。双人面容模式分屏构图，全身保留两人的真实身高差。默认静止，按左右键或拖动可以转身，按 Home 回正。选择「捏脸换装」可分别试穿，两人的修改只保留在当前页面。角色页采用单独的棚拍光源，落座和喝水复用咖啡馆的靠椅和杯子，以及游客的持杯解算。回到游戏按 U 才能保存搭配。

## 制作思路

海风度假村的造型以轻薄亚麻、短发或高马尾、白帆布鞋为主。草莓穿红边白衫和海棠褶裙，蓝莓穿浅蓝条纹外衫和沙色短裤。两人都能混搭。小满、葵、阿杉和阿浪保留各自的工作服装、配饰和装备。

制作参考了 [Blender Studio 的角色制作课程](https://studio.blender.org/training/stylized-character-workflow/) 和 [面部拓扑示例](https://studio.blender.org/training/stylized-character-workflow/5d52987f1afa2dafe69820c9/)。现有 MPFB 成人数据提供基础拓扑、UV 和权重。Blender 脚本重新合并适合编辑的三角面，在原顶点序号上调整眼眶、颊面、鼻唇、下颌和颈部。闭眼、微笑、说话及三组脸部轮廓控制均保存成[形态键](https://docs.blender.org/manual/en/4.5/animation/shape_keys/introduction.html)。发型由可改半径和扭转角的[贝塞尔曲线与截面](https://docs.blender.org/manual/en/5.0/modeling/curves/properties/geometry.html)组成。肩袖、领片、裤缝和鞋口按裁片建模，细分与厚度修改器留在工程里。

视线和眨眼的时间设计参考了[眼睛与头部协调](https://graphics.cs.wisc.edu/Papers/2016/Pej16/)与[眼睑运动研究](https://la.disneyresearch.com/publication/modeling-and-animating-eye-blinks/)。眼睛先转向短暂停留的目标，头颈稍后跟随。上眼睑快闭慢开，进入交谈时减小四处扫视的幅度。步态采用[足部接地和双段逆运动学](https://www.theorangeduck.com/page/inverse-kinematics-foot-locking)的思路，在支撑期估算鞋底接触高度，在加速阶段缩短着地期。玩家移动速度仍由游戏物理模块管理。

## 面部与衣片的联动

- 参考 Blender Studio 的[头部布线](https://studio.blender.org/training/stylized-character-workflow/8-retopo-head/)和[发型布线](https://studio.blender.org/training/stylized-character-workflow/9-hair-retopology/)示例。保留游戏人体的基础拓扑，在 `mesh_source.py` 用 `LANDMARKS`、`FACE_CAGES` 分别定义六人的颧颊、鼻梁、口唇与下颌。中性脸和三个表情目标经过同一形变，眼睑边缘驱动睫毛，挂在眼部轴上的眼球独立转动。
- `studio.py` 在合并了缝线两侧邻接关系的脸颊和颈部做局部平滑，避开口唇及眼睑。眼高、坐姿锚点和 16 个关节不变。面部三个相对键之后追加 `relaxHands`，按名称选取。空手时收拢拇指并分别屈曲指节，驾驶、握持及岗位动作沿用原有控制。
- `grooming.py` 保留曲线和截面，游戏端从发束重建切向与高光。草莓的高腰裙头 `waist-red` 和普通腰带 `belt-red` 互斥。仅在亚麻衫搭配百褶裙时使用前者。两件亚麻衫领口的锁骨区与选中的肤色联动。
- 制作工程与游戏素材应成套更新，尤其是衣片名称、面部关键点与形态键。游戏灯光、化妆、布料动态和配饰由运行时处理，编辑工程主要用于形体、梳发、裁片和骨骼编辑。

## 发型近景和动作校正

参考 [Epic 的毛发卡片数据说明](https://dev.epicgames.com/documentation/unreal-engine/setting-up-cards-and-meshes-for-grooms-in-unreal-engine?lang=en-US)。本项目的 Blender 曲线定义轮廓和发量，`hair_cards.py` 在鬓角、额发、分缝、耳后和后颈补充弧面发片，打包一张 512 × 192 线性纹理。RGBA 分别表示厚度、丝束明暗、局部偏转和覆盖率。材质的 `surface=strand` 在游戏中对应 15。发片每行四个顶点，保留根梢顺序和 UV。导出器直接读取工程内的发丝遮罩，发卡、细发和主发束共用原角色的头发绘制批次。

`FaceArt103.neckline` 在身体和衣领插片上使用相同的颈部法线与肤色。高腰裁片前 8 × 85 点的顺序受 `pleat_rows` 标记保护，首圈与裙身共用法线计算。顶端和腰头在实际网格上逐点检查。`guests9.js` 将杯身握点变换到肩膀的父骨空间，避免身形改变后手掌偏移。杯口位置按当前人物的嘴唇标记求得。测试用例验证的是定位锚点，手指接触细节仍要看动作实拍。

## 编辑和再导出

制作环境为 Python 3.11、[Blender 官方 bpy 4.5.18](https://pypi.org/project/bpy/)、NumPy 1.26.4 和 Node.js。用 Blender 4.5 LTS 桌面版也可打开工程。下面的命令在仓库根目录运行，输出目录可以替换为自己的路径。

```sh
python3.11 -m venv /tmp/berry-studio
/tmp/berry-studio/bin/python -m pip install bpy==4.5.18 numpy==1.26.4
/tmp/berry-studio/bin/python 源码/人物工坊/build_characters.py /tmp/berry-art
```

上面的命令会从制作源生成 `双莓岛·度假人物.blend` 并更新 `源码/人物素材/islanders103.js`。重做工程前请把手工改过的文件另存。只想把修改后的工程交给游戏，直接运行下一条命令。

```sh
/tmp/berry-studio/bin/python 源码/人物工坊/export.py /tmp/berry-art/双莓岛·度假人物.blend
python3 源码/build.py
```

- 工程初始显示两位主角。打开「岛民 · 四副面部骨架」集合可检查另外四人。衣橱里备用的裙子、短裤和九分裤默认隐藏，换款时在大纲视图切换眼睛图标，同时检查相机图标。
- 骨架按真实米制比例建立。游戏里 Y 向上、本地 +Z 向前，Blender 里 Z 向上、本地 −Y 向前。臂长、腿长和坐姿锚点被交通、双人互动和握持动作复用。
- 面部编辑须保持顶点顺序和数量。上眼睑的控制点、原始皮肤权重和 UV 依赖这个顺序。衣片使用现有骨骼命名，每点至多两组权重。裙子有 19 排、每排 85 点，另加四排卷边点，供最终腿部动作后更新裙摆。通过曲线控制点整理头发，保留截面标记。色值与表面分类保存在材质的 `island_rgb` 和 `surface` 属性里。
- `neutral_outfits.cjs` 将现有职业制服带入制作工程。NPC 的制服和职业配件由游戏的 `wardrobe.js` 及岗位逻辑管理。主角主打衣装、发束和脸型来自 Blender。三种可购买的印花保留原有库存规则。
- `妆面参考.png` 是美术参考，`人物素材/face103.webp` 是同一张图的 WebP 编码。游戏通过第二套 UV 采样妆面，动态瞳孔、眼线、形变、布料和光照由 Three.js 绘制。Blender 棚拍和海岛场景使用不同的光照和材质。
- 服装纹理来源和原始人体许可见[材质来源](../../材质来源.txt)。近景和远景共用导出流程，四类人群头模在 Blender 内减面，游戏继续按四组实例批次提交。

## 换装数据

`civic.json` 的 `appearance` 定义外观字段与可选 ID。旧档缺少选项时采用默认值。单机 `citizen.js` 和主机 `civic.py` 共用目录。一次 `dress` 提交同时验证形象和已购印花。房间服务过滤目录外的字段，网络只发送已保存的 ID。角色档案和房间席位独立，双人可使用相同基础模型，动画骨架、衣片索引和颜色缓冲各自独立。

## 验收

```sh
python3 -B 源码/检查工具/civic_test.py
node 源码/检查工具/characterRig103.cjs
node 源码/检查工具/lookbook103.cjs
node 源码/检查工具/garmentPose10.cjs --gpu
node 源码/检查工具/civic_browser.cjs
node 源码/检查工具/closet103.cjs desk phone wide small
node 源码/检查工具/closetPair103.cjs
node 源码/检查工具/portraitScene103.cjs
node 源码/检查工具/check.cjs
node 源码/检查工具/districts.cjs artcrowd artcabins port customers
node 源码/检查工具/pair.cjs
```

浏览器用例需要 Playwright 与 Chrome。环境说明见[制作说明](../制作说明.txt)。可用 `OUT` 指定截图输出目录。人物相机和用例入口只插入临时副本，正常网页不暴露测试接口。双人测试使用本机回环房间和临时账户。
