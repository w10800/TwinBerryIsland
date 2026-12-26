#!/usr/bin/env python3
"""Build a game ZIP from a local release tag without switching branches."""
import argparse
from datetime import datetime, timezone
from hashlib import sha256
import os
from pathlib import Path, PurePosixPath
import re
import stat
import subprocess
import sys
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parent.parent
GAME = "双莓岛_一起度假.html"
BASE = {"开双人房.command", "开双人房.cmd", "房间服务.py", "先读我.txt", "材质来源.txt", "LICENSE"}


def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])


def package(tag):
    if not re.fullmatch(r"v\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?", tag):
        raise SystemExit("请使用现有的版本标签，如 v9.0.0")
    commit = git("rev-parse", "--verify", "refs/tags/" + tag + "^{commit}").decode().strip()
    stamp = int(git("show", "-s", "--format=%ct", commit))
    zip_time = datetime.fromtimestamp(stamp, timezone.utc).timetuple()[:6]
    output = ROOT / "dist"
    output.mkdir(exist_ok=True)
    dest = output / ("TwinBerryIsland-" + tag + "-game.zip")
    modes = {}
    with tempfile.TemporaryDirectory(prefix=".build-", dir=output) as tmp:
        stage = Path(tmp) / "双莓岛"
        for item in git("ls-tree", "-rz", commit).split(b"\0"):
            if not item:
                continue
            info, name = item.split(b"\t", 1)
            mode, kind, oid = info.decode().split()
            name = name.decode()
            if name not in BASE and not name.startswith("源码/"):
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
        subprocess.run([sys.executable, "-I", "-B", "源码/build.py"], cwd=stage, check=True)
        modes[GAME] = 0o644
        built = Path(tmp) / dest.name
        with zipfile.ZipFile(built, "w") as archive:
            for name, mode in sorted(modes.items()):
                entry = zipfile.ZipInfo("双莓岛/" + name, zip_time)
                entry.create_system = 3
                entry.external_attr = (stat.S_IFREG | mode) << 16
                archive.writestr(entry, (stage / name).read_bytes(), zipfile.ZIP_DEFLATED, 7)
        with zipfile.ZipFile(built) as check:
            if check.testzip() is not None or check.read("双莓岛/" + GAME) != (stage / GAME).read_bytes():
                raise SystemExit("压缩包校验失败")
        checksum = sha256(built.read_bytes()).hexdigest()
        os.replace(built, dest)
        dest.with_suffix(".zip.sha256").write_text(f"{checksum}  {dest.name}\n", encoding="utf-8")
        print(f"{dest}\n{checksum}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tag", help="已核对的本地 Git 版本标签")
    package(parser.parse_args().tag)

