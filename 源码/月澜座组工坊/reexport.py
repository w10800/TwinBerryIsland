"""Read the saved control cages, export from evaluated copies, reimport GLB,
encode the game data and check the delivered topology. Does not open the game."""
import os,sys,runpy,hashlib,subprocess
from pathlib import Path
for name in ('OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','BLIS_NUM_THREADS','MKL_NUM_THREADS','TBB_NUM_THREADS'):
    os.environ[name]='1'
root=Path(__file__).resolve().parent
master=root/'月澜_回湾扶手与坐榻.blend'
digest=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
before=digest(master)
for filename,options in [('atelier.py',['export']),('roundtrip.py',[])]:
    src=root/filename
    sys.argv=[str(src),*options]
    runpy.run_path(str(src),run_name='__main__')
    assert digest(master)==before
def node(name,output=None):
    return subprocess.run(['node','--single-threaded',name],cwd=root,check=True,stdout=output)
node('export.cjs')
test=node('check_seams.cjs',subprocess.PIPE)
(root/'work'/'seams.json').write_bytes(test.stdout)
print('source unchanged',before)
print('module',digest(root.parent/'lagunaSalon45.js'))
