"""An editable falloff pose for the open MPFB hands, in wrist space."""
import numpy as np
from mesh_source import FEMALE, smooth

def relaxed_hands(neutral, key, cast, skin):
    """Build a relative key without changing grip pivots or rig lengths.

    +x is the back of either hand, h extends down the palm, +z points
    toward the thumb. Axes and distances use the same units for both rigs.
    """
    result = neutral.copy()
    ratio = .901 if key in FEMALE else 1.
    for index, side in ((6, 1), (12, -1)):
        ids = np.flatnonzero(skin[0][:, 0] == index)
        pivot = cast['joints'][index]
        axes = np.array([side, -1., 1.]) / ratio
        x, h, z = ((neutral[ids] - pivot) * axes).T

        # Adduction brings the thumb alongside the palm. Keep the web
        # between the thumb and index intact as the tip comes inward.
        thumb = smooth(.025, .051, z) * smooth(.01, .035, -x) * smooth(.032, .066, h)
        thumb *= 1. - smooth(.107, .121, h)
        along = h - .037
        across = z - .033
        angle = .371 * thumb
        down = np.cos(angle)*along + np.sin(angle)*across - along
        spread = np.cos(angle)*across - np.sin(angle)*along - across

        # The little and ring fingers turn in sooner than the index.
        # Bend each phalanx by rotating around the two knuckle creases.
        # The free hand keeps more extension than the paddle grip.
        short = smooth(.003, -.047, z)
        u, v = x.copy(), h.copy()
        for reach, offset, curl in ((.107-.014*short, -.012, .047+.102*short),
                                     (.154-.029*short, -.027, .215+.125*short)):
            a = curl*smooth(reach-.012, reach+.016, h)*(1.-thumb)
            dx, dh = u-offset, v-reach
            u = offset + np.cos(a)*dx - np.sin(a)*dh
            v = reach + np.sin(a)*dx + np.cos(a)*dh
        fan = smooth(.079, .178, h)*(1.-thumb)
        u += thumb*.013*smooth(.047, .108, h) + .012*fan
        z = z + spread - (z+.008)*(.313*fan+.046*smooth(.04,.097,h))
        h = v + down - .008*fan
        result[ids] = np.column_stack((u,h,z)) / axes + pivot
    return result


def arm_contours(points,key,cast,skin):
    """Redistribute forearm volume along each existing shoulder/wrist axis."""
    out=points.copy()
    girl=key in FEMALE
    for arm in (4,10):
        ids=np.flatnonzero(np.isin(skin[0][:,0],(arm,arm+1)))
        x,y,z=points[ids].T
        a,b,c=np.array(cast['joints'][arm:arm+3])
        # The extensor mass originates above the elbow, then tapers to
        # two visible tendons. Leave the hand and sleeve anchors intact.
        t=(y-c[1])/(b[1]-c[1])
        w=smooth(.0,.22,t)*(1-smooth(.265,.635,y-b[1]))*(1-smooth(1.196,1.264,y))
        flex=(.12 if girl else .187)*np.exp(-((t-.75)/.505)**2)
        biceps=(.116 if girl else .201)*smooth(1.04,1.313,t)
        gain=w*(.038+flex+biceps)
        out[ids,0]+=(x-b[0])*gain
        out[ids,2]+=(z-b[2]-.003)*gain*.706+.0025*smooth(1.1,1.38,t)*w
    return out
