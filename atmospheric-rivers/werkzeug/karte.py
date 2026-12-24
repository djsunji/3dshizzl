# Baut die beiden Karten (karte-<region>.webp Farbe, hoehe-<region>.webp: Rot = Wurzel aus Höhe / 4800 m, Grün = Wasser) und die vier Geländeblöcke
# (block-<fall>.webp Farbe, block-<fall>.png: Rot und Grün = Höhe in 0,5 m, Blau = Wasser) für «Atmospheric Rivers».
# Karten in winkeltreuer Azimutalprojektion wie in wetter.py; Blöcke 360 × 180 km, längs der Anströmung gedreht. Werkzeuge aus satellitenbild/werkzeug/karten.py.
# Farbe: NASA Blue Marble (navigationsglobus/earth.webp), Höhen: Terrain Tiles (AWS Open Data). Aufruf: python3 atmospheric-rivers/werkzeug/karte.py [pac atl cal bc des vaia]
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import label, gaussian_filter
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'satellitenbild', 'werkzeug'))
import karten as K
OUT = os.path.join(HERE, '..'); D = np.pi / 180; RE = 6371.0
REG = {'pac': (40.0, -143.0), 'atl': (43.0, -28.0)}
# Block: Mitte (Breite, Länge), Richtung der Strömung (° wohin, von links nach rechts im Block)
BLK = {'cal': (38.95, -121.85, 45), 'bc': (49.15, -122.45, 52), 'des': (54.45, -3.05, 55), 'vaia': (46.5, 12.4, 352)}
def geo(X, N, P0, L0):
    P0, L0 = P0 * D, L0 * D; r = np.hypot(X, N) + 1e-9; c = 2 * np.arctan(r / 2 / RE); la = np.arcsin(np.cos(c) * np.sin(P0) + N * np.sin(c) * np.cos(P0) / r)
    return (((L0 + np.arctan2(X * np.sin(c), r * np.cos(P0) * np.cos(c) - N * np.sin(P0) * np.sin(c))) / D) + 180) % 360 - 180, la / D
B = np.asarray(Image.open(os.path.join(HERE, '..', '..', 'navigationsglobus', 'earth.webp')).convert('RGB')).astype(np.float32)
def color(lon, la): return K.bilin(B, (lon + 180) / 360 * B.shape[1] - 0.5, (90 - la) / 180 * B.shape[0] - 0.5)
_get = K.get
def wrap(u, p):                                                                # Kacheln über die Datumsgrenze hinweg
    a = u.split('/'); z = int(a[-3]); a[-2] = str(int(a[-2]) % 2 ** z); return _get('/'.join(a), '/tmp/dem/%s_%s_%s.png' % (a[-3], a[-2], a[-1][:-4]))
K.get = wrap
def spread(C, m, Q):                                                           # Farbe von Land oder Meer über die Küste hinaus ausbreiten
    acc = np.zeros_like(C); ws = np.zeros(C.shape[:2], np.float32)
    for q in Q:
        k = K.blur(m.astype(np.float32), q); f = np.where(ws < 0.2, 1.0, 0.0) * np.clip(k * 4, 0, 1)
        for i in range(3): acc[..., i] += f * K.blur((C[..., i] * m).astype(np.float32), q) / np.maximum(k, 1e-3)
        ws += f
    return acc / np.maximum(ws, 1e-3)[..., None]
def save(a, name, q): p = os.path.join(OUT, name); Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(p, quality=q, method=4); print(name, a.shape, os.path.getsize(p) // 1024, 'KB')
def water(H, C, la, small):
    blue = np.clip((C[..., 2] - C[..., 0]) / 25, 0, 1); w = np.where(H > 1.5, 0.0, np.where(H < -12, 1.0, blue)).astype(np.float32); w[(C.min(-1) > 170) & (la > 60) & (H > -5)] = 0
    Q, m = label(w > 0.5); g = np.bincount(Q.ravel()); g[0] = 0; w[(Q > 0) & (g[Q] < small)] = 0; return w, blue
def karte(r):
    XW, NW, w, h = 4000.0, 2375.0, 4096, 2432; X, N = np.meshgrid((np.arange(w) + 0.5) / w * 2 * XW - XW, NW - (np.arange(h) + 0.5) / h * 2 * NW); lon, la = geo(X, N, *REG[r])
    L0 = REG[r][1]; H = K.dem(L0 + (lon - L0 + 180) % 360 - 180, np.clip(la, -84, 84), 5); C = color(lon, la); wa, blue = water(H, C, la, 4000); dry = (wa < 0.5) & (blue < 0.45) & (C.sum(-1) > 90)
    lm = dry.astype(np.float32); sm = ((wa > 0.5) & (blue > 0.8)).astype(np.float32); land = np.where(lm[..., None] > 0, C, spread(C, lm, (3, 10, 30, 90))); sea = np.where(sm[..., None] > 0, C, spread(C, sm, (3, 10, 30, 90))); sea = np.stack([K.blur(sea[..., i].astype(np.float32), 10) for i in range(3)], -1) * .4 + np.array([15, 50, 92], np.float32) * .6
    s = np.clip(K.shade(H, 2 * XW / w), 0.55, 1.4)[..., None]; k = K.blur(wa, 1)[..., None]; save(land * 1.12 * s * (1 - k) + sea * k, f'karte-{r}.webp', 80); save(K.hoch(K.blur(np.maximum(H, 0).astype(np.float32), 2), wa)[::2, ::2], f'hoehe-{r}.webp', 88)
def block(k):
    P0, L0, a = BLK[k]; a *= D; w, h = 1440, 720; s, t = np.meshgrid((np.arange(w) + 0.5) / w * 360 - 180, 90 - (np.arange(h) + 0.5) / h * 180)   # s mit der Strömung, t nach links davon
    X, N = s * np.sin(a) - t * np.cos(a), s * np.cos(a) + t * np.sin(a); lon, la = geo(X, N, P0, L0); H = K.dem(lon, la, 9).astype(np.float32); C = color(lon, la); wa, blue = water(H, C, la, 500)
    Q, m = label(H < 0.5); g = np.bincount(Q.ravel()); g[0] = 0; wa = ((Q > 0) & (g[Q] > 500)).astype(np.float32); Hs = np.where(wa > .5, 0, np.maximum(H, 0))   # Meer und grosse Buchten
    if k == 'cal': wa[(la > 37.85) & (lon > -121.95)] = 0                      # das Delta liegt unter dem Meeresspiegel, ist aber Land
    if k == 'vaia': wa[np.where(la > 45.2, lon < 12.1, lon < 12.27 + 0.21 * np.exp(-((la - 44.95) / 0.13) ** 2))] = 0      # Polder an der Pomündung
    # Farbe: Ton der Umgebung aus Blue Marble, Einzelheiten aus Höhe und Hang
    lm = ((blue < 0.5) & (C.sum(-1) > 90) & (C.min(-1) < 150)).astype(np.float32); T = spread(C, lm, (8, 24, 70, 180)); T = np.stack([gaussian_filter(T[..., i], 5) for i in range(3)], -1)
    gy, gx = np.gradient(gaussian_filter(Hs, 1.0), 250.0); st = np.clip(np.hypot(gx, gy) / 0.55, 0, 1)[..., None]; hh = np.clip(Hs / 3000, 0, 1)[..., None]; tree = {'cal': 1900, 'bc': 1700, 'des': 420, 'vaia': 1850}[k]
    base = T * 1.15 + 14; forest = np.array([58, 80, 48], np.float32); meadow = np.array([126, 138, 88], np.float32); rock = np.array([134, 126, 116], np.float32); up = np.clip((Hs[..., None] - tree) / 350, 0, 1)
    c = base * .55 + (meadow * (1 - st) + forest * st) * .45; m2 = np.clip(Hs[..., None] / 250, 0, 1) * (0.45 + .4 * st); c = c * (1 - m2) + (forest if k != 'des' else meadow * .85) * m2; c = c * (1 - up) + (rock if k != 'des' else np.array([128, 118, 82], np.float32)) * up
    l = np.clip(1 + (-gx * .7 + gy * .7) * 1.1, .5, 1.5)[..., None]; c = c * l; sea = np.array([34, 74, 110], np.float32) * np.ones_like(c); kk = gaussian_filter(wa, .7)[..., None]; save(c * (1 - kk) + sea * kk, f'block-{k}.webp', 82)
    q = np.round(gaussian_filter(Hs, .7) * 2).astype(int)[::2, ::2]; im = np.stack([q >> 8, q & 255, (wa * 255).astype(int)[::2, ::2]], -1).astype(np.uint8); p = os.path.join(OUT, f'block-{k}.png'); Image.fromarray(im).save(p); print(k, 'höchster', Hs.max(), im.shape, os.path.getsize(p) // 1024, 'KB')
for a in sys.argv[1:] or [*REG, *BLK]: (karte if a in REG else block)(a)
