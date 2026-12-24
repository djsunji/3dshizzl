# Holt das Gelände um den Flughafen Svalbard (Longyearbyen) aus dem Copernicus DEM GLO-30 und schreibt ../src/js/24-gelaende-daten.js.
# Aufruf: python3 gelaende.py   (braucht rasterio, numpy, scipy)
# Achsen wie im Modell: x nach Osten, z nach Süden, Meter, Ursprung in der Pistenmitte.
import rasterio, numpy as np, os, base64, json
from scipy.ndimage import map_coordinates, gaussian_filter
os.environ['GDAL_DISABLE_READDIR_ON_OPEN'] = 'EMPTY_DIR'
LAT0, LON0 = 78 + 14/60 + 46/3600, 15 + 27/60 + 56/3600
KZ = 111600.; KX = 111413. * np.cos(np.radians(LAT0))
D = {}
def dem(la, lo):
    if (la, lo) not in D:
        n = f'Copernicus_DSM_COG_10_N{la:02d}_00_E{lo:03d}_00_DEM'
        try:
            with rasterio.open(f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif') as r: D[la, lo] = (r.read(1), r.transform)
        except Exception as e: print(la, lo, str(e)[:80]); D[la, lo] = None
    return D[la, lo]
def height(x, z):
    lon, lat = LON0 + x / KX, LAT0 - z / KZ; o = np.zeros(x.shape, np.float32)
    for la in range(int(np.floor(lat.min())), int(np.floor(lat.max())) + 1):
        for lo in range(int(np.floor(lon.min())), int(np.floor(lon.max())) + 1):
            q = dem(la, lo)
            if q is None: continue
            a, t = q; m = (np.floor(lon) == lo) & (np.floor(lat) == la)
            o[m] = map_coordinates(a, [(lat[m] - t.f) / t.e - .5, (lon[m] - t.c) / t.a - .5], order=1, mode='nearest')
    return o
def grid(x0, x1, z0, z1, d, ss):
    X = np.arange(x0, x1 + 1, d); Z = np.arange(z0, z1 + 1, d); s = 0
    for i in range(ss):
        for j in range(ss):
            A, B = np.meshgrid(X + ((i + .5) / ss - .5) * d, Z + ((j + .5) / ss - .5) * d); s = s + height(A, B)
    return s / ss / ss
def enc(H, u):
    I = np.round(H / u).astype(np.int32); P = np.zeros_like(I)
    P[1:, 1:] = I[1:, :-1] + I[:-1, 1:] - I[:-1, :-1]; P[0, 1:] = I[0, :-1]; P[1:, 0] = I[:-1, 0]; b = bytearray()
    for d in (I - P).ravel():
        if -127 <= d <= 126: b.append(int(d) & 255)
        else: v = int(d) + 32768; b += bytes([127, v >> 8, v & 255])
    return base64.b64encode(bytes(b)).decode()
BRG = np.radians(105.35); ux, uz = np.sin(BRG), -np.cos(BRG)
def flat(H, x0, z0, d):   # Piste und Vorfeld eben auf 24 m
    X, Z = np.meshgrid(np.arange(H.shape[1]) * d + x0, np.arange(H.shape[0]) * d + z0); s = X * ux + Z * uz; q = -X * uz + Z * ux
    ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    w1 = (1 - ss((np.abs(s) - 1330) / 160)) * (1 - ss((np.abs(q) - 90) / 110)); w2 = (1 - ss((np.abs(s - 330) - 230) / 110)) * (1 - ss((np.abs(q - 160) - 150) / 90))
    w = np.maximum(w1, w2); return H * (1 - w) + 24 * w
N = (-7000, 9000, -6500, 6500); d = 50; H = grid(*N, d, 2); print('Höhe an der Piste', height(np.array([0., -1200 * ux, 1200 * ux]), np.array([0., -1200 * uz, 1200 * uz])))
H = flat(H, N[0], N[2], d); H[H < .8] = 0
F = (-42000, 42000, -38000, 38000); df = 400; G = grid(*F, df, 4); G[G < 2] = 0
print(H.shape, H.max(), G.shape, G.max())
o = dict(near=dict(nx=H.shape[1], nz=H.shape[0], x0=N[0], z0=N[2], d=d, u=1, b=enc(H, 1)), far=dict(nx=G.shape[1], nz=G.shape[0], x0=F[0], z0=F[2], d=df, u=4, b=enc(G, 4)))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'js', '24-gelaende-daten.js'), 'w').write('// Gelände um Longyearbyen: Copernicus DEM GLO-30, © DLR e.V. 2010-2014 und © Airbus Defence and Space GmbH 2014-2018, bereitgestellt unter COPERNICUS\n// durch die Europäische Union und ESA. Geschrieben von werkzeug/gelaende.py, nicht von Hand ändern.\nconst SVAL = ' + json.dumps(o, separators=(',', ':')) + ';\n')
np.save('/tmp/sv/H.npy', H)
