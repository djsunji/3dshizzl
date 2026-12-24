"""Holt das Luftbild SWISSIMAGE (swisstopo) für runway-numbers/: Flughafen Zürich mit 1,5 m und drei Pistenanfänge mit 0,25 m je Bildpunkt.
Aufruf: python3 runway-numbers/werkzeug/luftbild.py   (Kacheln bleiben in /tmp/rn-tiles)"""
import urllib.request, concurrent.futures as cf, os, io, json, math, numpy as np
from PIL import Image
RES = {24: 1.5, 27: 0.25}; E0, N0 = 2683650.0, 1256970.0; C = '/tmp/rn-tiles'; os.makedirs(C, exist_ok=True); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def tile(a):
    lv, c, r = a; p = f'{C}/{lv}_{c}_{r}.jpeg'
    if not (os.path.exists(p) and os.path.getsize(p)):
        for k in range(4):
            try: d = urllib.request.urlopen(f'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/2056/{lv}/{c}/{r}.jpeg', timeout=30).read(); open(p, 'wb').write(d); break
            except Exception as e: err = e
        else: raise err
    return a, Image.open(p).convert('RGB')
def box(lv, x0, x1, n0, n1):
    s = RES[lv]; T = 256 * s; e0, e1, m0, m1 = E0 + x0, E0 + x1, N0 + n0, N0 + n1; c0, c1 = int((e0 - 2420000) // T), int((e1 - 1 - 2420000) // T); r0, r1 = int((1350000 - m1) // T), int((1350000 - m0 - 1) // T)
    big = Image.new('RGB', ((c1 - c0 + 1) * 256, (r1 - r0 + 1) * 256))
    with cf.ThreadPoolExecutor(8) as ex:
        for (_, c, r), im in ex.map(tile, [(lv, c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]): big.paste(im, ((c - c0) * 256, (r - r0) * 256))
    ox, oy = round((e0 - 2420000 - c0 * T) / s), round((1350000 - m1 - r0 * T) / s); return big.crop((ox, oy, ox + round((x1 - x0) / s), oy + round((n1 - n0) / s)))
def lv95(la, lo):   # Näherung swisstopo, rund 1 m
    p, l = (la * 3600 - 169028.66) / 1e4, (lo * 3600 - 26782.5) / 1e4
    return 2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3 - E0, 1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3 - N0
if __name__ == '__main__':
    A = (-1560, 1920, -1740, 3060); im = box(24, *A); im.save(f'{OUT}/zrh.webp', quality=80, method=6); print('zrh', im.size)
    for k, la, lo in (('10', 47.4589, 8.53747), ('14', 47.4831, 8.53473), ('16', 47.4756, 8.53595)):
        x, n = lv95(la, lo); x, n = round(x), round(n); im = box(27, x - 180, x + 180, n - 180, n + 180); im.save(f'{OUT}/thr-{k}.webp', quality=80, method=6); print(k, x, n, im.size)
