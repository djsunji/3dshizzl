# Baut die Karten des Modells «Satellite & Radar Images»: europa.webp (Farbe), europa-hoehe.webp (Höhe, Wasser), albis.webp
# (Luftbild) und albis-hoehe.webp. Höhen: Terrain Tiles (AWS Open Data), Farbe: NASA Blue Marble (navigationsglobus/earth.webp),
# mit Schummerung und Küsten aus den Höhen geschärft; Luftbild: SWISSIMAGE mit Umgebung, © swisstopo.
# Aufruf: python3 satellitenbild/werkzeug/karten.py   (Zwischenspeicher in /tmp/dem und /tmp/air)
import urllib.request, concurrent.futures as cf, os, numpy as np
from PIL import Image
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RE = 6371.0; D = np.pi / 180
LON0, LAT0, P1, P2 = 7.0, 48.0, 40 * D, 56 * D          # Lambert, wie in src/js/05-rechnen.js
tq = lambda p: np.tan(np.pi / 4 + p / 2)
NN = np.log(np.cos(P1) / np.cos(P2)) / np.log(tq(P2) / tq(P1)); FF = np.cos(P1) * tq(P1) ** NN / NN; R0 = RE * FF / tq(LAT0 * D) ** NN
def unproj(x, n):
    dy = R0 - n; r = np.hypot(x, dy); a = np.arctan2(x, dy)
    return LON0 + a / NN / D, (2 * np.arctan((RE * FF / r) ** (1 / NN)) - np.pi / 2) / D
def get(u, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if not (os.path.exists(p) and os.path.getsize(p) > 0):
        for k in range(4):
            try: open(p, 'wb').write(urllib.request.urlopen(u, timeout=40).read()); break
            except Exception: pass
    return np.asarray(Image.open(p).convert('RGB'))
def tiles(url, tmp, lo, la, zoom, conv, ch):
    n = 256 * 2 ** zoom; px = (lo + 180) / 360 * n - 0.5; py = (1 - np.arcsinh(np.tan(la * D)) / np.pi) / 2 * n - 0.5
    c0, c1, r0, r1 = int(px.min() // 256), int(px.max() // 256) + 1, int(py.min() // 256), int(py.max() // 256) + 1
    big = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256, ch), np.float32); jobs = [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]
    with cf.ThreadPoolExecutor(6) as ex:
        for (c, r), a in zip(jobs, ex.map(lambda j: get(url % (zoom, j[0], j[1]), tmp % (zoom, j[0], j[1])), jobs)):
            big[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = conv(a.astype(np.float32))
    return bilin(big, px - c0 * 256, py - r0 * 256)
def bilin(B, u, v):
    i, j = np.clip(np.floor(u).astype(int), 0, B.shape[1] - 2), np.clip(np.floor(v).astype(int), 0, B.shape[0] - 2); a, b = (u - i)[..., None], (v - j)[..., None]
    return (B[j, i] * (1 - a) + B[j, i + 1] * a) * (1 - b) + (B[j + 1, i] * (1 - a) + B[j + 1, i + 1] * a) * b
def dem(lo, la, z): return tiles('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png', '/tmp/dem/%d_%d_%d.png', lo, la, z, lambda a: a[:, :, :1] * 256 + a[:, :, 1:2] + a[:, :, 2:] / 256 - 32768, 1)[..., 0]
def air(lo, la, z): return tiles('https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/%d/%d/%d.jpeg', '/tmp/air/w%d_%d_%d.jpg', lo, la, z, lambda a: a, 3)
def blur(a, r):                                          # zweimal Kastenmittel in beide Richtungen
    for _ in range(2):
        for ax in (0, 1):
            p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], 'edge').cumsum(ax, np.float64); n = a.shape[ax]
            a = ((np.take(p, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(p, range(n), ax)) / (2 * r + 1)).astype(np.float32)
    return a
def shade(H, km):                                        # Licht aus Nordwest, wie auf Landkarten
    gy, gx = np.gradient(H / 1000, km); k = 6.0; nx, ny, nz = -gx * k, -gy * k, np.ones_like(H); L = np.sqrt(nx * nx + ny * ny + 1)
    return (nx * -0.5 + ny * -0.5 + nz * 0.707) / L / 0.707
def save(a, name, q, **o): p = os.path.join(HERE, name); Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(p, quality=q, method=6, **o); print(name, a.shape, os.path.getsize(p) // 1024, 'KB')
def hoch(H, W):                                          # Rot = Wurzel aus Höhe / 4800 m, Grün = Wasser
    h = np.clip(H, 0, 4800) / 4800; return np.stack([np.sqrt(h) * 255, W * 255, np.zeros_like(h)], 2)
if __name__ == '__main__':
    XW, NW, w, h = 1000.0, 800.0, 2048, 1638
    X, N = np.meshgrid((np.arange(w) + 0.5) / w * 2 * XW - XW, NW - (np.arange(h) + 0.5) / h * 2 * NW)
    lo, la = unproj(X, N); H = dem(lo, la, 6)
    B = np.asarray(Image.open(os.path.join(HERE, '..', 'navigationsglobus', 'earth.webp')).convert('RGB')).astype(np.float32)
    C = bilin(B, (lo + 180) / 360 * B.shape[1] - 0.5, (90 - la) / 180 * B.shape[0] - 0.5)
    blue = np.clip((C[..., 2] - C[..., 0]) / 25, 0, 1); water = np.where(H > 2, 0.0, np.where(H < -12, 1.0, blue)).astype(np.float32)
    # Farbe des Landes und des Meeres getrennt weiten, damit die Küste scharf bleibt
    def spread(m):
        acc = np.zeros_like(C); ws = np.zeros(C.shape[:2], np.float32)
        for r in (2, 8, 24, 60):
            k = blur(m.astype(np.float32), r); f = np.where(ws < 0.2, 1.0, 0.0) * np.clip(k * 4, 0, 1)
            for c in range(3): acc[..., c] += f * blur((C[..., c] * m).astype(np.float32), r) / np.maximum(k, 1e-3)
            ws += f
        return acc / np.maximum(ws, 1e-3)[..., None]
    lm = ((water < 0.5) & (blue < 0.35)).astype(np.float32); sm = ((water > 0.5) & (blue > 0.8)).astype(np.float32)
    land = np.where(lm[..., None] > 0, C, spread(lm)); sea = np.where(sm[..., None] > 0, C, spread(sm))
    s = np.clip(shade(H, 2 * XW / w), 0.45, 1.5)[..., None]; rng = np.random.default_rng(5)
    nz = sum(np.asarray(Image.fromarray(rng.random((h // k, w // k)).astype(np.float32)).resize((w, h), Image.BICUBIC)) * a for k, a in ((3, .4), (9, .35), (30, .25)))[..., None] - 0.5
    col = land * 1.15 * s * (1 + 0.22 * nz); wa = blur(water, 1)[..., None]
    save(col * (1 - wa) + sea * wa, 'europa.webp', 80); save(hoch(H, water)[::2, ::2], 'europa-hoehe.webp', 88)
    # Umgebung des Radars Albis: 240 × 240 km, x = Ost, z = Süd
    a = 1024; q = (np.arange(a) + 0.5) / a * 240 - 120; X, Z = np.meshgrid(q, q); la = 47.2843 - Z / 111.2; lo = 8.5120 + X / (111.32 * np.cos(la * D))
    H = dem(lo, la, 9); save(air(lo, la, 9), 'albis.webp', 78); g = hoch(H, np.zeros_like(H)); save(g, 'albis-hoehe.webp', 90)
