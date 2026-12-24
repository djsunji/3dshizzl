# Schreibt die vier Fälle des Modells «Atmospheric Rivers» nach atmospheric-rivers/wetter/<fall>.js.
# Quelle: ERA5 (Copernicus Climate Change Service / ECMWF), 0,25°, aus dem offenen Bucket gcp-public-data-arco-era5 (Zeitachse ab 1900-01-01 00 UTC).
# Flächenfelder alle 3 Stunden auf einem 62,5-km-Gitter, Raumfelder alle 6 Stunden auf 12 Höhen (km über Meer): Feuchte, Temperatur und Wind auf 100 km,
# Bewölkung auf 62,5 km. Projektion wie in src/js/05-rechnen.js (winkeltreu um die Mitte der Region), Winde und Feuchtetransport in deren Achsen gedreht.
# Gerundet, zeilenweise als Differenz gespeichert, gepackt (deflate) und als Text abgelegt. Dazu die Reihen der Flughäfen aus dem 0,25°-Gitter.
# Aufruf: python3 -I atmospheric-rivers/werkzeug/wetter.py <Zwischenspeicher> [Fall …]   (braucht numpy, scipy, numcodecs; lädt rund 25 GB)
import base64, concurrent.futures as cf, datetime as D, json, os, sys, time, urllib.request, zlib
import numpy as np
from numcodecs import Blosc
from scipy.ndimage import map_coordinates
CACHE = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'wetter')
B = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3/'
LV = [1, 2, 3, 5, 7, 10, 20, 30, 50, 70, 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 775, 800, 825, 850, 875, 900, 925, 950, 975, 1000]
P = [150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 875, 900, 925, 950, 975, 1000]
HZ = [0, .5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12]
SFC = dict(ie='vertical_integral_of_eastward_water_vapour_flux', in_='vertical_integral_of_northward_water_vapour_flux', wv='total_column_water_vapour', pm='mean_sea_level_pressure', us='10m_u_component_of_wind', vs='10m_v_component_of_wind', gu='10m_wind_gust_since_previous_post_processing', pr='mean_total_precipitation_rate', fz='zero_degree_level', t2='2m_temperature', d2='2m_dewpoint_temperature')
UPA = dict(z='geopotential', q='specific_humidity', t='temperature', u='u_component_of_wind', v='v_component_of_wind', c='fraction_of_cloud_cover')
# Region: Mitte (Breite, Länge); Fall: Region, Beginn, Stunden
REG = {'pac': (40.0, -143.0), 'atl': (43.0, -28.0)}
CASES = {'cal': ('pac', (2017, 2, 6, 0), 120), 'bc': ('pac', (2021, 11, 13, 0), 84), 'des': ('atl', (2015, 12, 4, 0), 72), 'vaia': ('atl', (2018, 10, 27, 0), 84)}
PORTS = {'cal': {'San Francisco': (37.62, -122.38), 'Sacramento': (38.70, -121.59)}, 'bc': {'Vancouver': (49.19, -123.18), 'Abbotsford': (49.03, -122.36)}, 'des': {'Isle of Man': (54.08, -4.62), 'Newcastle': (55.04, -1.69)}, 'vaia': {'Venice': (45.50, 12.35), 'Salzburg': (47.79, 13.00)}}
R, D2, XW, NW = 6371.0, np.pi / 180, 4000.0, 2375.0
G2, G3 = (129, 77), (81, 48)                                                   # Punkte: Flächen und Bewölkung, Raumfelder
def unproj(x, n, P0, L0):
    r = np.hypot(x, n) + 1e-9; c = 2 * np.arctan(r / 2 / R); s0, c0 = np.sin(P0 * D2), np.cos(P0 * D2)
    a = np.arcsin(np.cos(c) * s0 + n * np.sin(c) * c0 / r); return L0 + np.arctan2(x * np.sin(c), r * c0 * np.cos(c) - n * s0 * np.sin(c)) / D2, a / D2
def proj(lon, lat, P0, L0):
    l, p, s0, c0 = (lon - L0) * D2, lat * D2, np.sin(P0 * D2), np.cos(P0 * D2); q = 2 * R / (1 + s0 * np.sin(p) + c0 * np.cos(p) * np.cos(l)); return q * np.cos(p) * np.sin(l), q * (c0 * np.sin(p) - s0 * np.cos(p) * np.cos(l))
class Net:                                                                     # Gitter der Karte und Ausschnitt der Erde, den es braucht
    def __init__(s, reg):
        P0, L0 = REG[reg]; s.g = []
        for nx, ny in (G2, G3):
            X, N = np.meshgrid(np.linspace(-XW, XW, nx), np.linspace(NW, -NW, ny)); LO, LA = unproj(X, N, P0, L0); LO = L0 + (LO - L0 + 180) % 360 - 180; pn = proj(LO, LA + .05, P0, L0); s.g.append((LO, LA, np.arctan2(pn[0] - X, pn[1] - N)))
        LO, LA, _ = s.g[0]; s.j0, s.j1 = int((90 - LA.max()) * 4) - 2, int((90 - LA.min()) * 4) + 4; s.i0, s.i1 = int(np.floor(LO.min() * 4)) - 2, int(np.ceil(LO.max() * 4)) + 3; s.I = np.arange(s.i0, s.i1) % 1440; s.reg = reg
    def at(s, a, lon, lat): return map_coordinates(a, [(90 - np.atleast_1d(lat)) * 4 - s.j0, np.atleast_1d(lon) * 4 - s.i0], order=1, mode='nearest')
    def grid(s, a, k): LO, LA, _ = s.g[k]; sh = a.shape[:-2]; return np.stack([map_coordinates(f, [(90 - LA) * 4 - s.j0, LO * 4 - s.i0], order=1, mode='nearest') for f in a.reshape(-1, *a.shape[-2:])]).reshape(*sh, *LO.shape)
    def rot(s, u, v, k): u, v = s.grid(u, k), s.grid(v, k); an = s.g[k][2]; c, z = np.cos(an), np.sin(an); return u * c + v * z, v * c - u * z
def fetch(name, i, lev):
    for r in range(6):
        try: return np.frombuffer(Blosc().decode(urllib.request.urlopen(B + f'{name}/{i}.' + ('0.0.0' if lev else '0.0'), timeout=240).read()), '<f4').reshape((37, 721, 1440) if lev else (721, 1440))
        except Exception:
            if r == 5: raise
            time.sleep(2 ** r)
def idx(k, t): return int((D.datetime(*CASES[k][1]) - D.datetime(1900, 1, 1)).total_seconds() // 3600) + t
def get(k, net, s, name, lev, t):
    p = os.path.join(CACHE, f'{k}_{s}_{t:03d}.npy')
    if not os.path.exists(p):
        a = fetch(name, idx(k, t), lev); a = a[[LV.index(q) for q in P]] if lev else a; np.save(p + '.tmp.npy', np.array(a[..., net.j0:net.j1, :][..., net.I])); os.replace(p + '.tmp.npy', p)
    return np.load(p)
def pack(a, l, st, wide):
    q = np.clip(np.round((a - l) / st), 0, 65535 if wide else 255).astype(np.int32); d = q.copy(); d[:, :, 1:] -= q[:, :, :-1]; d[:, 1:, 0] -= q[:, :-1, 0]
    return (np.stack([d & 255, (d >> 8) & 255], 1) if wide else (d & 255)).astype(np.uint8).tobytes()
def tohz(a, z):                                                                # von Druckflächen (150 → 1000 hPa) auf feste Höhen
    zz, aa = z[::-1], a[::-1]; out = np.empty((len(HZ),) + a.shape[1:], np.float32)
    for m, h in enumerate(HZ):
        i = np.clip((zz < h).sum(0), 1, len(P) - 1); z0, z1 = np.take_along_axis(zz, i[None] - 1, 0)[0], np.take_along_axis(zz, i[None], 0)[0]; u = np.clip((h - z0) / (z1 - z0), 0, 1); out[m] = np.take_along_axis(aa, i[None] - 1, 0)[0] * (1 - u) + np.take_along_axis(aa, i[None], 0)[0] * u
    return out
def load(k):                                                                   # nur laden
    net = Net(CASES[k][0]); n = CASES[k][2]; J = [(s, SFC[s], 0, t) for t in range(0, n + 1, 3) for s in SFC] + [('zs', 'geopotential_at_surface', 0, 0)] + [(s, UPA[s], 1, t) for t in range(0, n + 1, 6) for s in UPA]
    with cf.ThreadPoolExecutor(4) as ex:
        for q in [ex.submit(get, k, net, s, nm, l, t) for s, nm, l, t in J]: q.result()
    print(k, 'geladen', flush=True)
sq = lambda a: np.sign(a) * np.sqrt(np.abs(a))
def build(k):
    reg, d0, n = CASES[k]; net = Net(reg); T3, T6 = range(0, n + 1, 3), range(0, n + 1, 6); s = {v: np.stack([get(k, net, v, SFC[v], 0, t) for t in T3]) for v in SFC}; zs = np.maximum(0, get(k, net, 'zs', 'geopotential_at_surface', 0, 0) / 9.80665)
    raw, F = [], []; g = lambda a: net.grid(a, 0)
    def add(f, a, l, q, w, h, k3=0): F.append([f, l, q, w, h, k3]); raw.append(pack(a.reshape(-1, *a.shape[-2:]), l, q, w)); print(' ', f, round(float(a.min()), 2), round(float(a.max()), 2), flush=True)
    iu, iv = net.rot(s['ie'], s['in_'], 0); us, vs = net.rot(s['us'], s['vs'], 0); pr = np.clip(s['pr'] * 3600, 0, 60); fz = s['fz'] + zs
    add('iu', sq(iu), -46, .36, 0, 3); add('iv', sq(iv), -46, .36, 0, 3); add('wv', g(s['wv']), 0, .3, 0, 3); add('pm', g(s['pm'] / 100), 930, .1, 1, 3); add('us', us, -44, .45, 0, 3); add('vs', vs, -44, .45, 0, 3); add('gu', g(s['gu']), 0, .25, 0, 3); add('pr', np.sqrt(g(pr)), 0, 1 / 24, 0, 3); add('fz', g(fz), 0, 25, 0, 3); add('rt', np.sqrt(g(pr.sum(0)[None] * 3)), 0, .1, 0, 0)
    A = {v: [] for v in 'qtuvc'}; pq = {a: [] for a in PORTS[k]}
    for t in T6:
        z = get(k, net, 'z', UPA['z'], 1, t) / 9806.65; H = {v: tohz(get(k, net, v, UPA[v], 1, t), z) for v in 'qtuvc'}
        for a, (la, lo) in PORTS[k].items(): pq[a].append([[round(float(net.at(H[v][m], lo, la)[0]) * f - o, r) for m in range(len(HZ))] for v, f, o, r in (('q', 1000, 0, 2), ('t', 1, 273.15, 1), ('u', 1.94384, 0, 0), ('v', 1.94384, 0, 0), ('c', 1, 0, 2))])
        u, v = net.rot(H['u'], H['v'], 1); A['q'].append(net.grid(H['q'], 1)); A['t'].append(net.grid(H['t'], 1) - 273.15); A['u'].append(u); A['v'].append(v); A['c'].append(net.grid(H['c'], 0))
    A = {v: np.stack(a) for v, a in A.items()}; add('q3', np.sqrt(np.maximum(0, A['q']) * 1000), 0, .03, 0, 6, 1); add('t3', A['t'], -85, .7, 0, 6, 1); add('u3', A['u'], -110, 1.1, 0, 6, 1); add('v3', A['v'], -110, 1.1, 0, 6, 1); add('c3', np.clip(A['c'], 0, 1), 0, .1, 0, 6, 2)
    PT = {}
    for a, (la, lo) in PORTS[k].items():
        o = lambda f, m=1, b=0, r=1: [round(float(net.at(q, lo, la)[0]) * m + b, r) for q in f]
        PT[a] = dict(lat=la, lon=lo, u=o(s['us'], 1.94384), v=o(s['vs'], 1.94384), g=o(s['gu'], 1.94384, 0, 0), p=o(s['pm'], .01), r=o(pr, 1, 0, 2), t=o(s['t2'], 1, -273.15), d=o(s['d2'], 1, -273.15), i=o(np.hypot(s['ie'], s['in_']), 1, 0, 0), f=o(fz, 1, 0, 0), h=round(float(net.at(zs, lo, la)[0])), up=pq[a])
    b = b''.join(raw); z = zlib.compressobj(9, zlib.DEFLATED, -15); c = z.compress(b) + z.flush(); meta = dict(reg=reg, d0='%04d-%02d-%02dT%02d:00:00Z' % d0, end=n, f=[[f, l, round(q, 5), w, h, d] for f, l, q, w, h, d in F], pt=PT); os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, k + '.js'); open(p, 'w').write('// ERA5, Copernicus Climate Change Service (ECMWF). Aus atmospheric-rivers/werkzeug/wetter.py\nRIVERWX(' + json.dumps(k) + ',' + json.dumps(meta, separators=(',', ':')) + ',"' + base64.b64encode(c).decode() + '");\n'); print(k, len(b) // 1024, 'KB roh', os.path.getsize(p) // 1024, 'KB', flush=True)
L = [a for a in sys.argv[2:] if a in CASES] or list(CASES)
if '--nur-laden' in sys.argv: [load(k) for k in L]
else:
    for k in L: load(k); build(k)
