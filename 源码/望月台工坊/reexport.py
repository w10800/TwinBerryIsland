"""Export from the saved editable masters. Run with a Python containing
bpy 4.5, from any working directory. No source blend is ever overwritten."""
import os, sys, runpy, hashlib
from pathlib import Path
for k in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','MKL_NUM_THREADS','BLIS_NUM_THREADS','TBB_NUM_THREADS'):
    os.environ[k]='1'
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
args=sys.argv[1:]
if any(v not in ('--both',) for v in args):
    raise SystemExit('Use reexport.py [--both]. No authoring flags are accepted.')
from bake_service import main,MASTER
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
files=[MASTER]
if '--both'in args:files.append(root/'等月来信·双帆翼.blend')
before={str(p):digest(p) for p in files}
if '--both'in args:
    runpy.run_path(str(root/'loft.py'),run_name='__main__')
main(MASTER)
runpy.run_path(str(root/'pack.py'),run_name='__main__')
assert all(digest(p)==before[str(p)]for p in files)
print('source files unchanged',before)
print('moonDeck46.js',digest(root.parent/'moonDeck46.js'))
