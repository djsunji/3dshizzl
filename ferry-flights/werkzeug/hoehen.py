# Baut src/js/03-hoehen.js: höchster Punkt je Feld von 25 km (in 25-m-Schritten) und Land/Wasser. Höhen: Terrain Tiles (AWS Open Data,
# Zoom 7, etwa 0,8 km je Bildpunkt), Wasser aus der Karte von free-route-airspace/.
# Aufruf: python3 -I ferry-flights/werkzeug/hoehen.py   (Zwischenspeicher in /tmp/dem7)
import base64, concurrent.futures as cf, io, os, urllib.request, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); D = np.pi / 180; RE, XW, NW, P0, L0 = 6371.0, 2400.0, 1900.0, 48 * D, 12 * D   # Projektion wie in 06-ferry.js
NX, NY, Z = 192, 152, 7; os.makedirs('/tmp/dem7', exist_ok=True)
def tile(c):
    p = '/tmp/dem7/%d_%d.png' % c
    for _ in range(4):
        try:
            if not os.path.exists(p):
                b = urllib.request.urlopen('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png' % ((Z,) + c), timeout=40).read(); open(p, 'wb').write(b)
            return c, np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
        except Exception as e: err = e; os.path.exists(p) and os.remove(p)
    raise err
top = np.zeros((NY, NX), np.float32); n = 2 ** Z
ty = lambda la: int((1 - np.arcsinh(np.tan(la * D)) / np.pi) / 2 * n)
jobs = [(x, y) for x in range(int((-32 + 180) / 360 * n), int((58 + 180) / 360 * n) + 1) for y in range(ty(67), ty(27) + 1)]
with cf.ThreadPoolExecutor(12) as ex:
    for (x, y), a in ex.map(tile, jobs):
        h = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768; u = (np.arange(256) + 0.5) / 256
        l = ((x + u) / n * 360 - 180) * D - L0; f = np.arctan(np.sinh(np.pi * (1 - 2 * (y + u) / n)))[:, None]
        k = 2 * RE / (1 + np.sin(P0) * np.sin(f) + np.cos(P0) * np.cos(f) * np.cos(l)); X = k * np.cos(f) * np.sin(l); N = k * (np.cos(P0) * np.sin(f) - np.sin(P0) * np.cos(f) * np.cos(l))
        i = np.floor((X + XW) / (2 * XW) * NX).astype(int); j = np.floor((NW - N) / (2 * NW) * NY).astype(int); ok = (i >= 0) & (j >= 0) & (i < NX) & (j < NY); np.maximum.at(top, (j[ok], i[ok]), h[ok])
w = np.asarray(Image.open(os.path.join(HERE, '..', '..', 'free-route-airspace', 'karte-hoehe.webp')).convert('RGB'))[..., 1] > 127; gh, gw = w.shape; H = np.zeros((NY, NX), np.uint8)
for j in range(NY):
    for i in range(NX):
        if w[j * gh // NY:(j + 1) * gh // NY, i * gw // NX:(i + 1) * gw // NX].mean() <= 0.85: H[j, i] = 1 + min(250, int(top[j, i] / 25))      # 0 = Meer
open(os.path.join(HERE, '..', 'src', 'js', '03-hoehen.js'), 'w').write("// Erzeugt von werkzeug/hoehen.py: höchster Punkt je Feld von 25 km, Wert 0 = Meer, sonst 1 + Höhe / 25 m.\nconst FERRY_H = '" + base64.b64encode(H.tobytes()).decode() + "';\nif (typeof module !== 'undefined') module.exports = FERRY_H;\n")
print(H.shape, int(H.max()) * 25, 'm')
