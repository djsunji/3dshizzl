# Holt Höhen (Copernicus DEM, 30 m), ein Winterbild (Sentinel-2, 10.2.2025, Sonne 11° hoch) und die Bodenbedeckung (ESA WorldCover 2021) rund um
# Fairbanks (Alaska) und schreibt fairbanks-data.js (Höhenraster, Häuser) und fairbanks-*.webp.
# Lage: UTM 6N, Nullpunkt = Mitte der Piste 02L/20R; x = Ost, z = Süd in m (Gitternord).
# Aufruf: python3 ice-fog/werkzeug/gelaende.py [daten]   (braucht rasterio, numpy, pillow; «daten» lässt die Bilder weg)
import os, sys, base64, json, numpy as np, rasterio
from concurrent.futures import ThreadPoolExecutor as Pool
from rasterio.warp import reproject, transform, Resampling
from rasterio.transform import from_origin
from PIL import Image
OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TH02, TH20, ELEV = (-(147 + 53.153063 / 60), 64 + 48.157927 / 60), (-(147 + 50.352155 / 60), 64 + 49.681847 / 60), 133.0   # Schwellen nach FAA
_x, _y = transform('EPSG:4326', 'EPSG:32606', [TH02[0], TH20[0]], [TH02[1], TH20[1]]); E0, N0 = sum(_x) / 2, sum(_y) / 2
A, B = [((_x[i] - E0), -(_y[i] - N0)) for i in (0, 1)]
RIN, NIN, ROUT, NOUT = 20000, 401, 66000, 221            # innen 40 × 40 km zu 100 m, aussen 132 × 132 km zu 600 m
S2 = '/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/6/W/%s/2025/2/S2B_6W%s_20250210_0_L2A/%s.tif'
def warp(srcs, half, n, how, dt, nod, off=(0, 0)):       # Quellen auf ein Raster n × n (Bildpunkte) der halben Breite half legen
    d = 2 * half / n; T = from_origin(E0 + off[0] - half, N0 - off[1] + half, d, d)
    def one(p):
        D = np.full((n, n), nod, dt)
        try:
            with rasterio.open(p) as s: reproject(rasterio.band(s, 1), D, dst_transform=T, dst_crs='EPSG:32606', resampling=how, dst_nodata=nod)
        except Exception as e: print('fehlt', p[-60:], str(e)[:80])
        return D
    with Pool(6) as ex: return list(ex.map(one, srcs))
def dem(r, n):                                           # Punkte statt Flächen: halbe Zelle grösser
    d = 2 * r / (n - 1); P = [f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N{a}_00_W{o:03d}_00_DEM/Copernicus_DSM_COG_10_N{a}_00_W{o:03d}_00_DEM.tif' for a in (64, 65) for o in (147, 148, 149, 150)]
    return np.maximum(np.max(warp(P, r + d / 2, n, Resampling.average, np.float32, -999), 0), 90)
def pack(H):                                             # Vorhersage links + oben - links oben, Rest in 1 Byte, sonst 127 und 2 Bytes
    h = np.round(H).astype(int); p = np.zeros_like(h); p[1:, 1:] = h[1:, :-1] + h[:-1, 1:] - h[:-1, :-1]; p[0, 1:] = h[0, :-1]; p[1:, 0] = h[:-1, 0]; out = bytearray()
    for d in (h - p).ravel().tolist():
        if -127 <= d <= 126: out.append(d & 255)
        else: d += 32768; out += bytes([127, d >> 8, d & 255])
    return base64.b64encode(bytes(out)).decode()
def bild(half, n):
    L = []
    for k in ('B04', 'B03', 'B02'): L.append(np.max(warp([S2 % (t, t, k) for t in ('VS', 'VT')], half, n, Resampling.cubic, np.float32, 0), 0))
    a = np.stack(L, 2); print('Reflexion', np.percentile(a, [2, 50, 98])); v = np.clip((a - 700) / 9000, 0, 1.4); l = v.mean(2, keepdims=True); v = l + (v - l) * 0.75
    v = v / (0.30 + v) * 1.25; return (255 * np.clip(v, 0, 1) ** 0.92).astype(np.uint8)
def cover(half, n):
    P = [f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N63W{o}_Map.tif' for o in (147, 150)]
    return np.max(warp(P, half, n, Resampling.nearest, np.uint8, 0), 0)
if __name__ == '__main__':
    Hi, Ho = dem(RIN, NIN), dem(ROUT, NOUT); g = np.linspace(-RIN, RIN, NIN); X, Z = np.meshgrid(g, g); L = np.hypot(B[0] - A[0], B[1] - A[1]); ux, uz = (B[0] - A[0]) / L, (B[1] - A[1]) / L
    s, q = np.abs(X * ux + Z * uz), np.abs(-X * uz + Z * ux); w = np.clip((2600 - np.hypot(np.maximum(s - L / 2, 0), np.maximum(q - 300, 0))) / 1500, 0, 1); Hi = Hi * (1 - w) + ELEV * w      # Flugplatz eben
    C = cover(8000, 1600); m = lambda k: (np.isin(C, k) * 255).astype(np.uint8); G = C == 50                                        # 10 m je Bildpunkt
    rng, H = np.random.default_rng(4), []                                                                                         # Häuser: wo WorldCover bebaut meldet, Raster von 40 m
    for j in range(2, 1598, 4):
        for i in range(2, 1598, 4):
            x, z = -8000 + i * 10, -8000 + j * 10; f = G[j - 2:j + 2, i - 2:i + 2].mean(); sx, qx = abs(x * ux + z * uz), abs(-x * uz + z * ux)
            if f > 0.55 and not (sx < 2500 and qx < 1500) and rng.random() < 0.5: H.append((x + int(rng.integers(-6, 7)), z + int(rng.integers(-6, 7)), round(float(G[max(0, j - 20):j + 20, max(0, i - 20):i + 20].mean()) * 9)))
    H.sort(key=lambda h: h[0] ** 2 + h[1] ** 2); H = H[:3600]; print('Häuser', len(H), 'Schwellen', A, B, 'Höhe', Hi.min(), Hi.max())
    json_ = {'a': [round(v, 1) for v in A], 'b': [round(v, 1) for v in B], 'in': {'r': RIN, 'n': NIN, 'b': pack(Hi)}, 'out': {'r': ROUT, 'n': NOUT, 'b': pack(Ho)}, 'h': base64.b64encode(np.array([(x, z, k) for x, z, k in H], '<i2').tobytes()).decode()}
    open(os.path.join(OUT_DIR, 'fairbanks-data.js'), 'w').write('/* Höhen: Copernicus DEM GLO-30. Häuser: aus ESA WorldCover 2021 (CC BY 4.0). Raster siehe werkzeug/gelaende.py */\nwindow.FAIRBANKS=' + json.dumps(json_, separators=(',', ':')) + ';\n')
    save = lambda a, n, q: (Image.fromarray(a).save(os.path.join(OUT_DIR, n), quality=q, method=6), print(n, os.path.getsize(os.path.join(OUT_DIR, n)) // 1024, 'KB'))
    if 'daten' not in sys.argv:
        save(np.dstack([m([10, 20]), m([50]), m([80])]), 'fairbanks-maske.webp', 40)
        with Pool(2) as ex: a, b = ex.map(lambda q: bild(*q), [(20000, 3072), (6000, 1600)])
        save(a, 'fairbanks-bild.webp', 72); save(b, 'fairbanks-nah.webp', 80)
