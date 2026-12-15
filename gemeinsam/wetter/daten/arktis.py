# Daten der Arktiskarte (Szene in polartief/src/js/58-arktis.js): Meereis, Meerestemperatur, Relief und Küsten in
# polarstereografischer Projektion, geschrieben nach polartief/src/js/57-arktisdaten.js.
#   Meereis:          NOAA/NSIDC Climate Data Record of Passive Microwave Sea Ice Concentration (G02202 v4), Monatsmittel
#                     1991–2020 (360 Dateien) aus dem AWS-Bucket noaa-cdr-sea-ice-concentration-pds; je Monat und Zelle der
#                     Anteil der Jahre mit mindestens 15 % Eis (0,5 = mittlere Eiskante, wie der Median des NSIDC)
#   Meerestemperatur: NOAA OISST v2.1, Monatsmittel 1991–2018 aus dem Zwischenspeicher von welt.py (sst_1deg.npz, fehlt er, lädt welt.sst() die Daten)
#   Relief:           AWS Terrain Tiles (Terrarium, Zoom 3), mittlere Höhe des Landes je Zelle
#   Küsten:           navigationsglobus/land.js (Natural Earth 1:50 Mio.), projiziert, auf die Karte geschnitten und vereinfacht
# Projektion: polarstereografisch, längentreu bei 70° N, der Meridian 20° E zeigt nach unten (+z), die Kartenmitte liegt
# 900 km vom Pol in Richtung 110° E; 1 Einheit = 350 km, Karte 33,6 × 22,4 Einheiten wie die anderen Szenen.
# Aufruf: python3 gemeinsam/wetter/daten/arktis.py   braucht numpy und h5py; Zwischenspeicher in /tmp/arktisdaten und /tmp/weltdaten
import os, sys, re, math, concurrent.futures as cf
import numpy as np, h5py

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import welt  # get, png, A64, Zwischenspeicher der Meerestemperatur

ROOT = welt.ROOT
CACHE = '/tmp/arktisdaten'
EXT = []
OUT = os.path.join(ROOT, 'polartief', 'src', 'js', '57-arktisdaten.js')
BUCKET = 'noaa-cdr-sea-ice-concentration-pds'
R, K0, LOND, X0, KMU, XW, ZW = 6371.0, (1 + math.sin(math.radians(70))) / 2, 20.0, 900.0, 350.0, 16.8, 11.2
GS, GI = 0.3, 0.2            # Zellen der Meerestemperatur und des Eises/Reliefs (Einheiten)
NXS, NZS = round(2 * XW / GS), round(2 * ZW / GS)
NXI, NZI = round(2 * XW / GI), round(2 * ZW / GI)
TT = (np.arange(12) + 0.5) / 12 * 2 * np.pi


def fwd(lon, lat):
    rho = 2 * R * K0 * np.tan(np.radians(90 - np.asarray(lat, float)) / 2); th = np.radians(np.asarray(lon, float) - LOND)
    return (rho * np.sin(th) - X0) / KMU, rho * np.cos(th) / KMU


def inv(x, z):
    xk = np.asarray(x, float) * KMU + X0; zk = np.asarray(z, float) * KMU
    rho = np.hypot(xk, zk); th = np.degrees(np.arctan2(xk, zk))
    return (LOND + th + 180) % 360 - 180, 90 - 2 * np.degrees(np.arctan(rho / (2 * R * K0)))


def centres(nx, nz):
    x = -XW + (np.arange(nx) + 0.5) * (2 * XW / nx); z = -ZW + (np.arange(nz) + 0.5) * (2 * ZW / nz)
    return np.meshgrid(x, z)   # [nz, nx]


# ---------- sea ice: 30 Jahre Monatsmittel, Anteil der Jahre mit Eis ----------
def ice():
    acc = os.path.join(CACHE, 'ice_freq.npz')
    if not os.path.exists(acc):
        keys = [k for y in range(1991, 2021) for k in welt.s3list(BUCKET, f'data/final/north/monthly/seaice_conc_monthly_nh_{y}')]
        anc = welt.get(f'https://{BUCKET}.s3.amazonaws.com/data/final/ancillary/G02202-cdr-ancillary-nh.nc', os.path.join(CACHE, 'anc_nh.nc'))
        with cf.ThreadPoolExecutor(10) as ex:
            files = list(ex.map(lambda k: welt.get(f'https://{BUCKET}.s3.amazonaws.com/{k}', os.path.join(CACHE, 'ice', os.path.basename(k))), keys))
        F = np.zeros((12, 448, 304)); N = np.zeros((12, 448, 304))
        for f in files:
            m = int(os.path.basename(f)[27:29]) - 1
            with h5py.File(f, 'r') as h:
                v = h['cdr_seaice_conc_monthly']; a = v[0].astype(float); sc = v.attrs.get('scale_factor', [1])[0]
            ok = a <= 250; hole = a == 251; a = np.where(ok, a * sc, 0); a = np.where(hole, 1.0, a)
            F[m] += (a >= 0.15) & (ok | hole); N[m] += ok | hole
        with h5py.File(anc, 'r') as h:
            lat = h['latitude'][:]; lon = h['longitude'][:]; lm = h['landmask'][:]
        np.savez_compressed(acc, f=(F / np.maximum(N, 1)).astype(np.float32), lat=lat, lon=lon, lm=lm)
    z = np.load(acc); f, lat, lon, lm = z['f'], z['lat'], z['lon'], z['lm']
    # Fläche einer Gitterzelle: 25 × 25 km auf der Karte, längentreu bei 70° N; wahre Fläche 625 / k², k = (1 + sin 70°) / (1 + sin φ)
    area = 625 / ((1 + math.sin(math.radians(70))) / (1 + np.sin(np.radians(lat)))) ** 2
    global EXT
    EXT = [float((area * ((f[m] >= 0.5) & (lm == 0))).sum() / 1e6) for m in range(12)]
    print('Eis: Fläche innerhalb der mittleren Eiskante (Mio. km²)', ' '.join(f'{e:.2f}' for e in EXT))
    x, zz = fwd(lon, lat); sea = lm == 0
    i = np.floor((x + XW) / GI).astype(int); j = np.floor((zz + ZW) / GI).astype(int)
    ok = sea & (i >= 0) & (i < NXI) & (j >= 0) & (j < NZI)
    S = np.zeros((12, NZI, NXI)); C = np.zeros((NZI, NXI))
    np.add.at(C, (j[ok], i[ok]), 1)
    for m in range(12): np.add.at(S[m], (j[ok], i[ok]), f[m][ok])
    return np.where(C > 0, S / np.maximum(C, 1), 0)


# ---------- sea surface temperature: OISST 1°, bilinear, Land aus den Nachbarn gefüllt ----------
def sst():
    if not os.path.exists(os.path.join(welt.CACHE, 'sst_1deg.npz')): welt.sst()   # lädt OISST wie welt.py
    z = np.load(os.path.join(welt.CACHE, 'sst_1deg.npz')); S, N = z['S'], z['N']
    T = np.where(N > 0, S / np.maximum(N, 1), np.nan)            # [12, 180, 360], lat −89.5 …, lon 0.5 …
    X, Z = centres(NXS, NZS); lo, la = inv(X, Z)
    fy = np.clip(la + 89.5, 0, 178.999); j = np.floor(fy).astype(int); v = fy - j
    fx = (lo - 0.5) % 360; i = np.floor(fx).astype(int); u = fx - i; i1 = (i + 1) % 360
    out = np.zeros((12, NZS, NXS)); okc = np.ones((NZS, NXS), bool)
    for m in range(12):
        P = [T[m, j, i], T[m, j, i1], T[m, j + 1, i], T[m, j + 1, i1]]; W = [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v]
        s = sum(np.where(np.isnan(p), 0, p * w) for p, w in zip(P, W)); ws = sum(np.where(np.isnan(p), 0, w) for p, w in zip(P, W))
        out[m] = np.where(ws > 0.25, s / np.maximum(ws, 1e-9), np.nan); okc &= ws > 0.25
    return out, okc


def fill(a, ok, n=300):
    a = np.where(ok, a, np.nan)
    for _ in range(n):
        m = np.isnan(a)
        if not m.any(): break
        p = np.pad(a, 1, mode='edge'); nb = np.stack([p[1:-1, :-2], p[1:-1, 2:], p[:-2, 1:-1], p[2:, 1:-1]])
        s = np.nansum(nb, 0); c = (~np.isnan(nb)).sum(0)
        a = np.where(m & (c > 0), s / np.maximum(c, 1), a)
    return np.nan_to_num(a)


# ---------- relief: Kacheln Zoom 3 wie welt.py, mittlere Landhöhe aus 4 × 4 Punkten je Zelle ----------
def relief():
    Zm = 3; n = 2 ** Zm; W = 256 * n; H = np.zeros((W, W), np.float32)
    def one(xy):
        x, y = xy
        f = welt.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Zm}/{x}/{y}.png', os.path.join(welt.CACHE, 'tiles', f'{Zm}_{x}_{y}.png'))
        a = welt.png(open(f, 'rb').read()).astype(np.float32)
        return x, y, a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    with cf.ThreadPoolExecutor(8) as ex:
        for x, y, h in ex.map(one, [(x, y) for x in range(n) for y in range(n)]):
            H[y * 256:(y + 1) * 256, x * 256:(x + 1) * 256] = h
    X, Z = centres(NXI, NZI); acc = np.zeros_like(X); cnt = np.zeros_like(X); tot = 0
    for a in (-0.375, -0.125, 0.125, 0.375):
        for b in (-0.375, -0.125, 0.125, 0.375):
            lo, la = inv(X + a * GI, Z + b * GI); la = np.clip(la, -85, 85)
            px = np.clip(((lo + 180) / 360 * W).astype(int), 0, W - 1)
            py = np.clip(((1 - np.log(np.tan(np.radians(45 + la / 2))) / np.pi) / 2 * W).astype(int), 0, W - 1)
            h = H[py, px]; land = h > 0; acc += np.where(land, h, 0); cnt += land; tot += 1
    Rl = np.where(cnt / tot > 0.3, acc / np.maximum(cnt, 1), 0)
    print('Relief: höchste Zelle', int(Rl.max()), 'm')
    return Rl


# ---------- coasts: Ringe projizieren, auf die Karte schneiden, vereinfachen ----------
def coast(tol=0.012, min_area=0.0012, Q=100):
    src = re.search(r'"([^"]+)"', open(os.path.join(ROOT, 'navigationsglobus', 'land.js')).read()).group(1)
    ix = {c: i for i, c in enumerate(welt.A64)}; p = 0
    def num():
        nonlocal p
        v = s = 0
        while True:
            b = ix[src[p]]; p += 1; v |= (b & 31) << s; s += 5
            if not b & 32: return v
    unz = lambda v: -((v + 1) >> 1) if v & 1 else v >> 1
    rings, x, y = [], 0, 0
    while p < len(src):
        r = []
        for _ in range(num()):
            x += unz(num()); y += unz(num()); r.append((x / 50, y / 50))
        rings.append(r)
    M = 0.6; X0b, X1b, Z0b, Z1b = -XW - M, XW + M, -ZW - M, ZW + M
    edges = [lambda q: q[0] - X0b, lambda q: X1b - q[0], lambda q: q[1] - Z0b, lambda q: Z1b - q[1]]
    def clip(r, e):
        out = []
        for i in range(len(r)):
            a, b = r[i], r[(i + 1) % len(r)]; ia, ib = e(a) >= 0, e(b) >= 0
            if ia: out.append(a)
            if ia != ib:
                t = e(a) / (e(a) - e(b)); out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
        return out
    def dp(pts):
        n = len(pts)
        if n < 5: return pts
        keep = [False] * n; keep[0] = keep[-1] = True; st = [(0, n - 1)]
        while st:
            a, b = st.pop(); ax, ay = pts[a]; bx, by = pts[b]; dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy); md, mi = 0, -1
            for i in range(a + 1, b):
                qx, qy = pts[i][0] - ax, pts[i][1] - ay
                d = math.hypot(qx, qy) if L < 1e-12 else abs(qx * dy - qy * dx) / L
                if d > md: md, mi = d, i
            if md > tol: keep[mi] = True; st += [(a, mi), (mi, b)]
        return [q for q, k in zip(pts, keep) if k]
    def area(r): return abs(sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r))) / 2)
    out = []
    for r0 in rings:
        if max(q[1] for q in r0) < 15: continue
        xs, zs = fwd([q[0] for q in r0], [q[1] for q in r0])
        r = list(zip(xs.tolist(), zs.tolist()))
        if max(xs) < X0b or min(xs) > X1b or max(zs) < Z0b or min(zs) > Z1b: continue
        for e in edges:
            r = clip(r, e)
            if len(r) < 3: break
        if len(r) < 3 or area(r) < min_area: continue
        fi = max(range(len(r)), key=lambda i: math.hypot(r[i][0] - r[0][0], r[i][1] - r[0][1]))
        s = dp(r[:fi + 1]) + dp(r[fi:] + [r[0]])[1:-1]
        if len(s) >= 3: out.append(s)
    st, cx, cy, n = [], 0, 0, 0
    def put(v):
        while True:
            b = v & 31; v >>= 5
            if v: b |= 32
            st.append(welt.A64[b])
            if not v: break
    zz = lambda v: put(((-v) << 1) - 1 if v < 0 else v << 1)
    for r in out:
        pts = []
        for a, b in r:
            q = (round(a * Q), round(b * Q))
            if not pts or q != pts[-1]: pts.append(q)
        put(len(pts))
        for a, b in pts: zz(a - cx); zz(b - cy); cx, cy = a, b; n += 1
    print('Küsten: Ringe', len(out), 'Punkte', n)
    return ''.join(st)


# ---------- Lauflängen: Folgen gleicher Bytes als (Wert, Länge) im Alphabet von land.js ----------
def rle(a):
    a = np.asarray(a, np.uint8).ravel(); st = []
    def put(v):
        while True:
            b = v & 31; v >>= 5
            if v: b |= 32
            st.append(welt.A64[b])
            if not v: break
    i = 0
    while i < len(a):
        j = i
        while j < len(a) and a[j] == a[i]: j += 1
        put(int(a[i])); put(j - i); i = j
    return ''.join(st)


def main():
    F = ice(); T, okc = sst(); Rl = relief(); C = coast()
    # Meerestemperatur: Mittel und zwei Harmonische wie welt.py
    cs = welt.harm(np.nan_to_num(T), 2); cs = np.stack([fill(c, okc) for c in cs])
    sm = np.clip(np.round((cs[0] + 2) / 0.15), 0, 255); sh = np.clip(np.round(cs[1:] / 0.08) + 128, 0, 255)
    rec = np.einsum('kji,tk->tji', np.concatenate([(sm * 0.15 - 2)[None], (sh - 128) * 0.08]), np.stack([np.ones(12), np.cos(TT), np.sin(TT), np.cos(2 * TT), np.sin(2 * TT)], 1))
    err = np.abs(rec - T)[:, okc]
    print('Meer: Fehler der Näherung Mittel', round(float(np.nanmean(err)), 2), '°C, 99 %', round(float(np.nanpercentile(err, 99)), 2), '°C')
    sea = np.concatenate([sm[None], sh]).transpose(1, 2, 0)
    ice16 = np.clip(np.round(F * 15), 0, 15).astype(np.uint8)          # [12, NZI, NXI], 0 … 15
    rel = np.clip(np.round(Rl / 20), 0, 255).astype(np.uint8)
    ice_s = ','.join(f'"{rle(ice16[m])}"' for m in range(12)); rel_s = rle(rel)
    js = ('/* data of the Arctic map (58-arktis.js), written by gemeinsam/wetter/daten/arktis.py: do not edit.\n'
          '   Polar stereographic, true scale at 70° N, meridian 20° E pointing down (+z), map centre 900 km from the pole towards 110° E,\n'
          '   1 unit = 350 km, map 33.6 × 22.4 units; grids run west to east (x) and north to south (z) of the map, cell centres.\n'
          '   sea: sea surface temperature in 0.3-unit cells (112 × 75): [mean, cos, sin, cos 2, sin 2] of the year (t = (month − 0.5) / 12 · 2π),\n'
          '        mean = byte · 0.15 − 2 °C, harmonics (byte − 128) · 0.08 °C; NOAA OISST v2.1, 1991–2018; land filled from the sea.\n'
          '   ice: per month, in 0.2-unit cells (168 × 112), the share of the years 1991–2020 with at least 15 % sea ice, 0 … 15 (15 = every year);\n'
          '        run lengths (value, count) as varints; NOAA/NSIDC Climate Data Record of sea ice concentration (G02202 v4).\n'
          '   relief: mean height of the land in 0.2-unit cells, byte · 20 m, run lengths; AWS Terrain Tiles.\n'
          '   coast: Natural Earth 1:50m rings (navigationsglobus/land.js), projected, clipped, simplified; x, z in 1/100 unit.\n'
          '   ext: per month, the area inside the median ice edge (share of the years at least 0.5), million km², from the 25 km grid. */\n'
          f'const ARK={{km:{KMU:g},lond:{LOND:g},x0:{X0:g},k0:{K0:.6f},R:{R:g},nxs:{NXS},nzs:{NZS},nxi:{NXI},nzi:{NZI},\n'
          f' ext:[{",".join(f"{e:.2f}" for e in EXT)}],\n'
          f' sea:"{welt.b64(sea)}",\n ice:[{ice_s}],\n relief:"{rel_s}",\n coast:"{C}"}};\n')
    open(OUT, 'w').write(js)
    print(os.path.relpath(OUT, ROOT), len(js), 'Bytes (Meer', len(welt.b64(sea)), 'Eis', len(ice_s), 'Relief', len(rel_s), 'Küsten', len(C), ')')


if __name__ == '__main__':
    main()
