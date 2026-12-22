# Holt Höhen (Terrain Tiles, AWS Open Data), Luftbilder (SWISSIMAGE), die Luftfahrtkarte ICAO 1:500 000 und die Landeskarte 1:500 000
# (alles © swisstopo, freie Geodaten mit Quellenangabe) für die Strecke Lausanne-La Blécherette – Langenthal und schreibt
# route-data.js (Höhenraster), route-*.webp (Bilder) und route-see.png (Seen). Lage: LV95, Mitte E 2 580 000 / N 1 190 000;
# x = Ost, z = Süd in km. Streifen: s = Weg entlang der Strecke ab Blécherette, q = Abstand nach rechts.
# Aufruf: python3 sichtnavigation/werkzeug/gelaende.py [weit karte see streifen platz dem]   (Zwischenspeicher /tmp/dem, /tmp/air)
import urllib.request, concurrent.futures as cf, os, sys, base64, json, numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
E0, N0 = 2580000.0, 1190000.0
R = 64.0; NIN = 1281                                   # innen: 128 × 128 km, 100 m
OUT = 180.0; NOUT = 361                                # aussen: 360 × 360 km, 1 km
A, B = (2536.945, 1155.190), (2622.965, 1225.225)      # Blécherette, Langenthal (km, LV95, Pistenmitte)
S0, S1, NS = -5.0, 116.0, 4                            # Streifen: vier Bilder
Q0, Q1 = -8.0, 12.0
RES = {17: 100, 18: 50, 19: 20, 20: 10, 21: 5, 22: 2.5, 23: 2, 24: 1.5, 25: 1, 26: 0.5}
def get(u, p):
    if not (os.path.exists(p) and os.path.getsize(p) > 0):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        for k in range(4):
            try: open(p, 'wb').write(urllib.request.urlopen(u, timeout=40).read()); break
            except Exception: pass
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
    big = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256), np.float32); jobs = [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]
    with cf.ThreadPoolExecutor(12) as ex:
        for (c, r), a in zip(jobs, ex.map(lambda j: get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{j[0]}/{j[1]}.png', f'/tmp/dem/{zoom}_{j[0]}_{j[1]}.png'), jobs)):
            a = a.astype(np.float32); big[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    u, v = px - c0 * 256, py - r0 * 256; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j
    return (big[j, i] * (1 - a) + big[j, i + 1] * a) * (1 - b) + (big[j + 1, i] * (1 - a) + big[j + 1, i + 1] * a) * b
def pack(H, u):                                        # Vorhersage links + oben - links oben, Rest in 1 Byte, sonst 127 und 2 Bytes; Stufe u m
    h = np.round(H / u).astype(int); p = np.zeros_like(h); p[1:, 1:] = h[1:, :-1] + h[:-1, 1:] - h[:-1, :-1]; p[0, 1:] = h[0, :-1]; p[1:, 0] = h[:-1, 0]; out = bytearray()
    for d in (h - p).ravel().tolist():
        if -127 <= d <= 126: out.append(d & 255)
        else: d += 32768; out += bytes([127, d >> 8, d & 255])
    return base64.b64encode(bytes(out)).decode()
def tiles(layer, ext, level, x0, x1, z0, z1):          # Ausschnitt in km, Bild in der Auflösung der Stufe
    r = RES[level]; Q = 256 * r; e0, e1, n1, n0 = E0 + x0 * 1000, E0 + x1 * 1000, N0 - z0 * 1000, N0 - z1 * 1000
    c0, c1, r0, r1 = int((e0 - 2420000) // Q), int((e1 - 1 - 2420000) // Q), int((1350000 - n1) // Q), int((1350000 - n0 - 1) // Q)
    big = np.full(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256, 3), 255, np.uint8); jobs = [(c, q) for c in range(c0, c1 + 1) for q in range(r0, r1 + 1)]
    with cf.ThreadPoolExecutor(12) as ex:
        for (c, q), a in zip(jobs, ex.map(lambda j: get(f'https://wmts.geo.admin.ch/1.0.0/{layer}/default/current/2056/{level}/{j[0]}/{j[1]}.{ext}', f'/tmp/air/{layer}/{level}_{j[0]}_{j[1]}.{ext}'), jobs)):
            if a is not None: big[(q - r0) * 256:(q - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a
    ox, oy = 2420000 + c0 * Q, 1350000 - r0 * Q; a, b = round((e0 - ox) / r), round((oy - n1) / r)
    return big[b:b + round((n1 - n0) / r), a:a + round((e1 - e0) / r)]
AIR = ('ch.swisstopo.swissimage', 'jpeg')
def fill(img, H):                                      # ohne Luftbild (Ausland): Farbe nach Höhe, aus dem Schweizer Teil gelernt
    hole = np.asarray(Image.fromarray(((img.min(2) > 246) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))) > 127
    hole = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 127
    h = np.asarray(Image.fromarray(H.astype(np.float32)).resize((img.shape[1], img.shape[0]), Image.BICUBIC)); rng = np.random.default_rng(3); L = np.arange(200, 4800, 200); T = []
    for a in L: m = (~hole) & (h >= a) & (h < a + 200); T.append(np.median(img[m][::7], axis=0) if m.sum() > 400 else None)
    k = [i for i, t in enumerate(T) if t is not None]; tab = np.array([np.interp(L, L[k], [T[i][c] for i in k]) for c in range(3)]); noise = np.zeros(h.shape, np.float32)
    for q, w in [(5, 0.45), (14, 0.35), (40, 0.3)]: noise += w * (np.asarray(Image.fromarray(rng.integers(0, 255, (h.shape[0] // q + 2, h.shape[1] // q + 2), dtype=np.uint8)).resize((h.shape[1], h.shape[0]), Image.BICUBIC)).astype(np.float32) / 127 - 1)
    f = np.stack([np.interp(h + noise * 260, L + 100, tab[c]) for c in range(3)], 2) * (1 + 0.22 * noise[:, :, None])
    m = np.asarray(Image.fromarray((hole * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[:, :, None] / 255
    return np.clip(img * (1 - m) + f * m, 0, 255).astype(np.uint8)
def save(a, name, q):
    f = os.path.join(HERE, name); (Image.fromarray(a) if isinstance(a, np.ndarray) else a).save(f, **({'quality': q, 'method': 6} if q else {'optimize': True})); print(name, os.path.getsize(f) // 1024, 'KB', flush=True)
def grid(r, n): return np.meshgrid(np.linspace(-r, r, n), np.linspace(-r, r, n))
def hoehen():
    for f in ('/tmp/dem/in.npy', '/tmp/dem/out.npy'):
        if not os.path.exists(f): os.makedirs('/tmp/dem', exist_ok=True); np.save(f, dem(*(grid(R, NIN) if 'in' in f else grid(OUT, NOUT)), 11 if 'in' in f else 8))
    return np.load('/tmp/dem/in.npy'), np.load('/tmp/dem/out.npy')
def streifen(k):                                       # 30 × 20 km, gedreht: Spalte = s, Zeile = q; 7.5 m je Punkt aus 5-m-Bildern
    L = np.hypot(B[0] - A[0], B[1] - A[1]); u = ((B[0] - A[0]) / L, -(B[1] - A[1]) / L); w = (-u[1], u[0]); ax, az = A[0] - E0 / 1000, N0 / 1000 - A[1]; d = (S1 - S0) / NS; W, H = 4096, 2704
    a0 = S0 + k * d; C = [(ax + u[0] * s + w[0] * q, az + u[1] * s + w[1] * q) for s in (a0, a0 + d) for q in (Q0, Q1)]; x0, x1, z0, z1 = [f(c[i] for c in C) for i in (0, 1) for f in (min, max)]; x0, z0, x1, z1 = np.floor(x0), np.floor(z0), np.ceil(x1), np.ceil(z1)
    src = Image.fromarray(tiles(*AIR, 21, x0, x1, z0, z1)); s = d / W; q = (Q1 - Q0) / H                      # affine Abbildung Ziel -> Quelle (200 Punkte je km)
    c = [(u[0] * s) * 200, (w[0] * q) * 200, (ax + u[0] * a0 + w[0] * Q0 - x0) * 200, (u[1] * s) * 200, (w[1] * q) * 200, (az + u[1] * a0 + w[1] * Q0 - z0) * 200]
    save(src.transform((W, H), Image.AFFINE, c, Image.BICUBIC), f'route-s{k}.webp', 54)
if __name__ == '__main__':
    J = sys.argv[1:] or ['dem', 'weit', 'karte', 'see', 'streifen', 'platz']; Hi, Ho = hoehen()
    if 'dem' in J: open(os.path.join(HERE, 'route-data.js'), 'w').write('/* Höhen: Terrain Tiles (AWS Open Data; Quellen u. a. SRTM, EU-DEM). Raster siehe werkzeug/gelaende.py */\nwindow.ROUTE=' + json.dumps({'in': {'x0': -R, 'z0': -R, 'd': 0.1, 'n': NIN, 'u': 2, 'b': pack(Hi, 2)}, 'out': {'x0': -OUT, 'z0': -OUT, 'd': 1, 'n': NOUT, 'u': 5, 'b': pack(Ho, 5)}}, separators=(',', ':')) + ';\n'); print('dem', os.path.getsize(os.path.join(HERE, 'route-data.js')) // 1024, 'KB')
    if 'weit' in J:
        a = Image.fromarray(tiles(*AIR, 19, -R, R, -R, R)).resize((4096, 4096), Image.LANCZOS); save(fill(np.asarray(a), Hi), 'route-weit.webp', 56)
        a = tiles(*AIR, 17, -OUT, OUT, -OUT, OUT); save(np.asarray(Image.fromarray(fill(a, Ho)).resize((2048, 2048), Image.LANCZOS)), 'route-fern.webp', 66)
    if 'karte' in J: save(Image.fromarray(tiles('ch.bazl.luftfahrtkarten-icao', 'png', 19, -50, 52, -46, 42)).resize((4080, 3520), Image.LANCZOS), 'route-karte.webp', 74)
    if 'see' in J:                                     # Seen aus der Landeskarte: Hellblau, Beschriftung geschlossen, Flüsse weg
        a = tiles('ch.swisstopo.pixelkarte-farbe-pk500.noscale', 'jpeg', 19, -R, R, -R, R).astype(int); m = (abs(a[:, :, 0] - 209) < 14) & (abs(a[:, :, 1] - 238) < 10) & (a[:, :, 2] > 243)
        i = Image.fromarray((m * 255).astype(np.uint8)); 
        for f in (ImageFilter.MaxFilter(17), ImageFilter.MinFilter(17), ImageFilter.MinFilter(15), ImageFilter.MaxFilter(15)): i = i.filter(f)
        save(i.resize((2048, 2048), Image.LANCZOS), 'route-see.png', 0)
    if 'streifen' in J:
        for k in range(NS): streifen(k)
    if 'platz' in J:
        for n, (e, m) in (('start', A), ('ziel', B)): x, z = e - E0 / 1000, N0 / 1000 - m; save(Image.fromarray(tiles(*AIR, 25, x - 0.9, x + 0.9, z - 0.9, z + 0.9)).resize((1440, 1440), Image.LANCZOS), f'route-{n}.webp', 72)
