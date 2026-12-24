# Holt Höhen (Terrain Tiles, AWS Open Data) und das Satellitenbild (Sentinel-2 vom 4. und 9. August 2020, vier Wochen vor dem Creek Fire)
# für die Sierra Nevada zwischen Fresno und Mammoth Lakes und schreibt:
#   sierra-data.js  Höhenraster 400 m · sierra-bild.webp ganzes Gebiet, 50 m je Bildpunkt · sierra-licht.webp Neigung des Geländes (R Ost, G Süd), 62 m
#   fresno-bild.webp 16 km um den Flughafen, 8 m je Bildpunkt
# Lage: x = (Länge − LON0) · KX, z = −(Breite − LAT0) · KZ in km, Ursprung = Feuer im Tal des San Joaquin River.
# Aufruf: python3 wildfire-smoke/werkzeug/gelaende.py   (braucht numpy, pillow, rasterio, scipy)
import base64, concurrent.futures as cf, io, json, os, sys, urllib.request, numpy as np, rasterio
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling
from rasterio.transform import from_bounds
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LON0, LAT0, KX, KZ = -119.30, 37.28, 88.57, 111.2
X0, X1, Z0, Z1, CELL = -96, 64, -64, 76, .4
FAT = ((-119.718018 - LON0) * KX, -(36.775767 - LAT0) * KZ)
lon = lambda x: LON0 + x / KX
lat = lambda z: LAT0 - z / KZ
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MULTIRANGE='YES', GDAL_HTTP_MERGE_CONSECUTIVE_RANGES='YES')
def dem(xs, zs, Z):
    n = 256 * 2 ** Z; px = lambda lo: (lo + 180) / 360 * n - .5; py = lambda la: (1 - np.arcsinh(np.tan(np.radians(la))) / np.pi) / 2 * n - .5
    U, W = px(lon(xs)), py(lat(zs)); c0, c1, r0, r1 = int(U.min() // 256), int((U.max() + 2) // 256), int(W.min() // 256), int((W.max() + 2) // 256); B = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256), np.float32)
    def get(j): return j, np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{j[0]}/{j[1]}.png', timeout=60).read())).convert('RGB')).astype(np.float32)
    with cf.ThreadPoolExecutor(16) as ex:
        for (c, r), a in ex.map(get, [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]): B[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    G = np.meshgrid(W - r0 * 256, U - c0 * 256, indexing='ij'); return map_coordinates(gaussian_filter(B, .6), G, order=1)
SZENEN = [f'{a}/{b}/{c}/2020/8/{s}_{a}{b}{c}_{d}_0_L2A' for s, d in (('S2A', '20200809'), ('S2B', '20200804')) for a, b, c in ((11, 'S', 'KB'), (11, 'S', 'LB'), (11, 'S', 'KA'), (11, 'S', 'LA'), (10, 'S', 'GG'), (10, 'S', 'GF'))]
def bild(x0, x1, z0, z1, W, H):
    t = from_bounds(lon(x0), lat(z1), lon(x1), lat(z0), W, H)
    def one(s):
        try:
            with rasterio.open(f'/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{s}/TCI.tif') as d, WarpedVRT(d, crs='EPSG:4326', transform=t, width=W, height=H, resampling=Resampling.average, nodata=0) as v: return v.read()
        except Exception as e: print(s, e); return np.zeros((3, H, W), np.uint8)
    with cf.ThreadPoolExecutor(6) as ex: L = list(ex.map(one, SZENEN))
    A = np.zeros((H, W, 3), np.uint8)
    for a in L: m = (A.sum(2) == 0) & (a.sum(0) > 0); A[m] = a.transpose(1, 2, 0)[m]
    print('Lücken', int((A.sum(2) == 0).sum())); return A
if __name__ == '__main__':
    xs, zs = np.arange(X0, X1 + .01, CELL), np.arange(Z0, Z1 + .01, CELL); H = np.maximum(dem(xs, zs, 9), 30)
    W, Q = 2560, 2240; fx, fz = X0 + (np.arange(W) + .5) / W * (X1 - X0), Z0 + (np.arange(Q) + .5) / Q * (Z1 - Z0); F = dem(fx, fz, 11); d = (X1 - X0) * 1000 / W; gz, gx = np.gradient(F, d)
    Image.fromarray(np.dstack([np.clip(128 + 160 * np.clip(g, -.8, .8), 0, 255).round().astype(np.uint8) for g in (gx, gz, gx * 0)])).save(f'{OUT}/sierra-licht.webp', quality=60, method=6)
    Image.fromarray(bild(X0, X1, Z0, Z1, 3200, 2800)).save(f'{OUT}/sierra-bild.webp', quality=66, method=6)
    Image.fromarray(bild(FAT[0] - 8, FAT[0] + 8, FAT[1] - 8, FAT[1] + 8, 2000, 2000)).save(f'{OUT}/fresno-bild.webp', quality=66, method=6)
    u = 6; h = np.round(H / u).astype(int); p = np.zeros_like(h); p[1:, 1:] = h[1:, :-1] + h[:-1, 1:] - h[:-1, :-1]; p[0, 1:] = h[0, :-1]; p[1:, 0] = h[:-1, 0]; r = h - p; r[0, 0] = 0; print('Rest', r.min(), r.max(), 'Höhe', H.min(), H.max()); assert abs(r).max() < 128
    s = base64.b64encode((r.ravel() & 255).astype(np.uint8).tobytes()).decode()
    open(f'{OUT}/sierra-data.js', 'w').write('/* Höhen: Terrain Tiles (AWS Open Data). Raster siehe werkzeug/gelaende.py */\nwindow.SIERRA=' + json.dumps({'x0': X0, 'z0': Z0, 'd': CELL, 'nx': len(xs), 'nz': len(zs), 'u': u, 'h0': int(h[0, 0]), 'b': s}, separators=(',', ':')) + ';\n')
