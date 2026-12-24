# Schreibt die vier Medicanes des Modells nach medicanes/wetter/<fall>.js.
# Quelle: ERA5 (Copernicus Climate Change Service / ECMWF), 0,25°, aus dem offenen Bucket gcp-public-data-arco-era5 (Zeitachse ab 1900-01-01 00 UTC).
# Bodenfelder alle 3 Stunden, Höhenfelder alle 6 Stunden. Die Felder kommen auf ein 30-km-Gitter in der Karte des Modells (Projektion wie in
# src/js/05-rechnen.js), Winde in deren Achsen gedreht, gerundet, zeilenweise als Differenz gespeichert, gepackt (deflate) und als Text abgelegt.
# Dazu je Zeitpunkt die Bahn: Zentrum, Druck, Wind, Meer, Wärmestrom, warmer oder kalter Kern (Hart 2003, Umkreis 200 km) und ein Schnitt
# mit der Temperatur gegen die Umgebung (Mittel rund um das Zentrum, Umgebung = 300 bis 600 km).
# Aufruf: python3 -I medicanes/werkzeug/wetter.py <Zwischenspeicher> [Fall …]   (braucht numpy, scipy, numcodecs; lädt rund 40 GB, je Fall wenige Minuten)
import base64, concurrent.futures as cf, datetime as D, json, os, sys, time, urllib.request, zlib
import numpy as np
from numcodecs import Blosc
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
CACHE = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'wetter')
B = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3/'
LV = [1, 2, 3, 5, 7, 10, 20, 30, 50, 70, 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 775, 800, 825, 850, 875, 900, 925, 950, 975, 1000]
P = [100, 150, 200, 250, 300, 400, 500, 600, 700, 850, 925, 1000]; PW = [300, 850]
SFC = dict(pm='mean_sea_level_pressure', us='10m_u_component_of_wind', vs='10m_v_component_of_wind', gu='10m_wind_gust_since_previous_post_processing', lc='low_cloud_cover', mc='medium_cloud_cover', hc='high_cloud_cover', pr='mean_total_precipitation_rate', lh='mean_surface_latent_heat_flux', sh='mean_surface_sensible_heat_flux')
UPA = dict(z=('geopotential', P), t=('temperature', P), u=('u_component_of_wind', PW), v=('v_component_of_wind', PW))
# Beginn, Stunden, Startpunkt der Bahn (Stunde, Breite, Länge)
CASES = {'jan': ((1995, 1, 13, 0), 132, (24, 36.75, 18.75)), 'qen': ((2014, 11, 6, 0), 96, (24, 35.75, 12.0)), 'ian': ((2020, 9, 15, 0), 138, (48, 36.75, 17.5)), 'dan': ((2023, 9, 5, 0), 168, (96, 33.5, 17.75))}
R, D2, P0, L0, XW, NW, NX, NY = 6371.0, np.pi / 180, 37.0, 16.0, 1860.0, 960.0, 125, 65
la, lo = np.arange(55, 21.9, -0.25), np.arange(-15, 45.01, 0.25); J0, J1, I = 140, 273, np.arange(-60, 181) % 1440     # Ausschnitt
def get(k, s, name, lev, t):
    p = os.path.join(CACHE, f'{k}_{s}_{t:03d}.npy')
    if not os.path.exists(p):
        i = int((D.datetime(*CASES[k][0]) - D.datetime(1900, 1, 1)).total_seconds() // 3600) + t
        for r in range(5):
            try: a = np.frombuffer(Blosc().decode(urllib.request.urlopen(B + f'{name}/{i}.' + ('0.0.0' if lev else '0.0'), timeout=180).read()), '<f4'); break
            except Exception:
                if r == 4: raise
                time.sleep(2 ** r)
        a = a.reshape((37, 721, 1440) if lev else (721, 1440))
        if lev: a = a[[LV.index(q) for q in lev]]
        np.save(p, np.array(a[..., J0:J1, :][..., I]))
    return np.load(p)
def many(k, s, name, lev, T, w):
    with cf.ThreadPoolExecutor(w) as ex: return np.stack(list(ex.map(lambda t: get(k, s, name, lev, t), T))).astype(np.float32)
def unproj(x, n):
    r = np.hypot(x, n) + 1e-9; c = 2 * np.arctan(r / 2 / R); s0, c0 = np.sin(P0 * D2), np.cos(P0 * D2)
    a = np.arcsin(np.cos(c) * s0 + n * np.sin(c) * c0 / r); return L0 + np.arctan2(x * np.sin(c), r * c0 * np.cos(c) - n * s0 * np.sin(c)) / D2, a / D2
def proj(lon, lat):
    l, p, s0, c0 = (lon - L0) * D2, lat * D2, np.sin(P0 * D2), np.cos(P0 * D2); q = 2 * R / (1 + s0 * np.sin(p) + c0 * np.cos(p) * np.cos(l)); return q * np.cos(p) * np.sin(l), q * (c0 * np.sin(p) - s0 * np.cos(p) * np.cos(l))
X, N = np.meshgrid(np.linspace(-XW, XW, NX), np.linspace(NW, -NW, NY)); LO, LA = unproj(X, N); GJ, GI = (55 - LA) * 4, (LO + 15) * 4
def grid(a): return np.stack([map_coordinates(f, [GJ, GI], order=1, mode='nearest') for f in a])
pn = proj(LO, LA + 0.05); AN = np.arctan2(pn[0] - X, pn[1] - N)               # Richtung Nord im Bild, im Uhrzeigersinn von +n
def rot(u, v): u, v = grid(u), grid(v); c, s = np.cos(AN), np.sin(AN); return u * c + v * s, v * c - u * s
def km(y, x): return np.hypot((la[:, None] - y) * 111.2, (lo[None] - x) * 111.2 * np.cos(np.radians(y)))
def pack(a, l, st, wide):
    q = np.clip(np.round((a - l) / st), 0, 65535 if wide else 255).astype(np.int32); d = q.copy(); d[:, :, 1:] -= q[:, :, :-1]; d[:, 1:, 0] -= q[:, :-1, 0]
    return (np.stack([d & 255, (d >> 8) & 255], 1) if wide else (d & 255)).astype(np.uint8).tobytes()
def track(pm, k, n):                                                          # vom Startpunkt aus in beide Richtungen von Minimum zu Minimum
    t0, a, o = CASES[k][2]; L = {}
    for sg in (1, -1):
        y, x, vy, vx = a, o, 0, 0
        for t in range(t0, n + 1 if sg > 0 else -1, 3 * sg):
            f = pm[t // 3]; p = gaussian_filter(f, .7); d = km(y + vy, x + vx); i, j = np.unravel_index(np.where(d < (130 if t != t0 else 80), p + (d / 130) ** 2 * .8, 1e4).argmin(), p.shape); r = km(la[i], lo[j]); cl = p[(r > 230) & (r < 270)].mean() - p[i, j]
            if cl < 1.2: break
            if t != t0: vy, vx = .5 * (la[i] - y), .5 * (lo[j] - x)
            y, x = la[i], lo[j]; L[t] = (y, x, float(f[i, j]), float(cl))
    return dict(sorted(L.items()))
def build(k):
    d0, n, _ = CASES[k]; T3, T6 = list(range(0, n + 1, 3)), list(range(0, n + 1, 6)); s = {v: many(k, v, SFC[v], None, T3, 12) for v in SFC}; st = get(k, 'st', 'sea_surface_temperature', None, n // 2 // 3 * 3) - 273.15
    Z, T, U, W = [many(k, v, UPA[v][0], UPA[v][1], T6, 4) for v in ('z', 't', 'u', 'v')]; Z = Z / 9.80665; pm = s['pm'] / 100; hf = -(s['lh'] + s['sh']); pr = np.clip(s['pr'] * 3600, 0, 60); sea = np.isfinite(st)
    st = st[tuple(distance_transform_edt(~sea, return_distances=False, return_indices=True))]; tr = track(pm, k, n); raw = []; F = []
    def add(f, a, l, q, w, h): F.append([f, l, q, w, h]); raw.append(pack(a, l, q, w)); print(' ', f, round(float(a.min()), 2), round(float(a.max()), 2))
    us, vs = rot(s['us'], s['vs']); u3, v3 = rot(U[:, 0], W[:, 0]); g = grid
    add('pm', g(pm), 960, .1, 1, 3); add('us', us, -38, .3, 0, 3); add('vs', vs, -38, .3, 0, 3); add('gu', g(s['gu']), 0, .25, 0, 3); add('lc', g(s['lc']), 0, 1 / 10, 0, 3); add('mc', g(s['mc']), 0, 1 / 10, 0, 3); add('hc', g(s['hc']), 0, 1 / 10, 0, 3)
    add('pr', np.sqrt(g(pr)), 0, 1 / 16, 0, 3); add('hf', g(np.clip(hf, 0, 1500)), 0, 8, 0, 3); add('z5', g(Z[:, 6]), 5000, 2, 1, 6); add('t5', g(T[:, 6]) - 273.15, -45, .25, 0, 6); add('u3', u3, -100, .8, 0, 6); add('v3', v3, -100, .8, 0, 6)
    add('st', g(st[None]), 5, .1, 0, 0); add('rt', np.sqrt(g(pr.sum(0)[None] * 3)), 0, 1 / 10, 0, 0)
    B2 = []; SL = []
    for t in sorted(tr):
        y, x, p, cl = tr[t]; r = km(y, x); m = r < 200; w = np.hypot(s['us'][t // 3], s['vs'][t // 3]); q = dict(t=t, lon=x, lat=y, p=round(p, 1), cl=round(cl, 1), w=round(float(w[m].max()) * 1.944), g=round(float(s['gu'][t // 3][m].max()) * 1.944))
        o = sea & (r < 120); q['st'] = round(float(st[o].mean()), 1) if o.any() else None; o = sea & (r < 250); q['hf'] = round(float(np.percentile(hf[t // 3][o], 95))) if o.sum() > 20 else None; q['rm'] = round(float(pr[t // 3][m].max()), 1)
        if t % 6 == 0:
            z = Z[t // 6]; c = T[t // 6]; dz = lambda A: float(np.polyfit(np.log(A), [z[P.index(h)][m].max() - z[P.index(h)][m].min() for h in A], 1)[0]); q['vl'], q['vu'] = dz([925, 850, 700, 600]), dz([600, 500, 400, 300]); q['t5'] = round(float(c[6][r < 100].mean()) - 273.15, 1)
            ring = (r > 300) & (r < 600); rr = np.abs(np.linspace(-700, 700, 57)); G = [np.exp(-((r - q0) / 25) ** 2) for q0 in rr[28:]]; m1 = np.array([[(c[i] * w1).sum() / w1.sum() - c[i][ring].mean() for w1 in G] for i in range(12)]); SL.append([t, np.concatenate([m1[:, :0:-1], m1], 1)])   # Mittel rund um das Zentrum
        B2.append(q)
    H = [q for q in B2 if 'vl' in q]                                           # gleitend über 12 Stunden
    for i, q in enumerate(H):
        a = H[max(0, i - 1):i + 2]; q['VL'], q['VU'] = [round(sum(b[v] * (2 if b is q else 1) for b in a) / (len(a) + 1)) for v in ('vl', 'vu')]
    for q in H: del q['vl'], q['vu']
    sl = np.stack([a for _, a in SL]); F.append(['sl', -12.8, .1, 0, 6]); raw.append(pack(sl, -12.8, .1, 0)); print('  sl', sl.min(), sl.max())
    b = b''.join(raw); z = zlib.compressobj(9, zlib.DEFLATED, -15); c = z.compress(b) + z.flush()
    meta = dict(d0='%04d-%02d-%02dT%02d:00:00Z' % d0, end=n, nx=NX, ny=NY, f=[[f, l, round(q, 5), w, h] for f, l, q, w, h in F], tr=B2, slT=[t for t, _ in SL], slP=P)
    p = os.path.join(OUT, k + '.js'); open(p, 'w').write('// ERA5, Copernicus Climate Change Service (ECMWF). Aus medicanes/werkzeug/wetter.py\nMEDIWX(' + json.dumps(k) + ',' + json.dumps(meta, separators=(',', ':')) + ',"' + base64.b64encode(c).decode() + '");\n')
    print(k, len(b) // 1024, 'KB roh', os.path.getsize(p) // 1024, 'KB', len(B2), 'Punkte', B2[0]['t'], B2[-1]['t'], flush=True)
for k in (sys.argv[2:] or CASES): build(k)
