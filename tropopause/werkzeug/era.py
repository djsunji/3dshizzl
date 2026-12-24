# Liest ERA5 (0,25°, 37 Druckflächen) aus dem offenen Bucket gcp-public-data-arco-era5 und rechnet daraus die Tropopause.
# Thermische Tropopause nach WMO (Verfahren von Reichler u. a. 2003), dynamische Tropopause bei 2 PVU.
import datetime as D, os, time, urllib.request
import numpy as np
from numcodecs import Blosc
B = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3/'
LV = np.array([1, 2, 3, 5, 7, 10, 20, 30, 50, 70, 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 775, 800, 825, 850, 875, 900, 925, 950, 975, 1000], float)
KAP, G, RD = 0.2857, 9.80665, 287.05
LONG = dict(t='temperature', z='geopotential', u='u_component_of_wind', v='v_component_of_wind', q='specific_humidity', o='ozone_mass_mixing_ratio', pv='potential_vorticity', cc='fraction_of_cloud_cover', tcc='total_cloud_cover')
def load(v, y, m, d, h, cache=None, step=1, lev=None):
    """Feld (Fläche, Breite Nord → Süd, Länge 0 → 360) zu einer Stunde; step dünnt das Gitter aus, lev wählt Flächen (Index)."""
    p = cache and os.path.join(cache, f'{v}_{y}{m:02d}{d:02d}{h:02d}_{step}.npy')
    if p and os.path.exists(p): return np.load(p)
    i = int((D.datetime(y, m, d, h) - D.datetime(1900, 1, 1)).total_seconds() // 3600); flat = v == 'tcc'
    for k in range(5):
        try: raw = urllib.request.urlopen(B + f'{LONG[v]}/{i}.' + ('0.0' if flat else '0.0.0'), timeout=180).read(); break
        except Exception:
            if k == 4: raise
            time.sleep(2 ** k)
    a = np.frombuffer(Blosc().decode(raw), '<f4').reshape((721, 1440) if flat else (37, 721, 1440))
    if not flat and lev is not None: a = a[lev]
    a = np.array(a[..., ::step, ::step]); p and np.save(p, a); return a
def wmo(T, Z, second=False):
    """Höhe (km), Temperatur (K) und Druck (hPa) der ersten Tropopause: tiefste Stelle, wo die Abnahme auf 2 K/km oder weniger sinkt und im Mittel über die 2 km darüber nicht mehr als 2 K/km beträgt.
    T, Z: (37, ...). Mit second=True dazu die Höhe der zweiten Tropopause (NaN, wenn es keine gibt)."""
    H = Z / G / 1000; n = len(LV); sh = T.shape[1:]; T = T.reshape(n, -1); H = H.reshape(n, -1); N = T.shape[1]; pk = LV ** KAP
    # Abnahme (K/km) zwischen den Flächen, linear in p^κ
    gam = -(T[:-1] - T[1:]) / (H[:-1] - H[1:]); hm = 0.5 * (H[:-1] + H[1:]); pm = (0.5 * (pk[:-1] + pk[1:])) ** (1 / KAP); pkm = 0.5 * (pk[:-1] + pk[1:])
    def suche(start):                                           # start: km, ab dieser Höhe suchen
        zt, Tt, pt = (np.full(N, np.nan) for _ in range(3)); offen = np.ones(N, bool)
        for k in range(n - 3, 5, -1):                           # von unten (hoher Druck) nach oben; k: Zwischenfläche über k+1
            if pm[k] > 550 or pm[k] < 45: continue
            a, b = gam[k + 1], gam[k]; hit = offen & (b <= 2)
            if not hit.any(): continue
            w = np.where(hit & (a > 2), (a - 2) / np.maximum(a - b, 1e-6), np.where(a > 2, 0, 1.0)); pkt = pkm[k + 1] + w * (pkm[k] - pkm[k + 1]); p = pkt ** (1 / KAP)
            j = k + 1; u = (pkt - pk[j]) / (pk[j - 1] - pk[j]); jj = np.where(u >= 0, j, j + 1); I = np.arange(N); u = (pkt - pk[jj]) / (pk[jj - 1] - pk[jj])
            z0 = H[jj, I] + u * (H[jj - 1, I] - H[jj, I]); T0 = T[jj, I] + u * (T[jj - 1, I] - T[jj, I]); ok = hit & (z0 >= start) & (z0 > 5)
            for q in range(k + 1, 4, -1):                        # mittlere Abnahme bis zu jeder Fläche in den 2 km darüber
                hq = H[q]; inn = (hq > z0 + 0.05) & (hq <= z0 + 2.0); ok &= ~(inn & ((T0 - T[q]) / np.maximum(hq - z0, .05) > 2))
            zt = np.where(ok, z0, zt); Tt = np.where(ok, T0, Tt); pt = np.where(ok, p, pt); offen &= ~ok
        return zt, Tt, pt
    zt, Tt, pt = suche(np.zeros(N)); r = [x.reshape(sh) for x in (zt, Tt, pt)]
    if second:                                                  # darüber muss die Abnahme irgendwo über 1 km wieder mehr als 3 K/km betragen
        st = np.full(N, np.inf)
        for k in range(n - 3, 6, -1):
            hit = np.isinf(st) & (hm[k] > zt + 1) & (gam[k] > 3); st = np.where(hit, hm[k], st)
        r.append(suche(np.where(np.isinf(st), 99, st))[0].reshape(sh))
    return r
def dyn(PV, Z, lat, lim=2.0):
    """Höhe (km), wo |PV| von oben her unter 2 PVU sinkt."""
    H = Z / G / 1000; P = np.abs(PV) * 1e6; out = np.full(H.shape[1:], np.nan)
    for k in range(9, 24):
        hit = np.isnan(out) & (P[k] < lim) & (P[k - 1] >= lim); u = (lim - P[k]) / np.maximum(P[k - 1] - P[k], 1e-6); out = np.where(hit, H[k] + u * (H[k - 1] - H[k]), out)
    return out
