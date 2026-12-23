# Klimadaten für «El Niño & NAO»: schreibt el-nino/src/js/02-klimadaten.js aus den Monatsmitteln von laden.py.
#   Mittel und Abweichungen: ERA5 1979–2022, je Kalendermonat vom linearen Trend befreit (sonst steckt die Erwärmung in den Mustern).
#   El Niño und La Niña: Mittel aller Winter mit RONI (Dez–Feb) ab +1,0 oder bis −1,0; Juni–September jeweils davor.
#   NAO: Wintermonate mit dem ersten EOF des Bodendrucks (20–80°N, 90°W–40°E) über +1 oder unter −1 Standardabweichung.
#   Ereignis 1997/98: Monat für Monat, Abweichung vom Mittel 1991–2020 (Tiefe: 1979–2007).
# Aufruf: node el-nino/src/werkzeug/wind-mittel.js > <Zwischenspeicher>/u2.json; python3 -I klima.py <Zwischenspeicher>
import base64, json, os, sys
import numpy as np
C = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', '02-klimadaten.js')
Y0, NY = 1979, 44; L = lambda n: np.load(os.path.join(C, n + '.npy')).astype('f8')
EN, LN = [1983, 1987, 1992, 1995, 1998, 2010, 2016], [1989, 1999, 2000, 2008, 2009, 2011, 2018, 2021, 2022]
b64 = lambda a: base64.b64encode(a.tobytes()).decode()


def fill(X):
    """Land im Feld der Meerestemperatur aus den Nachbarn füllen, damit am Ufer kein Rand entsteht"""
    X = X.copy(); bad = np.isnan(X)
    for _ in range(60):
        n = np.isnan(X)
        if not n.any(): break
        P = np.pad(X, ((0, 0), (1, 1), (0, 0)), 'edge'); S = np.stack([np.roll(X, 1, 2), np.roll(X, -1, 2), P[:, :-2], P[:, 2:]])
        ok = ~np.isnan(S); k = ok.sum(0); m = np.where(ok, S, 0).sum(0) / np.maximum(k, 1); X[n & (k > 0)] = m[n & (k > 0)]
    return X


def g3(X):
    """1,5° (Monat, Länge ab 0, Breite) → 3° (Monat, 61 Breiten, 120 Längen ab −180), geglättet 1-2-1"""
    X = np.roll(X.transpose(0, 2, 1), 120, 2)
    if np.isnan(X).any(): X = fill(X)
    X = (np.roll(X, 1, 2) + 2 * X + np.roll(X, -1, 2)) / 4; Y = X.copy(); Y[:, 1:-1] = (X[:, :-2] + 2 * X[:, 1:-1] + X[:, 2:]) / 4
    return Y[:, ::2, ::2]


def c3(X):
    """5,6° (…, Länge ab 0, Breite ab −87,2) → 3°"""
    X = np.moveaxis(X, -1, -2); la = np.clip((np.arange(-90, 91, 3) + 87.1875) / 5.625, 0, 30.999); lo = (np.arange(-180, 180, 3) % 360) / 5.625
    j, i = la.astype(int), lo.astype(int); v, u = (la - j)[:, None], (lo - i)[None]; i1 = (i + 1) % 64; g = lambda a, b: X[..., a[:, None], b[None]]
    return (g(j, i) * (1 - u) + g(j, i1) * u) * (1 - v) + (g(j + 1, i) * (1 - u) + g(j + 1, i1) * u) * v


U, V, W = L('u'), L('v'), L('w'); assert U.shape == (528, 13, 64, 32)
F = dict(sst=g3(L('sst')) - 273.15, t=g3(L('t')) - 273.15, slp=g3(L('slp')) / 100, rain=g3(L('rain')) * 1000, cloud=g3(L('cloud')) * 100, u=g3(L('u10')), v=c3(L('v10')), u2=c3(U[:, 3]), v2=c3(V[:, 3]))
mon = lambda X: X.reshape((NY, 12) + X.shape[1:])
yr = np.arange(NY) - (NY - 1) / 2


def det(X):
    """Abweichung von Mittel und linearem Trend je Kalendermonat → (Mittel, Abweichung (Jahr, Monat, …))"""
    M = mon(X); m = M.mean(0); s = np.tensordot(yr, M, (0, 0)) / (yr ** 2).sum(); return m, M - m - yr.reshape((-1,) + (1,) * (M.ndim - 1)) * s


def winter(A): return np.stack([(A[y - 1, 11] + A[y, 0] + A[y, 1]) / 3 for y in range(1, NY)])      # Winter 1980 … 2022
DM, DA = {}, {}
for k, X in F.items(): DM[k], DA[k] = det(X)
O = []
q8 = lambda X, a: np.clip(np.round(X / a * 127), -127, 127).astype('i1')


def anom(name, X, a): X = np.asarray(X); e = np.abs(X).max(); print(f'{name}: ±{e:.2f} (Skala {a})' + (' ABGESCHNITTEN' if e > a * 1.001 else '')); return f'{{a:{a},d:"{b64(q8(X, a))}"}}'
def full(X, lo, hi, wide=False): n = 65535 if wide else 255; return f'{{lo:{lo},hi:{hi},w:{2 if wide else 1},d:"{b64(np.clip(np.round((X - lo) / (hi - lo) * n), 0, n).astype("<u2" if wide else "u1"))}"}}'


RNG = dict(sst=(-2, 34), t=(-65, 40), slp=(965, 1045), rain=(0, 24), cloud=(0, 100), u=(-14, 16), v=(-13, 13), u2=(-30, 75), v2=(-25, 25))
AMP = dict(sst=4, t=8, slp=14, rain=9, cloud=35, u=6, v=5, u2=20, v2=12)
wm = json.load(open(os.path.join(C, 'u2.json')))
iw = lambda ys: [y - Y0 - 1 for y in ys]
for s in ('djf', 'jjas'):
    o = []
    for k in F:
        if s == 'djf': m = (DM[k][11] + DM[k][0] + DM[k][1]) / 3; A = winter(DA[k]); a, b = A[iw(EN)], A[iw(LN)]
        else: m = DM[k][5:9].mean(0); A = DA[k][:, 5:9].mean(1); a, b = A[[y - 1 - Y0 for y in EN]], A[[y - 1 - Y0 for y in LN]]
        if k in ('u2', 'v2'): m = np.array(wm[s][k]).reshape(61, 120)
        e = f'm:{full(m, *RNG[k], k == "slp")},en:{anom(s + " " + k + " EN", a.mean(0), AMP[k])},ln:{anom(s + " " + k + " LN", b.mean(0), AMP[k])}'
        if k in ('rain', 't', 'sst'): e += f',cen:"{b64((a > 0).sum(0).astype("u1"))}",cln:"{b64((b > 0).sum(0).astype("u1"))}"'
        o.append(f'{k}:{{{e}}}')
    O.append(f'{s}:{{\n' + ',\n'.join(o) + '}')

# NAO: erstes EOF der Wintermonate
lat, lon = np.arange(-90, 91, 3), np.arange(-180, 180, 3); la, lo = (lat >= 20) & (lat <= 80), (lon >= -90) & (lon <= 40)
idx = [(y, m) for y in range(NY) for m in (0, 1, 11)]; Z = np.stack([DA['slp'][y, m] for y, m in idx]); z = Z[:, la][:, :, lo] * np.sqrt(np.cos(np.radians(lat[la])))[None, :, None]
u, sv, vt = np.linalg.svd(z.reshape(len(idx), -1), full_matrices=False); pc = u[:, 0] / u[:, 0].std(); az = Z[:, 43, 51]                    # 39°N, 27°W
pc *= np.sign(np.corrcoef(pc, az)[0, 1]); st = Z[:, 43, 51] - Z[:, 51, 53]; print('NAO: EOF1 erklärt', round(sv[0] ** 2 / (sv ** 2).sum(), 3), 'r mit Azoren − Island', round(np.corrcoef(pc, st)[0, 1], 3), 'Monate', (pc > 1).sum(), (pc < -1).sum())
P, N = pc > 1, pc < -1; o = []
for k in F:
    if k == 'sst': continue
    A = np.stack([DA[k][y, m] for y, m in idx]); sc = dict(AMP, slp=16, cloud=30, u2=24)[k]
    e = f'p:{anom("NAO+ " + k, A[P].mean(0), sc)},n:{anom("NAO- " + k, A[N].mean(0), sc)}'
    if k in ('rain', 't'): e += f',cp:"{b64(np.round((A[P] > 0).mean(0) * 100).astype("u1"))}",cn:"{b64(np.round((A[N] > 0).mean(0) * 100).astype("u1"))}"'
    o.append(f'{k}:{{{e}}}')
O.append(f'nao:{{np:{P.sum()},nn:{N.sum()},\n' + ',\n'.join(o) + '}')
sea = {}
for (y, m), v in zip(idx, pc): sea.setdefault(y + (m == 11), []).append(v)
O.append('naoW:[' + ','.join(f'{np.mean(sea[y]):.2f}' for y in range(1, NY)) + ']'); print('NAO-Winter 2010:', np.mean(sea[31]), ' 2020:', np.mean(sea[41]))
d = np.array([sea[y] for y in range(1, NY)]); n34 = lambda X: X[:, 29:32][:, :, (lon >= -170) & (lon <= -120)].mean((1, 2))
ew = winter(DA['sst'])[:, 29:32][:, :, (lon >= -170) & (lon <= -120)].mean((1, 2)); print('Korrelation Niño 3.4 und NAO im Winter', round(np.corrcoef(ew, d.mean(1))[0, 1], 2))

# Zirkulation am Äquator (5°S–5°N): u und Vertikalgeschwindigkeit (Pa/s) auf 13 Druckflächen, 64 Längen ab 0°
eq = lambda X: X[:, :, :, 15:17].mean(3); ue, we = eq(U), eq(W); uM, uA = det(ue); wM, wA = det(we); dj = lambda m: (m[11] + m[0] + m[1]) / 3
UA, WA = winter(uA), winter(wA)
O.append('walk:{lev:[50,100,150,200,250,300,400,500,600,700,850,925,1000],\n' + ',\n'.join(f'{n}:{anom("Walker " + n, x, a)}' for n, x, a in [('um', dj(uM), 45), ('ue', UA[iw(EN)].mean(0), 20), ('ul', UA[iw(LN)].mean(0), 20), ('wm', dj(wM), 0.12), ('we', WA[iw(EN)].mean(0), 0.09), ('wl', WA[iw(LN)].mean(0), 0.09)]) + '}')

# Ozean: Temperatur 2°S–2°N, 120°E–78°W je 3°, 0–400 m je 20 m
Q = np.load(os.path.join(C, 'ocean.npz')); T, ol, od = Q['t'].astype('f8'), Q['lon'], Q['lev']; assert T.shape[0] == 348
xs, ds = np.arange(120, 283, 3), np.arange(0, 401, 20)


def sec(X):
    X = X.copy()
    for t in range(X.shape[0]):                                            # Land (Inseln, Küste) aus den Nachbarn in der gleichen Tiefe
        for k in range(X.shape[1]):
            r = X[t, k]; n = np.isnan(r)
            if n.all(): X[t, k] = X[t, k - 1]
            elif n.any(): r[n] = np.interp(ol[n], ol[~n], r[~n])
    a = np.stack([np.stack([np.interp(ds, od, X[t, :, i]) for i in range(X.shape[2])], 1) for t in range(X.shape[0])])
    return np.stack([np.stack([np.interp(xs, ol, a[t, k]) for k in range(len(ds))]) for t in range(a.shape[0])])


S = sec(T); SM = S.reshape(29, 12, len(ds), len(xs)); sm = SM.mean(0); sa = SM - sm; y2 = np.arange(29) - 14; sa = sa - y2.reshape(-1, 1, 1, 1) * (np.tensordot(y2, SM, (0, 0)) / (y2 ** 2).sum())
wn = lambda ys: np.stack([(sa[y - 1980, 11] + sa[y - Y0, 0] + sa[y - Y0, 1]) / 3 for y in ys if y <= 2007]).mean(0)
O.append('sea:{\n' + f'm:{full(dj(sm), 4, 32)},en:{anom("Tiefe EN", wn(EN), 9)},ln:{anom("Tiefe LN", wn(LN), 9)}' + '}')
i0 = (1997 - Y0) * 12; o = [f'sea:{full(S[i0:i0 + 24], 4, 32)}', f'seaA:{anom("Tiefe 1997/98", S[i0:i0 + 24] - np.concatenate([sm, sm]), 14)}']
# Oberfläche des tropischen Pazifiks 99°E–60°W, 30°S–30°N, Januar 1997 bis Dezember 1998
ix = [(int(x) + 180) % 360 // 3 for x in np.arange(99, 301, 3)]; cut = lambda X: X[:, 20:41][:, :, ix]; cl = {k: mon(F[k])[12:42].mean(0) for k in F}
E = {k: cut(F[k][i0:i0 + 24]) for k in F}; A = {k: cut(F[k][i0:i0 + 24] - np.concatenate([cl[k], cl[k]])) for k in F}
o += [f'sst:{full(E["sst"], 14, 33)}', f'sstA:{anom("SST 1997/98", A["sst"], 6)}', f'rain:{full(E["rain"], 0, 30)}', f'u:{full(E["u"], -14, 14)}', f'v:{full(E["v"], -13, 13)}', f'uA:{anom("u 1997/98", A["u"], 11)}', f'slp:{full(E["slp"], 1002, 1026)}', f'cloud:{full(E["cloud"], 0, 100)}',
      f'wu:{anom("Walker u 1997/98", ue[i0:i0 + 24], 60)}', f'ww:{anom("Walker w 1997/98", we[i0:i0 + 24], 0.16)}']
O.append('ev:{\n' + ',\n'.join(o) + '}')
# Niño 3.4, Abweichung von 1991–2020, Mittel über drei Monate wie der ONI
n = n34(F['sst']).reshape(NY, 12); r = (n - n[12:42].mean(0)).ravel(); r = np.convolve(r, np.ones(3) / 3, 'same')
O.append('n34:[' + ','.join(f'{x:.2f}' for x in r) + ']'); print('Niño 3.4 Winter 1998', r[i0 + 11:i0 + 14], '2016', r[(2016 - Y0) * 12 - 1:(2016 - Y0) * 12 + 2], '2011', r[(2011 - Y0) * 12])
# Südliche Oszillation: Tahiti − Darwin, 3°-Zellen, normiert
dt = F['slp'][:, 24, (-150 + 180) // 3] - F['slp'][:, 26, (132 + 180) // 3]; q = dt.reshape(NY, 12); q = ((q - q[12:42].mean(0)) / q[12:42].std(0)).ravel(); q = np.convolve(q, np.ones(3) / 3, 'same'); O.append('soi:[' + ','.join(f'{x:.2f}' for x in q) + ']'); print('r Niño 3.4 und SOI', np.corrcoef(r, q)[0, 1])
open(OUT, 'w').write('''// Klimadaten, geschrieben von el-nino/src/werkzeug/klima.py: nicht von Hand ändern.
// Contains modified Copernicus Climate Change Service information (ERA5, 1979–2022). Ozean: CMIP6 OMIP, NOAA GFDL-OM4p5B (CC BY-SA 4.0).
// Karten 120 × 61 (Länge −180 … 177, Breite −90 … 90, je 3°); d: Bytes in Base64, a: Betrag bei 127, lo/hi: Bereich.
const KD = {\n''' + ',\n'.join(O) + '\n};\nif (typeof module !== \'undefined\') module.exports = KD;\n')
print(os.path.getsize(OUT), 'Bytes')
