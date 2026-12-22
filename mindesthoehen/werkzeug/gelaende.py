# Holt Höhen (Terrain Tiles, AWS Open Data) und Satellitenbilder (Copernicus Sentinel-2, Sentinel-2 COGs auf AWS) für die Alpen
# zwischen Basel, Bodensee, Turin und Bergamo und schreibt alpen-data.js (Höhenraster) und alpen-bild.webp.
# Lage: x = (Länge − 8.5°) · KX, z = −(Breite − 46.5°) · KZ in km; so sind Längen- und Breitengrade gerade Linien (1°-Felder = Rechtecke).
# Gipfel werden aus dem feinen Raster (Zoom 11, rund 50 m) in den nächsten Rasterpunkt übernommen, damit die Höchstwerte stimmen.
# Aufruf: python3 mindesthoehen/werkzeug/gelaende.py [dem|bild]   (braucht numpy, pillow, rasterio; Zwischenspeicher in /tmp/mh)
import urllib.request, concurrent.futures as cf, os, sys, base64, json, numpy as np
from PIL import Image, ImageFilter
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LON0, LAT0, KX, KZ = 8.5, 46.5, 76.63, 111.2
X0, X1, Z0, Z1, D = -134.05, 134.05, -194.6, 194.6, 0.35      # 1° Rand um die 3 × 3 Felder herum: rund 0.25°
NX, NZ = round((X1 - X0) / D) + 1, round((Z1 - Z0) / D) + 1
CACHE = '/tmp/mh'; os.makedirs(CACHE, exist_ok=True)
# bekannte Gipfelhöhen (swisstopo und Landeskarten): das Raster ist an spitzen Gipfeln etwas zu tief
GIPFEL = [(45.9369, 7.8668, 4634), (46.0940, 7.8589, 4545), (46.1014, 7.7161, 4506), (45.9764, 7.6586, 4478), (45.9375, 7.2992, 4314), (46.5372, 8.1262, 4274), (46.5368, 7.9626, 4158),
          (45.5172, 7.2669, 4061), (46.3822, 9.9081, 4048), (46.6433, 8.4211, 3630), (46.8111, 8.9147, 3613), (46.4936, 9.0403, 3402), (46.7719, 8.4378, 3238), (46.5161, 8.4611, 3192), (46.4117, 8.4694, 3272), (47.2494, 9.3433, 2502), (47.8739, 8.0047, 1493)]
def get(u, p):
    if not (os.path.exists(p) and os.path.getsize(p) > 0):
        for k in range(4):
            try: open(p, 'wb').write(urllib.request.urlopen(u, timeout=40).read()); break
            except Exception: pass
    return p
def terr(zoom):                                        # Mosaik über das ganze Gebiet, in Metern (int16)
    n = 256 * 2 ** zoom; lo0, lo1, la0, la1 = LON0 + X0 / KX, LON0 + X1 / KX, LAT0 - Z1 / KZ, LAT0 - Z0 / KZ
    px = lambda lo: (lo + 180) / 360 * n - 0.5
    py = lambda la: (1 - np.arcsinh(np.tan(np.radians(la))) / np.pi) / 2 * n - 0.5
    c0, c1, r0, r1 = int(px(lo0) // 256), int((px(lo1) + 2) // 256), int(py(la1) // 256), int((py(la0) + 2) // 256)
    big = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256), np.float32); jobs = [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]
    with cf.ThreadPoolExecutor(24) as ex:
        for (c, r), p in zip(jobs, ex.map(lambda j: get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{j[0]}/{j[1]}.png', f'{CACHE}/{zoom}_{j[0]}_{j[1]}.png'), jobs)):
            a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); big[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    return big, (lambda lo: px(lo) - c0 * 256), (lambda la: py(la) - r0 * 256), (lambda u: (u + c0 * 256 + 0.5) / n * 360 - 180), (lambda v: np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (v + r0 * 256 + 0.5) / n)))))
def dem():
    B, U, W, LO, LA = terr(11)
    for ax in (0, 1):                                  # einzelne Ausreisser im Datensatz: durch den Median der Nachbarn ersetzen
        q = np.median(np.stack([np.roll(B, k, ax) for k in (-6, -3, 3, 6)]), 0); bad = np.abs(B - q) > 900; print('Ausreisser', int(bad.sum()), 'höchster', float(B.max())); B = np.where(bad, q, B)
    xs, zs = X0 + np.arange(NX) * D, Z0 + np.arange(NZ) * D
    S = sum(np.roll(B, q, 0) for q in range(-2, 3)) / 5; S = sum(np.roll(S, q, 1) for q in range(-2, 3)) / 5      # Mittel über rund 250 m
    u, v = U(LON0 + xs / KX), W(LAT0 - zs / KZ); i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = (u - i)[None, :], (v - j)[:, None]
    H = (S[np.ix_(j, i)] * (1 - a) + S[np.ix_(j, i + 1)] * a) * (1 - b) + (S[np.ix_(j + 1, i)] * (1 - a) + S[np.ix_(j + 1, i + 1)] * a) * b
    # Gipfel: höchster Punkt im Umkreis von rund 1 km
    from numpy.lib.stride_tricks import sliding_window_view as sw
    R = 14; P = np.pad(B, R, mode='edge'); mx = sw(sw(P, 2 * R + 1, 0).max(-1), 2 * R + 1, 1).max(-1)
    pj, pi = np.nonzero((B == mx) & (B > S + 25)); px, pz, ph = (LO(pi) - LON0) * KX, -(LA(pj) - LAT0) * KZ, B[pj, pi]
    def burn(x, z, h):
        c, r = int(round((x - X0) / D)), int(round((z - Z0) / D))
        if 0 <= c < NX and 0 <= r < NZ: H[r, c] = max(H[r, c], h); return r, c
    for q in zip(px, pz, ph): burn(*q)
    for la, lo, h in GIPFEL:
        x, z = (lo - LON0) * KX, -(la - LAT0) * KZ; c, r = int(round((x - X0) / D)), int(round((z - Z0) / D)); w = H[r - 3:r + 4, c - 3:c + 4]; print(la, lo, h, 'Raster', round(float(w.max())))
        k = np.unravel_index(w.argmax(), w.shape); w[w > h - 5] = h - 5; w[k] = h
    H = np.maximum(H, 0); np.save(f'{CACHE}/H.npy', H.astype(np.float32)); print(H.shape, H.min(), H.max(), len(ph), 'Gipfel')
    h = np.round(H / 2).astype(int); p = np.zeros_like(h); p[1:, 1:] = h[1:, :-1] + h[:-1, 1:] - h[:-1, :-1]; p[0, 1:] = h[0, :-1]; p[1:, 0] = h[:-1, 0]; d = (h - p).ravel(); out = bytearray()
    for q in d.tolist():                               # Vorhersage links + oben − links oben, Rest in 1 Byte, sonst 127 und 2 Bytes
        if -127 <= q <= 126: out.append(q & 255)
        else: out.append(127); q += 32768; out += bytes([q >> 8, q & 255])
    open(os.path.join(HERE, 'alpen-data.js'), 'w').write('/* Höhen: Terrain Tiles (AWS Open Data; Quellen u. a. SRTM, EU-DEM, swisstopo). Raster siehe werkzeug/gelaende.py */\nwindow.ALPEN=' + json.dumps({'x0': X0, 'z0': Z0, 'd': D, 'nx': NX, 'nz': NZ, 'u': 2, 'b': base64.b64encode(bytes(out)).decode()}, separators=(',', ':')) + ';\n')
# Sentinel-2: je Kachel ein oder mehrere wolkenfreie Tage, die ersten haben Vorrang; Farben an den Überlappungen angeglichen
SZENEN = ['S2A_32TMT_20250808_1', 'S2B_32TMS_20250808_0', 'S2A_32TMS_20250808_1', 'S2A_32TLT_20250808_0', 'S2A_32TLS_20250808_1', 'S2B_32TNS_20250808_0', 'S2B_32TNT_20250808_1', 'S2A_32ULU_20250808_0', 'S2B_32UMU_20250811_0', 'S2B_32UNU_20250808_1',
          'S2B_32TMR_20260724_0', 'S2A_32TLR_20260724_1', 'S2A_32TNR_20260731_1', 'S2B_32TMQ_20260724_0', 'S2B_32TLQ_20260727_0', 'S2A_32TNQ_20260731_1']
def bild(W=2822, HH=4096):
    import rasterio; from rasterio.warp import transform; from rasterio.windows import Window
    gx, gz = np.meshgrid(X0 + (np.arange(W) + 0.5) / W * (X1 - X0), Z0 + (np.arange(HH) + 0.5) / HH * (Z1 - Z0)); lo, la = (LON0 + gx / KX).ravel(), (LAT0 - gz / KZ).ravel()
    e, n = transform('EPSG:4326', 'EPSG:32632', lo, la); e, n = np.array(e).reshape(HH, W), np.array(n).reshape(HH, W); out = np.zeros((HH, W, 3), np.float32); have = np.zeros((HH, W), bool)
    def lade(s):
        p = f'{CACHE}/{s}.npy'
        if not os.path.exists(p):
            b, t, d, _ = s.split('_'); z, q = t[2], t[3:]
            u = f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/32/{z}/{q}/{d[:4]}/{int(d[4:6])}/{s}_L2A/TCI.tif'
            with rasterio.open(u) as f: a = f.read(out_shape=(3, 2745, 2745), resampling=rasterio.enums.Resampling.average); np.save(p, np.concatenate([a, np.zeros((1, 2745, 2745), np.uint8)])); open(p + '.txt', 'w').write(f'{f.bounds.left} {f.bounds.top}')
        l, t = map(float, open(p + '.txt').read().split()); return np.load(p)[:3], l, t
    with cf.ThreadPoolExecutor(6) as ex: A = list(ex.map(lade, SZENEN))
    for s, (a, l, t) in zip(SZENEN, A):
        c, r = ((e - l) / 40).astype(int), ((t - n) / 40).astype(int); ok = (c >= 0) & (c < 2745) & (r >= 0) & (r < 2745); v = np.zeros_like(out); v[ok] = a[:, r[ok], c[ok]].T; ok &= v.max(2) > 0
        o = ok & have
        if o.sum() > 5000:                              # Verstärkung je Farbe aus der Überlappung (Median)
            g = np.clip(np.median(out[o][::11] / np.maximum(v[o][::11], 1), axis=0), 0.7, 1.4); v *= g; print(s, 'Angleichung', g.round(2))
        # weicher Übergang: innen im neuen Teil voll, an der Naht gemischt
        m = np.asarray(Image.fromarray((have * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255; k = np.where(o, np.clip(m * 2 - 1, 0, 1), 0)[:, :, None]
        out = np.where(ok[:, :, None], out * k + v * (1 - k), out); have |= ok
    print('Lücken', int((~have).sum())); x = np.clip(out, 0, 255).astype(np.uint8); Image.fromarray(x).save(f'{CACHE}/bild.png')
    f = os.path.join(HERE, 'alpen-bild.webp'); Image.fromarray(x).save(f, quality=76, method=5); print(x.shape, os.path.getsize(f) // 1024, 'KB')
if __name__ == '__main__':
    w = sys.argv[1:] or ['dem', 'bild']
    if 'dem' in w: dem()
    if 'bild' in w: bild()
