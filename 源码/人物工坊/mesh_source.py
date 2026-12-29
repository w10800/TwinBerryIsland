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

# lip seam height, forward plane, eye width, eye height, canthal tilt,
# lower face taper. Pivots intentionally follow the original skinning.
LANDMARKS = {
    "red":    (1.5469, .1215, 1.207, 1.293, .038, 1),
    "guide":  (1.5451, .1217, 1.166, 1.229, .015, .74),
    "host":   (1.5479, .1220, 1.182, 1.202, .055, .83),
    "blue":   (1.5373, .1495, 1.164, 1.279, .029, .9),
    "ranger": (1.5404, .1476, 1.141, 1.161, .032, .57),
    "coach":  (1.5512, .1426, 1.105, 1.141, .043, .65)
}

def form(points, key, asset):
    """Plane masks based on anatomical landmarks, kept off the UV seam."""
    x, y, z = points.T
    lip, _, sx, sy, tilt, power = LANDMARKS[key]
    girl = key in FEMALE
    ex, ey, ez = asset["eyes"][0]
    ax, sign = abs(x), np.sign(x)
    u, v, w = ax - ex, y - ey, z - ez
    front = smooth(-.041, .008, w)
    eye = smooth(-.009, .005, w) * (1 - smooth(.013, .027, abs(u))) * (1 - smooth(.006, .024, abs(v)))
    mouth = bell(y - lip, .018) * bell(ax, .033) * front
    nose = bell(v + .035, .016) * bell(ax, .019) * smooth(.013, .024, w)
    bridge = bell(v + .012, .027) * bell(ax, .008) * front
    jaw = bell(v + .078, .05) * smooth(.014, .05, ax) * smooth(-.156, -.053, w)
    chin = bell(v + .104, .023) * smooth(-.031, .012, w)
    neck = smooth(1.368, 1.474, y) * (1 - smooth(1.485, 1.54, y)) * smooth(-.208, -.127, w)
    near = smooth(1.363, 1.408, y)
    # Increase definition at the orbital rim and break the straight nasal
    # profile. The lip seam and the lower jaw keep independent controls.
    dx = eye * sign * u * (sx - 1) - power * (
        x * ((.153 if girl else .107) * mouth + .178 * nose + .093 * neck) +
        sign * (.0048 if girl else .0022) * jaw)
    dy = eye * ((sy - 1) * v + tilt * u + (.00036 if girl else .0015))
    dy -= power * ((y - lip) * .097 * mouth + (.0005 if girl else -.0034) * chin)
    dy += .00134 * mouth * smooth(.013, .025, ax)
    dz = power * (.0037 * bridge - .001 * nose - .0027 * mouth + .0021 * chin) - .0017 * jaw
    dz += .0015 * bell(u, .021) * bell(v + .027, .017) * front
    return points + np.column_stack((dx, dy, dz)) * near[:, None]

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
    eye_y = ey + (.00036 if girl else .0015)
    # Piecewise alignment keeps the two inner canthi, nostrils and
    # vermilion on their real landmarks after fitting different casts.
    center = np.array([eye_y-.114 if girl else eye_y-.117, lip-.016, lip,
                       lip+.009, eye_y-(.042 if girl else .046), eye_y-.016,
                       eye_y, eye_y+.0165, eye_y+.055, eye_y+.103])
    Y = np.interp(y, center, [lower+24, mouth+59, mouth, mouth-29, nose,
                              cy+59, cy, cy-62, cy-191, cy-370])
    X = abs(x) * (iris / ex)
    X += (abs(x)*(.049 if girl else -.04)*3600) * bell(y-lip,.018)
    X += abs(x)*280*bell(y-ey+.04,.015)*bell(x,.018)
    return np.clip(np.column_stack(((cx+X*np.sign(x))/1774, 1.-Y/887)), 0., 1.)
