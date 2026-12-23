# Holt Höhen der Blue Ridge westlich von Washington Dulles (Terrain Tiles auf AWS, Format Terrarium) und schreibt src/js/24-gelaende-daten.js.
# Netz gedreht: x entlang des Anflugs auf die Piste 12 von Dulles (rechtweisend 113,6°), z nach rechts, Ursprung an der Stelle, an der TWA 514
# den Mount Weather traf (39°04,6' N, 77°52,9' W). Ganze Meter, Differenz zum Nachbarn, 1 Byte je Punkt (sonst 127 und 2 Bytes).
# Aufruf: python3 situational-awareness/werkzeug/gelaende.py   (Zwischenspeicher in /tmp/dem)
import urllib.request, concurrent.futures as cf, os, base64, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
LA0, LO0, CRS, ZOOM = 39.0767, -77.8817, np.radians(113.6), 11
X0, X1, Z0, Z1, ST = -44000, 44000, -15000, 15000, 220
def get(j):
    p = f'/tmp/dem/{ZOOM}_{j[0]}_{j[1]}.png'
    if not os.path.exists(p): open(p, 'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{ZOOM}/{j[0]}/{j[1]}.png', timeout=40).read())
    return np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
os.makedirs('/tmp/dem', exist_ok=True)
nx, nz = (X1 - X0) // ST + 1, (Z1 - Z0) // ST + 1
X, Z = np.meshgrid(X0 + np.arange(nx) * ST, Z0 + np.arange(nz) * ST)
N = X * np.cos(CRS) - Z * np.sin(CRS); E = X * np.sin(CRS) + Z * np.cos(CRS)
la = LA0 + N / 111000; lo = LO0 + E / (111320 * np.cos(np.radians(LA0))); n = 256 * 2 ** ZOOM
px = (lo + 180) / 360 * n - 0.5; py = (1 - np.arcsinh(np.tan(np.radians(la))) / np.pi) / 2 * n - 0.5
c0, c1, r0, r1 = int(px.min() // 256), int(px.max() // 256) + 1, int(py.min() // 256), int(py.max() // 256) + 1
big = np.zeros(((r1 - r0 + 1) * 256, (c1 - c0 + 1) * 256), np.float32); jobs = [(c, r) for c in range(c0, c1 + 1) for r in range(r0, r1 + 1)]
with cf.ThreadPoolExecutor(8) as ex:
    for (c, r), a in zip(jobs, ex.map(get, jobs)): big[(r - r0) * 256:(r - r0 + 1) * 256, (c - c0) * 256:(c - c0 + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
u, v = px - c0 * 256, py - r0 * 256; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j
H = np.round((big[j, i] * (1 - a) + big[j, i + 1] * a) * (1 - b) + (big[j + 1, i] * (1 - a) + big[j + 1, i + 1] * a) * b).astype(int)
out = bytearray()
for q in range(nz):
    for p in range(nx):
        d = int(H[q, p] - (H[q, p - 1] if p else H[q - 1, p] if q else 0))
        if -127 <= d <= 126: out.append(d & 255)
        else: d += 32768; out += bytes([127, d >> 8, d & 255])
with open(os.path.join(HERE, '..', 'src', 'js', '24-gelaende-daten.js'), 'w') as f:
    f.write("// Echte Höhen der Blue Ridge westlich von Dulles (Terrain Tiles auf AWS: SRTM, 3DEP und andere), geschrieben von werkzeug/gelaende.py.\n// Meter über Meer; x (m) entlang des Anflugs 113,6°, z nach rechts, Ursprung an der Unfallstelle der TWA 514.\n")
    f.write(f"const GEL = {{ x0: {X0}, z0: {Z0}, st: {ST}, nx: {nx}, nz: {nz}, d: '{base64.b64encode(bytes(out)).decode()}' }};\n")
row = -Z0 // ST; print(nx, nz, len(out), 'max', H.max(), 'min', H.min()); print('Profil z=0 (km, ft):', [(int(X[row, k] / 1000), int(H[row, k] / 0.3048)) for k in range(0, nx, 8)]); print('nahe 0:', [(int(X[row, k]), int(H[row, k] / 0.3048)) for k in range(nx // 2 - 12, nx // 2 + 12)])
