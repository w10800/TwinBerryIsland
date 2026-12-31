# 开发双莓岛

## 在同一个仓库工作

在 `main` 上保留当前版本。改动较大时，从最新的 `main` 创建功能分支。用提交记录每次修改，用标签保留可发布版本。

```sh
git status --short --branch
git switch main
git pull --ff-only
git switch -c feature/coast
```

修改 `源码/` 下的模块，运行 `python3 源码/build.py` 生成游戏。生成的单文件网页被 Git 忽略，手工修改它会在重新构建时丢失。联机协议位于 `房间服务.py` 和 `源码/network.js`。涉及同伴状态时要一起检查两端。

## 测试

在浏览器中打开生成的网页。检查开场、分区地图、岛上生活与云瀑八景。涉及价格、库存和蓝图时，同步修改并验证单机与双人房两套逻辑。改动地面或建筑时，验证进出门、台阶、跳跃、交通和降落。修改交互时，分别试用鼠标、触控和两个房间席位。

可选的浏览器测试使用 Node.js、Playwright 和 Chrome。依赖与环境配置见[制作说明](源码/制作说明.txt)。从仓库根目录运行以下命令。

```sh
node 源码/检查工具/check.cjs
node 源码/检查工具/guest10.cjs desk phone wide
node 源码/检查工具/connections10.cjs desk phone wide
node 源码/检查工具/jetHud10.cjs
node 源码/检查工具/jetDropHud10.cjs desk phone wide
node 源码/检查工具/retailPointer10.cjs desk phone wide
node 源码/检查工具/riverHud10.cjs desk phone wide
node 源码/检查工具/meadowHud10.cjs desk phone wide
node 源码/检查工具/districts.cjs
node 源码/检查工具/airport10.cjs
node 源码/检查工具/forecourt10.cjs
node 源码/检查工具/outlying10.cjs
node 源码/检查工具/酒店/render.cjs --no-draw --out=dist/酒店测试
node 源码/检查工具/living_homes.cjs
node 源码/检查工具/corner10.cjs
node 源码/检查工具/library10.cjs
node 源码/检查工具/screens.cjs desk phone wide
node 源码/检查工具/inlays.cjs
node 源码/检查工具/photos.cjs
node 源码/检查工具/soundHud10.cjs
node 源码/检查工具/startup10.cjs
node 源码/检查工具/bootChoice10.cjs
node 源码/检查工具/travelCache10.cjs
node 源码/检查工具/pair.cjs
node 源码/检查工具/transportPair10.cjs
node 源码/检查工具/putt_pair10.cjs
node 源码/检查工具/meadowSportPair10.cjs
node 源码/检查工具/picnicPair10.cjs
node 源码/检查工具/karstPair10.cjs
python3 -B 源码/检查工具/civic_test.py
node 源码/检查工具/civic_browser.cjs
node 源码/检查工具/living_pair.cjs
node 源码/检查工具/shop_cycle.cjs
```

可给 `districts.cjs` 指定分区，例如 `node 源码/检查工具/districts.cjs atlas connections links south region mirrors`。`connections` 按地图指引完成步行、换乘和购票，`links` 还会检查两条接驳线的车身扫掠、轮轴、站棚和报站。`atlas` 核对图鉴入口和取景位，`south` 走新湖径、登船和穿环，`region` 检查城镇、街树、道路、换乘与楼宇，`mirrors` 检查入口与水面反射。`node 源码/检查工具/framePacing10.cjs` 测实时帧间隔，输出位置、参数和测试范围见[实机验证](docs/实机验证.md)。

10.3 可从两个原街口和主楼开始，浏览器检查建议按组执行。大型场景会占用较多内存。

```sh
node 源码/检查工具/districts.cjs signs103 landings103 grades townPlan traffic
node 源码/检查工具/districts.cjs lobby103 pass103 artdoors cinema103 tour103
node 源码/检查工具/districts.cjs meadow wild connections
node 源码/检查工具/bayGuide103.cjs
node 源码/检查工具/moonSeats103.cjs
node 源码/检查工具/checkPoolFrustum103.cjs
node 源码/月澜座组工坊/check_seams.cjs
node 源码/望月台工坊/check_service.cjs
node 源码/环岛花境工坊/check_banyan.cjs
node 源码/检查工具/datePair103.cjs
node 源码/检查工具/closetPair103.cjs
node 源码/检查工具/galleriaPair10.cjs
```

`roadViews103.js` 的公开键只对应预先核过的落地点。`roadCards103.js` 存放取景缩图。修改地点后，请复验两席净距。楼层、房卡与建筑目录仍分别由 `bayFloors103.js`、市民资料与各场馆管理。近景模型保留在对应工坊，修改模板以后先复导，随后重新构建网页。详情见[制作说明](源码/制作说明.txt)。

还可以跑一条完整的旅行路线。在仓库根目录执行 `node 源码/检查工具/districts.cjs atlas meadow wild gateways riverbank aquarium terraces landing`，检查林野地图、进出公园、主路交叉、上下江岸、海洋馆、临湖坡地和商场降落。要确认所有分区，请去掉参数。设置 `OUT` 可保存分项报告。

用 `INTERRUPT10=8,51,71,92 node 源码/检查工具/startup10.cjs` 模拟分区加载时的图形上下文中断。检查进度暂停、恢复提示、实际场景和启动后的再次恢复。`bootChoice10.cjs` 会在临时浏览器中操作「流畅启动」，核对实际画布大小、画质菜单和已保存的偏好。macOS 上部分长测试通过 `launchCheck10.cjs` 隔离浏览器原生错误输出，避免子进程继承管道，页面异常仍由 Playwright 记录。

复查高空林缘与海天交界时，运行 `node 源码/检查工具/districts.cjs aerial`。脚本对照远处地块与背后天空的实际像素，也会从林地树木记录核对远近各层的显示数量。

检查启动与换区时，先跑 `node 源码/检查工具/districts.cjs streaming directory sounds channel`。静态陈设的储存量与其引用的原型网格各有一项计数。两者相加仍只表示构造参数和所引用网格的大小，不能当作整个进程的内存。修改浏览器初始化后，再用桌面和触屏两个独立客户端重跑 `pair.cjs`，确认同时到站、入座和手记记录。

单独检查观鸟邀请与两人同席可用 `ONLY=groveBird10 node 源码/检查工具/karstPair10.cjs`。完整的地图、观鸟和观机拍照检查使用 `meadowHud10.cjs`。双人测试在本机回环地址开启临时房间。经营测试等候一批真实生产和一次自动销售。较大场景建议依次测试，减少多页面争用。真机联机还需要检查实际网络与设备性能。

## 制图和预览入口

地图采用本版的道路测量、入口和地形数据。可在仓库根目录执行 `node tools/制图/build.cjs --check` 复导四张图并核对字节。依赖和系统字体见[制图说明](tools/制图/README.md)。图面只写入工具下的 work 目录。

完整包的入口用 `python3 tools/preview_index.py` 重建。它从 docs 下的四张实拍读取封面和缩图。短片及大图册请从相同标签的完整包还原。若为公开版更新入口或媒体，务必连同清单 `tools/preview-v10.sha256` 一起核对。

## 回看已发布版本

```sh
git tag --list --sort=-version:refname
git log --oneline --decorate
git diff --stat v10.1.0 v10.2.0
git show v7.0.0:先读我.txt
```

若要实际运行旧版，先保存当前改动，再用 `git switch --detach v7.0.0` 切换。在第三版及后续游戏版本上都要重新执行 `python3 源码/build.py`。回到 `main` 后同样要重新构建。只想试玩时，直接下载对应版本的游戏包即可。

## 发布

将测试通过的改动合入 `main`，同步更新版本说明。从新标签打包。下例版本号只是示例，请使用尚未发布的新版本号。

```sh
git switch main
git status --short
git tag -a v10.3.1 -m "双莓岛 v10.3.1"
python3 tools/package.py v10.3.1
git push --atomic origin main v10.3.1
```

脚本从标签读取游戏文件，在临时目录重新构建，输出到 `dist/`。检查压缩包后，在 GitHub Releases 选择同名标签并添加压缩包和校验文件。已有标签保持原样，修复通过后递增版本。工具适用于当前目录结构，历史发行包以对应 Release 为准。


第九版开始，完整包还可用 `python3 tools/package.py v10.3.0 --with-previews` 重建。该命令从标签中读取 `tools/preview-v10.sha256`，逐个校验本机的「实机预览」文件，再生成游戏包、完整包和 `SHA256SUMS`。如需重建已发布的完整包，可从同名 Release 取回「实机预览」目录。制作下一版时，对照实际用于发布的每份媒体生成相应主版本清单。

在完整版根目录执行 `node 源码/检查工具/album103.cjs`。默认通过四种视口检查旅行指南、三本实拍册、短片和四幅地图，再从桌面和模拟触屏分别前往双帆环岛、鹭湾弧桥。设置 `BOOK_ONLY=1` 可以跳过启动游戏。设置 `OUT` 可以另存截图。若浏览器缺少 H.264 解码器，用 `CHROME_BIN` 指向本地可播放视频的浏览器。往期图鉴与短片另用 `node 源码/检查工具/album10.cjs` 检查。

10.3 的游戏包与完整版都包含四张导览图。图鉴用相对路径访问地图和游戏页，解压后应保留目录结构。将第十版图鉴链接到别的版本前，应再次检查全部地标和房间入口。

## 10.4 的检查入口

按 [协作说明](agent.md) 确定任务范围、技术支持与复核分工。生成游戏后，在仓库根目录进行所涉模块的验证。

```sh
node 源码/检查工具/districts.cjs controls104 travel104 city104 jobs104 public104 homes104
ONLY=city104 node 源码/检查工具/pair.cjs
node 源码/检查工具/residenceRights104.cjs
node 源码/检查工具/player104.cjs
node 源码/检查工具/wealth104_browser.cjs
python3 -B 源码/检查工具/wealth104_test.py
```

在项目根目录执行 `python3 tools/city_album104.py`，从 `docs/城居104` 的游戏实拍和地址数据重建离线手册。完整包包含 `实机预览/双莓岛_双岛一日.mp4`。运行 `node 源码/检查工具/album104.cjs` 检查触屏、楼层跳转链接、插图解码和影片播放。没有影片的源码目录可以先设置 `SKIP_VIDEO=1` 只测手册。

`本机素材` 目录、个人资料和生成的游戏页不入库。打包应从标签重新导出并检查，不要把开发机的单机页面当作公开版直接上传。


## 10.4.1 进店、候车与双人检查

构建后从根目录运行以下命令。各项在独立测试存档中执行，商场结账用新访客身份。检查分组名称见 `源码/检查工具/districts.cjs`。

```sh
node 源码/检查工具/checkLakeRooms104.cjs
node 源码/检查工具/airport10.cjs
node 源码/检查工具/districts.cjs controls104 streets104 platform104 traffic artstreets boulevards atlas
node 源码/检查工具/districts.cjs arcades104 galleria galleriaShops underpass streaming
node 源码/检查工具/galleriaPair10.cjs
```

内街、航站楼的建模脚本和复导办法见[制作工坊](源码/制作工坊104.md)。城市手册的楼层表增加馆号。店铺、岛亭的链接使用游戏内已登记的编号，不能从网址直接指定世界坐标或发起交易。更新照片时同时保留改造前后的视角、游戏时间与朝向，执行手册检查并更新预览清单。
