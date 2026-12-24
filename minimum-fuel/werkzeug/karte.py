# Karte der Ostküste (Norfolk bis Boston) und Ausschnitt New York für minimum-fuel/: Sentinel-2 L2A (Echtfarben, AWS Open Data) für das Land,
# Meerestiefe und Küste aus Terrain Tiles (AWS Open Data). Ergebnis: ny-weit.webp, ny-nah.webp. Je Kachel die Aufnahme mit den wenigsten Wolken.
# Aufruf: python3 werkzeug/karte.py <Arbeitsordner>   (braucht rasterio, numpy, scipy, pillow, pyproj)
import sys, os, io, json, math, urllib.request, re
from concurrent.futures import ThreadPoolExecutor
import numpy as np, rasterio
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling
from rasterio.transform import from_bounds
from pyproj import Transformer
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, binary_erosion, median_filter
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MAX_RETRY='4', GDAL_HTTP_RETRY_DELAY='1')
W = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); S3 = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
def get(u):
    for k in range(4):
        try: return urllib.request.urlopen(u, timeout=60).read()
        except Exception as e:
            err = e
    raise err
KARTEN = {'ny-weit': (-77.0, 36.4, -70.2, 42.8, 2048, 2536), 'ny-nah': (-74.35, 40.2, -73.05, 41.1, 2048, 1870)}   # Seitenverhältnis bei 40.5 Grad Nord
def kacheln(b):
    s = set()
    for lo in np.arange(b[0], b[2] + .01, .3):
        for la in np.arange(b[1], b[3] + .01, .3):
            z = int((lo + 180) // 6) + 1; e, n = Transformer.from_crs(4326, 32600 + z, always_xy=True).transform(lo, la)
            col = ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'][(z - 1) % 3][int(e // 1e5) - 1]; r = 'ABCDEFGHJKLMNPQRSTUV'[(int(n // 1e5) + (5 if z % 2 == 0 else 0)) % 20]
            s.add(f"{z}/{'S' if la < 40 else 'T'}/{col}{r}")
    return sorted(s)
def beste(k):
    c = []
    for y, m in [(2025, 9), (2025, 10), (2025, 8), (2024, 9), (2024, 10)]:
        x = get(f'{S3}?list-type=2&prefix=sentinel-s2-l2a-cogs/{k}/{y}/{m}/&delimiter=/').decode()
        for p in re.findall(r'<Prefix>([^<]+_L2A/)</Prefix>', x):
            n = p.rstrip('/').split('/')[-1]
            try: q = json.loads(get(f'{S3}{p}{n}.json'))['properties']
            except Exception: continue
            c.append((q.get('eo:cloud_cover', 100) + q.get('s2:nodata_pixel_percentage', q.get('sentinel:data_coverage') and 100 - q['sentinel:data_coverage'] or 50) * .6, S3 + p + 'TCI.tif'))
        if len([1 for a in c if a[0] < 3]) >= 2: break
    return [u for _, u in sorted(c)[:3]]
def bild(name, urls, H):
    lo0, la0, lo1, la1, w, h = KARTEN[name]; o = np.zeros((h, w, 3), np.uint8); nass = np.zeros((h, w), np.float32); tr = from_bounds(lo0, la0, lo1, la1, w, h)
    def lies(u):
        def band(b):
            with rasterio.open('/vsicurl/' + u.replace('TCI', b), overview_level=2 if name == 'ny-weit' else 0) as r, WarpedVRT(r, crs='EPSG:4326', transform=tr, width=w, height=h, resampling=Resampling.average, nodata=0) as v: return v.read().transpose(1, 2, 0)
        try:
            q = band('TCI'); g = n = None
            if name == 'ny-nah': g, n = [band(b)[..., 0].astype(np.float32) for b in ('B03', 'B08')]   # Wasser: im nahen Infrarot dunkler als im Grün
            return q, None if g is None else (g - n) / np.maximum(g + n, 1)
        except Exception as e: print(u, e)
    for stufe in range(3):
        with ThreadPoolExecutor(4) as ex:
            for q in ex.map(lies, [u[stufe] for u in urls if len(u) > stufe]):
                if q is None: continue
                q, nd = q; a = binary_erosion(q.min(2) > 0, iterations=3); l = a & (H > 0) & (q.min(2) < 175)
                if l.sum() > 5000 and name == 'ny-weit': m0, s0 = q[l].mean(0), q[l].std(0); q = np.where(a[..., None], np.clip((q - m0) * (1 + .6 * (np.array([24., 20, 18]) / s0 - 1)) + m0 + .75 * (np.array([62., 72, 50]) - m0), 1, 255), 0).astype(np.uint8)   # Aufnahmen verschiedener Tage angleichen
                hell = q.min(2) > 175; leer = o.max(2) == 0; m = a & leer & (~hell if stufe < 2 else True); o[m] = q[m]
                if nd is not None: nass[m] = nd[m]
    return o, nass
def hoehe(name):
    lo0, la0, lo1, la1, w, h = KARTEN[name]; z = 8 if name == 'ny-weit' else 9; n = 2 ** z
    X = lambda lo: (lo + 180) / 360 * n; Y = lambda la: (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n
    x0, x1, y0, y1 = int(X(lo0)), int(X(lo1)), int(Y(la1)), int(Y(la0)); M = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    def t(a):
        i, j = a; q = np.asarray(Image.open(io.BytesIO(get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{i}/{j}.png'))).convert('RGB')).astype(np.float32); return i, j, q[..., 0] * 256 + q[..., 1] + q[..., 2] / 256 - 32768
    with ThreadPoolExecutor(8) as ex:
        for i, j, q in ex.map(t, [(i, j) for i in range(x0, x1 + 1) for j in range(y0, y1 + 1)]): M[(j - y0) * 256:(j - y0 + 1) * 256, (i - x0) * 256:(i - x0 + 1) * 256] = q
    lo = lo0 + (np.arange(w) + .5) / w * (lo1 - lo0); la = la1 - (np.arange(h) + .5) / h * (la1 - la0)
    px = np.array([(X(a) - x0) * 256 - .5 for a in lo]); py = np.array([(Y(a) - y0) * 256 - .5 for a in la]); return map_coordinates(M, np.meshgrid(py, px, indexing='ij'), order=1, mode='nearest')
f = os.path.join(W, 'szenen.json')
if os.path.exists(f): SZ = json.load(open(f))
else:
    K = sorted(set(sum([kacheln(b[:4]) for b in KARTEN.values()], [])))
    with ThreadPoolExecutor(8) as ex: SZ = dict(zip(K, ex.map(beste, K)))
    json.dump(SZ, open(f, 'w'), indent=1); print({k: len(v) for k, v in SZ.items()})
for name in KARTEN:
    r = os.path.join(W, name + '-roh.png')
    H = hoehe(name)
    if not os.path.exists(r): b, nass = bild(name, [SZ[k] for k in kacheln(KARTEN[name][:4])], H); Image.fromarray(b).save(r); np.save(r + '.npy', nass)
    c = np.asarray(Image.open(r)).astype(np.float32); nass = np.load(r + '.npy')
    d = np.clip(-H, 0, 3000); t = np.clip(np.log1p(d / 6) / math.log1p(500), 0, 1)[..., None]; see = np.array([74, 128, 150]) * (1 - t) + np.array([18, 52, 92]) * t
    g = np.gradient(gaussian_filter(H, 1.2)); li = np.clip(1 + (g[0] * .6 + g[1] * .6) * (.02 if name == 'ny-weit' else .012), .7, 1.35)[..., None]
    fehlt = (c.max(2) == 0)[..., None]; land = np.where(fehlt, np.array([88, 100, 74]), 255 * (c / 255) ** .72) * (np.where(H[..., None] > 0, li, 1) if name == 'ny-weit' else 1)
    m = np.clip(gaussian_filter((H <= 0 if name == 'ny-weit' else (median_filter(nass, 3) > .02) | (c.max(2) == 0)).astype(np.float32), .7), 0, 1)[..., None]; o = land * (1 - m) + see * m
    Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(os.path.join(HERE, '..', name + '.webp'), quality=82, method=6); print(name, os.path.getsize(os.path.join(HERE, '..', name + '.webp')))
