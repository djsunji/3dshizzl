# Schreibt die drei Wetterlagen des Modells «How Forecasts Are Made» nach forecasts/laeufe/<lage>.js.
# Quelle: offene Vorhersagedaten des ECMWF (IFS ENS, 50 Läufe und Kontrolllauf, CC BY 4.0), Archiv seit 2023 bei Google Cloud (ecmwf-open-data).
# «Wirklichkeit» ist die spätere Analyse: Schritt 0 des Kontrolllaufs alle 6 h; Regen aus dessen ersten 12 Stunden.
# Die Felder werden auf rund 100 km gemittelt, auf das Kartengitter von src/js/05-rechnen.js gelegt, auf ein Byte gerundet, als Differenz gespeichert, gepackt und als Text abgelegt.
# Aufruf: python3 -I forecasts/werkzeug/laeufe.py <Zwischenspeicher> [lage …]   (braucht numpy, scipy, eccodes; je Lage rund 15 000 Teilabrufe)
import base64, concurrent.futures as cf, datetime as D, json, os, sys, threading, time, urllib.error, urllib.request, zlib
import numpy as np, eccodes as ec
from scipy.ndimage import map_coordinates, uniform_filter
CACHE = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'laeufe'); S = 'https://storage.googleapis.com/ecmwf-open-data/'; H = D.timedelta(hours=1)
# Zieltag; Ort des Sturms (Länge, Breite) für die Suche nach dem Tief in jedem Lauf
CASES = {'ciaran': (D.datetime(2023, 11, 2, 0), -5.0, 50.0), 'darragh': (D.datetime(2024, 12, 7, 0), -6.0, 54.5), 'heat': (D.datetime(2025, 7, 1, 12), None, None)}
LEADS, MAIN, NT, WK, RM, TH = [8, 7, 6, 5, 4, 3, 2, 1], 6, 41, 30, 10, 32
R, D2, P0, L0, XW, NW, NX, NY = 6371.0, np.pi / 180, 54.0, 3.0, 3600.0, 2880.0, 49, 39
CITY = [('London', -0.5, 51.5), ('Zurich', 8.5, 47.4), ('Paris', 2.4, 48.9), ('Brest', -4.4, 48.4), ('Bordeaux', -0.7, 44.8), ('Madrid', -3.7, 40.4), ('Lisbon', -9.1, 38.8), ('Shannon', -8.9, 52.7), ('Dublin', -6.3, 53.4), ('Edinburgh', -3.4, 55.9), ('Reykjavik', -21.9, 64.1), ('Oslo', 10.8, 59.9), ('Stockholm', 18.0, 59.4), ('Copenhagen', 12.6, 55.6), ('Berlin', 13.4, 52.5), ('Vienna', 16.5, 48.2), ('Warsaw', 21.0, 52.2), ('Kyiv', 30.6, 50.4), ('Rome', 12.4, 41.8), ('Athens', 23.8, 38.0), ('Helsinki', 25.0, 60.2), ('Azores', -25.7, 37.7)]
BAL = ['Shannon', 'Zurich', 'Madrid', 'Reykjavik', 'Azores', 'Berlin']
def unproj(x, n):
    r = np.hypot(x, n) + 1e-9; c = 2 * np.arctan(r / 2 / R); s0, c0 = np.sin(P0 * D2), np.cos(P0 * D2)
    la = np.arcsin(np.cos(c) * s0 + n * np.sin(c) * c0 / r); lo = L0 * D2 + np.arctan2(x * np.sin(c), r * c0 * np.cos(c) - n * s0 * np.sin(c)); return lo / D2, la / D2
def proj(lo, la):
    l, p, s0, c0 = (lo - L0) * D2, la * D2, np.sin(P0 * D2), np.cos(P0 * D2); k = 2 * R / (1 + s0 * np.sin(p) + c0 * np.cos(p) * np.cos(l)); return k * np.cos(p) * np.sin(l), k * (c0 * np.sin(p) - s0 * np.cos(p) * np.cos(l))
def rq(url, h={}):
    for k in range(7):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
        except Exception: pass
        time.sleep(1.5 ** k)
    raise RuntimeError(url)
IX, LK = {}, threading.Lock()
def index(t0, h):
    with LK: q = IX.setdefault((t0, h), [threading.Lock(), None])
    with q[0]:
        if q[1] is None:
            for r in ('ifs/0p25', '0p25', '0p4-beta'):
                b = f'{S}{t0:%Y%m%d}/{t0:%H}z/{r}/enfo/{t0:%Y%m%d%H}0000-{h}h-enfo-ef'; a = rq(b + '.index')
                if a: q[1] = (b + '.grib2', {(i['param'], i.get('levelist', ''), int(i.get('number', 0))): (i['_offset'], i['_length']) for i in map(json.loads, a.decode().splitlines())}); break
            else: raise RuntimeError(f'kein Index {t0} +{h}')
    return q[1]
# Ausschnitt 120° W bis 120° E, 90° bis 10° N, 1°; dazu Orte (bilinear, volle Auflösung) und das tiefste Tief beim Zielort
RLO, RLA = np.meshgrid(np.arange(-120, 121), np.arange(90, 9, -1)); CLO, CLA = np.array([c[1] for c in CITY]), np.array([c[2] for c in CITY])
def field(t0, h, par, lev, m, ctr=None):
    u, I = index(t0, h); off, n = I[(par, lev, m)]; b = rq(u, {'Range': f'bytes={off}-{off + n - 1}'}); g = ec.codes_new_from_message(b)
    ni, nj = ec.codes_get(g, 'Ni'), ec.codes_get(g, 'Nj'); v = ec.codes_get_values(g).astype('f4').reshape(nj, ni); w = ec.codes_get(g, 'longitudeOfFirstGridPointInDegrees') % 360; ec.codes_release(g); v = np.roll(v, int(round(w / 360 * ni)), 1); q = ni / 360
    s = uniform_filter(v, 5 if q > 3 else 3, mode=('nearest', 'wrap')); at = lambda a, lo, la: map_coordinates(a, [(90 - la) * q, (lo % 360) * q], order=1, mode='grid-wrap'); lw = None
    if ctr: y, x = np.mgrid[0:nj, 0:ni]; la, lo = 90 - y / q, (x / q + 180) % 360 - 180; d = np.hypot((lo - ctr[0]) * np.cos(ctr[1] * D2), la - ctr[1]) * 111.2; k = np.where(d < 1100, v, 1e9).argmin(); lw = (lo.ravel()[k], la.ravel()[k], v.ravel()[k])
    return at(s, RLO, RLA), at(v, CLO, CLA), lw
POOL = cf.ThreadPoolExecutor(20)
def load(t0, hours, par, lev='', mem=range(1, 51), ctr=None):                 # (Lauf, Zeit, Breite, Länge), (Lauf, Zeit, Ort), Tiefs
    p = os.path.join(CACHE, f"{t0:%Y%m%d%H}_{par}{lev}_{'-'.join(map(str, (hours[0], hours[-1], len(hours))))}_{len(mem)}{'c' if ctr else ''}.npz")
    if os.path.exists(p): z = np.load(p); return z['a'], z['c'], z['l']
    J = list(POOL.map(lambda q: field(t0, q[1], par, lev, q[0], ctr), [(m, h) for m in mem for h in hours])); s = (len(mem), len(hours)); a, c, l = np.stack([j[0] for j in J]).reshape(s + RLO.shape), np.stack([j[1] for j in J]).reshape(s + (-1,)), np.array([j[2] or (0, 0, 0) for j in J]).reshape(s + (3,)); np.savez(p, a=a, c=c, l=l); return a, c, l
def truth(W, par, lev='', ctr=None): J = list(POOL.map(lambda t: field(t, 0, par, lev, 0, ctr), W)); return np.stack([j[0] for j in J]), np.stack([j[1] for j in J]), [j[2] for j in J]
def rain6(W):                                                                  # Regen der 6 h vor jeder Zeit aus dem Kontrolllauf, der 6 oder 12 h vorher begann
    def one(t):
        t0 = t - 6 * H if t.hour % 12 == 6 else t - 12 * H; h = int((t - t0) / H); a = field(t0, h, 'tp', '', 0)
        if h == 6: return a[0], a[1]
        b = field(t0, 6, 'tp', '', 0); return a[0] - b[0], a[1] - b[1]
    J = list(POOL.map(one, W)); return np.stack([j[0] for j in J]) * 1000, np.stack([j[1] for j in J]) * 1000
X, N = np.meshgrid(np.linspace(-XW, XW, NX), np.linspace(NW, -NW, NY)); LO, LA = unproj(X, N); GI, GJ = 90 - LA, LO + 120
def grid(a, o=3): s = a.shape[:-2]; b = a.reshape((-1,) + a.shape[-2:]); return np.stack([map_coordinates(f, [GI, GJ], order=o, mode='nearest') for f in b]).reshape(s + (NY, NX))
def balloons(U, W):                                                            # U, W: (Lauf, Zeit, Breite, Länge) auf 500 hPa; Bahnen eines Ballons, der auf dieser Fläche schwebt
    M, nt = U.shape[:2]; k0 = [next(i for i, c in enumerate(CITY) if c[0] == b) for b in BAL]; lo = np.repeat([[CITY[k][1] for k in k0]], M, 0); la = np.repeat([[CITY[k][2] for k in k0]], M, 0); out = [np.stack(proj(lo, la), -1)]; m = np.arange(M)[:, None]; SUB = 12; dt = 21600 / SUB
    def vel(lo, la, t):
        i = min(int(t), nt - 2); a = t - i; x, y = np.clip(lo + 120, 0, 239.99), np.clip(90 - la, 0, 79.99); p, q = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - p, y - q
        def f(A): g = lambda s: (A[m, s, q, p] * (1 - fx) + A[m, s, q, p + 1] * fx) * (1 - fy) + (A[m, s, q + 1, p] * (1 - fx) + A[m, s, q + 1, p + 1] * fx) * fy; return g(i) * (1 - a) + g(i + 1) * a
        c = np.maximum(np.cos(la * D2), 0.05); return f(U) / (R * 1000 * c) / D2, f(W) / (R * 1000) / D2
    for s in range((nt - 1) * SUB):
        t = s / SUB; u1, v1 = vel(lo, la, t); u2, v2 = vel(lo + u1 * dt / 2, la + v1 * dt / 2, t + 0.5 / SUB); lo, la = np.clip(lo + u2 * dt, -119, 119), np.clip(la + v2 * dt, 11, 88)
        if (s + 1) % SUB == 0: out.append(np.stack(proj(lo, la), -1))
    return np.stack(out, 2)                                                    # (Lauf, Ort, Zeit, 2) km im Bild
def quant(a, lo, st): return np.clip(np.round((a - lo) / st), 0, 255).astype(np.uint8)
def dif(q): q = q.reshape((-1,) + q.shape[-2:]).astype(np.int32); d = q.copy(); d[:, :, 1:] -= q[:, :, :-1]; d[:, 1:, 0] -= q[:, :-1, 0]; return (d & 255).astype(np.uint8).tobytes()
def build(k):
    T, cx, cy = CASES[k]; ctr = (cx, cy) if cx else None; t0 = T - D.timedelta(days=MAIN); H6, H12 = [6 * i for i in range(NT)], [12 * i for i in range(21)]; W6, W12 = [t0 + h * H for h in H6], [t0 + h * H for h in H12]; F, meta, tic = [], [], time.time()
    def put(n, a, lo, st, sh): F.append(dif(quant(a, lo, st))); meta.append([n, lo, st, sh, a.shape[-1], a.shape[-2]])
    P, Pc, _ = load(t0, H6, 'msl'); Pt, Ptc, _ = truth(W6, 'msl'); Z, _, _ = load(t0, H12, 'gh', '500'); Zt, _, _ = truth(W12, 'gh', '500'); print(k, 'Druck', time.time() - tic, flush=True)
    put('pm', grid(np.concatenate([P[:, ::2], Pt[None, ::2]]) / 100), 925, .6, [51, 21]); put('z5', grid(np.concatenate([Z, Zt[None]])), 4600, 6, [51, 21])
    def wind(*a): u, v = load(*a, '10u'), load(*a, '10v'); return np.hypot(u[0], v[0]) * 1.94384, np.hypot(u[1], v[1]) * 1.94384
    def windT(W): u, v = truth(W, '10u'), truth(W, '10v'); return np.hypot(u[0], v[0]) * 1.94384, np.hypot(u[1], v[1]) * 1.94384
    _, Sc = wind(t0, H6); _, Stc = windT(W6); _, Cc, _ = load(t0, H6, '2t'); _, Ctc, _ = truth(W6, '2t'); Q, Qc, _ = load(t0, H6[1:], 'tp'); Q, Qc = np.diff(Q, axis=1, prepend=0) * 1000, np.diff(Qc, axis=1, prepend=0) * 1000; Qt, Qtc = rain6(W6[1:]); z = lambda a: np.concatenate([np.zeros_like(a[:, :1]), a], 1); print(k, 'Orte', time.time() - tic, flush=True)
    for n, a, b, lo, st in (('cp', Pc / 100, Ptc / 100, 925, .5), ('cw', Sc, Stc, 0, .4), ('ct', Cc - 273.15, Ctc - 273.15, -30, .4), ('cr', np.sqrt(np.clip(z(Qc), 0, 100)), np.sqrt(np.clip(z(Qtc[None])[0], 0, 100)), 0, .05)): put(n, np.moveaxis(np.concatenate([a, b[None]]), -1, 0), lo, st, [len(CITY)])
    LP, PW, PR, PH, LW, PC = [], [], [], [], [], {'w': [], 'r': [], 'h': []}
    for d in LEADS:
        s0, h = T - D.timedelta(days=d), 24 * d; a, _, l = load(s0, [h], 'msl', ctr=ctr); LP.append(grid(a[:, 0] / 100)); LW.append(l[:, 0]); w, wc = wind(s0, [h]); PW.append(grid((w[:, 0] >= WK).mean(0), 1))
        r, rc = [load(s0, [h], 'tp')[q][:, 0] - (load(s0, [h - 24], 'tp')[q][:, 0] if h > 24 else 0) for q in (0, 1)]; ta, tc, _ = load(s0, [h], '2t'); PR.append(grid((r * 1000 >= RM).mean(0), 1)); PH.append(grid((ta[:, 0] - 273.15 >= TH).mean(0), 1))
        for n, a, b in (('w', wc, WK), ('r', rc * 1000, RM), ('h', tc - 273.15, TH)): PC[n].append([int(q) for q in np.round((a.reshape(50, -1) >= b).mean(0) * 100)])
    put('lp', np.stack(LP), 925, .6, [len(LEADS), 50]); w, _ = windT([T]); i = 4 * MAIN; tt = truth([T], '2t')[0][0] - 273.15; print(k, 'Zieltag', time.time() - tic, flush=True)
    for n, a, b in (('pw', PW, w[0] >= WK), ('pr', PR, Qt[i - 4:i].sum(0) >= RM), ('ph', PH, tt >= TH)): put(n, np.concatenate([np.stack(a), grid(b[None].astype(float), 1)]), 0, .01, [len(LEADS) + 1])
    r8, r7, r5 = [np.concatenate([load(t0, [24 * MAIN], 'r', p)[0][:, 0], truth([T], 'r', p)[0]]) / 100 for p in ('850', '700', '500')]
    put('rl', grid(r8), 0, .0125, [51]); put('rm', grid(np.maximum(r7, r5)), 0, .0125, [51]); put('ra', np.sqrt(np.clip(grid(np.concatenate([Q[:, i - 1], Qt[None, i - 1]])), 0, 60)), 0, 1 / 16, [51])
    U, V = [np.concatenate([load(t0, H6, v, '500')[0], truth(W6, v, '500')[0][None]]) for v in 'uv']; b = balloons(U, V); F.append(np.clip(np.round(b / 2), -32000, 32000).astype('<i2').tobytes())
    lt = truth([T], 'msl', ctr=ctr)[2][0]; low = lambda q: [round(float(q[0]), 2), round(float(q[1]), 2), round(float(q[2]) / 100, 1)]
    raw = b''.join(F); zz = zlib.compressobj(9, zlib.DEFLATED, -15); c = zz.compress(raw) + zz.flush()
    M = dict(T=T.strftime('%Y-%m-%dT%H:00Z'), t0=t0.strftime('%Y-%m-%dT%H:00Z'), main=MAIN, leads=LEADS, nt=NT, f=meta, bal=BAL, cities=[list(q) for q in CITY], wk=WK, rmm=RM, th=TH, pc=PC, lows=[[low(q) for q in l] for l in LW] if ctr else None, low=low(lt) if ctr else None)
    p = os.path.join(OUT, k + '.js'); open(p, 'w').write('// ECMWF Open Data, IFS ENS, CC BY 4.0, vereinfacht. Aus forecasts/werkzeug/laeufe.py\nRUNS(' + json.dumps(k) + ',' + json.dumps(M, separators=(',', ':')) + ',"' + base64.b64encode(c).decode() + '");\n')
    on = lambda q: np.mean((np.abs(q[..., 0]) < XW) & (np.abs(q[..., 1]) < NW)); print(k, len(raw) // 1024, 'KB roh', os.path.getsize(p) // 1024, 'KB', M['low'], 'Ballone im Bild', [(BAL[i], [round(float(on(b[:, i, s])), 2) for s in (8, 16, 24, 32, 40)], [int(np.hypot(*b[:50, i, s].std(0))) for s in (4, 8, 12, 16, 24, 40)]) for i in range(len(BAL))], round(time.time() - tic), 's', flush=True)
for k in (sys.argv[2:] or CASES): build(k)
