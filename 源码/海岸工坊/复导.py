"""从海岸工坊或任一子目录运行，默认复导并核对同名游戏模块。"""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
MODULES = {
    "岚湾里街铺": "arch36.js",
    "月牙湾水屋": "cove36.js",
    "汐光集四品": "fairKit36.js",
    "潮汐商场商品": "counterGoods36.js",
    "月澜湾织物": "baybed36.js",
    "蓝岬调度台": "workdesk36.js",
}


def export(folder, target):
    studio = ROOT / folder
    name = MODULES[folder]
    print(f"\n{folder} → {name}", flush=True)
    with tempfile.TemporaryDirectory(prefix="coast-") as tmp:
        env = os.environ.copy()
        for key in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "VECLIB_MAXIMUM_THREADS",
                    "MKL_NUM_THREADS", "TBB_NUM_THREADS", "UV_THREADPOOL_SIZE", "PYTHONUTF8"):
            env[key] = "1"
        for key in ("TMPDIR", "TEMP", "TMP", "BLENDER_USER_CONFIG", "BLENDER_USER_SCRIPTS"):
            env[key] = tmp

        def run(*cmd):
            result = subprocess.run(cmd, cwd=tmp, env=env, stdout=subprocess.PIPE,
                                    stderr=subprocess.STDOUT)
            if result.returncode:
                sys.stderr.buffer.write(result.stdout)
                raise SystemExit(f"{folder} 复导失败，请检查上方信息")

        if name == "fairKit36.js":
            run(sys.executable, "-B", studio / "atelier/pack.py", "--stage")
        else:
            run(sys.executable, "-B", studio / "export.py")
        if (studio / "pack.cjs").exists():
            run("node", studio / "pack.cjs")
        run("node", "--check", name)
        data = (Path(tmp) / name).read_bytes()

    source = ROOT.parent / name
    same = source.is_file() and data == source.read_bytes()
    status = "逐字节一致" if same else ("内容有变" if source.is_file() else "无现版文件")
    print(name, hashlib.sha256(data).hexdigest(), status, flush=True)
    if target:
        with (target / name).open("xb") as f:
            f.write(data)
    return same


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="只保存复导模块到新目录，保留游戏源码")
    parser.add_argument("--only", choices=MODULES, help="只复导指定工坊")
    args = parser.parse_args()
    here = Path.cwd()
    selection = args.only or (here.name if here.parent == ROOT else None)
    if selection and selection not in MODULES:
        parser.error("请在海岸工坊或其中的模型子目录运行")
    if args.out:
        args.out.mkdir(parents=True, exist_ok=False)
    if hasattr(os, "nice"):
        os.nice(max(0, 15 - os.nice(0)))
    results = [export(s, args.out) for s in ([selection] if selection else MODULES)]
    print(f"共复导 {len(results)} 项，与现版一致 {sum(results)} 项")
    if not args.out and not all(results):
        raise SystemExit("请检查改动或依赖版本。用 --out 新目录 保留复导结果。")


if __name__ == "__main__":
    main()
