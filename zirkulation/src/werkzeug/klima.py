# Klimadaten für «Global Circulation & Climate»: schreibt zirkulation/src/js/02-klimadaten.js.
#   ERA5-Klimamittel 1990–2019 (Copernicus Climate Change Service), Gitter 1,5°, 6-stündlich je Tag des Jahres, aus dem offenen
#     Bucket weatherbench2: Bodendruck auf Meereshöhe, Wind in 10 m, Temperatur in 2 m, Niederschlag, Bewölkung, Wind auf 200 hPa,
#     dazu zonale Mittel von u, v und T auf 13 Druckflächen. Aus v folgt die Massenstromfunktion der Zellen.
#   Klimazonen nach Köppen-Geiger (Rubel, Brugger, Haslinger & Auer 2016, doi:10.1127/metz/2016/0816) aus dem PyPI-Paket kgcpy 1.1.8
#     (BSD), zusammengefasst auf 9 Klassen.
# Je Zelle: Mittel und zwei Harmonische über das Jahr, je ein Byte (Mittel des Drucks zwei Byte). Gitter 3°, 120 × 61.
# Aufruf: python3 -I zirkulation/src/werkzeug/klima.py <Zwischenspeicher> <kmz_int_reshape.png>   (braucht numpy, numcodecs, Pillow; lädt rund 7 GB)
import base64, concurrent.futures as cf, io, os, sys, time, urllib.request
import numpy as np
from PIL import Image
CACHE, KG = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', '02-klimadaten.js')
B = 'https://storage.googleapis.com/weatherbench2/datasets/era5-hourly-climatology/1990-2019_6h_240x121_equiangular_with_poles_conservative.zarr/'
MON = np.repeat(np.arange(12), [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])


def arr(p, shape, dt='<f4'):
    from numcodecs import Blosc
    for k in range(5):
        try: return np.frombuffer(Blosc().decode(urllib.request.urlopen(B + p, timeout=120).read()), dt).reshape(shape)
        except Exception:
            if k == 4: raise
            time.sleep(2 ** k)


def days(v, c, l=None):
    n = min(30, 366 - 30 * c)
    if l is None: return arr(f'{v}/0.{c}.0.0', (4, 30, 240, 121)).mean(0)[:n]
    return arr(f'{v}/0.{c}.{l}.0.0', (4, 30, 3, 240, 121))[:, :n, :min(3, 13 - 3 * l)].mean(0)


def monthly(v, l=None):
    with cf.ThreadPoolExecutor(4) as ex: d = np.concatenate(list(ex.map(lambda c: days(v, c, l), range(13))))
    return np.stack([d[MON == m].mean(0) for m in range(12)]).astype('f4')


def cached(name, f):
    p = os.path.join(CACHE, name)
    if not os.path.exists(p): r = f(); np.savez(p, **r)
    return np.load(p)


def two(v):
    p = os.path.join(CACHE, v + '.npy')
    if not os.path.exists(p): np.save(p, monthly(v))
    return np.load(p)


def three(v, maps=()):
    def f():
        zm = np.zeros((12, 13, 121), 'f4'); o = {}
        for l in range(5):
            m = monthly(v, l)
            for i in range(m.shape[1]):
                zm[:, 3 * l + i] = m[:, i].mean(axis=1)
                if 3 * l + i in maps: o[f'm{3 * l + i}'] = m[:, i]
        return dict(zm=zm, **o)
    return cached(v + '.npz', f)


ax = cached('axes.npz', lambda: dict(lat=arr('latitude/0', (121,), '<f8'), lon=arr('longitude/0', (240,), '<f8'), lev=arr('level/0', (13,), '<i8')))
lat, lev = ax['lat'], ax['lev'].astype(float)
TT = (np.arange(12) + 0.5) / 12 * 2 * np.pi
A = np.stack([np.ones(12), np.cos(TT), np.sin(TT), np.cos(2 * TT), np.sin(2 * TT)], 1)
b64 = lambda a: base64.b64encode(a.tobytes()).decode()


def harm(X):
    c = np.linalg.lstsq(A, X.reshape(12, -1), rcond=None)[0]
    return c


def enc(name, X, lo, hi, amp, wide=False):
    """Mittel zwischen lo und hi, Harmonische −amp … +amp; gibt den Eintrag und den grössten Fehler aus"""
    c = harm(X); n = 65535 if wide else 255
    q0 = np.clip(np.round((c[0] - lo) / (hi - lo) * n), 0, n); qh = np.clip(np.round(c[1:] / amp * 127), -127, 127)
    back = A @ np.concatenate([(lo + q0 / n * (hi - lo))[None], qh / 127 * amp])
    e = np.abs(back - X.reshape(12, -1)); print(f'{name}: Mittel {c[0].min():.2f} … {c[0].max():.2f}, Harmonische bis {np.abs(c[1:]).max():.2f}, Fehler im Mittel {e.mean():.3f}, 99 % {np.percentile(e, 99):.2f}')
    m = b64(q0.astype('<u2' if wide else 'u1')); h = b64(qh.astype('i1'))
    return f'{name}:{{lo:{lo},hi:{hi},amp:{amp},w:{2 if wide else 1},m:"{m}",h:"{h}"}}'


def grid(X):
    """1,5° (Länge 0 … 358,5, Breite −90 … 90) → 3° (−180 … 177, −90 … 90), geglättet 1-2-1"""
    X = X.transpose(0, 2, 1).astype(float); X = np.roll(X, 120, axis=2)
    X = (np.roll(X, 1, 2) + 2 * X + np.roll(X, -1, 2)) / 4
    Y = X.copy(); Y[:, 1:-1] = (X[:, :-2] + 2 * X[:, 1:-1] + X[:, 2:]) / 4
    return Y[:, ::2, ::2]


u3, v3, T3 = three('u_component_of_wind', (3, 7)), three('v_component_of_wind', (3, 7)), three('temperature')
F = [enc('slp', grid(two('mean_sea_level_pressure') / 100), 960, 1045, 20, True),
     enc('u', grid(two('10m_u_component_of_wind')), -12, 14, 10), enc('v', grid(two('10m_v_component_of_wind')), -12, 12, 10),
     enc('t', grid(two('2m_temperature') - 273.15), -65, 35, 36),
     enc('rain', grid(np.minimum(two('total_precipitation_24hr') * 1000, 24)), 0, 20, 11), enc('cloud', grid(two('total_cloud_cover')) * 100, 0, 100, 45),
     enc('u2', grid(u3['m3']), -20, 65, 35), enc('v2', grid(v3['m3']), -20, 20, 16)]
# Massenstromfunktion (1e10 kg/s) auf den Grenzen der Schichten, Massenausgleich in jeder Breite
half = np.concatenate([[0], (lev[1:] + lev[:-1]) / 2, [1000]]); dp = np.diff(half) * 100
v = v3['zm'].astype(float); v = v - (v * dp[None, :, None]).sum(1, keepdims=True) / dp.sum()
psi = np.concatenate([np.zeros((12, 1, 121)), np.cumsum(v * dp[None, :, None], 1)], 1) * 2 * np.pi * 6.371e6 * np.cos(np.radians(lat)) / 9.80665 / 1e10
F += [enc('psi', psi, -30, 30, 30), enc('zu', u3['zm'].astype(float), -20, 50, 25), enc('zt', T3['zm'].astype(float) - 273.15, -90, 30, 30)]
# Klimazonen: 0 Meer, 1 Regenwald, 2 Savanne, 3 Wüste, 4 Steppe, 5 Mittelmeer, 6 gemässigt, 7 subarktisch (Schneewald), 8 Tundra, 9 Eis
G = {1: 1, 2: 1, 3: 2, 4: 2, 5: 4, 6: 4, 7: 3, 8: 3, 9: 6, 10: 6, 11: 6, 12: 5, 13: 5, 14: 5, 15: 6, 16: 6, 17: 6, **{i: 7 for i in range(18, 30)}, 30: 9, 31: 8}
Image.MAX_IMAGE_PIXELS = None
k = np.asarray(Image.open(KG)); lut = np.zeros(256, 'u1')
for a, b in G.items(): lut[a] = b
W, H = 1440, 720; s = k.shape[1] // W; g = lut[k].reshape(H, s, W, s).transpose(0, 2, 1, 3).reshape(H, W, s * s)
n = np.stack([(g == i).sum(2) for i in range(10)], 2); land = n[:, :, 1:].sum(2) * 2 >= s * s
cls = np.where(land, n[:, :, 1:].argmax(2) + 1, 0).astype('u1'); im = Image.fromarray(cls, 'L'); f = io.BytesIO(); im.save(f, 'PNG', optimize=True)
print('Klimazonen', len(f.getvalue()), 'Bytes; Anteile am Land', {i: round(float((cls == i).sum() / (cls > 0).sum()), 3) for i in range(1, 10)})
open(OUT, 'w').write('''// Klimadaten, geschrieben von zirkulation/src/werkzeug/klima.py: nicht von Hand ändern.
// Contains modified Copernicus Climate Change Service information (ERA5, 1990–2019). Klimazonen: Rubel et al. 2016 (Köppen-Geiger).
// Felder: Mittel und zwei Harmonische je Zelle. Karten 120 × 61 (Länge −180 … 177, Breite −90 … 90, je 3°), Schnitte 121 Breiten je 1,5°.
const KD = {
lev: [''' + ', '.join(str(int(x)) for x in lev) + '], half: [' + ', '.join(f'{x:g}' for x in half) + '],\n' + ',\n'.join(F) + ',\nzones: "' + base64.b64encode(f.getvalue()).decode() + '",\n};\nif (typeof module !== \'undefined\') module.exports = KD;\n')
print(os.path.getsize(OUT), 'Bytes')
