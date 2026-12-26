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

在浏览器中打开生成的网页。检查开场、地图与八处体验。改动地面或建筑时，验证进出门、台阶、跳跃、交通和降落。修改交互时，分别试用鼠标、触控和两个房间席位。

可选的浏览器测试使用 Node.js、Playwright 和 Chrome。依赖与环境配置见[制作说明](源码/制作说明.txt)。从仓库根目录运行以下命令。

```sh
node 源码/检查工具/check.cjs
node 源码/检查工具/screens.cjs desk phone wide
node 源码/检查工具/inlays.cjs
node 源码/检查工具/photos.cjs
node 源码/检查工具/pair.cjs
```

双人测试在本机回环地址开启临时房间。真机联机还需要检查实际网络与设备性能。

## 回看已发布版本

```sh
git tag --list --sort=-version:refname
git log --oneline --decorate
git diff --stat v7.0.0 v8.0.0
git show v7.0.0:先读我.txt
```

若要实际运行旧版，先保存当前改动，再用 `git switch --detach v7.0.0` 切换。在第三版及后续游戏版本上都要重新执行 `python3 源码/build.py`。回到 `main` 后同样要重新构建。只想试玩时，直接下载对应版本的游戏包即可。

## 发布

将测试通过的改动合入 `main`，同步更新版本说明。从新标签打包。下例版本号只是示例，请使用尚未发布的新版本号。

```sh
git switch main
git status --short
git tag -a v8.1.0 -m "双莓岛 v8.1.0"
python3 tools/package.py v8.1.0
git push origin main --follow-tags
```

脚本从标签读取游戏文件，在临时目录重新构建，输出到 `dist/`。检查压缩包后，在 GitHub Releases 选择同名标签并添加压缩包和校验文件。已有标签保持原样，修复通过后递增版本。工具适用于当前目录结构，历史发行包以对应 Release 为准。

