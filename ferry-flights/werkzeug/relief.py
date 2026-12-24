# Baut ferry-flights/relief.webp: Europakarte mit scharfem Relief und Meerestiefe. Höhen und Tiefen: Terrain Tiles (AWS Open Data,
# Zoom 7), Farbe des Landes und Seen aus den Karten von free-route-airspace/ (Projektion und Ausschnitt gleich).
# Aufruf: python3 -I ferry-flights/werkzeug/relief.py   (Zwischenspeicher in /tmp/dem7, wie hoehen.py)
import concurrent.futures as cf, os, urllib.request, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(HERE, '..', '..', 'free-route-airspace'); D = np.pi / 180; RE, XW, NW, P0, L0 = 6371.0, 2400.0, 1900.0, 48 * D, 12 * D
W, H, Z = 4096, 3243, 7; n = 2 ** Z; os.makedirs('/tmp/dem7', exist_ok=True)
def tile(c):
    p = '/tmp/dem7/%d_%d.png' % c
    for _ in range(4):
        try:
            if not os.path.exists(p):
                b = urllib.request.urlopen('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png' % ((Z,) + c), timeout=40).read(); open(p, 'wb').write(b)
            a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); return c, a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        except Exception as e: err = e; os.path.exists(p) and os.remove(p)
    raise err
ty = lambda la: int((1 - np.arcsinh(np.tan(la * D)) / np.pi) / 2 * n)
x0, x1, y0, y1 = int((-32 + 180) / 360 * n), int((58 + 180) / 360 * n), ty(67), ty(27)
M = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
with cf.ThreadPoolExecutor(12) as ex:
    for (x, y), a in ex.map(tile, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]): M[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a
h = np.zeros((H, W), np.float32); X = ((np.arange(W, dtype=np.float32) + 0.5) / W * 2 - 1) * XW
for j in range(0, H, 128):                                                        # Umkehrung der stereografischen Projektion, bilinear abgetastet
    N = (1 - (np.arange(j, min(H, j + 128), dtype=np.float32) + 0.5) / H * 2)[:, None] * NW; r = np.hypot(X, N) + 1e-6; c = 2 * np.arctan(r / (2 * RE)); sc, cc = np.sin(c), np.cos(c)
    la = np.arcsin(cc * np.sin(P0) + N * sc * np.cos(P0) / r); lo = L0 + np.arctan2(X * sc, r * np.cos(P0) * cc - N * np.sin(P0) * sc)
    u = np.clip(((lo / D + 180) / 360 * n - x0) * 256 - 0.5, 0, M.shape[1] - 2); v = np.clip(((1 - np.arcsinh(np.tan(la)) / np.pi) / 2 * n - y0) * 256 - 0.5, 0, M.shape[0] - 2)
    i, k = u.astype(int), v.astype(int); u -= i; v -= k; h[j:j + 128] = (M[k, i] * (1 - u) + M[k, i + 1] * u) * (1 - v) + (M[k + 1, i] * (1 - u) + M[k + 1, i + 1] * u) * v
rs = lambda a, w, q, m=Image.BICUBIC: np.asarray(Image.fromarray(a).resize((w, q), m))
soft = lambda a, f: rs(rs(a, W // f, H // f, Image.BOX), W, H)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
wat = rs(np.asarray(Image.open(os.path.join(K, 'karte-hoehe.webp')).convert('RGB'))[..., 1].astype(np.float32) / 255, W, H)
sea = np.maximum(ss(1.5, -1.5, h) * ss(0.12, 0.3, wat), ss(0.62, 0.8, wat)); lnd = np.maximum(h, 0)
col = np.asarray(Image.open(os.path.join(K, 'karte.webp')).convert('RGB').resize((W, H), Image.BICUBIC)).astype(np.float32) / 255
# Land: Farbe des Satellitenbilds, aufgehellt; Relief mit Licht aus Nordwesten, Täler etwas dunkler, Schnee auf den hohen Gipfeln
dk = ss(0.2, 0.1, col.mean(-1))[..., None] * (sea[..., None] < 0.5); col = col * (1 - dk) + np.array([0.24, 0.27, 0.12]) * dk; g = col ** 0.56; m = g.mean(-1, keepdims=True); g = m + (g - m) * 1.22; g = g * [1.02, 1.03, 0.92] + [0.02, 0.025, 0.0]
km = 2 * XW / W * 1000; gx = np.gradient(lnd, axis=1) / km * 7.5; gy = np.gradient(lnd, axis=0) / km * 7.5; nz = 1 / np.sqrt(gx * gx + gy * gy + 1); L = np.array([-0.55, -0.5, 0.67]); L /= np.linalg.norm(L)
sh = (-gx * L[0] - gy * L[1] + L[2]) * nz / L[2]; ao = np.clip((lnd - soft(lnd, 24)) / 900, -0.5, 0.5)
s = np.clip(0.36 + 0.64 * sh, 0.3, 1.5) * (1 + 0.36 * ao); N = (1 - (np.arange(H, dtype=np.float32) + 0.5) / H * 2)[:, None] * NW
snow = ss(0, 700, lnd - np.interp(N, [-1900, -400, 600, 1900], [3900, 2650, 1700, 900]).astype(np.float32) - 250 * ao); rock = ss(1200, 2600, lnd) * 0.4
for q, a in ((np.array([0.60, 0.56, 0.50]), rock), (np.array([0.95, 0.97, 1.0]), snow)): g = g * (1 - a[..., None]) + q * a[..., None]
g = np.clip(g, 0, 1) * (s[..., None] * np.where(s[..., None] < 1, [0.97, 0.99, 1.05], 1.0))
# Meer: hell über dem Schelf, tief blau über dem Becken, feines Relief am Grund
d = np.maximum(-h, 0); T = [0, 30, 120, 400, 1500, 3500, 5500]; P = np.array([[132, 178, 188], [104, 158, 176], [76, 134, 162], [50, 108, 146], [33, 88, 133], [23, 67, 112], [16, 50, 92]]) / 255.0
o = np.stack([np.interp(d, T, P[:, i]) for i in range(3)], -1).astype(np.float32); bx = np.gradient(h, axis=1) / km * 3; by = np.gradient(h, axis=0) / km * 3; o *= np.clip(1 + 0.35 * (-bx * L[0] - by * L[1]), 0.8, 1.2)[..., None]
a = sea[..., None]; Image.fromarray((np.clip(g * (1 - a) + o * a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(HERE, '..', 'relief.webp'), quality=80, method=4)
