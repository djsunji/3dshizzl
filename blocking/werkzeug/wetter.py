# Schreibt die sechs Wetterlagen des Modells «Blocking Highs & Cut-off Lows» nach blocking/wetter/<lage>.js.
# Quelle: ERA5 (Copernicus Climate Change Service / ECMWF), 6-stündlich, 1,5°, 13 Druckflächen, aus dem offenen Bucket weatherbench2.
# Die Felder werden auf ein Gitter in der Karte des Modells gelegt (Projektion wie in src/js/05-rechnen.js), Winde in deren Achsen gedreht,
# auf ein oder zwei Byte gerundet, zeilenweise als Differenz gespeichert, gepackt (deflate) und als Text abgelegt.
# Aufruf: python3 -I blocking/werkzeug/wetter.py <Zwischenspeicher>   (braucht numpy, scipy, numcodecs; lädt rund 2 GB)
import base64, concurrent.futures as cf, datetime as D, json, os, sys, time, urllib.request, zlib
import numpy as np
from numcodecs import Blosc
from scipy.ndimage import map_coordinates, gaussian_filter
CACHE = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'wetter')
B = 'https://storage.googleapis.com/weatherbench2/datasets/era5/1959-2022-6h-240x121_equiangular_with_poles_conservative.zarr/'
CASES = {'west': ((2020, 2, 9), 41, 1), 'omega': ((2010, 7, 31), 31, 2), 'dipole': ((2018, 2, 22), 27, 2), 'cut': ((2019, 9, 8), 33, 1), 'flood': ((2021, 7, 11), 33, 1), 'fog': ((2016, 12, 15), 37, 2)}
LV = [50, 100, 150, 200, 250, 300, 400, 500, 600, 700, 850, 925, 1000]
# Karte: winkeltreue Azimutalprojektion (stereografisch) um 54° N 3° E, x nach Osten, n nach Norden, km
R, D2, P0, L0, XW, NW, NX, NY = 6371.0, np.pi / 180, 54.0, 3.0, 3600.0, 2880.0, 49, 39
def unproj(x, n):
    r = np.hypot(x, n) + 1e-9; c = 2 * np.arctan(r / 2 / R); s0, c0 = np.sin(P0 * D2), np.cos(P0 * D2)
    la = np.arcsin(np.cos(c) * s0 + n * np.sin(c) * c0 / r); lo = L0 * D2 + np.arctan2(x * np.sin(c), r * c0 * np.cos(c) - n * s0 * np.sin(c)); return lo / D2, la / D2
def proj(lo, la):
    l, p, s0, c0 = (lo - L0) * D2, la * D2, np.sin(P0 * D2), np.cos(P0 * D2); k = 2 * R / (1 + s0 * np.sin(p) + c0 * np.cos(p) * np.cos(l)); return k * np.cos(p) * np.sin(l), k * (c0 * np.sin(p) - s0 * np.cos(p) * np.cos(l))
def chunk(v, c, lev):
    p = os.path.join(CACHE, f'{v}_{c}.npy')
    if os.path.exists(p): return np.load(p)
    for k in range(4):
        try: a = np.frombuffer(Blosc().decode(urllib.request.urlopen(B + f'{v}/{c}.' + ('0.0.0' if lev else '0.0'), timeout=120).read()), '<f4'); break
        except Exception:
            if k == 3: raise
            time.sleep(2 ** k)
    a = a.reshape((8, 13, 240, 121) if lev else (8, 240, 121)); np.save(p, a); return a
T0 = D.datetime(1959, 1, 2)                                                   # erster Zeitpunkt im Datensatz (Zeitfeld: 24 h nach 1959-01-01)
def load(v, d0, n, st, lev=False):
    i0 = int((D.datetime(*d0) - T0).total_seconds() // 21600); I = i0 + np.arange(n) * st; cs = range(I[0] // 8, I[-1] // 8 + 1)
    with cf.ThreadPoolExecutor(6) as ex: a = np.concatenate(list(ex.map(lambda c: chunk(v, c, lev), cs)))
    return a[I - cs[0] * 8].astype(np.float32)
X, N = np.meshgrid(np.linspace(-XW, XW, NX), np.linspace(NW, -NW, NY)); LO, LA = unproj(X, N); GI, GJ = (LO % 360) / 1.5, (LA + 90) / 1.5
def grid(a): return np.stack([map_coordinates(np.concatenate([f, f[:4]]), [GI, GJ], order=3, mode='nearest') for f in a])   # a: (t, lon, lat)
e = 0.05; pn = proj(LO, LA + e); AN = np.arctan2(pn[0] - X, pn[1] - N)          # Richtung Nord im Bild, im Uhrzeigersinn von +n
lat = np.linspace(-90, 90, 121)
def es(T): Tc = T - 273.15; w = np.clip((Tc + 23) / 23, 0, 1); return w * 6.112 * np.exp(17.62 * Tc / (243.12 + Tc)) + (1 - w) * 6.112 * np.exp(22.46 * Tc / (272.62 + Tc))
def rh(q, T, p): return np.clip(q * p / (0.622 + 0.378 * q) / es(T), 0, 1.1)
sm = lambda x, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
def tropopause(Z, T, U, W):                                                    # Höhe (km), wo die potenzielle Wirbelstärke von oben her unter 2 PVU sinkt
    p = np.array(LV, float) * 100; th = T * (1e5 / p[None, :, None, None]) ** 0.2857; f = 2 * 7.2921e-5 * np.sin(lat * D2); c = np.maximum(np.cos(lat * D2), 0.05); dl = 1.5 * D2; a = 6.371e6
    ze = (np.roll(W, -1, 2) - np.roll(W, 1, 2)) / (2 * dl * a * c) - np.gradient(U * c, dl, axis=3) / (a * c)
    pv = -9.81 * (ze + f) * np.gradient(th, p, axis=1) * 1e6; pv = gaussian_filter(pv, (0, 0, 0.6, 0.6), mode=('nearest', 'nearest', 'wrap', 'nearest'))
    H = Z / 9806.65; out = np.full(H[:, 0].shape, np.nan, np.float32)
    for k in range(1, 9):                                                      # von 50 hPa nach unten bis 600 hPa
        hit = np.isnan(out) & (pv[:, k] < 2); u = np.clip((2 - pv[:, k]) / np.maximum(pv[:, k - 1] - pv[:, k], 1e-3), 0, 1); out = np.where(hit, H[:, k] + u * (H[:, k - 1] - H[:, k]), out)
    return np.where(np.isnan(out), 5.0, out)
def pack(a, lo, st, wide):
    q = np.clip(np.round((a - lo) / st), 0, 65535 if wide else 255).astype(np.int32); d = q.copy(); d[:, :, 1:] -= q[:, :, :-1]; d[:, 1:, 0] -= q[:, :-1, 0]
    return (np.stack([d & 255, (d >> 8) & 255], 1) if wide else (d & 255)).astype(np.uint8).tobytes()
FIELDS = [('z5', 4600, 2, 1), ('z3', 8000, 8, 0), ('pm', 940, .2, 1), ('t5', 220, .4, 0), ('t3', 200, .4, 0), ('t8', 230, .4, 0), ('t2', 220, .5, 0), ('u3', -100, 1, 0), ('v3', -100, 1, 0), ('us', -40, 1, 0), ('vs', -40, 1, 0), ('zt', 3, .1, 0), ('cc', 0, 1 / 10, 0), ('pr', 0, 1 / 16, 0), ('rl', 0, 0.07143, 0), ('rm', 0, 0.07143, 0), ('rh', 0, 0.07143, 0), ('cb', 0, 0.07143, 0)]
def build(k):
    d0, n, st = CASES[k]; L = lambda v, l=False: load(v, d0, n, st, l)
    Z, T, U, W, Q = [L(v, True) for v in ('geopotential', 'temperature', 'u_component_of_wind', 'v_component_of_wind', 'specific_humidity')]; i = LV.index
    zt = tropopause(Z, T, U, W); RH = {p: rh(Q[:, i(p)], T[:, i(p)], p) for p in (925, 850, 700, 600, 500, 400, 300, 250)}
    pr = np.clip(L('total_precipitation_6hr') * 1000, 0, 60)
    # Labilität: Temperaturabnahme 850–500 hPa gegen die eines gesättigten Pakets aus 850 hPa (vereinfacht: Total Totals)
    e8 = Q[:, i(850)] * 850 / (0.622 + 0.378 * Q[:, i(850)]); ld = np.log(np.maximum(e8, .01) / 6.112); td8 = 243.12 * ld / (17.62 - ld) + 273.15; tt = T[:, i(850)] + td8 - 2 * T[:, i(500)]
    cb = sm(tt, 44, 52) * sm(pr, .3, 4)
    def rot(u, v): u, v = grid(u), grid(v); c, s = np.cos(AN), np.sin(AN); return u * c + v * s, v * c - u * s
    u3, v3 = rot(U[:, i(300)], W[:, i(300)]); us, vs = rot(L('10m_u_component_of_wind'), L('10m_v_component_of_wind')); g = grid
    F = dict(z5=g(Z[:, i(500)] / 9.80665), z3=g(Z[:, i(300)] / 9.80665), pm=g(L('mean_sea_level_pressure') / 100), t5=g(T[:, i(500)]), t3=g(T[:, i(300)]), t8=g(T[:, i(850)]), t2=g(L('2m_temperature')), u3=u3, v3=v3, us=us, vs=vs, zt=g(zt),
             cc=g(L('total_cloud_cover')), pr=np.sqrt(np.clip(g(pr), 0, 100)) / 1.0, rl=g(np.maximum(RH[925], RH[850])), rm=g(np.maximum(RH[700], np.maximum(RH[600], RH[500]))), rh=g(np.maximum(RH[400], np.maximum(RH[300], RH[250]))), cb=g(cb))
    # Blockierungs-Index nach Tibaldi und Molteni: Gefälle der 500-hPa-Fläche südlich und nördlich von 60° N (m je Grad), Längen −60 … 75
    li = lambda p: int(round((p + 90) / 1.5)); z = Z[:, i(500)] / 9.80665; lons = list(range(-60, 76, 3)); idx = []; gr = []
    for t in range(n):
        row = ''; g2 = []
        for lo in lons:
            j = int((lo % 360) / 1.5); best = None
            for dd in (-3, 0, 3):
                a, b, c = z[t, j, li(40.5 + dd)], z[t, j, li(60 + dd)], z[t, j, li(79.5 + dd)]; s, no = float((b - a) / 19.5), float((c - b) / 19.5)
                if dd == 0: g2.append([round(s, 1), round(no, 1)])
                if s > 0 and no < -10: best = True
            row += '1' if best else '0'
        idx.append(row); gr.append(g2)
    raw = b''.join(pack(F[f], lo, s, w) for f, lo, s, w in FIELDS); z = zlib.compressobj(9, zlib.DEFLATED, -15); c = z.compress(raw) + z.flush()
    meta = dict(d0='%04d-%02d-%02d' % d0, n=n, h=6 * st, nx=NX, ny=NY, f=[[f, lo, round(s, 5), w] for f, lo, s, w in FIELDS], lons=lons, idx=idx, gr=gr)
    p = os.path.join(OUT, k + '.js'); open(p, 'w').write('// ERA5, Copernicus Climate Change Service (ECMWF). Aus blocking/werkzeug/wetter.py\nBLOCKWX(' + json.dumps(k) + ',' + json.dumps(meta, separators=(',', ':')) + ',"' + base64.b64encode(c).decode() + '");\n')
    print(k, len(raw) // 1024, 'KB roh,', os.path.getsize(p) // 1024, 'KB', {f: (round(float(F[f].min()), 2), round(float(F[f].max()), 2)) for f in F}, flush=True)
for k in (sys.argv[2:] or CASES): build(k)
