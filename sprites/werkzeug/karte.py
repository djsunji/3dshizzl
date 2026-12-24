# Baut karte.webp (Land und Meer mit Schummerung) und lichter.webp (Lichter der Orte bei Nacht) für «Sprites & Blue Jets»:
# 3000 km im Quadrat um die Mitte des Gewitters (45,1°N 10,0°E), abstandstreue Azimutalprojektion, Norden oben.
# Farbe: NASA Blue Marble (navigationsglobus/earth.webp), Höhen: Terrain Tiles (AWS Open Data), Orte: GeoNames (CC BY 4.0) aus dem npm-Paket all-the-cities.
# Aufruf: python3 sprites/werkzeug/karte.py staedte.json   (Liste [Länge, Breite, Einwohner])
import json, os, sys, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', 'satellitenbild', 'werkzeug'))
import karten as K
OUT = os.path.join(HERE, '..'); D = np.pi / 180; RE = 6371.0; P0, L0, HW, n = 45.1 * D, 10.0 * D, 1500.0, 1792
X, N = np.meshgrid((np.arange(n) + 0.5) / n * 2 * HW - HW, HW - (np.arange(n) + 0.5) / n * 2 * HW)
r = np.maximum(np.hypot(X, N), 1e-6); c = r / RE; la = np.arcsin(np.cos(c) * np.sin(P0) + N * np.sin(c) * np.cos(P0) / r); lo = (L0 + np.arctan2(X * np.sin(c), r * np.cos(P0) * np.cos(c) - N * np.sin(P0) * np.sin(c))) / D; la = la / D
H = K.dem(lo, la, 5); B = np.asarray(Image.open(os.path.join(HERE, '..', '..', 'navigationsglobus', 'earth.webp')).convert('RGB')).astype(np.float32)
C = K.bilin(B, (lo + 180) / 360 * B.shape[1] - 0.5, (90 - la) / 180 * B.shape[0] - 0.5); blue = np.clip((C[..., 2] - C[..., 0]) / 25, 0, 1); water = np.where(H > 4, 0.0, np.where(H < -12, 1.0, blue)).astype(np.float32)
def spread(m):
    acc = np.zeros_like(C); ws = np.zeros(C.shape[:2], np.float32)
    for q in (2, 8, 24, 60):
        k = K.blur(m.astype(np.float32), q); f = np.where(ws < 0.2, 1.0, 0.0) * np.clip(k * 4, 0, 1)
        for i in range(3): acc[..., i] += f * K.blur((C[..., i] * m).astype(np.float32), q) / np.maximum(k, 1e-3)
        ws += f
    return acc / np.maximum(ws, 1e-3)[..., None]
land = np.where(((water < 0.5) & (blue < 0.45))[..., None], C, spread((water < 0.5) & (blue < 0.45))); s = np.clip(K.shade(H, 2 * HW / n), 0.5, 1.5)[..., None]; wa = K.blur(water, 1)[..., None]
def save(a, name, q): p = os.path.join(OUT, name); Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(p, quality=q, method=6); print(name, a.shape, os.path.getsize(p) // 1024, 'KB')
save(land * 1.12 * s * (1 - wa) + np.array([10, 28, 60], np.float32) * wa, 'karte.webp', 78)
# Lichter: jeder Ort ein Fleck, Fläche und Helligkeit nach der Zahl der Einwohner; grosse Städte fransen aus
m = 2560; L = np.zeros((m, m), np.float32); rg = np.random.default_rng(5); O = np.array(json.load(open(sys.argv[1])), np.float64); a, b, p = O[:, 0] * D, O[:, 1] * D, O[:, 2]
cc = np.arccos(np.clip(np.sin(P0) * np.sin(b) + np.cos(P0) * np.cos(b) * np.cos(a - L0), -1, 1)); k = np.where(cc > 1e-6, cc / np.sin(np.maximum(cc, 1e-6)), 1) * RE; x = k * np.cos(b) * np.sin(a - L0); y = k * (np.cos(P0) * np.sin(b) - np.sin(P0) * np.cos(b) * np.cos(a - L0))
x += rg.normal(0, 0.3, x.size); y += rg.normal(0, 0.3, y.size)
for xi, yi, pi in zip(x, y, p):
    if abs(xi) > HW - 30 or abs(yi) > HW - 30: continue
    q = max(1, int(pi / 9000)); R = 0.011 * pi ** 0.5; q = min(q, 420); w = 60 * (max(pi, 400) / 9000 / q) ** 0.55
    d = np.abs(rg.normal(0, 1, q)) * R * 0.75; t = rg.uniform(0, 6.283, q) if pi < 60000 else rg.choice(rg.uniform(0, 6.283, 7), q) + rg.normal(0, 0.35, q)
    u = (xi + d * np.cos(t) + HW) / (2 * HW) * m - 0.5; v = (HW - yi - d * np.sin(t)) / (2 * HW) * m - 0.5; i, j = np.floor(u).astype(int), np.floor(v).astype(int); f, g = u - i, v - j
    for di, dj, ww in ((0, 0, (1 - f) * (1 - g)), (1, 0, f * (1 - g)), (0, 1, (1 - f) * g), (1, 1, f * g)): np.add.at(L, (j + dj, i + di), w * ww)
L = L + K.blur(L, 2) * 0.5 + K.blur(L, 9) * 0.25; save(255 * (1 - np.exp(-L / 105)), 'lichter.webp', 72)
