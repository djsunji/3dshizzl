# Daten der Weltkarte (Szene in gemeinsam/wetter/extra/58-welt.js): Klimamittel von Meerestemperatur und Niederschlag,
# Relief und Küsten, geschrieben nach gemeinsam/wetter/extra/57-weltdaten.js.
#   Meerestemperatur: NOAA OISST v2.1 (AVHRR), Tagesfelder vom 8. und 23. jedes Monats in jedem dritten Jahr 1991–2018
#                     (240 Felder), aus dem AWS-Bucket noaa-cdr-sea-surface-temp-optimum-interpolation-pds
#   Niederschlag:     GPCP v2.3 Monatsmittel 1991–2020, aus dem AWS-Bucket noaa-cdr-precip-gpcp-monthly-pds
#   Relief:           AWS Terrain Tiles (Terrarium, Zoom 3), Mittel der Landhöhe je 2°-Zelle
#   Küsten:           navigationsglobus/land.js (Natural Earth 1:50 Mio.), geschnitten und vereinfacht
# Gitter der Klimadaten: 2,5° (144 × 54 Zellen, Mitten 178,75° W … 178,75° E und 58,75° S … 73,75° N).
# Für jede Zelle wird der Jahresgang durch Mittel und Harmonische angenähert (Meer: 2, Niederschlag: 3), je ein Byte pro Wert.
# Aufruf: python3 gemeinsam/wetter/daten/welt.py   braucht numpy und h5py; Zwischenspeicher in /tmp/weltdaten
import os, re, math, zlib, base64, urllib.parse, urllib.request, concurrent.futures as cf
import numpy as np, h5py

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
CACHE = '/tmp/weltdaten'
OUT = os.path.join(ROOT, 'gemeinsam', 'wetter', 'extra', '57-weltdaten.js')
G, NX, NY, LAT0, LON0 = 2.5, 144, 54, -58.75, -178.75
TT = (np.arange(12) + 0.5) / 12 * 2 * np.pi


def get(url, file):
    if not os.path.exists(file) or os.path.getsize(file) == 0:
        os.makedirs(os.path.dirname(file), exist_ok=True)
        for k in range(4):
            try:
                urllib.request.urlretrieve(url, file + '.part'); os.replace(file + '.part', file); break
            except Exception as e:
                if k == 3: raise
    return file


def s3list(bucket, prefix):
    out, tok = [], None
    while True:
        u = f'https://{bucket}.s3.amazonaws.com/?list-type=2&prefix={prefix}' + (f'&continuation-token={urllib.parse.quote(tok)}' if tok else '')
        x = urllib.request.urlopen(u).read().decode()
        out += re.findall(r'<Key>([^<]+)</Key>', x)
        m = re.search(r'<NextContinuationToken>([^<]+)</NextContinuationToken>', x)
        if not m: return out
        tok = m.group(1)


def to_grid(lon_src, a):
    """field on a 0..360 grid of 2.5° (lon centres 1.25 …) -> map grid -178.75 … 178.75"""
    k = int(round((LON0 % 360 - lon_src[0]) / G))
    return np.roll(a, -k, axis=-1)


def harm(X, K):
    cols = [np.ones(12)]
    for k in range(1, K + 1): cols += [np.cos(k * TT), np.sin(k * TT)]
    A = np.stack(cols, 1)
    Y = X.reshape(12, -1)
    c = np.linalg.lstsq(A, Y, rcond=None)[0]
    return c.reshape((2 * K + 1,) + X.shape[1:])


def fill(a, ok, n=200):
    """fill cells without data (land in the sea temperature) from their neighbours, so the field is smooth at coasts"""
    a = np.where(ok, a, np.nan)
    for _ in range(n):
        m = np.isnan(a)
        if not m.any(): break
        p = np.pad(a, ((1, 1), (0, 0)), mode='edge')
        nb = np.stack([np.roll(p, 1, 1)[1:-1], np.roll(p, -1, 1)[1:-1], p[:-2], p[2:]])
        s = np.nansum(nb, 0); c = (~np.isnan(nb)).sum(0)
        a = np.where(m & (c > 0), s / np.maximum(c, 1), a)
    return np.nan_to_num(a)


def b64(a): return base64.b64encode(a.astype(np.uint8).tobytes()).decode()


# ---------- precipitation: GPCP monthly 1991–2020 ----------
def precip():
    keys = []
    for y in range(1991, 2021): keys += s3list('noaa-cdr-precip-gpcp-monthly-pds', f'data/{y}/')
    by = {}
    for k in keys:
        m = re.search(r'_d(\d{6})_', k)
        if m: by[m.group(1)] = k
    P = np.zeros((12, 72, 144)); n = np.zeros(12); lon = None
    def one(k): return get(f'https://noaa-cdr-precip-gpcp-monthly-pds.s3.amazonaws.com/{k}', os.path.join(CACHE, 'gpcp', os.path.basename(k)))
    with cf.ThreadPoolExecutor(12) as ex:
        files = list(ex.map(one, [by[d] for d in sorted(by)]))
    for f in files:
        m = int(re.search(r'_d(\d{6})_', f).group(1)[4:]) - 1
        with h5py.File(f, 'r') as h:
            a = h['precip'][0].astype(float); lon = h['longitude'][:]; lat = h['latitude'][:]
        a[a < 0] = 0; P[m] += a; n[m] += 1
    P /= n[:, None, None]
    i0 = int(round((LAT0 - lat[0]) / G))
    P = to_grid(lon, P[:, i0:i0 + NY, :])
    print('Niederschlag: Monate', n.astype(int).tolist(), 'Max', round(P.max(), 1), 'mm/Tag')
    return P


# ---------- sea surface temperature: OISST v2.1 daily fields ----------
def sst():
    acc = os.path.join(CACHE, 'sst_1deg.npz')
    if not os.path.exists(acc):
        S = np.zeros((12, 180, 360)); N = np.zeros((12, 180, 360))
        jobs = [(y, m, d) for y in range(1991, 2021, 3) for m in range(1, 13) for d in (8, 23)]
        B = 'https://noaa-cdr-sea-surface-temp-optimum-interpolation-pds.s3.amazonaws.com/data/v2.1/avhrr/'
        def one(j):
            y, m, d = j; f = os.path.join(CACHE, 'sst', f'o{y}{m:02d}{d:02d}.nc')
            return j, get(f'{B}{y}{m:02d}/oisst-avhrr-v02r01.{y}{m:02d}{d:02d}.nc', f)
        with cf.ThreadPoolExecutor(12) as ex:
            for (y, m, d), f in ex.map(one, jobs):
                with h5py.File(f, 'r') as h:
                    v = h['sst']; a = v[0, 0].astype(float)
                    fv = v.attrs.get('_FillValue', [-999])[0]; sc = v.attrs.get('scale_factor', [1])[0]; of = v.attrs.get('add_offset', [0])[0]
                    bad = a == fv; a = a * sc + of; a[bad] = np.nan
                os.remove(f)
                b = a.reshape(180, 4, 360, 4); ok = ~np.isnan(b)
                S[m - 1] += np.where(ok, b, 0).sum(axis=(1, 3)); N[m - 1] += ok.sum(axis=(1, 3))
        np.savez(acc, S=S, N=N)
    z = np.load(acc); S, N = z['S'], z['N']
    # 1° -> 2.5°: mean of the 1° cells whose centres lie in the 2.5° box (all longitudes 0.5 … 359.5)
    lat1 = np.arange(-89.5, 90, 1); lon1 = np.arange(0.5, 360, 1)
    T = np.full((12, NY, NX), np.nan); okc = np.zeros((NY, NX), bool)
    for j in range(NY):
        la = LAT0 + j * G; ii = np.where(np.abs(lat1 - la) < G / 2 + 1e-6)[0]
        for i in range(NX):
            lo = (LON0 + i * G) % 360; d = np.abs((lon1 - lo + 180) % 360 - 180); kk = np.where(d < G / 2 + 1e-6)[0]
            s = S[:, ii][:, :, kk].sum(axis=(1, 2)); n = N[:, ii][:, :, kk].sum(axis=(1, 2))
            if (n > 0).all() and n.sum() > 12 * 6: T[:, j, i] = s / n; okc[j, i] = True
    print('Meer: Zellen mit Daten', int(okc.sum()), 'von', NY * NX)
    return T, okc


# ---------- relief: AWS Terrain Tiles, zoom 3; mean height of the land in each cell (the sea does not count) ----------
def png(buf):
    p, idat, w, h, ct = 8, [], 0, 0, 0
    while p < len(buf):
        n = int.from_bytes(buf[p:p + 4], 'big'); t = buf[p + 4:p + 8]; d = buf[p + 8:p + 8 + n]
        if t == b'IHDR': w = int.from_bytes(d[0:4], 'big'); h = int.from_bytes(d[4:8], 'big'); ct = d[9]
        elif t == b'IDAT': idat.append(d)
        elif t == b'IEND': break
        p += 12 + n
    bpp = 4 if ct == 6 else 3; raw = zlib.decompress(b''.join(idat)); st = w * bpp
    out = np.zeros((h, st), np.uint8); prev = np.zeros(st, np.int32)
    for y in range(h):
        f = raw[y * (st + 1)]; s = np.frombuffer(raw[y * (st + 1) + 1:(y + 1) * (st + 1)], np.uint8).astype(np.int32)
        if f == 0: r = s
        elif f == 2: r = (s + prev) & 255
        else:
            r = np.zeros(st, np.int32)
            for x in range(st):
                a = r[x - bpp] if x >= bpp else 0; b = prev[x]; c = prev[x - bpp] if x >= bpp else 0
                if f == 1: v = a
                elif f == 3: v = (a + b) >> 1
                else:
                    pp = a + b - c; pa, pb, pc = abs(pp - a), abs(pp - b), abs(pp - c)
                    v = a if pa <= pb and pa <= pc else (b if pb <= pc else c)
                r[x] = (s[x] + v) & 255
        out[y] = r; prev = r
    return out.reshape(h, w, bpp)


def relief():
    Z = 3; n = 2 ** Z; W = 256 * n
    H = np.zeros((W, W), np.float32)
    def one(xy):
        x, y = xy
        f = get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', os.path.join(CACHE, 'tiles', f'{Z}_{x}_{y}.png'))
        a = png(open(f, 'rb').read()).astype(np.float32)
        return x, y, a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
    with cf.ThreadPoolExecutor(8) as ex:
        for x, y, h in ex.map(one, [(x, y) for x in range(n) for y in range(n)]):
            H[y * 256:(y + 1) * 256, x * 256:(x + 1) * 256] = h
    # 2° cells, lon centres -179 … 179, lat centres -59 … 75
    lat = np.arange(-59, 76, 2); lon = np.arange(-179, 180, 2)
    px = (np.arange(W) + 0.5) / W * 360 - 180
    py = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (np.arange(W) + 0.5) / W))))
    R = np.zeros((len(lat), len(lon)))
    for j, la in enumerate(lat):
        rows = np.where(np.abs(py - la) <= 1)[0]
        if not len(rows): continue
        blk = H[rows]
        for i, lo in enumerate(lon):
            cols = np.where(np.abs(px - lo) <= 1)[0]
            c = blk[:, cols]; land = c > 0
            R[j, i] = c[land].mean() if land.mean() > 0.04 else 0
    print('Relief: höchste Zelle', int(R.max()), 'm')
    return R


# ---------- coasts: clip the Natural Earth rings to the map, simplify, encode like kueste.js ----------
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'


def coast(box=(-180, -60, 180, 75), tol=0.12, min_area=0.25):
    src = re.search(r'"([^"]+)"', open(os.path.join(ROOT, 'navigationsglobus', 'land.js')).read()).group(1)
    ix = {c: i for i, c in enumerate(A64)}; p = 0; Q = 50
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
            x += unz(num()); y += unz(num()); r.append((x / Q, y / Q))
        rings.append(r)
    W_, S_, E_, N_ = box
    edges = [lambda q: q[0] - W_, lambda q: E_ - q[0], lambda q: q[1] - S_, lambda q: N_ - q[1]]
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
            a, b = st.pop(); ax, ay = pts[a]; bx, by = pts[b]; c = math.cos(math.radians((ay + by) / 2))
            dx, dy = (bx - ax) * c, by - ay; L = math.hypot(dx, dy); md, mi = 0, -1
            for i in range(a + 1, b):
                px_, py_ = (pts[i][0] - ax) * c, pts[i][1] - ay
                d = math.hypot(px_, py_) if L < 1e-12 else abs(px_ * dy - py_ * dx) / L
                if d > md: md, mi = d, i
            if md > tol: keep[mi] = True; st += [(a, mi), (mi, b)]
        return [q for q, k in zip(pts, keep) if k]
    def area(r): return abs(sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r))) / 2)
    out = []
    for r0 in rings:
        lo = min(q[0] for q in r0); hi = max(q[0] for q in r0); la = min(q[1] for q in r0); ha = max(q[1] for q in r0)
        if ha < S_ or la > N_: continue
        for sh in (-360, 0, 360):
            if hi + sh < W_ or lo + sh > E_: continue
            r = [(q[0] + sh, q[1]) for q in r0]
            for e in edges:
                r = clip(r, e)
                if len(r) < 3: break
            if len(r) < 3 or area(r) < min_area: continue
            fi = max(range(len(r)), key=lambda i: math.hypot(r[i][0] - r[0][0], r[i][1] - r[0][1]))
            s = dp(r[:fi + 1]) + dp(r[fi:] + [r[0]])[1:-1]
            if len(s) >= 3: out.append(s)
    st, cx, cy, np_ = [], 0, 0, 0
    def put(v):
        while True:
            b = v & 31; v >>= 5
            if v: b |= 32
            st.append(A64[b])
            if not v: break
    zz = lambda v: put(((-v) << 1) - 1 if v < 0 else v << 1)
    for r in out:
        pts = []
        for a, b in r:
            q = (round(a * Q), round(b * Q))
            if not pts or q != pts[-1]: pts.append(q)
        put(len(pts))
        for a, b in pts: zz(a - cx); zz(b - cy); cx, cy = a, b; np_ += 1
    print('Küsten: Ringe', len(out), 'Punkte', np_)
    return ''.join(st)


def main():
    P = precip()
    T, okc = sst()
    R = relief()
    C = coast()
    # sea temperature: mean and two harmonics; land cells filled from the neighbours
    cs = harm(np.nan_to_num(T), 2)
    cs = np.stack([fill(c, okc) for c in cs])
    qs = [round(-2 + 0.15 * 0, 2), 0.15, 0.08]
    sm = np.clip(np.round((cs[0] + 2) / 0.15), 0, 255)
    sh = np.clip(np.round(cs[1:] / 0.08) + 128, 0, 255)
    err = np.abs(np.einsum('kji,tk->tji', np.concatenate([(sm * 0.15 - 2)[None], (sh - 128) * 0.08]), np.stack([np.ones(12), np.cos(TT), np.sin(TT), np.cos(2 * TT), np.sin(2 * TT)], 1)) - T)[:, okc]
    print('Meer: Fehler der Näherung Mittel', round(float(np.nanmean(err)), 2), '°C, 99 %', round(float(np.nanpercentile(err, 99)), 2), '°C')
    # precipitation: mean and three harmonics
    cp = harm(P, 3)
    pm = np.clip(np.round(cp[0] / 0.1), 0, 255)
    ph = np.clip(np.round(cp[1:] / 0.1) + 128, 0, 255)
    sea = np.concatenate([sm[None], sh]).transpose(1, 2, 0)      # per cell: 5 bytes
    pre = np.concatenate([pm[None], ph]).transpose(1, 2, 0)      # per cell: 7 bytes
    rel = np.clip(np.round(R / 25), 0, 255)
    js = ('/* world data for the world map (58-welt.js), written by gemeinsam/wetter/daten/welt.py: do not edit.\n'
          '   Grid of 2.5° cells, 144 × 54, centres 178.75° W … 178.75° E and 58.75° S … 73.75° N, west to east, south to north.\n'
          '   sea: sea surface temperature per cell [mean, cos, sin, cos 2, sin 2] of the year (t = (month − 0.5) / 12 · 2π),\n'
          '        mean = byte · 0.15 − 2 °C, harmonics (byte − 128) · 0.08 °C; NOAA OISST v2.1, 1991–2018; land cells filled from the sea.\n'
          '   rain: precipitation per cell [mean, cos, sin, cos 2, sin 2, cos 3, sin 3], mean = byte · 0.1 mm/day,\n'
          '        harmonics (byte − 128) · 0.1 mm/day; GPCP v2.3 monthly means 1991–2020.\n'
          '   relief: mean height of the land in 2° cells, 180 × 68, centres 179° W … 179° E and 59° S … 75° N, byte · 25 m; AWS Terrain Tiles.\n'
          '   coast: Natural Earth 1:50m rings (navigationsglobus/land.js), clipped to 180° W … 180° E, 60° S … 75° N, simplified 0.12°. */\n'
          'const WD={nx:144,ny:54,g:2.5,lon0:-178.75,lat0:-58.75,rx:180,ry:68,rg:2,rlon0:-179,rlat0:-59,\n'
          f' sea:"{b64(sea)}",\n rain:"{b64(pre)}",\n relief:"{b64(rel)}",\n coast:"{C}"}};\n')
    open(OUT, 'w').write(js)
    print(os.path.relpath(OUT, ROOT), len(js), 'Bytes')


if __name__ == '__main__':
    main()
