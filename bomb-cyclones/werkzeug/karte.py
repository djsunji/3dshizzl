# Baut karte.webp (Farbe) und karte-hoehe.webp (Rot = Wurzel aus Höhe / 4800 m, Grün = Wasser) für «Bomb Cyclones»:
# Nordatlantik von Florida bis Finnland, in winkeltreuer Azimutalprojektion um 53°N 36°W. Werkzeuge aus satellitenbild/werkzeug/karten.py.
# Farbe: NASA Blue Marble (navigationsglobus/earth.webp), Höhen: Terrain Tiles (AWS Open Data). Aufruf: python3 bomb-cyclones/werkzeug/karte.py
import os, sys, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'satellitenbild', 'werkzeug'))
import karten as K
OUT = os.path.join(HERE, '..'); D = np.pi / 180; RE = 6371.0; P0, L0 = 53 * D, -36 * D
XW, NW, N0, w, h = 4200.0, 2050.0, 0.0, 4096, 2000
X, N = np.meshgrid((np.arange(w) + 0.5) / w * 2 * XW - XW, N0 + NW - (np.arange(h) + 0.5) / h * 2 * NW)
r = np.hypot(X, N); c = 2 * np.arctan(r / 2 / RE); la = np.arcsin(np.cos(c) * np.sin(P0) + N * np.sin(c) * np.cos(P0) / r)
lo = (L0 + np.arctan2(X * np.sin(c), r * np.cos(P0) * np.cos(c) - N * np.sin(P0) * np.sin(c))) / D; la = la / D
print('Breite', la.min(), la.max(), 'Länge', lo.min(), lo.max())
lon = (lo + 180) % 360 - 180; H = K.dem(np.clip(lon, -179.9, 179.9), np.clip(la, -84, 84), 5)
B = np.asarray(Image.open(os.path.join(HERE, '..', '..', 'navigationsglobus', 'earth.webp')).convert('RGB')).astype(np.float32)
C = K.bilin(B, (lon + 180) / 360 * B.shape[1] - 0.5, (90 - la) / 180 * B.shape[0] - 0.5)
blue = np.clip((C[..., 2] - C[..., 0]) / 25, 0, 1); water = np.where(H > 1.5, 0.0, np.where(H < -12, 1.0, blue)).astype(np.float32); ice = (C.min(-1) > 170) & (la > 60)
water[ice] = 0; water[(la > 60) & (la < 80) & (lo > -52) & (lo < -28) & (C.min(-1) > 120)] = 0
# Grosse Seen: im Bild dunkel und blau, liegen aber über dem Meer
lake = (la > 41) & (la < 49.2) & (lo > -93) & (lo < -75.8) & (K.blur((C.sum(-1) < 125).astype(np.float32) * (C[..., 2] >= C[..., 0] - 2), 3) > 0.5); water[lake] = 1; water[(la < 36) & (lo > 3) & (lo < 9.5) & (H < 60) & (la < 35)] = 0
# Senken unter dem Meeresspiegel (Schotts, Qattara, Totes Meer) sind Land: Wasser ist nur, was zu einer grossen Fläche gehört
from scipy.ndimage import label
Q, m = label(water > 0.5); g = np.bincount(Q.ravel()); g[0] = 0; water[(Q > 0) & (g[Q] < 1500) & ~lake] = 0; dry = (water < 0.5) & (blue < 0.45) & (C.sum(-1) > 90)
def spread(m):
    acc = np.zeros_like(C); ws = np.zeros(C.shape[:2], np.float32)
    for q in (4, 14, 40, 110):
        k = K.blur(m.astype(np.float32), q); f = np.where(ws < 0.2, 1.0, 0.0) * np.clip(k * 4, 0, 1)
        for i in range(3): acc[..., i] += f * K.blur((C[..., i] * m).astype(np.float32), q) / np.maximum(k, 1e-3)
        ws += f
    return acc / np.maximum(ws, 1e-3)[..., None]
lm = dry.astype(np.float32); sm = ((water > 0.5) & (blue > 0.8)).astype(np.float32)
land = np.where(lm[..., None] > 0, C, spread(lm)); sea = np.where(sm[..., None] > 0, C, spread(sm))
sea = np.stack([K.blur(sea[..., i].astype(np.float32), 18) for i in range(3)], -1)
s = np.clip(K.shade(H, 2 * XW / w), 0.55, 1.4)[..., None]; col = (land * 1.2 + 10) * s; wa = K.blur(water, 1)[..., None]
def save(a, name, q): p = os.path.join(OUT, name); Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(p, quality=q, method=4); print(name, a.shape, os.path.getsize(p) // 1024, 'KB')
save(col * (1 - wa) + (sea * 0.8 + np.array([10, 30, 52])) * wa, 'karte.webp', 82); save(K.hoch(K.blur(np.maximum(H, 0).astype(np.float32), 2), water)[::2, ::2], 'karte-hoehe.webp', 88)
