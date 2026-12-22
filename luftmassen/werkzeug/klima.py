# Schreibt luftmassen/src/js/02-klima.js: ERA5-Klimamittel 1990–2019 (Copernicus Climate Change Service, Bucket weatherbench2, Gitter 1,5°)
# für Januar und Juli. Je Luftmasse die Temperatur der Oberfläche an den Punkten des Wegs (See: Meerestemperatur, Land: Luft in 2 m)
# und das Profil von Temperatur und Feuchte in der Quellregion. Aufruf: python3 -I luftmassen/werkzeug/klima.py   (braucht numpy, numcodecs)
import json, os, time, urllib.request, numpy as np
from numcodecs import Blosc
B = 'https://storage.googleapis.com/weatherbench2/datasets/era5-hourly-climatology/1990-2019_6h_240x121_equiangular_with_poles_conservative.zarr/'
Z = [8.5, 47.5]
TR = dict(mA=[[15, 79], [8, 72], [2, 64], [3, 57], [6, 51.5], Z], mP=[[-68, 64], [-52, 60], [-38, 57], [-22, 55], [-8, 52.5], [1, 50], Z],
          rP=[[-68, 64], [-50, 59], [-40, 50], [-28, 45], [-14, 46.5], [-3, 47.5], Z], cP=[[48, 58], [36, 56], [25, 53.5], [15, 50], Z],
          mT=[[-35, 30], [-27, 36], [-17, 42], [-7, 46], [1, 47.5], Z], cT=[[4, 26], [5, 32], [6, 38], [7.5, 43], Z])
def arr(p, sh, dt='<f4'):
    for k in range(5):
        try: return np.frombuffer(Blosc().decode(urllib.request.urlopen(B + p, timeout=120).read()), dt).reshape(sh)
        except Exception:
            if k == 4: raise
            time.sleep(2 ** k)
lat = arr('latitude/0', (121,), '<f8')
def at(a, lo, la):                                       # bilinear, Lücken (Land im Meeresfeld) ausgelassen
    i, j = (lo % 360) / 1.5, (la - lat[0]) / (lat[1] - lat[0]); i0, j0 = int(i), min(int(j), 119); s = w = 0
    for di, x in ((0, 1 - i + i0), (1, i - i0)):
        for dj, y in ((0, 1 - j + j0), (1, j - j0)):
            v = a[..., (i0 + di) % 240, j0 + dj]
            if np.all(np.isfinite(v)): s = s + v * x * y; w += x * y
    return s / w if w > 0.2 else None
tr = {k: [list(p) for p in w] for k, w in TR.items()}; src = {k: {} for k in TR}
for mon, c, a, b in (('jan', 0, 0, 30), ('jul', 6, 2, 30)):
    two = lambda v: arr(f'{v}/0.{c}.0.0', (4, 30, 240, 121)).mean(0)[a:b].mean(0)
    lev = lambda v: np.concatenate([arr(f'{v}/0.{c}.{l}.0.0', (4, 30, 3, 240, 121))[:, a:b, :min(3, 13 - 3 * l)].mean((0, 1)) for l in range(5)])[::-1]
    t2, sst, T, q, gz = two('2m_temperature'), two('sea_surface_temperature'), lev('temperature'), lev('specific_humidity'), lev('geopotential')
    for k, w in TR.items():
        for i, p in enumerate(w): s = at(sst, *p); tr[k][i].append(round(float((s if s is not None else at(t2, *p)) - 273.15), 1))
        z = at(gz, *w[0]) / 9806.65; src[k][mon] = dict(z=[round(float(x), 2) for x in z], T=[round(float(x) - 273.15, 1) for x in at(T, *w[0])], q=[round(float(x) * 1000, 2) for x in at(q, *w[0])])
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'js', '02-klima.js')
J = lambda x: json.dumps(x, separators=(',', ':'))
open(out, 'w').write('// Geschrieben von luftmassen/werkzeug/klima.py: nicht von Hand ändern. Contains modified Copernicus Climate Change Service information (ERA5, 1990–2019).\n// tr: [Länge, Breite, Oberfläche Januar °C, Juli °C], src: Profil der Quellregion (Höhe km, Temperatur °C, Feuchte g/kg)\nconst KLIMA = {\ntr: ' + J(tr) + ',\nsrc: ' + J(src) + "};\nif (typeof module !== 'undefined') module.exports = KLIMA;\n")
print(os.path.getsize(out), 'Bytes')
