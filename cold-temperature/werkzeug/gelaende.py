# Holt Höhen (Copernicus DEM, 30 m) und ein Winterbild (Sentinel-2, 5.3.2024, 10 m) rund um Bardufoss (Norwegen) und schreibt
# bardufoss-data.js (Höhenraster) und bardufoss-*.webp. Lage: UTM 33N, Nullpunkt = Pistenanfang 28; x = Ost, z = Süd in km (Gitternord).
# Aufruf: python3 cold-temperature/werkzeug/gelaende.py [daten]   (braucht rasterio, numpy, pillow)
import os, base64, json, numpy as np, rasterio
from concurrent.futures import ThreadPoolExecutor as Pool
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin
from rasterio.windows import from_bounds
from PIL import Image
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
E0, N0 = 642450.0, 7664290.0                           # Schwelle 28, aus dem Satellitenbild
AX, LEN, ELEV = 106.1, 2.85, 76.2                     # Richtung der Piste hinaus nach Osten (Gitter), Länge km, Höhe m im Modell (250 ft)
IN = (-22.0, 42.0, -32.0, 32.0); NIN = 801             # innen: 64 × 64 km, 80 m
OUT = 72.0; NOUT = 289                                 # aussen: 144 × 144 km, 500 m
S2 = '/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/33/W/XS/2024/3/S2B_33WXS_20240305_0_L2A/'
def dem(x0, z0, d, n):                                 # Raster mit n × n Punkten, Punkt (0,0) bei x0/z0
    T = from_origin(E0 + (x0 - d / 2) * 1000, N0 - (z0 - d / 2) * 1000, d * 1000, d * 1000)
    def one(q):
        k = f'Copernicus_DSM_COG_10_N{q[0]:02d}_00_E{q[1]:03d}_00_DEM'; D = np.full((n, n), -999, np.float32)
        try:
            with rasterio.open(f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{k}/{k}.tif') as s: reproject(rasterio.band(s, 1), D, dst_transform=T, dst_crs='EPSG:32633', resampling=Resampling.average if d > 0.1 else Resampling.bilinear, dst_nodata=-999)
        except Exception as e: print(k, e)
        return D
    with Pool(6) as ex: H = np.max(list(ex.map(one, [(a, b) for a in (68, 69) for b in range(16, 21)])), axis=0)
    H[H < 0] = 0; return H
def pack(H):                                           # Vorhersage links + oben - links oben, Rest in 1 Byte, sonst 127 und 2 Bytes
    h = np.round(H).astype(int); out = bytearray(); n, m = h.shape
    for j in range(n):
        for i in range(m):
            p = h[j, i - 1] + h[j - 1, i] - h[j - 1, i - 1] if i and j else h[j, i - 1] if i else h[j - 1, i] if j else 0
            d = int(h[j, i] - p)
            if -127 <= d <= 126: out.append(d & 255 if d >= 0 else (d + 256))
            else: out.append(127); d += 32768; out += bytes([d >> 8, d & 255])
    return base64.b64encode(bytes(out)).decode()
def bild(x0, x1, z0, z1, w, h):                        # Rot, Grün, Blau als Reflexion, für tiefen Winter abgestimmt
    def b(k):
        with rasterio.open(S2 + k + '.tif') as s: return s.read(1, window=from_bounds(E0 + x0 * 1000, N0 - z1 * 1000, E0 + x1 * 1000, N0 - z0 * 1000, s.transform), out_shape=(h, w), resampling=Resampling.average, boundless=True, fill_value=0).astype(np.float32)
    with Pool(3) as ex: a = np.stack(list(ex.map(b, ['B04', 'B03', 'B02'])), 2)
    v = np.clip((a - 900) / 10500, 0, 1.35); l = v.mean(2, keepdims=True); v = l + (v - l) * 0.8     # weniger Blaustich im Schatten
    v = v / (0.30 + v) * 1.22                                                                       # Schnee nicht ausbrennen, Schatten aufhellen
    return (255 * np.clip(v, 0, 1) ** 0.95).astype(np.uint8)
if __name__ == '__main__':
    d = (IN[1] - IN[0]) / (NIN - 1); Hi = dem(IN[0], IN[2], d, NIN); Ho = dem(-OUT, -OUT, 2 * OUT / (NOUT - 1), NOUT)
    X, Z = np.meshgrid(np.linspace(IN[0], IN[1], NIN), np.linspace(IN[2], IN[3], NIN)); a = np.radians(AX); s = X * np.sin(a) - Z * np.cos(a); l = np.abs(X * np.cos(a) + Z * np.sin(a))
    w = np.clip((0.5 - np.hypot(np.maximum(np.maximum(s - 0.35, -LEN - 0.25 - s), 0), np.maximum(l - 0.12, 0))) / 0.35, 0, 1); Hi = Hi * (1 - w) + ELEV * w      # Piste flach
    open(os.path.join(HERE, 'bardufoss-data.js'), 'w').write('/* Höhen: Copernicus DEM GLO-30 (AWS Open Data). Raster siehe werkzeug/gelaende.py */\nwindow.BARDUFOSS=' + json.dumps({'in': {'x0': IN[0], 'z0': IN[2], 'd': d, 'n': NIN, 'b': pack(Hi)}, 'out': {'x0': -OUT, 'z0': -OUT, 'd': 2 * OUT / (NOUT - 1), 'n': NOUT, 'b': pack(Ho)}}, separators=(',', ':')) + ';\n')
    import sys
    for name, box, q in [] if "daten" in sys.argv else [('bardufoss-bild', (*IN, 4096, 4096), 74), ('bardufoss-nah', (-5.0, 19.0, -5.0, 9.0, 2400, 1400), 80)]:
        p = os.path.join(HERE, name + '.webp'); Image.fromarray(bild(*box)).save(p, quality=q, method=6); print(name, os.path.getsize(p) // 1024, 'KB')
