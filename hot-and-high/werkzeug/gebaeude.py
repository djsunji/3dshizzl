# Häuser um den Flughafen El Alto als Rechtecke mit Höhe (Overture Maps, OpenStreetMap u. a.). Vorher overture-laden.py und gelaende.py aufrufen.
# Hängt window.LPHAUS und die Rollwege an out/lapaz-daten.js. Die meisten Höhen fehlen in den Daten und sind nach der Grundfläche geschätzt.
import numpy as np, pyarrow.parquet as pq, shapely, base64, struct
from gelaende import KX, KZ, LAT0, LON0, ux, uz, L as LEN
loc = lambda p: np.stack([(p[:, 0] - LON0) * KX * 1000, -(p[:, 1] - LAT0) * KZ * 1000], 1)
T = pq.read_table('data/building.parquet', columns=['geometry', 'height', 'num_floors', 'class']); G = shapely.transform(shapely.from_wkb(np.array(T['geometry'].to_pylist(), dtype=object)), loc)
A = shapely.area(G); C = shapely.get_coordinates(shapely.centroid(G)); s = (C[:, 0] * ux + C[:, 1] * uz) / 1000; v = np.abs(-C[:, 0] * uz + C[:, 1] * ux) / 1000
d = np.hypot(np.maximum(np.maximum(-s, s - LEN), 0) * .8, v); free = ~((s > -.6) & (s < LEN + .6) & (v < .17)); key = np.where(A > 900, d * .4, d); key = np.where(A < 60, key * 1.5, key)
ix = np.nonzero(free & (A > 38) & (np.abs(C[:, 0]) < 16000))[0]; ix = ix[np.argsort(key[ix])][:26000]; print(len(ix), 'weitestes', key[ix[-1]])
R = shapely.minimum_rotated_rectangle(G[ix]); hh, fl = T['height'].to_pylist(), T['num_floors'].to_pylist(); rng = np.random.default_rng(3); b = bytearray()
for g, i in zip(R, ix):
    p = shapely.get_coordinates(g)[:4]; e, f = p[1] - p[0], p[2] - p[1]; l, w = np.hypot(*e), np.hypot(*f)
    if l < w: l, w, e = w, l, f
    w *= max(.5, A[i] / (l * w)); h = hh[i] or (fl[i] or 0) * 2.9 or (3.4 if A[i] < 60 else rng.choice([3.6, 6.2, 6.4, 9]) if A[i] < 700 else 10); c = p.mean(0)
    b += struct.pack('<hhBBBB', round(c[0] * 2), round(c[1] * 2), min(255, max(4, round(l))), min(255, max(4, round(w))), round(np.degrees(np.arctan2(e[1], e[0])) % 180 / 180 * 255), min(255, max(5, round(h * 2))))
f = open('out/lapaz-daten.js').read().split('window.LPHAUS')[0]; open('out/lapaz-daten.js', 'w').write(f + "window.LPHAUS='" + base64.b64encode(bytes(b)).decode() + "';\n")
