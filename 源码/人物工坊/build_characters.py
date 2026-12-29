"""Run with Blender 4.5 LTS or its official bpy module."""
import argparse
import sys
import tempfile
import subprocess
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from studio import *
import export

def build(folder,phase):
    sc=init()
    root=link("主角 · 双莓度假村")
    other=link("岛民 · 四副面部骨架")
    casts,texture=source()
    plate=bpy.data.images.load(str(HERE/'妆面参考.png'))
    plate.pack()
    with tempfile.TemporaryDirectory() as tmp:
        if phase=='full':
            snapshot=Path(tmp)/"uniforms.json"
            subprocess.run(["node",str(HERE/'neutral_outfits.cjs'),str(snapshot)],check=True)
            uniforms=json.loads(snapshot.read_text())
        def material_image(name):
            if bpy.data.images.get(name):return bpy.data.images[name]
            path=Path(tmp)/(name+'.webp')
            path.write_bytes(base64.b64decode(texture[name]))
            im=bpy.data.images.load(str(path))
            im.name=name
            im.pack()
            return im
        for i,key in enumerate(CAST):
            cast=casts[key]
            actor=link(LABELS[key], root if i<2 else other)
            arm=rig(actor,key,cast)
            face=skin_object(actor,key,cast,arm,plate,material_image(cast["skin"]))
            eyes(actor,key,cast,arm,material_image('eye'))
            print(key,len(face.data.vertices),'vertices',
              sum(len(p.vertices)==4 for p in face.data.polygons),'quads',flush=True)
            if phase in ('hair','full'):
                from grooming import groom
                groom(actor,key,cast,arm)
            if phase=='full':
                from tailor import dress
                dress(actor,key,cast,arm,face)
                if i>=2:npc_costume(actor,key,arm,uniforms)
            arm.location.x=(-.405 if i==0 else .405) if i<2 else (i-3.5)*.787
            arm.location.y=0. if i<2 else 1.39
            arm.scale=(.978,)*3 if i==0 else (1.042,)*3 if i==1 else (1.,)*3
        environment(sc)
        bpy.context.view_layer.update()
        export.write(OUT)
        for rig_obj in list(sc.objects):
            if rig_obj.type=='ARMATURE':studio_pose(rig_obj)
        other.hide_render=True
        other.hide_viewport=True
        bpy.ops.object.select_all(action='DESELECT')
        folder.mkdir(exist_ok=True,parents=True)
        filepath=folder/'双莓岛·度假人物.blend'
        bpy.ops.wm.save_as_mainfile(filepath=str(filepath),compress=True)
        print(filepath,filepath.stat().st_size,flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('folder',type=Path)
    parser.add_argument('--phase',choices=['skin','hair','full'],default='full')
    arg=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:])
    build(arg.folder.absolute(),arg.phase)
