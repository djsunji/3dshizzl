# Holt Höhen (Terrain Tiles, AWS Open Data) und Bilder (ESA WorldCover Sentinel-2-Komposit 2021) und dreht sie in die Achsen des Modells.
# Aufruf: python3 gelaende.py <Zielordner>   (braucht rasterio, numpy, scipy, pillow)
import sys, os, io, base64, math, json, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter, zoom as nzoom
import rasterio
from rasterio.env import Env
from rasterio.enums import Resampling
OUT = sys.argv[1]; CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cache'); os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
S2 = '/vsicurl/https://esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/'
R = 6371008.8
# Name: Mitte (Breite, Länge), Richtung der x-Achse (Grad rechtweisend), x0, x1, z0, z1 (m), Bildbreite, Höhengitter nx, Zoom der Höhen, Grobstufe der Bilder
JOBS = {
  'sierra-nah': (36.80, -118.36, 68, -24000, 48000, -24000, 24000, 2400, 480, 11, 2),
  'sierra-weit': (36.80, -118.36, 68, -100000, 124000, -84000, 84000, 2048, 320, 9, 8),
  'gulf-nah': (-17.7506, 139.5357, 222, -21000, 21000, -14000, 14000, 2100, 180, 11, 2),
  'gulf-weit': (-17.7506, 139.5357, 222, -130000, 130000, -104000, 104000, 2048, 180, 8, 8),
  'carpentaria': (-15.0, 140.6, 90, -700000, 700000, -560000, 560000, 2048, 200, 7, 16),
}
def ll(lat0, lon0, hdg, x, z):
    # x nach hdg, z nach rechts davon; Kugel, grosskreistreu um die Mitte (azimutal, flächennah genug)
    a = math.radians(hdg); e = x * math.sin(a) + z * math.cos(a); n = x * math.cos(a) - z * math.sin(a)
    d = np.hypot(e, n) / R; b = np.arctan2(e, n); p0 = math.radians(lat0)
    p = np.arcsin(math.sin(p0) * np.cos(d) + math.cos(p0) * np.sin(d) * np.cos(b)); l = math.radians(lon0) + np.arctan2(np.sin(b) * np.sin(d) * math.cos(p0), np.cos(d) - math.sin(p0) * np.sin(p))
    return np.degrees(p), np.degrees(l)
def dem_tile(z, x, y):
    f = os.path.join(CACHE, f'{z}-{x}-{y}.png')
    if not os.path.exists(f):
        for k in range(4):
            try: open(f, 'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', timeout=60).read()); break
            except Exception as e: err = e
        else: raise err
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def dem(lat, lon, z):
    n = 2 ** z * 256; X = (lon + 180) / 360 * n; p = np.radians(lat); Y = (1 - np.log(np.tan(p) + 1 / np.cos(p)) / math.pi) / 2 * n
    x0, x1, y0, y1 = int(X.min() // 256), int(X.max() // 256), int(Y.min() // 256), int(Y.max() // 256)
    L = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with ThreadPoolExecutor(8) as ex: T = list(ex.map(lambda t: dem_tile(z, *t), L))
    M = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for (x, y), t in zip(L, T): M[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = t
    return map_coordinates(M, [Y - y0 * 256 - 0.5, X - x0 * 256 - 0.5], order=1, mode='nearest')
def s2_tile(la, lo, dec):
    f = os.path.join(CACHE, f's2-{la}-{lo}-{dec}.npy')
    if os.path.exists(f): return np.load(f)
    a = f"{'N' if la >= 0 else 'S'}{abs(la):02d}"; b = f"{'E' if lo >= 0 else 'W'}{abs(lo):03d}"; m = 12000 // dec
    try:
        with rasterio.open(f'{S2}{a}/ESA_WorldCover_10m_2021_v200_{a}{b}_S2RGBNIR.tif') as r: q = r.read([1, 2, 3], out_shape=(3, m, m), resampling=Resampling.average)
    except rasterio.errors.RasterioIOError as e:
        print('  fehlt', a, b, str(e)[:60]); q = np.zeros((3, m, m), np.uint16)
    np.save(f, q); return q
def s2(lat, lon, dec):
    m = 12000 // dec; A = np.zeros((3,) + lat.shape, np.float32); L = sorted({(int(a), int(b)) for a, b in zip(np.floor(lat).ravel()[::97], np.floor(lon).ravel()[::97])} | {(int(math.floor(a)), int(math.floor(b))) for a in (lat.min(), lat.max()) for b in (lon.min(), lon.max())})
    with ThreadPoolExecutor(6) as ex: T = list(ex.map(lambda t: s2_tile(*t, dec), L))
    for (la, lo), t in zip(L, T):
        k = (np.floor(lat) == la) & (np.floor(lon) == lo)
        if not k.any(): continue
        yy = (la + 1 - lat[k]) * m - 0.5; xx = (lon[k] - lo) * m - 0.5
        for c in range(3): A[c][k] = map_coordinates(t[c].astype(np.float32), [yy, xx], order=1, mode='nearest')
    return A
data = {}
with Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MAX_RETRY=4, GDAL_HTTP_RETRY_DELAY=1):
  for name, (la, lo, hdg, x0, x1, z0, z1, W, nx, zm, dec) in JOBS.items():
    if len(sys.argv) > 2 and name not in sys.argv[2:]: continue
    H = round(W * (z1 - z0) / (x1 - x0)); X, Z = np.meshgrid(x0 + (np.arange(W) + 0.5) / W * (x1 - x0), z0 + (np.arange(H) + 0.5) / H * (z1 - z0)); lat, lon = ll(la, lo, hdg, X, Z)
    A = s2(lat, lon, dec); h = dem(lat, lon, zm); np.save(os.path.join(CACHE, name + '-rgb.npy'), A.astype(np.uint16)); np.save(os.path.join(CACHE, name + '-h.npy'), h)
    nz = round(nx * (z1 - z0) / (x1 - x0)); gx, gz = np.meshgrid(np.linspace(x0, x1, nx + 1), np.linspace(z0, z1, nz + 1)); a, b = ll(la, lo, hdg, gx, gz); g = dem(a, b, zm); np.save(os.path.join(CACHE, name + '-g.npy'), g)
    print(name, W, H, 'Gitter', g.shape, 'Höhe', g.min(), g.max(), 'Reflexion', [float(np.percentile(A[c], q)) for c in range(3) for q in (2, 50, 98)])
# ---- Bilder glätten und schreiben: Meer ohne Kachelkanten, Alpha 200 = Wasser, 255 = Land; Höhen als uint16 (Dezimeter + 1000 m) in base64
from scipy.ndimage import distance_transform_edt
SEA, SHAL = np.array([0.030, 0.085, 0.115]), np.array([0.105, 0.225, 0.215])
for name, (la, lo, hdg, x0, x1, z0, z1, W, nx, zm, dec) in JOBS.items():
    a = np.load(os.path.join(CACHE, name + '-rgb.npy')).astype(np.float32) / 10000; h = np.load(os.path.join(CACHE, name + '-h.npy')); g = np.load(os.path.join(CACHE, name + '-g.npy'))
    nul = a.sum(0) < 0.02; mpx = (x1 - x0) / W
    if name.startswith('sierra'): water = nul; a[:, nul] = np.array([0.02, 0.045, 0.07])[:, None]
    else:
        a = np.where(nul, 0, a); w = nul | ((a[2] > a[0] * 1.06) & (a[0] < 0.13) & (h < 6)); w = gaussian_filter(w.astype(np.float32), 2.0) > 0.5
        if name == 'gulf-nah': w = nul | ((a[1] > a[0] * 1.02) & (a[0] < 0.10) & (h < 8)); w = gaussian_filter(w.astype(np.float32), 1.2) > 0.5
        water = w
        if name != 'gulf-nah':
            d = distance_transform_edt(w) * mpx; k = np.clip(d / 26000, 0, 1) ** 0.7; n = gaussian_filter(np.random.default_rng(3).standard_normal(w.shape), 26); n = n / n.std() * 0.05
            sea = SHAL[:, None, None] * (1 - k) + SEA[:, None, None] * k; sea = sea * (1 + n); e = np.clip(d / (mpx * 3), 0, 1); a = np.where(w, np.where(nul, sea, a * (1 - e) + sea * e), a)
        g = np.maximum(g, 0)
    im = np.clip(a * 2.15, 0, 1); im = np.where(im <= 0.0031308, im * 12.92, 1.055 * im ** (1 / 2.4) - 0.055)
    o = np.dstack([im.transpose(1, 2, 0) * 255, np.where(water, 200, 255)]).round().clip(0, 255).astype(np.uint8)
    Image.fromarray(o, 'RGBA').save(os.path.join(OUT, name + '.webp'), quality=74, method=5, exact=True, alpha_quality=100)
    if name != 'gulf-nah': q = np.clip(np.round((g + 1000) * 10), 0, 65535).astype('<u2'); data[name] = dict(nx=q.shape[1], nz=q.shape[0], x0=x0, x1=x1, z0=z0, z1=z1, h=base64.b64encode(q.tobytes()).decode())
    else: data[name] = dict(x0=x0, x1=x1, z0=z0, z1=z1)
open(os.path.join(OUT, 'gelaende-data.js'), 'w').write('// Höhen aus Terrain Tiles (AWS Open Data), geschrieben von werkzeug/gelaende.py\nwindow.GW_LAND = ' + json.dumps(data, separators=(',', ':')) + ';\n')
