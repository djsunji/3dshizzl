# Schreibt die vier Stürme des Modells nach bomb-cyclones/wetter/<fall>.js.
# Quelle: ERA5 (Copernicus Climate Change Service / ECMWF), 0,25°, aus dem offenen Bucket gcp-public-data-arco-era5 (Zeitachse ab 1900-01-01 00 UTC).
# Alle Felder alle 3 Stunden auf einem 50-km-Gitter in der Karte des Modells (Projektion wie in src/js/05-rechnen.js), Winde in deren Achsen
# gedreht, gerundet, zeilenweise als Differenz gespeichert, gepackt (deflate) und als Text abgelegt. Dazu je Zeitpunkt die Bahn (Zentrum, Druck,
# stärkste Böe im Umkreis von 700 km) und ein Schnitt von West nach Ost durch das Zentrum: Wind, potentielle Temperatur und potentielle Vorticity.
# Aufruf: python3 -I bomb-cyclones/werkzeug/wetter.py <Zwischenspeicher> [Fall …]   (braucht numpy, scipy, numcodecs; lädt je Fall rund 15 GB)
import base64, concurrent.futures as cf, datetime as D, json, os, sys, time, urllib.request, zlib
import numpy as np
from numcodecs import Blosc
from scipy.ndimage import map_coordinates, gaussian_filter
CACHE = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'wetter')
B = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3/'
LV = [1, 2, 3, 5, 7, 10, 20, 30, 50, 70, 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 775, 800, 825, 850, 875, 900, 925, 950, 975, 1000]
P = [100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600, 700, 775, 850, 925, 1000]
SFC = dict(pm='mean_sea_level_pressure', us='10m_u_component_of_wind', vs='10m_v_component_of_wind', gu='10m_wind_gust_since_previous_post_processing', lc='low_cloud_cover', mc='medium_cloud_cover', hc='high_cloud_cover', pr='mean_total_precipitation_rate', t2='2m_temperature', td='2m_dewpoint_temperature')
UPA = dict(z=('geopotential', [500]), t=('temperature', P), u=('u_component_of_wind', P), v=('v_component_of_wind', P), q=('specific_humidity', [400]))
# Beginn, Stunden, Startpunkt der Bahn (Stunde, Breite, Länge, Zug nach Norden und Osten in km je 3 h)
CASES = {'gra': ((2018, 1, 3, 0), 72, (36, 39.0, -69.5, 180, 90)), 'lot': ((1999, 12, 25, 0), 72, (30, 49.3, 2.0, 0, 330)), 'bra': ((1993, 1, 8, 12), 72, (54, 62.0, -15.0, 60, 90)), 'eun': ((2022, 2, 17, 0), 72, (36, 53.5, -3.0, 60, 220))}
R, D2, P0, L0, XW, NW, NX, NY = 6371.0, np.pi / 180, 53.0, -36.0, 4200.0, 2050.0, 169, 83
la, lo = np.arange(82, 14.9, -0.25), np.arange(-120, 50.01, 0.25); J0, J1, I = 32, 301, np.arange(-480, 201) % 1440     # Ausschnitt
def get(k, s, name, lev, t):
    p = os.path.join(CACHE, f'{k}_{s}_{t:03d}.npy')
    if not os.path.exists(p):
        i = int((D.datetime(*CASES[k][0]) - D.datetime(1900, 1, 1)).total_seconds() // 3600) + t
        for r in range(6):
            try: a = np.frombuffer(Blosc().decode(urllib.request.urlopen(B + f'{name}/{i}.' + ('0.0.0' if lev else '0.0'), timeout=180).read()), '<f4'); break
            except Exception:
                if r == 5: raise
                time.sleep(2 ** r)
        a = a.reshape((37, 721, 1440) if lev else (721, 1440))
        if lev: a = a[[LV.index(q) for q in lev]]
        np.save(p, np.array(a[..., J0:J1, :][..., I]).astype(np.float32))
    return np.load(p)
def many(k, s, name, lev, T, w):
    with cf.ThreadPoolExecutor(w) as ex: return np.stack(list(ex.map(lambda t: get(k, s, name, lev, t), T))).astype(np.float32)
def unproj(x, n):
    r = np.hypot(x, n) + 1e-9; c = 2 * np.arctan(r / 2 / R); s0, c0 = np.sin(P0 * D2), np.cos(P0 * D2)
    a = np.arcsin(np.cos(c) * s0 + n * np.sin(c) * c0 / r); return L0 + np.arctan2(x * np.sin(c), r * c0 * np.cos(c) - n * s0 * np.sin(c)) / D2, a / D2
def proj(lon, lat):
    l, p, s0, c0 = (lon - L0) * D2, lat * D2, np.sin(P0 * D2), np.cos(P0 * D2); q = 2 * R / (1 + s0 * np.sin(p) + c0 * np.cos(p) * np.cos(l)); return q * np.cos(p) * np.sin(l), q * (c0 * np.sin(p) - s0 * np.cos(p) * np.cos(l))
X, N = np.meshgrid(np.linspace(-XW, XW, NX), np.linspace(NW, -NW, NY)); LO, LA = unproj(X, N); GJ, GI = (82 - LA) * 4, (LO + 120) * 4
def grid(a, s=0.6): return np.stack([map_coordinates(gaussian_filter(f, s) if s else f, [GJ, GI], order=1, mode='nearest') for f in a])
pn = proj(LO, LA + 0.05); AN = np.arctan2(pn[0] - X, pn[1] - N)               # Richtung Nord im Bild, im Uhrzeigersinn von +n
def rot(u, v): u, v = grid(u), grid(v); c, s = np.cos(AN), np.sin(AN); return u * c + v * s, v * c - u * s
def km(y, x): return np.hypot((la[:, None] - y) * 111.2, (lo[None] - x) * 111.2 * np.cos(np.radians(y)))
def pack(a, l, st, wide):
    q = np.clip(np.round((a - l) / st), 0, 65535 if wide else 255).astype(np.int32); d = q.copy(); d[:, :, 1:] -= q[:, :, :-1]; d[:, 1:, 0] -= q[:, :-1, 0]
    return (np.stack([d & 255, (d >> 8) & 255], 1) if wide else (d & 255)).astype(np.uint8).tobytes()
def track(pm, k, n):                                                          # vom Startpunkt aus in beide Richtungen; Senke gegen die geglättete Umgebung, damit auch die offene Welle am Anfang zählt
    t0, a, o, wn, we = CASES[k][2]; L = {}
    for sg in (1, -1):
        y, x, vn, ve = a, o, 0, 0
        for t in range(t0, n + 1 if sg > 0 else -1, 3 * sg):
            f = pm[t // 3]; g = gaussian_filter(f, 1); p = g - gaussian_filter(f, 22); py, px = y + vn / 111.2, x + ve / (111.2 * np.cos(np.radians(y))); d = km(py, px); lim = 350 if t == t0 else 260
            i, j = np.unravel_index(np.where(d < lim, p + (d / 260) ** 2 * 3, 1e4).argmin(), p.shape)
            if t != t0 and (d[i, j] > lim - 30 or p[i, j] > -1.5): break
            if t == t0: vn, ve = wn * sg, we * sg
            else: vn, ve = .5 * vn + .5 * (la[i] - y) * 111.2, .5 * ve + .5 * (lo[j] - x) * 111.2 * np.cos(np.radians(y))
            y, x = la[i], lo[j]; L[t] = (y, x, float(f[i, j]), float(p[i, j]))
            if not (22 < y < 76 and -100 < x < 40): break
    return dict(sorted(L.items()))
OMEGA, GR, KAP = 7.2921e-5, 9.80665, 0.2857
def dxy(f, y): return np.gradient(f, 0.25 * 111200, axis=-1) / np.cos(np.radians(y)), -np.gradient(f, 0.25 * 111200, axis=-2)
def pvort(T, U, W):                                                            # potentielle Vorticity (PVU) auf Druckflächen
    p = np.array(P, float)[:, None, None]; th = T * (1000 / p) ** KAP; y = la[:, None]; vx, _ = dxy(W, y); _, uy = dxy(U, y); f = 2 * OMEGA * np.sin(np.radians(y)); g = lambda a: np.gradient(a, np.array(P, float) * 100, axis=0)
    tx, ty = dxy(th, y); return th, -GR * ((vx - uy + f) * g(th) - g(W) * tx + g(U) * ty) * 1e6
def cat(U, W):                                                                 # Turbulenzindex TI1 nach Ellrod und Knapp zwischen 300 und 200 hPa (1e-7 / s²)
    a, b, m = P.index(300), P.index(200), P.index(250); y = la[:, None]; vws = np.hypot(U[a] - U[b], W[a] - W[b]) / 2650.0; ux, uy = dxy(U[m], y); vx, vy = dxy(W[m], y); return vws * np.hypot(ux - vy, vx + uy) * 1e7
def build(k):
    d0, n, _ = CASES[k]; T3 = list(range(0, n + 1, 3)); s = {v: many(k, v, SFC[v], None, T3, 12) for v in SFC}; H = {v: many(k, v, UPA[v][0], UPA[v][1], T3, 5) for v in UPA}; pm = s['pm'] / 100; pr = np.clip(s['pr'] * 3600, 0, 60); raw = []; F = []
    def add(f, a, l, q, w): F.append([f, l, q, w, 3]); raw.append(pack(a, l, q, w)); print(' ', f, round(float(a.min()), 2), round(float(a.max()), 2))
    i5, i8, i2 = 0, P.index(850), P.index(250); us, vs = rot(s['us'], s['vs']); u2, v2 = rot(H['u'][:, i2], H['v'][:, i2]); T4 = H['t'][:, P.index(400)]; es = 6.112 * np.exp(np.where(T4 > 253, 17.67 * (T4 - 273.15) / (T4 - 29.65), 22.514 - 6150 / np.maximum(T4, 180) - 0)) ; es = np.where(T4 > 253, es, 6.112 * np.exp(22.46 * (T4 - 273.15) / (T4 - 273.15 + 272.62))); rh = np.clip(H['q'][:, 0] * 400 / 0.622 / es, 0, 1.2)
    C = np.stack([gaussian_filter(cat(H['u'][i], H['v'][i]), 1.2) for i in range(len(T3))])
    add('pm', grid(pm), 900, .1, 1); add('us', us, -45, .36, 0); add('vs', vs, -45, .36, 0); add('gu', grid(s['gu']), 0, .25, 0); [add(c, grid(s[c]), 0, 1 / 20, 0) for c in ('lc', 'mc', 'hc')]; add('pr', np.sqrt(grid(pr)), 0, 1 / 20, 0); add('t2', grid(s['t2']) - 273.15, -45, .4, 0); add('td', grid(s['td']) - 273.15, -55, .4, 0)
    add('z5', grid(H['z'][:, 0] / GR), 4500, 2, 1); add('t8', grid(H['t'][:, i8]) - 273.15, -45, .3, 0); add('rh', grid(rh), 0, 1 / 40, 0); add('u2', u2, -110, .9, 0); add('v2', v2, -110, .9, 0); add('ct', grid(C), 0, .1, 0)
    tr = track(pm, k, n); B2 = []; SL = {'sw': [], 'sh': [], 'sp': []}; tt = []
    for t in sorted(tr):
        y, x, p, dp = tr[t]; i = t // 3; r = km(y, x); m = r < 700; w = np.hypot(s['us'][i], s['vs'][i]); B2.append(dict(t=t, lon=x, lat=y, p=round(p, 1), dp=round(dp, 1), w=round(float(w[m].max()) * 1.944), g=round(float(s['gu'][i][m].max()) * 1.944), j=round(float(np.hypot(H['u'][i][i2], H['v'][i][i2])[r < 1200].max()) * 1.944)))
        th, pv = pvort(gaussian_filter(H['t'][i], (0, 1, 1)), gaussian_filter(H['u'][i], (0, 1, 1)), gaussian_filter(H['v'][i], (0, 1, 1))); cx, cn = proj(x, y); lx, ln = unproj(cx + np.linspace(-1500, 1500, 61), np.full(61, cn)); g = lambda a: np.stack([map_coordinates(gaussian_filter(f, 1), [(82 - ln) * 4, (lx + 120) * 4], order=1, mode='nearest') for f in a])
        SL['sw'].append(np.hypot(g(H['u'][i]), g(H['v'][i])) * 1.944); SL['sh'].append(g(th)); SL['sp'].append(g(pv)); tt.append(t)
    for f, l, q in (('sw', 0, 1), ('sh', 220, 1), ('sp', -2, .1)): add(f, np.stack(SL[f]), l, q, 0)
    b = b''.join(raw); z = zlib.compressobj(9, zlib.DEFLATED, -15); c = z.compress(b) + z.flush()
    meta = dict(d0='%04d-%02d-%02dT%02d:00:00Z' % d0, end=n, nx=NX, ny=NY, f=[[f, l, round(q, 5), w, h] for f, l, q, w, h in F], tr=B2, slT=tt, slP=P)
    p = os.path.join(OUT, k + '.js'); open(p, 'w').write('// ERA5, Copernicus Climate Change Service (ECMWF). Aus bomb-cyclones/werkzeug/wetter.py\nBOMBWX(' + json.dumps(k) + ',' + json.dumps(meta, separators=(',', ':')) + ',"' + base64.b64encode(c).decode() + '");\n')
    print(k, len(b) // 1024, 'KB roh', os.path.getsize(p) // 1024, 'KB'); [print('  ', q) for q in B2]; sys.stdout.flush()
if __name__ == '__main__':
    for k in (sys.argv[2:] or CASES): build(k)
