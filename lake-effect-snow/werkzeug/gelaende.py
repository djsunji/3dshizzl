# Holt Höhen (Terrain Tiles, AWS Open Data) und Bodenbedeckung (ESA WorldCover 2021, CC BY 4.0) für Eriesee und Ontariosee und schreibt
# seen-data.js (Höhenraster 1 km, Anteil Wasser), seen-boden.webp (ganzes Gebiet, 250 m) und buffalo-boden.webp (48 km um den Flughafen, 23 m).
# Farben der Bilder: R = Wald, G = bebaut, B = Wasser, je als Anteil 0 … 255. Schnee und Winterfarben rechnet erst der Shader.
# Lage: x = (Länge − LON0) · KX, z = −(Breite − LAT0) · KZ in km, Ursprung = Flughafen Buffalo (KBUF).
# Aufruf: python3 lake-effect-snow/werkzeug/gelaende.py   (braucht numpy, pillow, rasterio, scipy)
import base64, concurrent.futures as cf, io, json, os, urllib.request, numpy as np, rasterio
from rasterio.windows import from_bounds
from scipy.ndimage import map_coordinates, zoom, gaussian_filter
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LON0, LAT0, KX, KZ = -78.7322, 42.9405, 81.5, 111.2
X0, X1, Z0, Z1 = -400, 260, -190, 190
lon = lambda x: LON0 + x / KX
lat = lambda z: LAT0 - z / KZ
def dem(xs, zs, Z):
    n = 256 * 2 ** Z; px = lambda lo: (lo + 180) / 360 * n - .5; py = lambda la: (1 - np.arcsinh(np.tan(np.radians(la))) / np.pi) / 2 * n - .5
    U, W = px(lon(xs)), py(lat(zs)); c0, c1, r0, r1 = int(U.min() // 256), int((U.max() + 2) // 256), int(W.min() // 256), int((W.max() + 2) // 256); B = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256), np.float32)
    def get(j): return j, np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{j[0]}/{j[1]}.png', timeout=60).read())).convert('RGB')).astype(np.float32)
    with cf.ThreadPoolExecutor(16) as ex:
        for (c, r), a in ex.map(get, [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]): B[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    B = gaussian_filter(B, .8); G = np.meshgrid(W - r0 * 256, U - c0 * 256, indexing='ij'); return map_coordinates(B, G, order=1)
def cover(x0, x1, z0, z1, W, H, over):                 # Anteile Wald, bebaut, Wasser je Bildpunkt; over = Unterteilung je Bildpunkt
    A = np.zeros((H * over, W * over), np.uint8); xs, zs = x0 + (np.arange(W * over) + .5) / (W * over) * (x1 - x0), z0 + (np.arange(H * over) + .5) / (H * over) * (z1 - z0); LO, LA = lon(xs), lat(zs)
    for la in (39, 42):
        for lo in (-84, -81, -78):
            ix, iy = np.nonzero((LO >= lo) & (LO < lo + 3))[0], np.nonzero((LA >= la) & (LA < la + 3))[0]
            if not len(ix) or not len(iy): continue
            with rasterio.open(f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N{la}W{-lo:03d}_Map.tif') as d:
                w = from_bounds(LO[ix[0]], LA[iy[-1]], LO[ix[-1]], LA[iy[0]], d.transform); A[np.ix_(iy, ix)] = d.read(1, window=w, out_shape=(len(iy), len(ix)))
    f = lambda m: (m.reshape(H, over, W, over).mean((1, 3)) * 255).round().astype(np.uint8)
    print(np.unique(A, return_counts=True)); return np.dstack([f(A == 10), f(A == 50), f(A == 80)])
if __name__ == '__main__':
    xs, zs = np.arange(X0, X1 + 1.), np.arange(Z0, Z1 + 1.); H = np.maximum(dem(xs, zs, 8), 60)
    B = cover(X0, X1, Z0, Z1, 2640, 1520, 3); Image.fromarray(B).save(f'{OUT}/seen-boden.webp', quality=62, method=6)
    N = cover(-24, 24, -24, 24, 2048, 2048, 2); Image.fromarray(N).save(f'{OUT}/buffalo-boden.webp', quality=50, method=6)
    w = np.asarray(Image.fromarray(B[:, :, 2]).resize((len(xs), len(zs)), Image.BOX)); h = np.round(H / 3).astype(int)
    p = np.zeros_like(h); p[1:, 1:] = h[1:, :-1] + h[:-1, 1:] - h[:-1, :-1]; p[0, 1:] = h[0, :-1]; p[1:, 0] = h[:-1, 0]; d = h - p; d[0, 0] = 0; print('Rest', d.min(), d.max(), 'Höhe', H.min(), H.max()); d = np.clip(d, -128, 127)
    bits = np.packbits((w > 127).ravel()); s = base64.b64encode((d.ravel() & 255).astype(np.uint8).tobytes()).decode()
    open(f'{OUT}/seen-data.js', 'w').write('/* Höhen: Terrain Tiles (AWS Open Data). Wasser: ESA WorldCover 2021 (CC BY 4.0). Raster siehe werkzeug/gelaende.py */\nwindow.SEEN=' + json.dumps({'x0': X0, 'z0': Z0, 'd': 1, 'nx': len(xs), 'nz': len(zs), 'u': 3, 'h0': int(h[0, 0]), 'b': s, 'w': base64.b64encode(bits.tobytes()).decode()}, separators=(',', ':')) + ';\n')
