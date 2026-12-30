from pathlib import Path
from base64 import b64decode
import json,struct
from collections import Counter
s=(Path(__file__).resolve().parents[3]/'cave104.js').read_text()
a=json.loads(s.split('const atlas=')[1].split(';')[0])
report={}
for name,meshes in a.items():
    for level,(b,w,v,tri) in enumerate(meshes):
        geo=list(struct.iter_unpack('<HHHBBBBBB',b64decode(v)))
        faces=list(struct.iter_unpack('<HHH',b64decode(tri)))
        edges=Counter()
        fail=Counter()
        areas=[]
        for i,j,k in faces:
            for l,r in [(i,j),(j,k),(k,i)]:edges[l,r]+=1
            p,q,r=geo[i],geo[j],geo[k]
            if (p[3]-q[3])*(r[4]-q[4])==(r[3]-q[3])*(p[4]-q[4]):fail['uv']+=1
            A=[(p[n]-q[n])*w[n]/65535 for n in range(3)]
            B=[(p[n]-r[n])*w[n]/65535 for n in range(3)]
            area=sum((A[n-1]*B[n-2]-B[n-1]*A[n-2])**2 for n in range(3))**.5*.5
            areas.append(area)
            if area<=1e-10:fail['area']+=1
        bad=sum(n>1 for n in edges.values())
        if bad:fail['winding']=bad
        report[name+'-'+str(level)]=[len(geo),len(faces),round(min(areas),10),dict(fail)]
print(json.dumps(report,indent=1))
assert not any(r[3] for r in report.values()), "Invalid quantized geometry"
