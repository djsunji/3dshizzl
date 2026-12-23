# Holt Höhen (Terrain Tiles, AWS Open Data) und Luftbilder (SWISSIMAGE, © swisstopo) rund um Bern-Belp und schreibt
# bern-data.js (Höhenraster) und bern-*.webp. Lage: LV95, Nullpunkt = Schwelle 14 (E 2 604 104 / N 1 196 332); x = Ost, z = Süd in km.
# Aufbau wie gebirgsflug/werkzeug/gelaende.py. Aufruf: python3 anflugkarte/werkzeug/gelaende.py [Bildname …]   (Zwischenspeicher in /tmp/dem und /tmp/air)
import urllib.request, concurrent.futures as cf, os, base64, json, numpy as np
from PIL import Image, ImageFilter
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
E0, N0 = 2604104.0, 1196332.0
IN = (-32.0, 32.0, -40.0, 24.0); NIN = 801            # innen: 64 × 64 km, 80 m
OUT = 70.0; NOUT = 281                                 # aussen: 140 × 140 km, 500 m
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
if __name__ == '__main__':
    import sys                                         # mit Namen als Argument nur diese Bilder neu
    os.makedirs('/tmp/dem', exist_ok=True); os.makedirs('/tmp/air', exist_ok=True)
    Hi = dem(*grid(*IN, NIN), 12); Ho = dem(*grid(-OUT, OUT, -OUT, OUT, NOUT), 9)
    # Piste flach: Höhen im Umkreis der Piste auf die Ebene zwischen den beiden Schwellen ziehen (506 m)
    X, Z = grid(*IN, NIN); a = np.radians(140); s = X * np.sin(a) - Z * np.cos(a); l = np.abs(X * np.cos(a) + Z * np.sin(a)); w = np.clip((0.45 - np.hypot(np.maximum(np.maximum(-0.2 - s, s - 1.53), 0), np.maximum(l - 0.1, 0))) / 0.25, 0, 1); Hi = Hi * (1 - w) + 506 * w
    open(os.path.join(HERE, 'bern-data.js'), 'w').write('/* Höhen: Terrain Tiles (AWS Open Data; Quellen u. a. SRTM, EU-DEM). Raster siehe werkzeug/gelaende.py */\nwindow.BERNLAND=' + json.dumps({'in': {'x0': IN[0], 'z0': IN[2], 'd': 0.08, 'n': NIN, 'b': pack(Hi)}, 'out': {'x0': -OUT, 'z0': -OUT, 'd': 0.5, 'n': NOUT, 'b': pack(Ho)}}, separators=(',', ':')) + ';\n')
    for name, lv, box, H, q in [('bern-weit', 17, (-OUT, OUT, -OUT, OUT), Ho, 78), ('bern-luftbild', 20, IN, Hi, 74), ('bern-nah', 21, (-12, 4, -14, 5), None, 72), ('bern-platz', 23, (-2.0, 3.0, -2.0, 3.0), None, 74), ('bern-piste', 26, (-0.3, 1.2, -0.3, 1.3), None, 70)]:
        if sys.argv[1:] and name not in sys.argv[1:]: continue
        a = aerial(lv, *box); a = fill(a, H) if H is not None else a
        if name == 'bern-luftbild': a = np.asarray(Image.fromarray(a).resize((4096, 4096), Image.LANCZOS))
        Image.fromarray(a).save(os.path.join(HERE, name + '.webp'), quality=q, method=6); print(name, a.shape, os.path.getsize(os.path.join(HERE, name + '.webp')) // 1024, 'KB')
