# Schreibt src/js/02-wind.js: echter Höhenwind an fünf Tagen, aus ERA5 (offener Bucket weatherbench2, 6-stündlich, 1,5°).
# Je Tag Wind auf 300, 250 und 200 hPa (FL300, FL340, FL390) in Schritten von 2 kt und die Höhe der 250-hPa-Fläche in Schritten von 0,5 m,
# zeilenweise als Differenz, gepackt (deflate) und als Text.
# Aufruf: python3 -I min-time-tracks/werkzeug/wind.py <Zwischenspeicher> [Datum JJJJ-MM-TTThh …]   mit Daten: nur Prüfdateien in den Zwischenspeicher
import base64, datetime as D, json, os, sys, time, urllib.request, zlib
import numpy as np
from numcodecs import Blosc
CACHE = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'js', '02-wind.js')
B = 'https://storage.googleapis.com/weatherbench2/datasets/era5/1959-2022-6h-240x121_equiangular_with_poles_conservative.zarr/'
DAYS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tage.json')))
START = D.datetime(1959, 1, 2)   # erster Zeitschritt des Datensatzes (Feld time: 24 h nach 1959-01-01)
LV = [50, 100, 150, 200, 250, 300, 400, 500, 600, 700, 850, 925, 1000]
def chunk(v, c):
    p = os.path.join(CACHE, f'{v}_{c}.npy')
    if os.path.exists(p): return np.load(p)
    for k in range(4):
        try: a = np.frombuffer(Blosc().decode(urllib.request.urlopen(B + f'{v}/{c}.0.0.0', timeout=120).read()), '<f4'); break
        except Exception:
            if k == 3: raise
            time.sleep(2 ** k)
    a = a.reshape(8, 13, 240, 121)[:, 3:6].copy(); np.save(p, a); return a          # nur 200, 250, 300 hPa
def field(v, t): i = int((D.datetime.fromisoformat(t) - START).total_seconds() // 21600); return chunk(v, i // 8)[i % 8].transpose(0, 2, 1)
def pack(a, lo, st, wide):
    q = np.clip(np.round((a - lo) / st), 0, 65535 if wide else 255).astype(np.int32); d = q.copy(); d[:, 1:] -= q[:, :-1]; d[1:, 0] -= q[:-1, 0]
    return ((d & 255).astype(np.uint8).tobytes() + ((d >> 8) & 255).astype(np.uint8).tobytes()) if wide else (d & 255).astype(np.uint8).tobytes()
def raw(t):
    u, v, z = field('u_component_of_wind', t) * 1.943844, field('v_component_of_wind', t) * 1.943844, field('geopotential', t)[1] / 9.80665
    return b''.join(pack(u[2 - l], -256, 2, 0) + pack(v[2 - l], -256, 2, 0) for l in range(3)) + pack(z, 8500, .5, 1)
if len(sys.argv) > 2:
    for t in sys.argv[2:]: open(os.path.join(CACHE, t.replace(':', '') + '.bin'), 'wb').write(raw(t))
else:
    out = []
    for k, m in DAYS.items():
        r = raw(m['t']); c = zlib.compressobj(9, zlib.DEFLATED, -15); z = c.compress(r) + c.flush(); out.append(json.dumps(k) + ': [' + json.dumps(m, ensure_ascii=False) + ', "' + base64.b64encode(z).decode() + '"]'); print(k, m['t'], len(z) // 1024, 'KB')
    open(OUT, 'w').write('// Höhenwind aus ERA5 (enthält veränderte Informationen des Copernicus Climate Change Service). Erzeugt von werkzeug/wind.py.\nconst WINDDATA = {\n' + ',\n'.join(out) + '\n};\nif (typeof module !== \'undefined\') module.exports = WINDDATA;\n')
