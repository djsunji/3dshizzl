import json, urllib.request, urllib.parse, concurrent.futures as cf, numpy as np, os, sys, time
E0, E1, N0, N1, STEP = 2618000, 2758000, 1210000, 1306000, 250
NE = (E1 - E0) // STEP + 1; NN = (N1 - N0) // STEP + 1
def row(j):
    n = N1 - j * STEP
    p = f'/tmp/zh/dem/r{j:04d}.npy'
    if os.path.exists(p): return 0
    geom = json.dumps({"type": "LineString", "coordinates": [[E0, n], [E1, n]]})
    url = "https://api3.geo.admin.ch/rest/services/profile.json?" + urllib.parse.urlencode({"geom": geom, "sr": 2056, "nb_points": NE})
    for k in range(5):
        try:
            d = json.load(urllib.request.urlopen(url, timeout=20))
            ee = np.array([p_['easting'] for p_ in d], np.float64)
            hh = np.array([p_['alts'].get('COMB', np.nan) if p_['alts'] else np.nan for p_ in d], np.float64)
            if len(d) < NE * 0.9: raise Exception(f'len {len(d)}')
            a = np.interp(E0 + np.arange(NE) * STEP, ee, hh).astype(np.float32)
            np.save(p, a); return 1
        except Exception as e:
            err = e; time.sleep(1 + k)
    print('fail', j, err); return 0
if __name__ == '__main__':
    js = range(NN) if len(sys.argv) < 2 else [int(x) for x in sys.argv[1:]]
    with cf.ThreadPoolExecutor(3) as ex: n = sum(ex.map(row, js))
    print('rows', NN, 'cols', NE, 'fetched', n)
