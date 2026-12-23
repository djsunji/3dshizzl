# Baut karte.webp (Farbe) und karte-hoehe.webp (Rot = Wurzel aus Höhe / 4800 m, Grün = Wasser) für «Blocking Highs & Cut-off Lows»:
# Neufundland bis Ural, Spitzbergen bis Sahara, in winkeltreuer Azimutalprojektion um 54°N 3°E. Werkzeuge aus satellitenbild/werkzeug/karten.py.
# Farbe: NASA Blue Marble (navigationsglobus/earth.webp), Höhen: Terrain Tiles (AWS Open Data). Aufruf: python3 blocking/werkzeug/karte.py
import os, sys, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'satellitenbild', 'werkzeug'))
import karten as K
OUT = os.path.join(HERE, '..'); D = np.pi / 180; RE = 6371.0; P0, L0 = 54 * D, 3 * D
XW, NW, N0, w, h = 3600.0, 2880.0, 0.0, 2048, 1638
X, N = np.meshgrid((np.arange(w) + 0.5) / w * 2 * XW - XW, N0 + NW - (np.arange(h) + 0.5) / h * 2 * NW)
r = np.hypot(X, N); c = 2 * np.arctan(r / 2 / RE); la = np.arcsin(np.cos(c) * np.sin(P0) + N * np.sin(c) * np.cos(P0) / r)
lo = (L0 + np.arctan2(X * np.sin(c), r * np.cos(P0) * np.cos(c) - N * np.sin(P0) * np.sin(c))) / D; la = la / D
print('Breite', la.min(), la.max(), 'Länge', lo.min(), lo.max())
lon = (lo + 180) % 360 - 180; H = K.dem(np.clip(lon, -179.9, 179.9), np.clip(la, -84, 84), 4)
B = np.asarray(Image.open(os.path.join(HERE, '..', '..', 'navigationsglobus', 'earth.webp')).convert('RGB')).astype(np.float32)
C = K.bilin(B, (lon + 180) / 360 * B.shape[1] - 0.5, (90 - la) / 180 * B.shape[0] - 0.5)
blue = np.clip((C[..., 2] - C[..., 0]) / 25, 0, 1); water = np.where(H > 6, 0.0, np.where(H < -12, 1.0, blue)).astype(np.float32); ice = (C.min(-1) > 170) & (la > 60)
water[ice & (H > -5)] = 0
def spread(m):
    acc = np.zeros_like(C); ws = np.zeros(C.shape[:2], np.float32)
    for q in (2, 8, 24, 60):
        k = K.blur(m.astype(np.float32), q); f = np.where(ws < 0.2, 1.0, 0.0) * np.clip(k * 4, 0, 1)
        for i in range(3): acc[..., i] += f * K.blur((C[..., i] * m).astype(np.float32), q) / np.maximum(k, 1e-3)
        ws += f
    return acc / np.maximum(ws, 1e-3)[..., None]
lm = ((water < 0.5) & (blue < 0.45)).astype(np.float32); sm = ((water > 0.5) & (blue > 0.8)).astype(np.float32)
land = np.where(lm[..., None] > 0, C, spread(lm)); sea = np.where(sm[..., None] > 0, C, spread(sm))
s = np.clip(K.shade(H, 2 * XW / w), 0.55, 1.4)[..., None]; col = land * 1.12 * s; wa = K.blur(water, 1)[..., None]
def save(a, name, q): p = os.path.join(OUT, name); Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(p, quality=q, method=4); print(name, a.shape, os.path.getsize(p) // 1024, 'KB')
save(col * (1 - wa) + sea * wa, 'karte.webp', 82); save(K.hoch(K.blur(np.maximum(H, 0).astype(np.float32), 2), water)[::2, ::2], 'karte-hoehe.webp', 88)
