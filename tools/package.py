#!/usr/bin/env python3
"""Build a release from its annotated Git tag and optionally include verified media."""
import argparse
from datetime import datetime, timezone
from hashlib import sha256
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parent.parent
GAME = "双莓岛_一起度假.html"
ATLAS = {"docs/双莓岛总图.png", "docs/中央港与月牙湾.png"}
DISTRICT_MAPS = {"docs/澜江与望星湖.png", "docs/林野公园与观鸟径.png"}
BASE = {"开双人房.command", "开双人房.cmd", "房间服务.py", "先读我.txt", "材质来源.txt", "LICENSE"}


def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])


def digest(fp):
    h = sha256()
    for block in iter(lambda: fp.read(1024 * 1024), b""):
        h.update(block)
    return h.hexdigest()


def preview_files(tag, commit):
    """Only ship named, hash-checked files in the tag's media manifest."""
    release = tag.partition(".")[0]
    name = f"tools/preview-{release}.sha256"
    if not git("ls-tree", commit, "--", name):
        raise SystemExit("此标签没有预览清单。可以单独构建游戏包。")
    manifest = git("show", f"{commit}:{name}").decode("utf-8")
    folder = ROOT / "实机预览"
    if not folder.is_dir() or folder.is_symlink():
        raise SystemExit("请先将对应发行版中的实机预览放回项目目录。")
    seen = set()
    for row in manifest.splitlines():
        match = re.fullmatch(r"([a-f0-9]{64})  ((?:商场漫游/)?[^/\\:*?\"<>|\x00-\x1f]+\.(?:html|jpg|mp4))", row)
        if not match or match[2].startswith(".") or match[2] in seen:
            raise SystemExit("预览清单存在无效条目")
        expected, filename = match.groups()
        seen.add(filename)
        file = folder / filename
        if file.parent.is_symlink() or not file.is_file() or file.is_symlink() or file.name.startswith("."):
            raise SystemExit("缺少预览文件 " + filename)
        yield file, expected
    if not seen:
        raise SystemExit("预览清单为空")


def archive_entry(name, mode, stamp):
    entry = zipfile.ZipInfo("双莓岛/" + name, stamp)
    entry.create_system = 3
    entry.external_attr = (stat.S_IFREG | mode) << 16
    return entry


def package(tag, previews=False):
    if not re.fullmatch(r"v\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?", tag):
        raise SystemExit("请使用现有的版本标签，如 v9.0.0")
    commit = git("rev-parse", "--verify", "refs/tags/" + tag + "^{commit}").decode().strip()
    stamp = int(git("show", "-s", "--format=%ct", commit))
    zip_time = datetime.fromtimestamp(stamp, timezone.utc).timetuple()[:6]
    output = ROOT / "dist"
    output.mkdir(exist_ok=True)
    stem = "TwinBerryIsland-" + tag
    # The coastal guide first appeared in 10.2. Keep older annotated
    # tags reproducible without depending on a newer map on disk.
    atlas = ATLAS | {item for item in DISTRICT_MAPS if git("ls-tree", commit, "--", item)}
    modes = {}
    checksums = []
    with tempfile.TemporaryDirectory(prefix=".build-", dir=output) as tmp:
        stage = Path(tmp) / "双莓岛"
        for item in git("ls-tree", "-rz", commit).split(b"\0"):
            if not item:
                continue
            info, name = item.split(b"\t", 1)
            mode, kind, oid = info.decode().split()
            name = name.decode()
            if name not in BASE and name not in atlas and not name.startswith("源码/"):
                continue
            rel = PurePosixPath(name)
            if mode not in ("100644", "100755") or kind != "blob" or rel.is_absolute() or ".." in rel.parts:
                raise SystemExit("不支持这个文件条目 " + name)
            file = stage / name
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(git("cat-file", "blob", oid))
            modes[name] = int(mode, 8) & 0o777
            file.chmod(modes[name])
        if not (BASE - {"材质来源.txt", "开双人房.cmd"}).issubset(modes) or "源码/build.py" not in modes:
            raise SystemExit("请选择可构建的游戏标签")
        if previews and int(tag[1:].split(".")[0]) >= 10 and not atlas.issubset(modes):
            raise SystemExit("完整包缺少实机图鉴所需的地图")
        subprocess.run([sys.executable, "-I", "-B", "源码/build.py"], cwd=stage, check=True)
        modes[GAME] = 0o644
        game = Path(tmp) / (stem + "-game.zip")
        with zipfile.ZipFile(game, "w") as archive:
            for name, mode in sorted(modes.items()):
                entry = archive_entry(name, mode, zip_time)
                archive.writestr(entry, (stage / name).read_bytes(), zipfile.ZIP_DEFLATED, 7)
        archives = [game]
        if previews:
            full = Path(tmp) / (stem + "-full.zip")
            shutil.copyfile(game, full)
            with zipfile.ZipFile(full, "a") as archive:
                for file, expected in preview_files(tag, commit):
                    rel = file.relative_to(ROOT / "实机预览").as_posix()
                    entry = archive_entry("实机预览/" + rel, 0o644, zip_time)
                    h = sha256()
                    with file.open("rb") as src, archive.open(entry, "w") as dest:
                        for chunk in iter(lambda: src.read(1024 * 1024), b""):
                            h.update(chunk)
                            dest.write(chunk)
                    if h.hexdigest() != expected:
                        raise SystemExit("预览校验失败 " + file.name)
            archives.append(full)
        for built in archives:
            with zipfile.ZipFile(built) as check:
                if check.testzip() is not None or check.read("双莓岛/" + GAME) != (stage / GAME).read_bytes():
                    raise SystemExit("压缩包校验失败")
            with built.open("rb") as fp:
                checksum = digest(fp)
            checksums.append(f"{checksum}  {built.name}\n")
        for built, line in zip(archives, checksums):
            dest = output / built.name
            os.replace(built, dest)
            dest.with_suffix(".zip.sha256").write_text(line, encoding="utf-8")
            print(line.rstrip())
        (output / "SHA256SUMS").write_text("".join(checksums), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tag", help="已核对的本地 Git 版本标签")
    parser.add_argument("--with-previews", action="store_true", help="同时构建附有实机图鉴及短片的完整包")
    args = parser.parse_args()
    package(args.tag, args.with_previews)
