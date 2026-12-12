"""Gelände entlang des Grosskreises A -> B (vektorisiert), mit Verlängerung vor A und nach B, plus Umgebungskarte.
Quelle: offene AWS Terrain Tiles (Terrarium-PNG). Ausgabe: <praefix>.npy (Höhe m, [along, quer]), -lat.npy, -lon.npy, .json
Aufruf: python3 korridor.py <latA> <lonA> <latB> <lonB> <vor_km> <nach_km> <halb_km> <zelle_km> <zoom> <praefix>
Für das Flugprofil (aus dem Ordner flugprofil/werkzeug):
  python3 korridor.py 47.4647 8.5492 38.7742 -9.1342 150 150 260 0.5 8 out/strip   (Streifen um die Strecke)
  python3 korridor.py 47.4647 8.5492 38.7742 -9.1342 700 700 1000 2 6 out/map      (Europakarte rundum)"""
import sys, os, json, math, urllib.request, concurrent.futures as cf
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
R = 6371.0088
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'tiles'); os.makedirs(CACHE, exist_ok=True)

def dest(lat, lon, brg, d):
    la, lo, b, d = np.radians(lat), np.radians(lon), np.radians(brg), np.asarray(d) / R
    la2 = np.arcsin(np.sin(la) * np.cos(d) + np.cos(la) * np.sin(d) * np.cos(b))
    lo2 = lo + np.arctan2(np.sin(b) * np.sin(d) * np.cos(la), np.cos(d) - np.sin(la) * np.sin(la2))
    return np.degrees(la2), (np.degrees(lo2) + 540) % 360 - 180

def bearing(lat1, lon1, lat2, lon2):
    a, b, dl = np.radians(lat1), np.radians(lat2), np.radians(lon2 - lon1)
    return (np.degrees(np.arctan2(np.sin(dl) * np.cos(b), np.cos(a) * np.sin(b) - np.sin(a) * np.cos(b) * np.cos(dl))) + 360) % 360

def dist(lat1, lon1, lat2, lon2):
    a, b = math.radians(lat1), math.radians(lat2)
    h = math.sin((b - a) / 2) ** 2 + math.cos(a) * math.cos(b) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))

def tile(z, x, y):
    p = f'{CACHE}/{z}_{x}_{y}.png'
    if not os.path.exists(p):
        url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
        err = None
        for _ in range(4):
            try:
                data = urllib.request.urlopen(url, timeout=40).read(); open(p, 'wb').write(data); err = None; break
            except Exception as e:
                err = e
        if err: raise err
    a = np.asarray(Image.open(p).convert('RGB'), np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

def grid(latA, lonA, latB, lonB, before, after, half, cell):
    L = dist(latA, lonA, latB, lonB); brg0 = float(bearing(latA, lonA, latB, lonB))
    xs = np.arange(-before, L + after + 1e-6, cell); zs = np.arange(-half, half + 1e-6, cell)
    plat, plon = dest(latA, lonA, brg0, xs); qlat, qlon = dest(latA, lonA, brg0, xs + 0.1)
    tr = bearing(plat, plon, qlat, qlon)
    LAT, LON = dest(plat[:, None], plon[:, None], tr[:, None] + 90, zs[None, :])
    return L, brg0, xs, zs, LAT, LON

def sample(LAT, LON, z):
    n = 2 ** z
    fx = (LON + 180) / 360 * n
    fy = (1 - np.log(np.tan(np.radians(LAT)) + 1 / np.cos(np.radians(LAT))) / np.pi) / 2 * n
    tx0, tx1, ty0, ty1 = int(fx.min()), int(fx.max()), int(fy.min()), int(fy.max())
    need = sorted({(int(a), int(b)) for a, b in zip(fx[::2, ::2].ravel().astype(int), fy[::2, ::2].ravel().astype(int))} |
                  {(int(a), int(b)) for a, b in zip(fx[-1].astype(int), fy[-1].astype(int))} | {(int(a), int(b)) for a, b in zip(fx[:, -1].astype(int), fy[:, -1].astype(int))})
    with cf.ThreadPoolExecutor(8) as ex: tiles = dict(zip(need, ex.map(lambda t: tile(z, t[0], t[1]), need)))
    M = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for (x, y), t in tiles.items(): M[(y - ty0) * 256:(y - ty0 + 1) * 256, (x - tx0) * 256:(x - tx0 + 1) * 256] = t
    H = map_coordinates(M, [(fy - ty0) * 256 - 0.5, (fx - tx0) * 256 - 0.5], order=1, mode='nearest').astype(np.float32)
    return H, len(need)

if __name__ == '__main__':
    latA, lonA, latB, lonB, before, after, half, cell = map(float, sys.argv[1:9]); z = int(sys.argv[9]); pre = sys.argv[10]
    L, brg0, xs, zs, LAT, LON = grid(latA, lonA, latB, lonB, before, after, half, cell)
    H, nt = sample(LAT, LON, z)
    np.save(pre + '.npy', H); np.save(pre + '-lat.npy', LAT.astype(np.float32)); np.save(pre + '-lon.npy', LON.astype(np.float32))
    meta = dict(A=[latA, lonA], B=[latB, lonB], length_km=L, before_km=before, after_km=after, half_km=half, cell_km=cell, nx=len(xs), nz=len(zs), zoom=z, track_start=brg0, tiles=nt, hmin=float(H.min()), hmax=float(H.max()))
    json.dump(meta, open(pre + '.json', 'w'), indent=1); print(json.dumps(meta))
