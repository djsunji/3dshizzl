# Holt Höhen (Terrain Tiles, AWS Open Data) und Luftbilder (SWISSIMAGE, © swisstopo) rund um die Orbe-Ebene (Yverdon) und schreibt
# orbe-data.js (Höhenraster, Wald grob) und orbe-*.webp / orbe-maske.png. Lage: LV95, Mitte E 2 536 500 / N 1 176 500; x = Ost, z = Süd in km.
# Übernommen aus gebirgsflug/werkzeug/gelaende.py; neu: Maske für Bäume (rot) und See (grün), Ebene geglättet.
# Aufruf: python3 notlandung/werkzeug/gelaende.py   (Zwischenspeicher in /tmp/dem und /tmp/air)
import urllib.request, concurrent.futures as cf, os, base64, json, numpy as np
from PIL import Image, ImageFilter
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
E0, N0 = 2536500.0, 1176500.0
IN = (-9.0, 9.0, -9.0, 9.0); NIN = 601                # innen: 18 × 18 km, 30 m
OUT = 40.0; NOUT = 201                                 # aussen: 80 × 80 km, 400 m
def get(u, p):
    if not (os.path.exists(p) and os.path.getsize(p) > 0):
        for k in range(4):
            try: open(p, 'wb').write(urllib.request.urlopen(u, timeout=40).read()); break
            except Exception as e: pass
    try: return np.asarray(Image.open(p).convert('RGB'))
    except Exception: return None
def lonlat(E, N):                                      # LV95 -> WGS84 (Näherungsformel swisstopo, ~1 m)
    y, x = (E - 2600000) / 1e6, (N - 1200000) / 1e6
    lo = 2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y ** 3
    la = 16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x ** 3
    return lo * 100 / 36, la * 100 / 36
def dem(X, Z, zoom):
    lo, la = lonlat(E0 + X * 1000, N0 - Z * 1000); n = 256 * 2 ** zoom
    px = (lo + 180) / 360 * n - 0.5; py = (1 - np.arcsinh(np.tan(np.radians(la))) / np.pi) / 2 * n - 0.5
    c0, c1, r0, r1 = int(px.min() // 256), int(px.max() // 256) + 1, int(py.min() // 256), int(py.max() // 256) + 1
    big = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256), np.float32)
    jobs = [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]
    with cf.ThreadPoolExecutor(8) as ex:
        for (c, r), a in zip(jobs, ex.map(lambda j: get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{j[0]}/{j[1]}.png', f'/tmp/dem/{zoom}_{j[0]}_{j[1]}.png'), jobs)):
            a = a.astype(np.float32); big[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    u, v = px - c0 * 256, py - r0 * 256; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j
    return (big[j, i] * (1 - a) + big[j, i + 1] * a) * (1 - b) + (big[j + 1, i] * (1 - a) + big[j + 1, i + 1] * a) * b
def pack(H):                                           # Vorhersage links + oben - links oben, Rest in 1 Byte, sonst 127 und 2 Bytes
    h = np.round(H).astype(int); out = bytearray(); n, m = h.shape
    for j in range(n):
        for i in range(m):
            p = h[j, i - 1] + h[j - 1, i] - h[j - 1, i - 1] if i and j else h[j, i - 1] if i else h[j - 1, i] if j else 0
            d = int(h[j, i] - p)
            if -127 <= d <= 126: out.append(d & 255 if d >= 0 else (d + 256))
            else: out.append(127); d += 32768; out += bytes([d >> 8, d & 255])
    return base64.b64encode(bytes(out)).decode()
RES = {17: 100, 18: 50, 19: 20, 20: 10, 21: 5, 22: 2.5, 23: 2, 24: 1.5, 25: 1, 26: 0.5}
def aerial(level, x0, x1, z0, z1):
    r = RES[level]; T = 256 * r; e0, e1, n1, n0 = E0 + x0 * 1000, E0 + x1 * 1000, N0 - z0 * 1000, N0 - z1 * 1000
    c0, c1, r0, r1 = int((e0 - 2420000) // T), int((e1 - 1 - 2420000) // T), int((1350000 - n1) // T), int((1350000 - n0 - 1) // T)
    big = np.full(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256, 3), 255, np.uint8); jobs = [(c, q) for c in range(c0, c1 + 1) for q in range(r0, r1 + 1)]
    with cf.ThreadPoolExecutor(8) as ex:
        for (c, q), a in zip(jobs, ex.map(lambda j: get(f'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/2056/{level}/{j[0]}/{j[1]}.jpeg', f'/tmp/air/{level}_{j[0]}_{j[1]}.jpg'), jobs)):
            if a is not None: big[(q - r0) * 256:(q - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a
    ox, oy = 2420000 + c0 * T, 1350000 - r0 * T; a, b = round((e0 - ox) / r), round((oy - n1) / r)
    return big[b:b + round((n1 - n0) / r), a:a + round((e1 - e0) / r)]
def grid(x0, x1, z0, z1, n, m=None): return np.meshgrid(np.linspace(x0, x1, n), np.linspace(z0, z1, m or n))
def resize(H, w, h): return np.asarray(Image.fromarray(H.astype(np.float32)).resize((w, h), Image.BICUBIC))
def fill(img, H):                                      # ohne Luftbild (Italien): Farbe nach Höhe, aus dem Schweizer Teil gelernt
    hole = np.asarray(Image.fromarray(((img.min(2) > 246) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))) > 127
    hole = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 127
    h = resize(H, img.shape[1], img.shape[0]); rng = np.random.default_rng(3); L = np.arange(0, 4800, 200); T = []
    for a in L: m = (~hole) & (h >= a) & (h < a + 200); T.append(np.median(img[m][::7], axis=0) if m.sum() > 400 else None)
    k = [i for i, t in enumerate(T) if t is not None]; tab = np.array([np.interp(L, L[k], [T[i][c] for i in k]) for c in range(3)])
    noise = np.asarray(Image.fromarray(rng.integers(0, 255, (img.shape[0] // 6, img.shape[1] // 6), dtype=np.uint8)).resize((img.shape[1], img.shape[0]), Image.BICUBIC)).astype(np.float32) / 127 - 1
    f = np.stack([np.interp(h + noise * 130, L + 100, tab[c]) for c in range(3)], 2) * (1 + 0.1 * noise[:, :, None])
    m = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[:, :, None] / 255
    return np.clip(img * (1 - m) + f * m, 0, 255).astype(np.uint8)
def blur(a, r): return np.asarray(Image.fromarray(a.astype(np.float32)).filter(ImageFilter.GaussianBlur(r))) if a.dtype != np.uint8 else np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(r)))
def box(a, r):                                         # gleitendes Mittel (2r + 1)², schnell über Summen
    p = np.pad(a.astype(np.float64), ((r + 1, r), (r + 1, r)), 'edge').cumsum(0).cumsum(1); k = 2 * r + 1
    return ((p[k:, k:] - p[:-k, k:] - p[k:, :-k] + p[:-k, :-k]) / k / k).astype(np.float32)
def ebene(H):                                          # die Orbe-Ebene ist fast flach: Rauschen des Höhenmodells dort stark glätten
    g = H
    for _ in range(3): g = box(g, 4)
    f = H
    for _ in range(2): f = box(f, 1)
    k = np.clip((450 - g) / 9, 0, 1); k = box(k, 2); return f * (1 - k) + np.minimum(g, 441) * k
def maske(H):                                          # 4,5-km-Kacheln zu 2 m: Bäume = dunkel, grün und körnig; See = tief gelegen, bläulich, glatt
    n = 2250; T = np.zeros((n, n), np.float32); W = np.zeros((n, n), np.float32); h = resize(H, n, n)
    a = aerial(23, *IN).astype(np.float32); m = a.shape[0] // n; a = a[:n * m, :n * m]
    L = a @ np.array([.3, .59, .11], np.float32); mu = box(L, 4); sd = np.sqrt(np.maximum(box(L * L, 4) - mu * mu, 0)); g = a[:, :, 1] - (a[:, :, 0] + a[:, :, 2]) / 2; gm = box(g, 3); b = box(a[:, :, 2] - a[:, :, 0], 3)
    t = ((mu < 88) & (sd > 11.5) & (gm > 5) & (L < 92)).astype(np.float32); t = box(t, 3) > .5
    down = lambda q: q.reshape(n, m, n, m).mean((1, 3))
    T = down(t.astype(np.float32)) > .5; W = (down((sd < 9).astype(np.float32)) > .6) & (h < 431.5) & (down(b) > 4)
    W = np.asarray(Image.fromarray((W * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(9))) > 127
    z = np.arange(n) / n * 18 - 9; W &= (z[:, None] < -5.2) & (z[None, :] > 2.2)
    W = np.asarray(Image.fromarray((W * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))) > 127
    return T, W
if __name__ == '__main__':
    import sys                                         # mit Namen als Argument nur diese Bilder neu
    if not sys.argv[1:] or 'data' in sys.argv[1:]:
        Hi = ebene(dem(*grid(*IN, NIN), 13)); Ho = dem(*grid(-OUT, OUT, -OUT, OUT, NOUT), 9); np.save('/tmp/dem/in.npy', Hi); np.save('/tmp/dem/out.npy', Ho)
        T, W = maske(Hi); Image.fromarray(np.dstack([T * 255, W * 255, T * 0]).astype(np.uint8)).save(os.path.join(HERE, 'orbe-maske.png'), optimize=True)
        F = np.asarray(Image.fromarray((T * 255).astype(np.uint8)).resize((600, 600), Image.BOX)) > 110; print('Wald', T.mean(), 'See', W.mean())
        lake = np.asarray(Image.fromarray((W * 255).astype(np.uint8)).resize((600, 600), Image.BOX)) > 127
        P = lambda q: base64.b64encode(np.packbits(q).tobytes()).decode()
        open(os.path.join(HERE, 'orbe-data.js'), 'w').write('/* Höhen: Terrain Tiles (AWS Open Data). Wald und See (30 m je Bit) aus dem Luftbild SWISSIMAGE © swisstopo. Siehe werkzeug/gelaende.py */\nwindow.ORBE=' + json.dumps({'in': {'x0': -9, 'z0': -9, 'd': 0.03, 'n': NIN, 'b': pack(Hi * 10)}, 'out': {'x0': -OUT, 'z0': -OUT, 'd': 0.4, 'n': NOUT, 'b': pack(Ho * 10)}, 'wald': P(F), 'see': P(lake)}, separators=(',', ':')) + ';\n')
    Ho = np.load('/tmp/dem/out.npy')
    for name, lv, bx, H, q in [('orbe-weit', 18, (-OUT, OUT, -OUT, OUT), Ho, 78), ('orbe-luftbild', 21, IN, None, 74), ('orbe-plan', 24, (-6.6, -2.4, 2.4, 6.6), None, 84), ('orbe-platz', 24, (-2.4, 1.2, -3.6, -0.6), None, 84), ('orbe-wiese', 26, (-5.4, -4.5, 3.8, 5.2), None, 80)]:
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        a = aerial(lv, *bx); a = fill(a, H) if H is not None else a
        Image.fromarray(a).save(os.path.join(HERE, name + '.webp'), quality=q, method=6); print(name, a.shape, os.path.getsize(os.path.join(HERE, name + '.webp')) // 1024, 'KB')
