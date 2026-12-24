# Häuser westlich von Innsbruck als Rechtecke mit Höhe (Overture Maps, OpenStreetMap). Vorher gebaeude-laden.py aufrufen. Hängt window.INNHAUS an out/inntal-daten.js
import numpy as np, pyarrow.parquet as pq, shapely, base64, struct
LAT0, LON0 = 47.261632, 11.357028; KZ = 111.17; KX = 111.32 * np.cos(np.radians(47.26)) * 1.0011
ux, uz = -.98754, .15741
T = pq.read_table('data/building.parquet').to_pylist(); L = []
for q in T:
    g = shapely.transform(shapely.from_wkb(q['geometry']), lambda p: np.stack([(p[:, 0] - LON0) * KX * 1000, -(p[:, 1] - LAT0) * KZ * 1000], 1)); a = g.area; c = g.centroid
    if a < 45 or not (-9600 < c.x < 2600 and -2600 < c.y < 2700): continue
    s, v = c.x * ux + c.y * uz, abs(-c.x * uz + c.y * ux)
    if -150 < s < 2150 and v < 70: continue
    r = shapely.minimum_rotated_rectangle(g); p = np.array(r.exterior.coords)[:4]; e, f = p[1] - p[0], p[2] - p[1]; l, w = np.hypot(*e), np.hypot(*f)
    if l < w: l, w, e = w, l, f
    k = a / (l * w); w *= max(.55, k)   # L-Formen: schmaleres Rechteck gleicher Fläche
    h = q['height'] or (q['num_floors'] or 0) * 3.1 or (4 if a < 70 else 8 if a < 260 else 11 if a < 900 else 10); o = c
    d = max(0, abs(s - 1000) - 1000) + v; L.append((d if a < 900 else d * .6, o.x, o.y, min(255, l), min(255, w), np.degrees(np.arctan2(e[1], e[0])) % 180, min(127, h)))
L.sort(); L = L[:15000]; print(len(L), 'Häuser, weitestes', L[-1][0])
b = b''.join(struct.pack('<hhBBBB', round(x * 2), round(z * 2), max(4, round(l)), max(4, round(w)), round(an / 180 * 255), max(5, round(h * 2))) if abs(x) < 16000 else b'' for _, x, z, l, w, an, h in L)
f = open('out/inntal-daten.js').read().split('window.INNHAUS')[0]; open('out/inntal-daten.js', 'w').write(f + "window.INNHAUS='" + base64.b64encode(b).decode() + "';\n")
