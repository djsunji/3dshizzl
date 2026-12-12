"""Farbbilder für Streifen (0.5 km) und Umgebungskarte (2 km): Blue Marble + Höhenfarben + Schummerung, Meer nach Tiefe.
Bild: Spalten = Strecke (along), Zeilen = quer, oben = +quer (rechts der Flugrichtung, NNW).
Aufruf (aus flugprofil/werkzeug, nach korridor.py): python3 relief.py ../../navigationsglobus/earth.webp .."""
import sys, os, json, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
earth, out = sys.argv[1:3]
E = np.asarray(Image.open(earth).convert('RGB'), np.float32); eh, ew = E.shape[:2]
def bm(LAT, LON):
    fx = (LON + 180) / 360 * ew - 0.5; fy = (90 - LAT) / 180 * eh - 0.5
    return np.stack([map_coordinates(E[..., c], [fy, fx], order=1, mode='wrap') for c in range(3)], -1)
RAMP = [(-1, (112, 150, 92)), (300, (128, 158, 96)), (700, (158, 164, 108)), (1200, (172, 158, 118)), (1800, (156, 140, 114)), (2500, (146, 138, 130)), (3100, (205, 206, 212)), (4000, (246, 248, 251))]
def hyps(h):
    xs = np.array([r[0] for r in RAMP], np.float32); out = np.zeros(h.shape + (3,), np.float32)
    for c in range(3): out[..., c] = np.interp(h, xs, np.array([r[1][c] for r in RAMP], np.float32))
    return out
def colorize(H, LAT, LON, cell_km, zf):
    h = H.copy(); land = h > 0.5
    C = bm(LAT, LON)
    col = C * 0.55 + hyps(h) * 0.45
    col = col * 1.12
    hl = np.where(land, h, 0)
    gx, gy = np.gradient(gaussian_filter(hl, 0.6), cell_km * 1000.0)   # gx entlang (Spalten des Ergebnisses), gy quer (+ nach oben im Bild)
    # Licht von links oben im Bild: Azimut so, dass es von der Zürcher Seite und von Nordnordwest kommt
    lx, ly, lz = -0.45, -0.6, 0.66   # Licht von der Zürcher Seite und von Südsüdost: in der Hauptansicht (Blick nach Südsüdost) oben links
    nx_, ny_, nz_ = -gx * zf, -gy * zf, np.ones_like(gx)
    n = np.sqrt(nx_ ** 2 + ny_ ** 2 + 1); hs = np.clip((nx_ * lx + ny_ * ly + nz_ * lz) / n, 0, 1)
    shade = 0.42 + 0.78 * hs
    col = col * shade[..., None]
    snow = np.clip((h - 2700) / 900, 0, 1)[..., None]
    col = col * (1 - snow * 0.7) + np.array([244, 246, 250], np.float32) * snow * 0.7 * np.clip(shade[..., None] * 1.05, 0, 1.15)
    d = np.clip(-h / 3500, 0, 1) ** 0.6
    sea = np.array([86, 150, 200], np.float32) * (1 - d[..., None]) + np.array([22, 62, 122], np.float32) * d[..., None]
    coast = distance_transform_edt(~land) * cell_km
    sea = sea + np.array([40, 40, 30], np.float32) * np.clip(1 - coast / 12, 0, 1)[..., None]
    col = np.where(land[..., None], col, sea)
    return np.clip(col, 0, 255)
def to_img(col):  # [along, quer] -> Bild (Zeilen quer, oben = +quer)
    return np.transpose(col, (1, 0, 2))[::-1]
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
S = np.load(O + '/strip.npy'); SL = np.load(O + '/strip-lat.npy'); SO = np.load(O + '/strip-lon.npy'); sm = json.load(open(O + '/strip.json'))
M = np.load(O + '/map.npy'); ML = np.load(O + '/map-lat.npy'); MO = np.load(O + '/map-lon.npy'); mm = json.load(open(O + '/map.json'))
cs = colorize(S, SL, SO, 0.5, 3.0)
cm = colorize(M, ML, MO, 2.0, 7.0)
def dim(c): g = c.mean(-1, keepdims=True); return (c * 0.78 + g * 0.22) * 0.9
# Streifen: Ränder weich in die gedämpfte Karte überblenden
nx, nz = S.shape; ia = np.arange(nx) * 0.5 - sm['before_km']; ic = np.arange(nz) * 0.5 - sm['half_km']
L = sm['length_km']
ea = np.minimum(ia + sm['before_km'], L + sm['after_km'] - ia); ec = sm['half_km'] - np.abs(ic)
w = np.clip(np.minimum(ea[:, None], ec[None, :]) / 70.0, 0, 1); w = w * w * (3 - 2 * w)
cs = dim(cs) * (1 - w[..., None]) + cs * w[..., None]
Image.fromarray(to_img(cs).astype(np.uint8)).save(out + '/fp-relief.webp', 'WEBP', quality=82, method=6)
# Karte: gedämpft, Ränder ausblenden (Alpha)
cmd = dim(cm)
nx2, nz2 = M.shape; ea2 = np.minimum(np.arange(nx2), nx2 - 1 - np.arange(nx2)) * 2.0; ec2 = np.minimum(np.arange(nz2), nz2 - 1 - np.arange(nz2)) * 2.0
a = np.clip(np.minimum(ea2[:, None], ec2[None, :]) / 320.0, 0, 1); a = a * a * (3 - 2 * a)
rgba = np.concatenate([cmd, a[..., None] * 255], -1)
Image.fromarray(to_img(rgba).astype(np.uint8), 'RGBA').save(out + '/fp-map.webp', 'WEBP', quality=80, method=6)
Image.fromarray(to_img(cs).astype(np.uint8)).resize((1012, 260)).save(out + '/strip-preview.png')
Image.fromarray(to_img(cmd).astype(np.uint8)).resize((781, 500)).save(out + '/map-preview.png')
print('ok')
