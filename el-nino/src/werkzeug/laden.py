# Lädt die Rohdaten für klima.py: Monatsmittel 1979–2022 aus ERA5 (offener Bucket weatherbench2) und die Meerestemperatur in der Tiefe
# aus einem Ozeanmodell, das mit dem gemessenen Wind angetrieben ist (CMIP6 OMIP, NOAA GFDL-OM4p5B, letzter Umlauf 1948–2007).
# Aufruf: python3 -I laden.py <Zwischenspeicher> <Feld …>   (Felder siehe unten; braucht numpy und numcodecs; lädt rund 25 GB)
import concurrent.futures as cf, os, sys, time, urllib.request
import numpy as np
from numcodecs import Blosc
CACHE = sys.argv[1]; G = 'https://storage.googleapis.com/'
DAY = G + 'weatherbench2/datasets/era5_daily/1959-2023_01_10-1h-240x121_equiangular_with_poles_conservative.zarr/'
SIX = G + 'weatherbench2/datasets/era5/1959-2023_01_10-6h-64x32_equiangular_conservative.zarr/'
OCN = G + 'cmip6/CMIP6/OMIP/NOAA-GFDL/GFDL-OM4p5B/omip1/r1i1p1f1/Omon/thetao/gr/v20180701/'
Y0, Y1 = 1979, 2022; NM = (Y1 - Y0 + 1) * 12


def arr(u, shape, dt='<f4'):
    for k in range(6):
        try: return np.frombuffer(Blosc().decode(urllib.request.urlopen(u, timeout=120).read()), dt).reshape(shape)
        except Exception:
            if k == 5: raise
            time.sleep(2 ** k)


def monthly(url, per, chunk, tail, f=lambda a: a):
    """Monatsmittel aus Stücken zu chunk Schritten, per Schritte am Tag; tail = Name der übrigen Achsen, f wählt aus"""
    d0 = np.datetime64('1959-01-01'); a = int((np.datetime64(f'{Y0}-01-01') - d0).astype(int)) * per; b = int((np.datetime64(f'{Y1 + 1}-01-01') - d0).astype(int)) * per
    s = None; n = np.zeros(NM)

    def one(c):
        x = f(arr(url + f'{c}' + tail[0], (chunk,) + tail[1])); t = np.arange(c * chunk, (c + 1) * chunk); ok = (t >= a) & (t < b)
        m = (d0 + (t[ok] // per).astype('timedelta64[D]')).astype('datetime64[M]').astype(int) - (Y0 - 1970) * 12; x = x[ok]
        return [(k, x[m == k].sum(0, dtype='f8'), int((m == k).sum())) for k in np.unique(m)]
    with cf.ThreadPoolExecutor(12) as ex:
        for r in ex.map(one, range(a // chunk, (b - 1) // chunk + 1)):
            for k, v, q in r:
                if s is None: s = np.zeros((NM,) + v.shape)
                s[k] += v; n[k] += q
    return (s / n.reshape((-1,) + (1,) * (s.ndim - 1))).astype('f4')


def ocean():
    lat, lon, lev = arr(OCN + 'lat/0', (180,), '<f8'), arr(OCN + 'lon/0', (360,), '<f8'), arr(OCN + 'lev/0', (35,), '<f8')
    i0 = 3600 - (2007 - Y0 + 1) * 12; la = np.abs(lat) < 2.1; lo = (lon > 118) & (lon < 284); L = lev <= 520

    def one(c): x = arr(OCN + f'thetao/{c}.0.0.0', (13, 35, 180, 360)); x = np.where(np.abs(x) > 1e10, np.nan, x)[:, L][:, :, la][:, :, :, lo]; return c, np.nanmean(x, axis=2)
    with cf.ThreadPoolExecutor(4) as ex: R = dict(ex.map(one, range(i0 // 13, 3599 // 13 + 1)))
    X = np.concatenate([R[c] for c in sorted(R)]); X = X[i0 - (i0 // 13) * 13:][:3600 - i0]
    np.savez(os.path.join(CACHE, 'ocean.npz'), t=X.astype('f4'), lon=lon[lo], lev=lev[L])


T2, T3 = ('.0.0', (240, 121)), ('.0.0.0', (13, 64, 32))
NAMES = dict(sst='sea_surface_temperature', slp='mean_sea_level_pressure', t='2m_temperature', rain='total_precipitation_24hr', cloud='total_cloud_cover', u10='10m_u_component_of_wind')
os.makedirs(CACHE, exist_ok=True)
for k in sys.argv[2:]:
    p = os.path.join(CACHE, k + '.npy'); t0 = time.time()
    if os.path.exists(p) or os.path.exists(p[:-3] + 'npz'): continue
    if k == 'ocean': ocean()
    elif k in NAMES: np.save(p, monthly(DAY + NAMES[k] + '/', 1, 48, T2))
    elif k == 'v10': np.save(p, monthly(SIX + '10m_v_component_of_wind/', 4, 100, ('.0.0', (64, 32))))
    else: np.save(p, monthly(SIX + dict(u='u_component_of_wind', v='v_component_of_wind', w='vertical_velocity')[k] + '/', 4, 100, T3))
    print(k, round(time.time() - t0), 's', flush=True)
