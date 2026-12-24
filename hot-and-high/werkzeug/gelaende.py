# Gelände und Bilder um den Flughafen El Alto (La Paz): Copernicus DEM GLO-30 und Sentinel-2 (21. und 24.6.2026, wolkenlos). Schreibt nach out/.
# Aufruf: python3 gelaende.py   (braucht rasterio, scipy, pyproj, pillow, numpy). Danach platz.py und gebaeude.py.
import rasterio, numpy as np, os, base64, json
from rasterio.windows import from_bounds
from scipy.ndimage import map_coordinates
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer
from PIL import Image
os.environ['GDAL_DISABLE_READDIR_ON_OPEN'] = 'EMPTY_DIR'
# Ursprung: Schwelle 10 (Westende, OpenStreetMap); x nach Osten, z nach Süden, km
LAT0, LON0 = -16.5127272, -68.2109724
LAT1, LON1 = -16.5139194, -68.1736343
KZ = 110.665; KX = 111.32 * np.cos(np.radians(16.513)) * 1.0003
E10, E28 = 13110 * .3048, 13314 * .3048          # Schwellenhöhen nach OurAirports
lonlat = lambda x, z: (LON0 + x / KX, LAT0 - z / KZ)
D = {}
def dem(la, lo):
    if (la, lo) not in D:
        n = f'Copernicus_DSM_COG_10_S{-la:02d}_00_W{-lo:03d}_00_DEM'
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
NB = (-20, 28, -14, 14); FB = (-70, 90, -74, 66)
x1, z1 = (LON1 - LON0) * KX, -(LAT1 - LAT0) * KZ; L = np.hypot(x1, z1); ux, uz = x1 / L, z1 / L
TR = Transformer.from_crs(4326, 32719, always_xy=True)
Q = '/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/19/'
def layer(B, W, Hh, ov, tiles, day):
    xs = (np.arange(W) + .5) / W * (B[1] - B[0]) + B[0]; zs = (np.arange(Hh) + .5) / Hh * (B[3] - B[2]) + B[2]; E, N = TR.transform(*lonlat(*np.meshgrid(xs, zs)))
    def rd(t):
        try:
            with rasterio.open(f'{Q}{t[0]}/{t[1:]}/2026/6/S2C_19{t}_202606{day}_0_L2A/TCI.tif', **({} if ov is None else dict(overview_level=ov))) as r:
                b = r.bounds; l, bo, ri, to = max(b.left, E.min() - 400), max(b.bottom, N.min() - 400), min(b.right, E.max() + 400), min(b.top, N.max() + 400)
                if ri <= l or to <= bo: return None
                wi = from_bounds(l, bo, ri, to, r.transform).round_offsets().round_lengths(); return r.read(window=wi), r.window_transform(wi)
        except Exception as e: print(t, day, str(e)[:90]); return None
    with ThreadPoolExecutor(6) as p: R = list(p.map(rd, tiles))
    C = np.zeros((Hh, W, 3), np.float32); got = np.zeros((Hh, W), bool)
    for r in R:
        if r is None: continue
        a, f = r; v, u = (N - f.f) / f.e - .5, (E - f.c) / f.a - .5; m = (v > 0) & (u > 0) & (v < a.shape[1] - 1) & (u < a.shape[2] - 1) & ~got; c = np.stack([map_coordinates(k.astype(np.float32), [v[m], u[m]], order=1) for k in a], 1); ok = c.min(1) > 0
        iy, ix = np.where(m); C[iy[ok], ix[ok]] = c[ok]; got[iy[ok], ix[ok]] = True
    return C, got
def image(B, W, Hh, ov):   # Westen vom 24.6., Osten vom 21.6. (Satellitenbahnen); weicher Übergang bei x = 5 bis 10 km
    A, ga = layer(B, W, Hh, ov, ['KEB', 'LEC', 'KDB', 'LDC'], 24); C, gc = layer(B, W, Hh, ov, ['KEB', 'LEC', 'KFB', 'LFC'], 21)
    zs = (np.arange(Hh) + .5) / Hh * (B[3] - B[2]) + B[2]; X = np.broadcast_to(((np.arange(W) + .5) / W * (B[1] - B[0]) + B[0])[None], (Hh, W)) + zs[:, None] * .22; w = np.clip((X - 5) / 5, 0, 1); w = np.where(ga & gc, w, np.where(gc, 1, 0))[..., None]
    print('ohne Bild', 1 - (ga | gc).mean()); return A * (1 - w) + C * w, ga | gc
def tone(C):
    a = C.clip(0, 255) / 255; a = np.clip(a * 1.22 + .02, 0, 1) ** .95; g = a.mean(2, keepdims=True); a = g + (a - g) * .72; q = np.where(g > .62, .62 + (g - .62) * .62, g); return (a * q / np.maximum(g, 1e-3)).clip(0, 1)
if __name__ == '__main__':
    os.makedirs('out', exist_ok=True); d = .1; H = grid(*NB, d, 2)
    X, Z = np.meshgrid(np.arange(H.shape[1]) * d + NB[0], np.arange(H.shape[0]) * d + NB[2]); s = X * ux + Z * uz; q = np.abs(-X * uz + Z * ux)
    at = lambda x, z: H[int(round((z - NB[2]) / d)), int(round((x - NB[0]) / d))]
    print('Schwelle 28', x1, z1, 'Länge', L, 'Kurs', np.degrees(np.arctan2(x1, -z1)) % 360, 'DEM', [round(float(at(ux * k, uz * k)), 1) for k in (-.5, 0, 1, 2, 3, 4, 4.5)], E10, E28)
    hr = E10 + (E28 - E10) * np.clip(s / L, 0, 1); w = np.clip(1 - (q - .15) / .3, 0, 1) * np.clip(1 - (np.maximum(-s, s - L) - .15) / .4, 0, 1); w = w * w * (3 - 2 * w); H = H * (1 - w) + hr * w
    df = .4; F = grid(*FB, df, 2); print(H.shape, H.min(), H.max(), F.shape, F.min(), F.max())
    o = dict(near=dict(nx=H.shape[1], nz=H.shape[0], x0=NB[0], z0=NB[2], d=d, u=1, b=enc(H, 1)), far=dict(nx=F.shape[1], nz=F.shape[0], x0=FB[0], z0=FB[2], d=df, u=4, b=enc(F, 4)))
    open('out/lapaz-daten.js', 'w').write('/* Gelände: Copernicus DEM GLO-30, © DLR e.V. 2010-2014 und © Airbus Defence and Space GmbH 2014-2018, bereitgestellt unter COPERNICUS durch die Europäische Union und ESA. Gebaut mit werkzeug/gelaende.py */\nwindow.LAPAZ=' + json.dumps(o, separators=(',', ':')) + ';\n')
    C, g = image(NB, 4800, 2800, None); np.save('out/nah_roh.npy', C.astype(np.uint8)); Image.fromarray((tone(C) * 255).astype(np.uint8)).save('out/lapaz.webp', quality=66, method=4)
    C, g = image(FB, 2000, 1750, 2); C[~g] = (120, 95, 70); Image.fromarray((tone(C) * 255).astype(np.uint8)).save('out/altiplano.webp', quality=64, method=4)
