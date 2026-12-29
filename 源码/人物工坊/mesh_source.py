"""Read the island's original CC0 skinned meshes. Authoring is in Blender."""
from pathlib import Path
import base64
import json
import numpy as np

HERE = Path(__file__).resolve().parent
SRC = HERE.parent
OUT = SRC / "人物素材"
CAST = ("red", "blue", "guide", "host", "ranger", "coach")
FEMALE = {"red", "guide", "host"}
LABELS = dict(zip(CAST, ("草莓", "蓝莓", "小满", "葵", "阿杉", "阿浪")))
JOINTS = ("pelvis", "chest", "neck", "head", "arm.L", "forearm.L", "wrist.L",
          "thigh.L", "shin.L", "foot.L", "arm.R", "forearm.R", "wrist.R", "thigh.R", "shin.R", "foot.R")
PARENT = (-1, 0, 1, 2, 1, 4, 5, 0, 7, 8, 1, 10, 11, 0, 13, 14)
ORIGIN = np.array([.8, .2, .8])
def source():
    raw = (SRC / "people.js").read_text(encoding="utf8")
    return (json.loads(raw.split("const casts=")[1].split(";")[0]),
            json.loads(raw.split("Object.entries(")[-1].split("))makeup")[0]))

def numbers(data, dtype="<u2"):
    return np.frombuffer(base64.b64decode(data), dtype=dtype)

def encode(array, dtype=None):
    return base64.b64encode(np.asarray(array, dtype=dtype).tobytes()).decode("ascii")

def raw_mesh(record):
    values, faces, *rest = record
    raw = numbers(values).reshape(-1, 6)
    pos = raw[:, :3] / 29000 - ORIGIN
    uv = raw[:, 3:5] / 65535
    ix = numbers(faces).astype(np.int32).reshape(-1, 3)
    skin = None
    if rest and rest[0]:
        codes = numbers(rest[0], "u1").reshape(-1, 5)
        weights = codes[:, 3:] / 255
        skin = codes[:, :3], np.column_stack((weights, 1 - weights.sum(axis=1)))
    targets = {}
    if len(rest) > 1 and rest[1]:
        indices = numbers(rest[1][0])
        delta = numbers(rest[1][1], "i1").reshape(-1, 3, 3) / 5200
        for k, name in enumerate(("blink", "smile", "talk")):
            shape = pos.copy()
            shape[indices] += delta[:, k]
            targets[name] = shape
    return pos, ix, uv, skin, targets

def to_blender(values):
    # Three.js +Z points toward the camera, Blender -Y does.
    return np.asarray(values)[..., [0, 2, 1]] * np.array([1, -1, 1])

def from_blender(values):
    return np.asarray(values)[..., [0, 2, 1]] * np.array([1, 1, -1])

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def bell(x, w):
    return np.exp(-((x / w) ** 2))

# Height of closed lips, mouth depth, socket width/height, outer eyelid
# rake and chin height. Measure from an eye pivot, not the model's origin.
LANDMARKS = {
    "red":    (1.5517, .1215, 1.151, 1.174, -.006, .1005),
    "guide":  (1.5502, .1217, 1.167, 1.201, .012, .098),
    "host":   (1.5500, .1220, 1.149, 1.174, .035, .105),
    "blue":   (1.5449, .1495, 1.131, 1.188, -.046, .104),
    "ranger": (1.5463, .1476, 1.102, 1.205, -.024, .109),
    "coach":  (1.5543, .1426, 1.109, 1.149, -.013, .105)
}
# The control cage is mirrored at the philtrum. Cubic interpolation runs
# from the submental plane over the cheekbone to the skull behind the hair.
# Horizontal cheek, jaw, chin and bridge controls are individual sculpts.
FACE_CAGES = {
    # half-breadths at chin, jaw corner, cheek and temple, then tip
    # projection, bridge lift, lip width, and width of the neck root.
    "red":   (.977, .946, .971, .992, -.004, .0013, .882, .762),
    "guide": (1.031, .979, 1.019, 1., -.0034, .0004, .932, .846),
    "host":  (.98, .936, .961, .984, -.0022, .0023, .914, .873),
    "blue":  (1.072, 1.006, .976, .991, .0007, .0031, .956, .802),
    "ranger":(1.061, 1.018, .992, .977, .0001, .0024, .991, .935),
    "coach": (1.009, .992, .975, .995, -.001, .002, .915, .926)
}
SOURCE_MOUTH = dict(zip(CAST,(1.5469,1.5373,1.5451,1.5479,1.5404,1.5512)))
SOURCE_CHIN = dict(zip(CAST,(.1094,.1181,.1098,.11,.1192,.114)))

def cubic_field(x, stations, values):
    # C1 Hermite interpolation avoids a corner at every sculpting plane.
    t=np.asarray(stations);a=np.asarray(values)
    d=np.gradient(a,t)
    k=np.clip(np.searchsorted(t,x)-1,0,len(t)-2)
    h=t[k+1]-t[k]
    f=np.clip((x-t[k])/h,0,1)
    return a[k]+(a[k+1]-a[k])*f*f*(3-2*f)+h*f*(1-f)*(d[k]*(1-f)-d[k+1]*f)

def form(points, key, asset):
    """Fit the head cage, then redraw the orbital and perioral loops.
    Deform expression endpoints through the same field as the rest cage.
    """
    x,y,z = points.T
    ex,ey,ez=asset["eyes"][0]
    lip,_,sx,sy,tilt,chin=LANDMARKS[key]
    tip,jaw,cheek,temple,project,ridge,bow,neck_width=FACE_CAGES[key]
    v=y-ey;w=z-ez;ax=abs(x);u=ax-ex
    girl=key in FEMALE
    level=SOURCE_MOUTH[key]-ey
    front=smooth(-.059,.004,w)
    orbit=smooth(-.009,.005,w)*(1-smooth(.013,.028,abs(u)))*(1-smooth(.006,.025,abs(v)))
    mouth=bell(v-level,.0175)*bell(ax,.032)*front
    cheek_zone=smooth(-.119,-.059,w)*(1-smooth(.064,.083,ax))
    shell=1+(cubic_field(v,[-.15,-.109,-.074,-.034,.005,.053],[1.,tip,jaw,cheek,temple,1.])-1)*cheek_zone
    neck=(1-smooth(-.143,-.084,v))*smooth(-.229,-.156,v)*(1-smooth(.061,.087,ax))
    width=shell+neck*(neck_width-1)
    # Profile registration from glabella through the nose, the upper and
    # lower vermilion, the labiomental crease, and the projecting chin.
    nose=bell(v+.037,.016)*bell(x,.015)*smooth(.013,.025,w)
    bridge=bell(v+.013,.028)*bell(x,.008)*front
    lower=smooth(-.099,-.023,w)
    plane=cubic_field(v,[-.155,-SOURCE_CHIN[key],level-.018,level,-.043,-.018,.016],
                      [0.,SOURCE_CHIN[key]-chin,lip-SOURCE_MOUTH[key]+.001,lip-SOURCE_MOUTH[key],
                       -.0014 if girl else .0014,0.,0.])
    lip_fold=mouth*smooth(.009,.024,ax)
    # Inset the masseter and curve the jaw inward smoothly on each side.
    angle=bell(v+.077,.039)*smooth(-.093,-.038,w)*smooth(.017,.059,ax)
    side_nose=bell(ax-.012,.0055)*bell(v+.040,.011)*front
    dx=x*(width-1)+np.sign(x)*u*(sx-1)*orbit
    dx+=x*((bow-1)*mouth-.10*nose)-np.sign(x)*(.0021 if girl else .0011)*angle
    dy=lower*plane+orbit*((sy-1)*v+tilt*u+(.00051 if girl else .00172))
    # Shape the arc of the upper lid and the medial canthus without
    # shifting the tear duct when the blink target closes over the eye.
    dy+=orbit*(.00062*bell(u,.0074)-.00031*bell(u-.011,.004))
    dy+=.00116*lip_fold-.0015*nose
    # Narrow nasal wings but maintain a soft, connected bridge in profile.
    dz=ridge*bridge+project*nose-.0016*side_nose
    dz-=.0035*mouth+.0017*angle
    dz+=.0021*bell(v+.024,.023)*bell(u-.009,.021)*front
    dz+=.0032*bell(v+.101,.017)*bell(x,.023)*front
    # Ease the transition from the gonial angle underneath the chin.
    dz+=.002*bell(v+.094,.011)*bell(x,.032)*front
    dz-=.071*neck*(w+.062)
    # Reduce the ridge of the lower lid while retaining the true sclera
    # opening. The outer corner sweeps into the temple without a hard step.
    lid_seat=bell(u,.015)*smooth(.007,.014,w)
    lower_lid=bell(v+.007,.0047)*lid_seat
    dz-=.00104*lower_lid
    # Give the lower lid a shallow bowl. Raise the lateral canthus,
    # allowing the central lid to meet the iris without a flat cutoff.
    canthus=bell(u-.0104,.0056)*bell(v+.0046,.0044)*lid_seat
    dy+=.00168*canthus-.00074*lower_lid*bell(u,.0083)
    dy-=.00118*bell(u+.009,.004)*bell(v-.0003,.0028)*lid_seat
    dy+=.00026*bell(u+.006,.008)*bell(v-.001,.003)*lid_seat
    # Soften the angle below the ear and return some of the malar plane
    # at three-quarter view. Keep the neck and shoulder binding intact.
    dx+=np.sign(x)*bell(v+.046,.023)*smooth(.033,.064,ax)*smooth(-.085,-.032,w)*.00179
    dz+=.00215*bell(v+.054,.024)*bell(ax-.041,.017)*front
    # The neck is an open loop under the shirt. Tuck its outermost
    # trapezius points into the collar where the head can turn.
    taper=smooth(1.414,1.444,y)*(1.-smooth(1.479,1.494,y))
    collar_limit=.043 if girl else .048
    dx-=np.sign(x)*np.maximum(0.,abs(x+dx)-collar_limit)*taper*(1-smooth(.074,.097,ax))
    weight=smooth(1.365,1.423,y)
    return points+np.column_stack((dx,dy,dz))*weight[:,None]


def variants(points, key, asset):
    """Corrective face keys share the topology of the fitted neutral mesh."""
    ex, ey, ez = asset["eyes"][0]
    x, y, z = points.T
    y, z = y - ey, z - ez
    ax, s = abs(x), np.sign(x)
    mask = smooth(-.101, -.009, z) * smooth(-.163, -.111, y) * (1 - smooth(-.024, -.01, y))
    cheek = mask * bell(y + .043, .038) * smooth(.013, .047, ax)
    chin = mask * bell(y + .111, .026)
    jaw = mask * bell(y + .079, .039) * smooth(.011, .042, ax)
    nose = smooth(.016, .028, z) * bell(ax, .014) * bell(y + .032, .023)
    bow = bell(y + .067, .014) * smooth(-.007, .015, z) * bell(ax, .029)
    def move(dx, dy, dz):
        return points + np.column_stack((dx, dy, dz))
    return {
        "fullCheek": move(s*(.0088*cheek + .0041*jaw), .008*chin, .005*cheek - .0038*chin - .0017*nose),
        "jawLine": move(s*(.0118*jaw + .0061*chin*smooth(.004,.025,ax)), -.0038*chin, .0031*jaw + .0032*chin),
        "profile": move(.08*x*nose - .043*x*bow, -.0017*nose + .00072*bow, .0053*nose - .00045*bow + .0019*chin)
    }

def makeup_uv(points, key, asset):
    """Landmark registration into the two original face studies.
    Eyes and lashes are separate meshes. These UVs are only used by skin.
    """
    girl = key in FEMALE
    ex, ey, ez = asset["eyes"][0]
    lip = LANDMARKS[key][0]
    x, y, z = points.T
    cx, cy, iris, mouth, nose, lower = ((444, 383, 114, 625, 544, 765)
                                       if girl else (1333, 367, 117, 622, 541, 767))
    # Align real lip and lid seams to the painted surfaces. Project
    # outwards from the midline so each face has independent proportions.
    eye_y=ey-(.00029 if girl else .00024)
    slope=iris/ex
    X=abs(x)*slope
    lip_x=smooth(.0,.023,abs(x))
    X*=1+(.055 if girl else -.024)*bell(y-lip,.017)
    X+=abs(x)*263*bell(y-ey+.043,.012)*bell(x,.019)
    center=[ey-LANDMARKS[key][-1]-.011,lip-.013,lip,lip+.009,ey-(.043 if girl else .045),ey-.017,eye_y,ey+.016,ey+.052,ey+.098]
    Y=cubic_field(y,center,[lower+31,mouth+46,mouth,mouth-31,nose,cy+64,cy,cy-60,cy-191,cy-368])
    Y+=5.5*lip_x*bell(y-lip,.01)
    return np.clip(np.column_stack(((cx+X*np.sign(x))/1774,1-Y/887)),0.,1.)
