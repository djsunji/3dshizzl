# Bodenbedeckung für den Grossraum London aus ESA WorldCover 2021 (CC BY 4.0): Anteil bebaut, Wald und Wasser je Bildpunkt.
# Schreibt bebauung.webp (R = bebaut, G = Bäume, B = Wasser; 1024 × 1024 für 64 × 64 km, gleiche Lage wie steilanflug/fern.webp)
# und bebauung.js (dasselbe grob, 128 × 128, nur «bebaut»: daraus rechnet die Seite, wo die Luft wie warm ist).
# Aufruf: python3 urban-heat-islands/src/daten/bebauung.py   (braucht numpy, pillow, rasterio, pyproj, shapely)
import base64, os, sys, numpy as np, rasterio
from PIL import Image
from rasterio.windows import from_bounds
from rasterio.warp import transform
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '..', '..')
sys.path.insert(0, os.path.join(H, '..', '..', '..', 'steilanflug', 'src', 'daten'))
from geo import utm
N, OV = 1024, 5
u = (np.arange(N * OV) + .5) / (N * OV) * 64000 - 32000; A = np.zeros((N * OV, N * OV), np.uint8)
U = 'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N51%s_Map.tif'
X, Z = np.meshgrid(u, u); E, Nn = utm(X, Z); lo, la = transform('EPSG:32630', 'EPSG:4326', E.ravel(), Nn.ravel()); lo, la = np.reshape(lo, X.shape), np.reshape(la, X.shape)
for t in ('W003', 'E000'):
    with rasterio.open('/vsicurl/' + U % t) as d:
        a, b = max(lo.min(), d.bounds.left), min(lo.max(), d.bounds.right); w = from_bounds(a, la.min(), b, la.max(), d.transform).round_offsets().round_lengths(); D = d.read(1, window=w); T = d.window_transform(w)
        c, r = np.floor((lo - T.c) / T.a).astype(int), np.floor((la - T.f) / T.e).astype(int); m = (c >= 0) & (c < D.shape[1]) & (r >= 0) & (r < D.shape[0]) & (A == 0); A[m] = D[r[m], c[m]]
print(np.unique(A, return_counts=True))
f = lambda m, n: (m.reshape(n, N * OV // n, n, N * OV // n).mean((1, 3)) * 255).round().astype(np.uint8)
Image.fromarray(np.dstack([f(A == 50, N), f(A == 10, N), f(A == 80, N)])).save(OUT + '/bebauung.webp', quality=70, method=6)
g = f(A == 50, 128); open(OUT + '/bebauung.js', 'w').write('/* Bebaut in Grossraum London: ESA WorldCover 2021 (CC BY 4.0), 128 x 128, Anteil 0 ... 255. Gebaut mit src/daten/bebauung.py */\nwindow.BEBAUT="' + base64.b64encode(g.tobytes()).decode() + '";\n')
