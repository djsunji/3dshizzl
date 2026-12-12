"""Builds luftraum/zh-data.js: terrain (swisstopo, 250 m), airspace around Zurich (BAZL geodata, lateral limits;
vertical limits after the BAZL decision of 17.12.2025 / AIC 001/2025 B), aerodromes (BAZL). Local km: x = east, n = north
from the Zurich ARP (LV95 2 683 650 / 1 256 970)."""
import json, base64, sqlite3, numpy as np
from shapely.geometry import shape, Polygon, MultiPolygon
from shapely.ops import polylabel, unary_union
from shapely import affinity
E0, N0 = 2683650.0, 1256970.0
GE0, GE1, GN0, GN1, STEP = 2618000, 2758000, 1210000, 1306000, 250
loc = lambda g: affinity.affine_transform(g, [0.001, 0, 0, 0.001, -E0 / 1000, -N0 / 1000])
def feats(layer):
    return json.load(open(f'/tmp/zh/{layer}.json'))['results']
# vertical limits: TMA Zurich up to FL100 (AIC 001/2025 B: «die neuen TMA um Zürich nur bis FL100»; decision 2026 Anhang 2),
# S1 up to 5500 ft, S2 up to FL90. The geodata itself lists FL195 as upper limit of the TMA sectors.
UP = {'LSZH-S1': 5500, 'LSZH-S2': 9000}
out = []
def add(f, kind, cls, lo, hi, name, extra=None):
    g = loc(shape(f['geometry']))
    if isinstance(g, MultiPolygon): g = max(g.geoms, key=lambda p: p.area)
    g = g.simplify(0.03, preserve_topology=True)
    gi = g.buffer(-0.035, join_style=2)
    if gi.is_empty: gi = g
    if isinstance(gi, MultiPolygon): gi = max(gi.geoms, key=lambda p: p.area)
    lab = polylabel(gi, 0.05)
    ring = [[round(x, 3), round(y, 3)] for x, y in list(gi.exterior.coords)[:-1]]
    holes = [[[round(x, 3), round(y, 3)] for x, y in list(h.coords)[:-1]] for h in gi.interiors]
    d = dict(id=f['properties']['designator'], name=name, kind=kind, cls=cls, lo=lo, hi=hi, ring=ring, at=[round(lab.x, 2), round(lab.y, 2)], area=round(gi.area, 1))
    if holes: d['holes'] = holes
    if extra: d.update(extra)
    out.append(d)
for f in feats('ch.bazl.luftraeume-kontrollzonen'):
    p = f['properties']
    if p['designator'] == 'LSZH': add(f, 'ctr', 'D', 0, 4500, 'CTR Zurich')
    if p['designator'] == 'LSMD': add(f, 'ctr', 'D', 0, 10000, 'CTR Dübendorf', {'mil': 1})
for f in feats('ch.bazl.luftraeume-nahkontrollbezirke'):
    p = f['properties']; d = p['designator']
    if d.startswith('LSZH-'):
        sec = d.split('-')[1]
        add(f, 'tma', 'C', p['loli_value'], UP.get(d, 10000), 'TMA Zurich ' + sec, {'hx': 1} if sec.startswith('S') else None)
    if d.startswith('LSMD-'):
        add(f, 'tma', 'D', p['loli_value'], 10000, 'TMA Dübendorf ' + d.split('-')[1], {'mil': 1})
for o in out: print(o['id'], o['name'], o['cls'], o['lo'], o['hi'], len(o['ring']), o['at'], o['area'])
# terrain
M = np.load('/tmp/zh/dem250.npy')
q = np.clip(np.round(M * 10), 0, 65535).astype('<u2')
ter = dict(x0=round((GE0 - E0) / 1000, 3), n1=round((GN1 - N0) / 1000, 3), step=STEP / 1000, nx=M.shape[1], ny=M.shape[0], data=base64.b64encode(q.tobytes()).decode())
# texture extents (same grid as the terrain)
tex = dict(main=dict(x0=ter['x0'], x1=round((GE1 - E0) / 1000, 3), n0=round((GN0 - N0) / 1000, 3), n1=ter['n1']),
           apt=dict(x0=round((2679200 - E0) / 1000, 3), x1=round((2688800 - E0) / 1000, 3), n0=round((1251800 - N0) / 1000, 3), n1=round((1261400 - N0) / 1000, 3)))
# aerodromes
c = sqlite3.connect('/tmp/zh/fh.gpkg')
APT = []
for icao, name, typ, elev, e, n in c.execute("select ICAO,NAME,TYPE_E,ELEVATION,ARP_EAST,ARP_NORTH from Flugplaetze_Heliports_CH_LV95"):
    if not (GE0 + 2000 < e < GE1 - 2000 and GN0 + 2000 < n < GN1 - 2000): continue
    if typ.startswith('Heliport') or typ.startswith('Water'): continue
    APT.append(dict(icao=icao, name=name, x=round((e - E0) / 1000, 3), n=round((n - N0) / 1000, 3), mil=typ.startswith('Military'), big=icao in ('LSZH',)))
js = 'window.ZH=' + json.dumps(dict(air=out, ter=ter, tex=tex, apt=APT, src='BAZL airspace geodata (state 19.03.2026), swisstopo swissALTI3D/DHM25 and SWISSIMAGE'), separators=(',', ':')) + ';\n'
open('/home/user/3dshizzl/luftraum/zh-data.js', 'w').write(js)
print('zh-data.js', len(js), 'aerodromes', len(APT))
