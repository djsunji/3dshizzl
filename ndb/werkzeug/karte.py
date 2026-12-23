# Baut die Karte der Region im Modell «NDB & ADF from the Inside»: src/karte/region.webp (Farbe mit Schummerung) und
# src/karte/region-hoehe.webp (Rot = Wurzel aus Höhe / 3400 m, Grün = Wasser). Echte Küste der Landes in Südwestfrankreich, Mitte = NDB PIN.
# Höhen: Terrain Tiles (AWS Open Data), Farbe: NASA Blue Marble (navigationsglobus/earth.webp). Werkzeuge aus satellitenbild/werkzeug/karten.py.
# Aufruf: python3 ndb/werkzeug/karte.py
import os, sys, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'satellitenbild', 'werkzeug'))
import karten as K
LAT, LON, HALF, N = 44.25, -0.926, 330.0, 1400               # Mitte, halbe Kantenlänge (km), Punkte
D = np.pi / 180; e = (np.arange(N) + 0.5) / N * 2 * HALF - HALF; X, Y = np.meshgrid(e, -e)
c = np.hypot(X, Y) / 6371.0; az = np.arctan2(X, Y)          # abstandstreue Azimutalprojektion
la = np.arcsin(np.sin(LAT * D) * np.cos(c) + np.cos(LAT * D) * np.sin(c) * np.cos(az)); lo = LON + np.arctan2(np.sin(az) * np.sin(c) * np.cos(LAT * D), np.cos(c) - np.sin(LAT * D) * np.sin(la)) / D; la = la / D
H = K.dem(lo, la, 8); B = np.asarray(Image.open(os.path.join(HERE, '..', '..', 'navigationsglobus', 'earth.webp')).convert('RGB')).astype(np.float32)
C = K.bilin(B, (lo + 180) / 360 * B.shape[1] - 0.5, (90 - la) / 180 * B.shape[0] - 0.5)
water = (H < 0.5).astype(np.float32)
def spread(m, r=(3, 10, 30, 80)):                           # Farbe von Land und Meer getrennt weiten, damit die Küste scharf bleibt
    acc = np.zeros_like(C); ws = np.zeros(C.shape[:2], np.float32)
    for q in r:
        k = K.blur(m.astype(np.float32), q); f = np.where(ws < 0.2, 1.0, 0.0) * np.clip(k * 4, 0, 1)
        for i in range(3): acc[..., i] += f * K.blur((C[..., i] * m).astype(np.float32), q) / np.maximum(k, 1e-3)
        ws += f
    return acc / np.maximum(ws, 1e-3)[..., None]
land = spread((water < 0.5) & (K.blur(water, 6) < 0.05)); L = np.clip(K.shade(H, 2 * HALF / N), 0.45, 1.6)[..., None]
dd = K.blur(np.clip(-H / 220, 0, 1).astype(np.float32), 14); depth = np.clip(dd, 0, 1)[..., None]; sea = np.array([58, 122, 158]) * (1 - depth) + np.array([22, 62, 104]) * depth
snow = np.clip((H - 2300) / 500, 0, 1)[..., None]; land = np.clip(land, 0, 255) ** 0.72 * 255 ** 0.28 * 0.92; land = land * (1 - snow) + 235 * snow
w = np.clip(K.blur(water, 1) * 2 - 0.5, 0, 1)[..., None]; out = land * L * (1 - w) + sea * w
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(os.path.join(HERE, '..', 'src', 'karte', 'region.webp'), quality=80, method=6)
h = np.clip(H, 0, 3400) / 3400; im = np.stack([np.sqrt(h) * 255, water * 255, np.zeros_like(h)], 2)
Image.fromarray(im.astype(np.uint8)).resize((512, 512), Image.LANCZOS).save(os.path.join(HERE, '..', 'src', 'karte', 'region-hoehe.webp'), quality=90, method=6)
# Grobe Landkarte für den Rechenkern (js/04-karte.js): 6 km je Feld, 1 = Land, je Zeile als Hexzahl
M = 110; k = N / M; g = [''.join('0' if water[int((j + .5) * k), int((i + .5) * k)] > .5 else '1' for i in range(M)) for j in range(M)]
hx = [('%028x' % int(r + '00', 2)) for r in g]
open(os.path.join(HERE, '..', 'src', 'js', '04-karte.js'), 'w').write('// Land und Meer um das NDB PIN, erzeugt von werkzeug/karte.py: 110 × 110 Felder zu 6 km, Zeilen von Norden, Bit 1 = Land.\nconst LANDK = { n: 110, half: 330, rows: ' + repr(hx).replace(' ', '') + ' };\n')
px = lambda km: int((km + HALF) / (2 * HALF) * N)
print([[y, round(float(e[np.max(np.nonzero(water[px(-y), :px(0)] > 0.5))]), 1)] for y in range(-90, 211, 10)])
