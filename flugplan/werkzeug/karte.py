#!/usr/bin/env python3
"""Karte und Höhen für flugplan/: rechnet die Reliefbilder von flugprofil/ (entlang des Grosskreises Zürich–Lissabon,
Koordinaten «along/cross») auf eine Plattkarte mit Norden oben um. Ergebnis: src/karte.webp und src/js/06-hoehen.js.
Aufruf: python3 flugplan/werkzeug/karte.py"""
import base64, json, os, re
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
LON0, LON1, LAT0, LAT1 = -12.5, 11.0, 36.9, 50.0
KM, RE = 1.112 * np.cos(np.radians(47)), 6371.0
W = 2400; H = round(W * (LAT1 - LAT0) * 1.112 / ((LON1 - LON0) * KM))
F = json.loads(re.match(r'window\.FP=(.*?);?\s*$', open(R + '/flugprofil/fp-data.js').read(), re.S).group(1))
A = np.radians([47.458, 8.548]); B = np.radians([38.774, -9.134])

def alongcross(lon, lat):
    la, lo = np.radians(lat), np.radians(lon)
    d = 2 * np.arcsin(np.sqrt(np.sin((la - A[0]) / 2) ** 2 + np.cos(A[0]) * np.cos(la) * np.sin((lo - A[1]) / 2) ** 2))
    brg = lambda la2, lo2: np.arctan2(np.sin(lo2 - A[1]) * np.cos(la2), np.cos(A[0]) * np.sin(la2) - np.sin(A[0]) * np.cos(la2) * np.cos(lo2 - A[1]))
    t = brg(la, lo) - brg(B[0], B[1])
    xt = np.arcsin(np.sin(d) * np.sin(t))
    al = np.arctan2(np.sin(d) * np.cos(t), np.cos(d))
    return al * RE, xt * RE

def sample(a, x, y):                      # bilinear, am Rand festgehalten
    h, w = a.shape[:2]; x = np.clip(x, 0, w - 1.001); y = np.clip(y, 0, h - 1.001)
    i, j = x.astype(int), y.astype(int); u, v = x - i, y - j
    if a.ndim == 3: u, v = u[..., None], v[..., None]
    return (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v

def grid(w, h):
    lon = LON0 + (np.arange(w) + .5) / w * (LON1 - LON0); lat = LAT1 - (np.arange(h) + .5) / h * (LAT1 - LAT0)
    return alongcross(*np.meshgrid(lon, lat))

al, xt = grid(W, H)
m = np.asarray(Image.open(R + '/flugprofil/fp-map.webp').convert('RGB'), np.float32)
s = np.asarray(Image.open(R + '/flugprofil/fp-relief.webp').convert('RGB'), np.float32)
out = sample(m, (al + 700) / 2, (1000 - xt) / 2)
fine = sample(s, (al + 150) / .5, (260 - xt) / .5)
e = np.minimum(np.minimum(al + 150, 150 - 150 + 1723.9 + 150 - al), 260 - np.abs(xt)); k = np.clip(e / 40, 0, 1)[..., None]
k = k * (fine[..., 2:] < fine[..., :1] + 12)            # Meer überall aus der groben Karte, sonst sieht man den Streifen
off = np.clip((np.abs(xt) - 860) / 130, 0, 1)[..., None] # ausserhalb der Vorlage: tiefes Meer statt verschmierter Rand
out = out * (1 - off) + np.array([30, 60, 104], np.float32) * off
Image.fromarray((out * (1 - k) + fine * k).clip(0, 255).astype(np.uint8)).save(R + '/flugplan/src/karte.webp', 'WEBP', quality=82, method=6)

T = F['terrain']; hm = np.maximum(0, np.frombuffer(base64.b64decode(T['b64']), '<i2').reshape(T['nx'], T['nz']).astype(np.float32))
GW, GH = 360, round(360 * H / W)
# über 5 km gemittelt, damit die Grate auf dem groben Gitter nicht zacken
c = hm.copy()
for ax in (0, 1):
    c = sum(np.roll(c, d, ax) * w for d, w in ((-2, .12), (-1, .24), (0, .28), (1, .24), (2, .12)))
al, xt = grid(GW, GH)
h = sample(c.T, (al - T['a0_km']) / T['cell_km'], (xt + T['half_km']) / T['cell_km'])
e = np.minimum(np.minimum(al + 150, 1873 - al), 260 - np.abs(xt)); k = np.clip(e / 60, 0, 1); h = h * k * k * (3 - 2 * k)
b = base64.b64encode((h / 20).clip(0, 255).round().astype(np.uint8).tobytes()).decode()
open(R + '/flugplan/src/js/06-hoehen.js', 'w').write('// Erzeugt von werkzeug/karte.py: Geländehöhen (1 Byte = 20 m), Zeilen von Norden, Spalten von Westen\nconst HOEHEN = { nx: %d, ny: %d, b64: "%s" };\n' % (GW, GH, b))
print(W, H, GW, GH, os.path.getsize(R + '/flugplan/src/karte.webp'), h.max())
