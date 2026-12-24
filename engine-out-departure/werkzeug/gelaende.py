# Gelände und Bild des Inntals um Innsbruck: Copernicus DEM GLO-30 und Sentinel-2 (19.9.2025, wolkenlos). Schreibt nach out/.
# Aufruf: python3 gelaende.py   (braucht rasterio, scipy, pyproj, pillow, numpy)
import rasterio, numpy as np, os, base64, json
from rasterio.windows import from_bounds
from scipy.ndimage import map_coordinates, gaussian_filter
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer
from PIL import Image
os.environ['GDAL_DISABLE_READDIR_ON_OPEN'] = 'EMPTY_DIR'
# Ursprung: Schwelle 26 von Innsbruck; x nach Osten, z nach Süden, km
LAT0, LON0 = 47.261632, 11.357028
LAT8, LON8 = 47.258801, 11.330922
KZ = 111.17; KX = 111.32 * np.cos(np.radians(47.26)) * 1.0011
E26, E08 = 1900 * .3048, 1913 * .3048
lonlat = lambda x, z: (LON0 + x / KX, LAT0 - z / KZ)
D = {}
def dem(la, lo):
    if (la, lo) not in D:
        n = f'Copernicus_DSM_COG_10_N{la:02d}_00_E{lo:03d}_00_DEM'
        with rasterio.open(f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif') as r: D[la, lo] = (r.read(1), r.transform)
    return D[la, lo]
def height(lon, lat):
    o = np.zeros(lon.shape, np.float32)
    for la in range(int(np.floor(lat.min())), int(np.floor(lat.max())) + 1):
        for lo in range(int(np.floor(lon.min())), int(np.floor(lon.max())) + 1):
            m = (np.floor(lon) == lo) & (np.floor(lat) == la)
            if not m.any(): continue
            a, t = dem(la, lo); o[m] = map_coordinates(a, [(lat[m] - t.f) / t.e - .5, (lon[m] - t.c) / t.a - .5], order=1, mode='nearest')
    return o
def grid(x0, x1, z0, z1, d, ss):
    X = np.arange(x0, x1 + 1e-6, d); Z = np.arange(z0, z1 + 1e-6, d); s = 0
    for i in range(ss):
        for j in range(ss): s = s + height(*lonlat(*np.meshgrid(X + ((i + .5) / ss - .5) * d, Z + ((j + .5) / ss - .5) * d)))
    return s / ss / ss
def enc(H, u):   # Vorhersage aus drei Nachbarn, ein Byte je Differenz, 127 = Marke für zwei Bytes
    I = np.round(H / u).astype(np.int32); P = np.zeros_like(I); P[1:, 1:] = I[1:, :-1] + I[:-1, 1:] - I[:-1, :-1]; P[0, 1:] = I[0, :-1]; P[1:, 0] = I[:-1, 0]
    b = bytearray()
    for d in (I - P).ravel():
        if -127 <= d <= 126: b.append(int(d) & 255)
        else: v = int(d) + 32768; b += bytes([127, v >> 8, v & 255])
    return base64.b64encode(bytes(b)).decode()
NB = (-34, 14, -14, 12); d = .1; H = grid(*NB, d, 3)
x8, z8 = (LON8 - LON0) * KX, -(LAT8 - LAT0) * KZ; L = np.hypot(x8, z8); ux, uz = x8 / L, z8 / L
print('Schwelle 08', x8, z8, 'Länge', L, 'Kurs', np.degrees(np.arctan2(x8, -z8)) % 360)
X, Z = np.meshgrid(np.arange(H.shape[1]) * d + NB[0], np.arange(H.shape[0]) * d + NB[2]); s = X * ux + Z * uz; q = np.abs(-X * uz + Z * ux)
hr = E26 + (E08 - E26) * np.clip(s / L, 0, 1); w = np.clip(1 - (q - .15) / .2, 0, 1) * np.clip(1 - (np.maximum(-s, s - L) - .15) / .3, 0, 1); w = w * w * (3 - 2 * w)
print('DEM an der Schwelle 26', H[int(round(-NB[2] / d)), int(round(-NB[0] / d))], E26); H = H * (1 - w) + hr * w
FB = (-68, 48, -54, 44); df = .4; F = grid(*FB, df, 3); print(H.shape, H.min(), H.max(), F.shape, F.max())
o = dict(near=dict(nx=H.shape[1], nz=H.shape[0], x0=NB[0], z0=NB[2], d=d, u=1, b=enc(H, 1)), far=dict(nx=F.shape[1], nz=F.shape[0], x0=FB[0], z0=FB[2], d=df, u=4, b=enc(F, 4)))
os.makedirs('out', exist_ok=True)
open('out/inntal-daten.js', 'w').write('/* Gelände: Copernicus DEM GLO-30, © DLR e.V. 2010-2014 und © Airbus Defence and Space GmbH 2014-2018, bereitgestellt unter COPERNICUS durch die Europäische Union und ESA. Gebaut mit werkzeug/gelaende.py */\nwindow.INNTAL=' + json.dumps(o, separators=(',', ':')) + ';\n')
# Bild: alle Kacheln vom selben Tag
Q = '/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/32/T/'
TR = Transformer.from_crs(4326, 32632, always_xy=True)
def image(B, W, Hh, ov, tiles):
    xs = (np.arange(W) + .5) / W * (B[1] - B[0]) + B[0]; zs = (np.arange(Hh) + .5) / Hh * (B[3] - B[2]) + B[2]; E, N = TR.transform(*lonlat(*np.meshgrid(xs, zs)))
    def rd(t):
        try:
            with rasterio.open(f'{Q}{t}/2025/9/S2C_32T{t}_20250919_0_L2A/TCI.tif', **({} if ov is None else dict(overview_level=ov))) as r:
                b = r.bounds; l, bo, ri, to = max(b.left, E.min() - 400), max(b.bottom, N.min() - 400), min(b.right, E.max() + 400), min(b.top, N.max() + 400)
                if ri <= l or to <= bo: return None
                wi = from_bounds(l, bo, ri, to, r.transform).round_offsets().round_lengths(); return r.read(window=wi), r.window_transform(wi)
        except Exception as e: print(t, str(e)[:90]); return None
    with ThreadPoolExecutor(6) as p: R = list(p.map(rd, tiles))
    C = np.zeros((Hh, W, 3), np.float32); got = np.zeros((Hh, W), bool)
    for t, r in zip(tiles, R):
        if r is None: continue
        a, f = r; v, u = (N - f.f) / f.e - .5, (E - f.c) / f.a - .5; m = (v > 0) & (u > 0) & (v < a.shape[1] - 1) & (u < a.shape[2] - 1) & ~got; c = np.stack([map_coordinates(k.astype(np.float32), [v[m], u[m]], order=1) for k in a], 1); ok = c.min(1) > 0
        iy, ix = np.where(m); C[iy[ok], ix[ok]] = c[ok]; got[iy[ok], ix[ok]] = True
    print('ohne Bild', 1 - got.mean()); return C, got
def tone(C):
    a = C.clip(0, 255) / 255; a = np.clip(a * 1.75 + .035, 0, 1) ** .88; g = a.mean(2, keepdims=True); a = g + (a - g) * .70; q = np.where(g > .62, .62 + (g - .62) * .5, g); return (a * q / np.maximum(g, 1e-3)).clip(0, 1)
C, _ = image(NB, 4800, 2600, None, ['PT', 'PS', 'QT', 'NT']); Image.fromarray((tone(C) * 255).astype(np.uint8)).save('out/inntal.webp', quality=70, method=6)
C, g = image(FB, 1450, 1225, 2, ['PT', 'QT', 'PS', 'QS', 'NT', 'NS', 'PU', 'QU']); C[~g] = (34, 46, 26); Image.fromarray((tone(C) * 255).astype(np.uint8)).save('out/alpen.webp', quality=66, method=6)
