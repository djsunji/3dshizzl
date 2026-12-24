# Holt Höhen (Terrain Tiles, AWS Open Data) und Bodenbedeckung (ESA WorldCover 2021, CC BY 4.0) für die schottische Ostküste und schreibt
# schottland-data.js (Höhen 500 m für das ganze Gebiet, 100 m um Aberdeen, Abstand zur Küste, Häuser), schottland-boden.webp (ganzes Gebiet, 125 m) und aberdeen-boden.webp (32 km, 12 m).
# Farben der Bilder: R = Wald, G = bebaut, B = Wasser, je als Anteil 0 … 255. Sommerfarben rechnet erst der Shader.
# Lage: x = (Länge − LON0) · KX, z = −(Breite − LAT0) · KZ in km, Ursprung = Flughafen Aberdeen (EGPD).
# Aufruf: python3 sea-fog/werkzeug/gelaende.py   (braucht numpy, pillow, rasterio, scipy)
import base64, concurrent.futures as cf, io, json, os, urllib.request, numpy as np, rasterio
from rasterio.windows import from_bounds
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LON0, LAT0, KX, KZ = -2.19778, 57.2019, 60.4, 111.3
X0, X1, Z0, Z1, D, NAH, DN = -130, 110, -70, 150, .5, 16, .1
lon = lambda x: LON0 + x / KX
lat = lambda z: LAT0 - z / KZ
def dem(xs, zs, Z, s):
    n = 256 * 2 ** Z; px = lambda lo: (lo + 180) / 360 * n - .5; py = lambda la: (1 - np.arcsinh(np.tan(np.radians(la))) / np.pi) / 2 * n - .5
    U, W = px(lon(xs)), py(lat(zs)); c0, c1, r0, r1 = int(U.min() // 256), int((U.max() + 2) // 256), int(W.min() // 256), int((W.max() + 2) // 256); B = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256), np.float32)
    def get(j): return j, np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{j[0]}/{j[1]}.png', timeout=60).read())).convert('RGB')).astype(np.float32)
    with cf.ThreadPoolExecutor(16) as ex:
        for (c, r), a in ex.map(get, [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]): B[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    B = gaussian_filter(np.maximum(B, 0), s); G = np.meshgrid(W - r0 * 256, U - c0 * 256, indexing='ij'); return map_coordinates(B, G, order=1)
def cover(x0, x1, z0, z1, W, H, over):                 # Anteile Wald, bebaut, Wasser je Bildpunkt; over = Unterteilung je Bildpunkt; ohne Kachel = offenes Meer
    A = np.zeros((H * over, W * over), np.uint8); xs, zs = x0 + (np.arange(W * over) + .5) / (W * over) * (x1 - x0), z0 + (np.arange(H * over) + .5) / (H * over) * (z1 - z0); LO, LA = lon(xs), lat(zs)
    for la in (54, 57):
        for lo in (-6, -3, 0):
            ix, iy = np.nonzero((LO >= lo) & (LO < lo + 3))[0], np.nonzero((LA >= la) & (LA < la + 3))[0]
            if not len(ix) or not len(iy): continue
            u = f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N{la}{"W" if lo < 0 else "E"}{abs(lo):03d}_Map.tif'
            try:
                with rasterio.open(u) as d: w = from_bounds(LO[ix[0]], LA[iy[-1]], LO[ix[-1]], LA[iy[0]], d.transform); A[np.ix_(iy, ix)] = d.read(1, window=w, out_shape=(len(iy), len(ix)))
            except rasterio.errors.RasterioIOError as e: print('ohne Kachel', la, lo, str(e)[:90])
    A[A == 0] = 80; f = lambda m: (m.reshape(H, over, W, over).mean((1, 3)) * 255).round().astype(np.uint8)
    print(np.unique(A, return_counts=True)); return np.dstack([f(A == 10), f(A == 50), f(A == 80)])
def pack(H, u):                                        # Höhen in Schritten von u m, als Unterschied zu den Nachbarn (ein Byte)
    h = np.round(H / u).astype(int); p = np.zeros_like(h); p[1:, 1:] = h[1:, :-1] + h[:-1, 1:] - h[:-1, :-1]; p[0, 1:] = h[0, :-1]; p[1:, 0] = h[:-1, 0]; d = h - p; d[0, 0] = 0; print('Rest', d.min(), d.max(), 'Höhe', H.min(), H.max()); assert d.min() >= -128 and d.max() <= 127
    return {'u': u, 'h0': int(h[0, 0]), 'b': base64.b64encode((d.ravel() & 255).astype(np.uint8).tobytes()).decode()}
if __name__ == '__main__':
    xs, zs = np.arange(X0, X1 + D / 2, D), np.arange(Z0, Z1 + D / 2, D); xn = np.arange(-NAH, NAH + DN / 2, DN)
    B = cover(X0, X1, Z0, Z1, 1920, 1760, 4); Image.fromarray(B).save(f'{OUT}/schottland-boden.webp', quality=60, method=6)
    N = cover(-NAH, NAH, -NAH, NAH, 2560, 2560, 1); Image.fromarray(N).save(f'{OUT}/aberdeen-boden.webp', quality=52, method=6)
    W = lambda C, x0, x1, z0, z1, X, Z: map_coordinates(C[:, :, 2].astype(np.float32) / 255, np.meshgrid((Z - z0) / (z1 - z0) * C.shape[0] - .5, (X - x0) / (x1 - x0) * C.shape[1] - .5, indexing='ij'), order=1, mode='nearest')
    H = dem(xs, zs, 9, .9); H = np.maximum(H * np.where(H < 25, (1 - W(B, X0, X1, Z0, Z1, xs, zs)) ** .5, 1), 0); HN = dem(xn, xn, 12, 1.2); HN = np.maximum(HN * np.where(HN < 25, (1 - W(N, -NAH, NAH, -NAH, NAH, xn, xn)) ** .5, 1), 0)
    # Meer: zusammenhängendes Wasser auf Meereshöhe; Abstand zur Küste in km, im Land positiv, auf 1 km
    from scipy.ndimage import label
    c = np.asarray(Image.fromarray(B[:, :, 2]).resize((480, 440), Image.BOX)) > 127; L, _ = label(c); sea = L == L[220, 470]; S = np.where(sea, -distance_transform_edt(sea), distance_transform_edt(~sea)) * D; S = S.reshape(220, 2, 240, 2).mean((1, 3)); print('Küste', S.min(), S.max())
    g = N[:, :, 1].astype(float); g[g < 90] = 0; r = np.random.default_rng(4); k = r.choice(g.size, 9000, replace=False, p=g.ravel() / g.sum()); J, I = np.divmod(k, 2560); P = np.stack([(I + .5) / 80 - NAH, (J + .5) / 80 - NAH], 1); P = np.round(P * 1000).astype('<i2')   # Häuser, m
    o = {'x0': X0, 'z0': Z0, 'd': D, 'nx': len(xs), 'nz': len(zs), 'n': NAH, 'dn': DN, 'nn': len(xn), 'g': pack(H, 4), 'h': pack(HN, 2), 's': base64.b64encode(np.clip(np.round(S * 2), -127, 127).astype(np.int8).tobytes()).decode(), 'p': base64.b64encode(P.tobytes()).decode()}
    open(f'{OUT}/schottland-data.js', 'w').write('/* Höhen: Terrain Tiles (AWS Open Data). Küste und Häuser: ESA WorldCover 2021 (CC BY 4.0). Raster siehe werkzeug/gelaende.py */\nwindow.KUESTE=' + json.dumps(o, separators=(',', ':')) + ';\n')
