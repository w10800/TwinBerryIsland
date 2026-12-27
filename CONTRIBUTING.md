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
node 源码/检查工具/pair.cjs
node 源码/检查工具/transportPair10.cjs
node 源码/检查工具/putt_pair10.cjs
python3 -B 源码/检查工具/civic_test.py
node 源码/检查工具/civic_browser.cjs
node 源码/检查工具/living_pair.cjs
node 源码/检查工具/shop_cycle.cjs
```

可给 `districts.cjs` 指定分区，例如 `node 源码/检查工具/districts.cjs atlas connections links south region mirrors`。`connections` 按地图指引完成步行、换乘和购票，`links` 还会检查两条接驳线的车身扫掠、轮轴、站棚和报站。`atlas` 核对图鉴入口和取景位，`south` 走新湖径、登船和穿环，`region` 检查城镇、街树、道路、换乘与楼宇，`mirrors` 检查入口与水面反射。`node 源码/检查工具/framePacing10.cjs` 测实时帧间隔，输出位置、参数和测试范围见[实机验证](docs/实机验证.md)。

双人测试在本机回环地址开启临时房间。经营测试等候一批真实生产和一次自动销售。较大场景建议依次测试，减少多页面争用。真机联机还需要检查实际网络与设备性能。

## 回看已发布版本

```sh
git tag --list --sort=-version:refname
git log --oneline --decorate
git diff --stat v10.0.0 v10.1.0
git show v7.0.0:先读我.txt
```

若要实际运行旧版，先保存当前改动，再用 `git switch --detach v7.0.0` 切换。在第三版及后续游戏版本上都要重新执行 `python3 源码/build.py`。回到 `main` 后同样要重新构建。只想试玩时，直接下载对应版本的游戏包即可。

## 发布

将测试通过的改动合入 `main`，同步更新版本说明。从新标签打包。下例版本号只是示例，请使用尚未发布的新版本号。

```sh
git switch main
git status --short
git tag -a v10.2.0 -m "双莓岛 v10.2.0"
python3 tools/package.py v10.2.0
git push --atomic origin main v10.2.0
```

脚本从标签读取游戏文件，在临时目录重新构建，输出到 `dist/`。检查压缩包后，在 GitHub Releases 选择同名标签并添加压缩包和校验文件。已有标签保持原样，修复通过后递增版本。工具适用于当前目录结构，历史发行包以对应 Release 为准。


第九版开始，完整包还可用 `python3 tools/package.py v10.1.0 --with-previews` 重建。该命令从标签中读取 `tools/preview-v10.sha256`，逐个校验本机的「实机预览」文件，再生成游戏包、完整包和 `SHA256SUMS`。如需重建已发布的完整包，可从同名 Release 取回「实机预览」目录。制作下一版时，对照实际用于发布的每份媒体生成相应主版本清单。

在含有「实机预览」的完整版目录中，可运行 `node 源码/检查工具/album10.cjs` 核对照片、入口和视频。设置 `OUT` 可以另存验收截图。

第十版游戏包与完整版都包含两张导览图。图鉴用相对路径访问地图和游戏页，解压后应保留目录结构。将第十版图鉴链接到别的版本前，应再次检查全部地标和房间入口。
