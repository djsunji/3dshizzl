# Schreibt die Wetterdaten des Modells «Tropopause» nach tropopause/daten/ (ERA5, Copernicus Climate Change Service, über gcp-public-data-arco-era5):
#   jahr.js       Tropopause Monat für Monat (3°, Mittel aus 192 Tagen von 1990 bis 2021, geglättet mit Jahres- und Halbjahresgang), Temperatur und Westwind auf 20 Flächen als Jahresmittel + Jahresgang
#   tage.js       Tropopause, Wind und Wolken vom 14. bis 21. Februar 2022 alle 12 Stunden (Sturm Eunice) und vom 19. Juli 2022 (Hitze in Europa)
#   strecken.js   Schnitte entlang von Flugstrecken an diesen Tagen: Temperatur, Höhe, Wind, Ozon, potenzielle Wirbelstärke, Wolken, Feuchte
#   gewitter.js   vier echte Vertikalprofile für Gewitter
# Aufruf: python3 werkzeug/daten.py <Zwischenspeicher> [jahr tage strecken gewitter]   (braucht numpy, scipy, numcodecs; «jahr» lädt rund 70 GB, die anderen zusammen 10 GB)
import base64, concurrent.futures as cf, json, os, sys, zlib
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
import era
from era import LV, load
CACHE = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'daten')
def pack(a, lo, st, wide=0):
    """Letzte Achse als Differenz, 1 oder 2 Byte je Wert."""
    q = np.clip(np.round((a - lo) / st), 0, 65535 if wide else 255).astype(np.int32); d = q.copy(); d[..., 1:] -= q[..., :-1]
    return (np.concatenate([d & 255, (d >> 8) & 255], -1) if wide else d & 255).astype(np.uint8).tobytes()
def write(name, meta, fields):
    raw = b''; F = []
    for f, a, lo, st, w in fields: assert np.isfinite(a).all(), f; F.append([f, list(a.shape), lo, st, w]); raw += pack(a, lo, st, w)
    z = zlib.compressobj(9, zlib.DEFLATED, -15); c = z.compress(raw) + z.flush(); p = os.path.join(OUT, name + '.js')
    open(p, 'w').write('// ERA5, Copernicus Climate Change Service (ECMWF). Aus tropopause/werkzeug/daten.py\nTPWX(' + json.dumps(name) + ',' + json.dumps(dict(meta, f=F), separators=(',', ':')) + ',"' + base64.b64encode(c).decode() + '");\n')
    print(name, len(raw) // 1024, 'KB roh', os.path.getsize(p) // 1024, 'KB', {f: (round(float(a.min()), 2), round(float(a.max()), 2)) for f, a, *_ in fields}, flush=True)
def flaeche(T, Z, PV):
    """Tropopause als eine Fläche: 2 PVU oder 380 K potenzielle Temperatur, was tiefer liegt. Höhe (km), Temperatur (K)."""
    H = Z / 9806.65; th = T * (1000 / LV[:, None, None]) ** 0.2857; z3 = np.full(H.shape[1:], 17.0)
    for k in range(8, 20): hit = (th[k] < 380) & (th[k - 1] >= 380); u = (380 - th[k]) / np.maximum(th[k - 1] - th[k], 1e-6); z3 = np.where(hit, H[k] + u * (H[k - 1] - H[k]), z3)
    zp = era.dyn(PV, Z, None); zt = np.fmin(zp, z3); zt = np.maximum(zt, 4.0)
    out = np.zeros_like(zt)
    for k in range(6, 30): m = (H[k] <= zt) & (H[k - 1] > zt); u = (zt - H[k]) / (H[k - 1] - H[k]); out = np.where(m, T[k] + u * (T[k - 1] - T[k]), out)
    return zt, out
LAT3, LON3 = 90 - 3.0 * np.arange(61), 3.0 * np.arange(120)
KL = [i for i, p in enumerate(LV) if p in (30, 50, 70, 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600, 700, 850, 925, 1000)]
def eins(d):                                                    # ein Zeitpunkt für das Jahresbild
    T, Z, PV, U = (load(v, *d, None, 4) for v in ('t', 'z', 'pv', 'u')); zt, tt = flaeche(T, Z, PV)
    b = lambda a: gaussian_filter(a, [0] * (a.ndim - 2) + [1.2, 1.2], mode=['nearest'] * (a.ndim - 1) + ['wrap'])[..., ::3, ::3]
    return d[1], b(zt), b(tt), b(T[KL]), b(U[KL]), b(Z[KL] / 9806.65)
def jahr():
    D = [(1990 + 2 * i + m % 2, m, 1 + (i * 7 + 3 * m) % 28, 12) for m in range(1, 13) for i in range(16)]   # 192 Tage, 1990 bis 2021
    A = {m: [] for m in range(1, 13)}
    with cf.ProcessPoolExecutor(4) as ex:
        for r in ex.map(eins, D): A[r[0]].append(r[1:])
    M = [[np.mean([r[k] for r in A[m]], 0) for m in range(1, 13)] for k in range(5)]
    ph = 2 * np.pi * (np.arange(12) + 0.5) / 12; C = np.stack([np.full(12, 1 / 12), np.cos(ph) / 6, np.sin(ph) / 6])
    har = lambda X: np.tensordot(C, np.stack(X), 1)             # Mittel, cos, sin
    T3, U3 = har(M[2]), har(M[3]); z3 = np.stack(M[4]).mean((0, 3))
    C5 = np.stack([np.full(12, 1.)] + [f(k * ph) for k in (1, 2) for f in (np.cos, np.sin)]); W5 = C5.T @ np.linalg.inv(C5 @ C5.T) @ C5; glatt = lambda X: np.tensordot(W5, np.stack(X), 1)   # Jahresgang und halbjährlicher Gang: einzelne Wetterlagen fallen heraus
    write('jahr', dict(lv=[int(LV[k]) for k in KL], hz=np.round(np.stack(M[4]).mean((2, 3)).mean(0), 3).tolist(), zl=np.round(z3, 2).tolist()),
          [('zt', glatt(M[0]), 4, .06, 0), ('tt', glatt(M[1]), 180, .3, 0), ('t0', T3[0], 180, .5, 0), ('t1', T3[1:], -32, .25, 0), ('u0', U3[0], -60, .5, 0), ('u1', U3[1:], -32, .25, 0)])
DAYS = [(2022, 2, 14 + i // 2, 12 * (i % 2)) for i in range(15)] + [(2022, 7, 19, 12)]
def tag(d):
    T, Z, PV, U, V, CC, TC = (load(v, *d, CACHE, 2) for v in ('t', 'z', 'pv', 'u', 'v', 'cc', 'tcc')); zt, tt = flaeche(T, Z, PV); W = np.hypot(U, V)
    w = W[16:20].max(0); H = Z / 9806.65; top = np.zeros_like(zt)                                    # stärkster Wind zwischen 250 und 400 hPa; oberste Wolke
    for k in range(9, 33): top = np.where((top == 0) & (CC[k] > 0.35), H[k], top)
    b = lambda a, s: gaussian_filter(a, s, mode=['nearest', 'wrap'])
    return b(zt, .8)[::2, ::2], b(tt, .8)[::2, ::2], b(w, .8)[::2, ::2], b(TC, 1.2)[::3, ::3], b(top, 1.2)[::3, ::3]
def tage():
    with cf.ProcessPoolExecutor(3) as ex: R = [np.stack(x) for x in zip(*ex.map(tag, DAYS))]
    write('tage', dict(days=['%04d-%02d-%02dT%02d' % d for d in DAYS]), [('zt', R[0], 4, .08, 0), ('tt', R[1], 180, .6, 0), ('w', R[2], 0, 1, 0), ('tc', R[3], 0, 1 / 15, 0), ('top', R[4], 0, .4, 0)])
AP = dict(FRA=(50.03, 8.57), ADD=(8.98, 38.8), DUB=(53.42, -6.27), WAW=(52.17, 20.97), ZRH=(47.46, 8.55), KEF=(63.98, -22.6))
ROUTES = [('add', 'ADD', 'FRA', (2022, 2, 18, 12)), ('dub', 'DUB', 'WAW', (2022, 2, 18, 12)), ('kef', 'ZRH', 'KEF', (2022, 2, 18, 12)), ('hot', 'ZRH', 'KEF', (2022, 7, 19, 12))]
def gc(a, b, n):
    f = lambda q: np.array([np.cos(np.radians(q[0])) * np.cos(np.radians(q[1])), np.cos(np.radians(q[0])) * np.sin(np.radians(q[1])), np.sin(np.radians(q[0]))]); A, Bb = f(a), f(b); w = np.arccos(A @ Bb); u = np.linspace(0, 1, n)[:, None]
    P = (np.sin((1 - u) * w) * A + np.sin(u * w) * Bb) / np.sin(w); return P, w * 6371.0
def strecken():
    N = 161; KS = list(range(8, 37)); F = {k: [] for k in ('T', 'H', 'ul', 'uq', 'o3', 'pv', 'cc', 'rh', 'w')}; meta = []
    for key, a, b, d in ROUTES:
        P, L = gc(AP[a], AP[b], N); la, lo = np.degrees(np.arcsin(P[:, 2])), np.degrees(np.arctan2(P[:, 1], P[:, 0])); c = [(90 - la) * 2, (lo % 360) * 2]; g = lambda X: np.stack([map_coordinates(X[k], c, order=1, mode='grid-wrap') for k in KS])
        X = {v: load(v, *d, CACHE, 2) for v in ('t', 'z', 'pv', 'u', 'v', 'q', 'o', 'cc')}; dP = np.gradient(P, axis=0); dP /= np.linalg.norm(dP, axis=1)[:, None]
        E = np.stack([-np.sin(np.radians(lo)), np.cos(np.radians(lo)), 0 * lo], 1); No = np.stack([-np.sin(np.radians(la)) * np.cos(np.radians(lo)), -np.sin(np.radians(la)) * np.sin(np.radians(lo)), np.cos(np.radians(la))], 1); ce, cn = (dP * E).sum(1), (dP * No).sum(1)
        U, V, T, Q = g(X['u']), g(X['v']), g(X['t']), g(X['q']); p = LV[KS][:, None]; e = Q * p / (0.622 + 0.378 * Q); ei = 6.112 * np.exp(22.46 * (T - 273.15) / (T - 0.55)); ew = 6.112 * np.exp(17.62 * (T - 273.15) / (T - 30.03))
        F['T'].append(T); F['H'].append(g(X['z']) / 9806.65); F['ul'].append(U * ce + V * cn); F['uq'].append(U * cn - V * ce); F['o3'].append(np.log10(np.maximum(g(X['o']) * 28.96 / 48 * 1e9, 1))); F['pv'].append(np.clip(np.abs(g(X['pv'])) * 1e6, 0, 12.5)); F['cc'].append(np.clip(g(X['cc']), 0, 1)); F['rh'].append(np.clip(e / np.where(T < 250, ei, ew), 0, 1.5)); F['w'].append(np.hypot(U, V))
        print(key, round(L), 'km', 'Tropopause 2 PVU', np.round(era.dyn(X['pv'], X['z'], None)[np.round(c[0]).astype(int), np.round(c[1]).astype(int) % 720][::16], 1)); meta.append(dict(k=key, a=a, b=b, A=AP[a], B=AP[b], km=round(L), d='%04d-%02d-%02dT%02d' % d))
    S = {k: np.stack(v) for k, v in F.items()}
    write('strecken', dict(lv=LV[KS].astype(int).tolist(), r=meta), [('T', S['T'], 180, .5, 0), ('H', S['H'], -.5, .002, 1), ('ul', S['ul'], -100, .8, 0), ('uq', S['uq'], -100, .8, 0), ('o3', S['o3'], 0, .0175, 0), ('pv', S['pv'], 0, .05, 0), ('cc', S['cc'], 0, 1 / 60, 0), ('rh', S['rh'], 0, 1 / 100, 0)])
STORMS = [('hector', (2005, 11, 30, 5), -11.6, 130.8, 0.02), ('reno', (2013, 5, 31, 23), 35.5, -98.2, 0.4), ('luzern', (2021, 6, 28, 14), 47.0, 8.0, 0.5), ('celtic', (2022, 2, 18, 12), 51.0, -7.0, 0.0)]
def gewitter():
    R = []
    for k, d, la, lo, z0 in STORMS:
        i, j = round((90 - la) * 4), round((lo % 360) * 4); X = {v: load(v, *d, None, 1)[:, i, j].astype(float) for v in ('t', 'z', 'q', 'u', 'v', 'pv', 'o')}
        zt, Tt, pt = [float(x[0]) for x in era.wmo(X['t'][:, None], X['z'][:, None])]; zd = float(era.dyn(X['pv'][:, None], X['z'][:, None], 0)[0]); print(k, 'WMO', round(zt, 2), round(Tt - 273.15, 1), '2 PVU', round(zd, 2))
        R.append(dict(k=k, d='%04d-%02d-%02dT%02d' % d, la=la, lo=lo, z0=z0, wmo=round(zt, 2), pv2=None if np.isnan(zd) else round(zd, 2), p=LV[6:].astype(int).tolist(), T=np.round(X['t'][6:] - 273.15, 2).tolist(), H=np.round(X['z'][6:] / 9806.65, 3).tolist(), q=[float('%.4g' % (x * 1000)) for x in X['q'][6:]], u=np.round(X['u'][6:], 1).tolist(), v=np.round(X['v'][6:], 1).tolist()))
    open(os.path.join(OUT, 'gewitter.js'), 'w').write('// ERA5, Copernicus Climate Change Service (ECMWF). Aus tropopause/werkzeug/daten.py\nconst GEWITTER = ' + json.dumps(R, separators=(',', ':')) + ';\n')
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for n in (sys.argv[2:] or ['jahr', 'tage', 'strecken', 'gewitter']): globals()[n]()
