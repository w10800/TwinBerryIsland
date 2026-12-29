# 双莓岛人物工坊

在游戏里按 **U**，或从 **L / B → 更换形象** 进入衣橱。全身、半身、面容可旋转查看，试走共用游戏里的骨架和步态。衣橱用独立角色预览，确认保存前不会替换场景角色。

日常构建在仓库根目录运行 `python3 源码/build.py`。素材已经在分支里，游戏离线可用。只有编辑、重做和导出角色才需要 Blender。

## 制作思路

海风度假村的造型以轻薄亚麻、短发或高马尾、白帆布鞋为主。草莓穿红边白衫和海棠褶裙，蓝莓穿浅蓝条纹外衫和沙色短裤。两人都能混搭。小满、葵、阿杉和阿浪保留各自的工作服装、配饰和装备。

制作参考了 [Blender Studio 的角色制作课程](https://studio.blender.org/training/stylized-character-workflow/) 和 [面部拓扑示例](https://studio.blender.org/training/stylized-character-workflow/5d52987f1afa2dafe69820c9/)。现有 MPFB 成人数据提供基础拓扑、UV 和权重。Blender 脚本重新合并适合编辑的三角面，在原顶点序号上调整眼眶、颊面、鼻唇、下颌和颈部。闭眼、微笑、说话及三组脸部轮廓控制均保存成[形态键](https://docs.blender.org/manual/en/4.5/animation/shape_keys/introduction.html)。发型由可改半径和扭转角的[贝塞尔曲线与截面](https://docs.blender.org/manual/en/5.0/modeling/curves/properties/geometry.html)组成。肩袖、领片、裤缝和鞋口按裁片建模，细分与厚度修改器留在工程里。

视线和眨眼的时间设计参考了[眼睛与头部协调](https://graphics.cs.wisc.edu/Papers/2016/Pej16/)与[眼睑运动研究](https://la.disneyresearch.com/publication/modeling-and-animating-eye-blinks/)。眼睛先转向短暂停留的目标，头颈稍后跟随。上眼睑快闭慢开，进入交谈时减小四处扫视的幅度。步态采用[足部接地和双段逆运动学](https://www.theorangeduck.com/page/inverse-kinematics-foot-locking)的思路，在支撑期估算鞋底接触高度，在加速阶段缩短着地期。玩家移动速度仍由游戏物理模块管理。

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
