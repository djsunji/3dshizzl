# Holt Höhen (Terrain Tiles, AWS Open Data) und Luftbilder (SWISSIMAGE © swisstopo, jenseits der Grenze BD ORTHO © IGN) für die Jura-Strecke
# Soliat – Chasseron – Suchet – Dent de Vaulion – Mont Tendre – Montricher und schreibt jura-daten.js und jura-*.webp.
# Lage: LV95, Mitte E 2 529 000 / N 1 179 500; x = Ost, z = Süd in km. Aufbau wie notlandung/werkzeug/gelaende.py.
# Aufruf: python3 segelflug/werkzeug/gelaende.py [data|weit|mitte|chasseron|vaulion|montricher]   (Zwischenspeicher in /tmp/dem und /tmp/air)
import urllib.request, concurrent.futures as cf, os, sys, io, base64, json, numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
E0, N0 = 2529000.0, 1179500.0
IN = 24.0; NIN = 641                                   # innen 48 × 48 km, 75 m
OUT = 110.0; NOUT = 221                                # aussen 220 × 220 km, 1 km
def get(u, p):
    if not (os.path.exists(p) and os.path.getsize(p) > 0):
        for k in range(4):
            try:
                b = urllib.request.urlopen(u, timeout=40).read()
                with open(p, 'wb') as f: f.write(b)
                break
            except Exception: pass
    try: return np.asarray(Image.open(p).convert('RGB'))
    except Exception: return None
def lonlat(E, N):                                      # LV95 -> WGS84 (Näherungsformel swisstopo, ~1 m)
    y, x = (E - 2600000) / 1e6, (N - 1200000) / 1e6
    lo = 2.6779094 + 4.728982 * y + 0.791484 * y * x + 0.1306 * y * x * x - 0.0436 * y ** 3
    la = 16.9023892 + 3.238272 * x - 0.270978 * y * y - 0.002528 * x * x - 0.0447 * y * y * x - 0.0140 * x ** 3
    return lo * 100 / 36, la * 100 / 36
def merc(X, Z, zoom):                                  # Web-Mercator-Pixel zu Punkten im Modell
    lo, la = lonlat(E0 + X * 1000, N0 - Z * 1000); n = 256 * 2 ** zoom
    return (lo + 180) / 360 * n - 0.5, (1 - np.arcsinh(np.tan(np.radians(la))) / np.pi) / 2 * n - 0.5
def mosaic(px, py, url, tag):
    c0, c1, r0, r1 = int(px.min() // 256), int(px.max() // 256) + 1, int(py.min() // 256), int(py.max() // 256) + 1
    big = np.full(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256, 3), 255, np.uint8); jobs = [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]
    with cf.ThreadPoolExecutor(10) as ex:
        for (c, r), a in zip(jobs, ex.map(lambda j: get(url(*j), f'/tmp/{tag}_{j[0]}_{j[1]}.png'), jobs)):
            if a is not None: big[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a
    return big, px - c0 * 256, py - r0 * 256
def bilin(big, u, v):
    i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = (u - i).astype(np.float32), (v - j).astype(np.float32)
    if big.ndim == 3: a, b = a[..., None], b[..., None]
    return (big[j, i] * (1 - a) + big[j, i + 1] * a) * (1 - b) + (big[j + 1, i] * (1 - a) + big[j + 1, i + 1] * a) * b
def grid(x0, x1, z0, z1, n): return np.meshgrid(np.linspace(x0, x1, n), np.linspace(z0, z1, n))
def dem(h, n, zoom):
    px, py = merc(*grid(-h, h, -h, h, n), zoom); big, u, v = mosaic(px, py, lambda c, r: f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{c}/{r}.png', f'dem/{zoom}')
    H = big[:, :, 0].astype(np.float32) * 256 + big[:, :, 1] + big[:, :, 2].astype(np.float32) / 256 - 32768; return bilin(H, u, v)
def pack(h):                                           # Vorhersage links + oben - links oben, Rest in 1 Byte, sonst 127 und 2 Bytes; Einheit 1 m
    h = np.round(h).astype(int); P = np.zeros_like(h); P[1:, 1:] = h[1:, :-1] + h[:-1, 1:] - h[:-1, :-1]; P[0, 1:] = h[0, :-1]; P[1:, 0] = h[:-1, 0]; out = bytearray()
    for d in (h - P).ravel().tolist():
        if -127 <= d <= 126: out.append(d & 255)
        else: d += 32768; out += bytes([127, d >> 8, d & 255])
    return base64.b64encode(bytes(out)).decode()
RES = {17: 100, 18: 50, 19: 20, 20: 10, 21: 5, 22: 2.5, 23: 2}
def swiss(level, x0, x1, z0, z1):
    r = RES[level]; T = 256 * r; e0, e1, n1, n0 = E0 + x0 * 1000, E0 + x1 * 1000, N0 - z0 * 1000, N0 - z1 * 1000
    c0, c1, r0, r1 = int((e0 - 2420000) // T), int((e1 - 1 - 2420000) // T), int((1350000 - n1) // T), int((1350000 - n0 - 1) // T)
    big = np.full(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256, 3), 255, np.uint8); jobs = [(c, q) for c in range(c0, c1 + 1) for q in range(r0, r1 + 1)]
    with cf.ThreadPoolExecutor(10) as ex:
        for (c, q), a in zip(jobs, ex.map(lambda j: get(f'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/2056/{level}/{j[0]}/{j[1]}.jpeg', f'/tmp/air/{level}_{j[0]}_{j[1]}.jpg') if j[0] >= 0 and j[1] >= 0 else None, jobs)):
            if a is not None: big[(q - r0) * 256:(q - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a
    ox, oy = 2420000 + c0 * T, 1350000 - r0 * T; a, b = round((e0 - ox) / r), round((oy - n1) / r); return big[b:b + round((n1 - n0) / r), a:a + round((e1 - e0) / r)]
def ign(x0, x1, z0, z1, n, zoom):
    out = np.zeros((n, n, 3), np.uint8); zs = np.linspace(z0, z1, n); xs = np.linspace(x0, x1, n)
    for k in range(0, n, 500):
        px, py = merc(*np.meshgrid(xs, zs[k:k + 500]), zoom)
        big, u, v = mosaic(px, py, lambda c, r: f'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX={zoom}&TILEROW={r}&TILECOL={c}', f'air/ign{zoom}')
        out[k:k + 500] = np.clip(bilin(big, u, v), 0, 255).astype(np.uint8)
    return out
def filt(a, f): return np.asarray(Image.fromarray(a).filter(f))
def leer(a):                                           # leere Fläche ohne Luftbild (weiss oder schwarz), Rand etwas breiter
    m = ((a.min(2) > 246) | (a.max(2) < 6)).astype(np.uint8) * 255; return filt(filt(m, ImageFilter.MedianFilter(5)), ImageFilter.MaxFilter(9)) > 127
def satellit(a):                                       # jenseits der Grenze zeigt SWISSIMAGE grelle Satellitenbilder: blockweise erkennen (500 m)
    n = a.shape[0] // 96; b = a[:n * 96, :n * 96].astype(np.float32).reshape(96, n, 96, n, 3); f = b.reshape(96, n, 96, n, 3)
    ex = (f[..., 1] - (f[..., 0] + f[..., 2]) / 2 > 34).mean((1, 3)); dk = ((f[..., 0] < 24) & (f[..., 2] < 34)).mean((1, 3)); m = (ex + dk > .3).astype(np.uint8) * 255; m[60:] = 0; m[:, 45:] = 0
    m = filt(filt(m, ImageFilter.MedianFilter(5)), ImageFilter.MaxFilter(3)); return np.asarray(Image.fromarray(m).resize(a.shape[:2][::-1], Image.NEAREST)) > 127
def bild(name, level, bx, n, zoom, H=None, q=74):
    a = np.asarray(Image.fromarray(swiss(level, *bx)).resize((n, n), Image.LANCZOS)); hole = leer(a) | (satellit(a) if name == 'mitte' else False); print(name, 'ohne swisstopo', round(float(hole.mean()), 3))
    if hole.any():
        b = ign(*bx, n, zoom); nob = leer(b); hole &= leer(a) | ~nob; ok, okb = ~hole, ~nob & hole; ju = ok.copy(); ju[:, n // 2:] = False; ju[n * 5 // 8:] = False
        for c in range(3):                              # Farbe der französischen Bilder an die Schweizer angleichen
            pz = np.linspace(0, 100, 41); s, t = np.percentile(a[:, :, c][ju][::9], pz), np.percentile(b[:, :, c][okb][::9], pz); b[:, :, c] = np.interp(np.arange(256), np.maximum.accumulate(t + np.arange(41) * 1e-3), s).astype(np.uint8)[b[:, :, c]]
        if H is not None:                              # Italien, Deutschland: Farbe nach Höhe, aus den vorhandenen Bildern gelernt
            h = np.asarray(Image.fromarray(H.astype(np.float32)).resize((n, n), Image.BICUBIC)); L = np.arange(0, 4800, 200); T = [np.median(a[ok & (h >= e) & (h < e + 200)][::7], axis=0) if (ok & (h >= e) & (h < e + 200)).sum() > 400 else None for e in L]
            k = [i for i, t in enumerate(T) if t is not None]; no = np.asarray(Image.fromarray(np.random.default_rng(3).integers(0, 255, (n // 6, n // 6), dtype=np.uint8)).resize((n, n), Image.BICUBIC)).astype(np.float32) / 127 - 1
            f = np.stack([np.interp(h + no * 130, L[k] + 100, [T[i][c] for i in k]) for c in range(3)], 2) * (1 + 0.1 * no[..., None]); m = filt((nob * 255).astype(np.uint8), ImageFilter.GaussianBlur(3))[..., None] / 255.; b = np.clip(b * (1 - m) + f * m, 0, 255).astype(np.uint8)
        m = filt((hole * 255).astype(np.uint8), ImageFilter.GaussianBlur(4)).astype(np.float32)[..., None] / 255; a = np.clip(a * (1 - m) + b * m, 0, 255).astype(np.uint8)
    p = os.path.join(HERE, f'jura-{name}.webp'); Image.fromarray(a).save(p, quality=q, method=6); print(name, a.shape, os.path.getsize(p) // 1024, 'KB', flush=True)
if __name__ == '__main__':
    for d in ('/tmp/dem', '/tmp/air'): os.makedirs(d, exist_ok=True)
    A = sys.argv[1:]; do = lambda n: not A or n in A
    if do('data') or do('weit'): Ho = dem(OUT, NOUT, 8)
    if do('data'):
        Hi = dem(IN, NIN, 11); print('Höhen', Hi.min(), Hi.max(), Ho.max())
        open(os.path.join(HERE, 'jura-daten.js'), 'w').write('/* Höhen: Terrain Tiles (AWS Open Data). Gebaut mit werkzeug/gelaende.py */\nwindow.JURA=' + json.dumps({'in': {'x0': -IN, 'z0': -IN, 'd': 2 * IN / (NIN - 1), 'n': NIN, 'b': pack(Hi)}, 'out': {'x0': -OUT, 'z0': -OUT, 'd': 2 * OUT / (NOUT - 1), 'n': NOUT, 'b': pack(Ho)}}, separators=(',', ':')) + ';\n')
    if do('weit'): bild('weit', 17, (-OUT, OUT, -OUT, OUT), 2048, 10, Ho, 76)
    if do('mitte'): bild('mitte', 20, (-IN, IN, -IN, IN), 4096, 13)
    if do('chasseron'): bild('chasseron', 21, (-2.8, 7.2, -14.0, -4.0), 2048, 15)
    if do('vaulion'): bild('vaulion', 21, (-17.3, -7.3, 4.6, 14.6), 2048, 15)
    if do('montricher'): bild('montricher', 22, (-12.5, -4.5, 15.1, 23.1), 2048, 15)
