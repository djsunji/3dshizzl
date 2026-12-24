"""Schreibt runway-numbers/src/js/04-feld.js aus der IGRF-14-Tabelle (IAGA, igrf14coeffs.txt, z. B. aus dem PyPI-Paket pyIGRF14).
Aufruf: python3 -I runway-numbers/werkzeug/feld.py igrf14coeffs.txt"""
import sys, json, os
rows = [l.split() for l in open(sys.argv[1]) if l[:2] in ('g ', 'h ') and l.split()[1].isdigit()]
head = next(l.split() for l in open(sys.argv[1]) if l.startswith('g/h'))
years = [float(y) for y in head[3:-1]]
v = {(r[0], int(r[1]), int(r[2])): [float(x) for x in r[3:]] for r in rows}
N = max(k[1] for k in v)
c = [[] for _ in years] + [[]]
for n in range(1, N + 1):
    for m in range(n + 1):
        for t in 'gh':
            a = v.get((t, n, m), [0.0] * (len(years) + 1))
            for i in range(len(years)): c[i].append(round(a[i], 1))
            c[-1].append(round(a[len(years) - 1] + 5 * a[len(years)], 1))   # 2030 aus der jährlichen Änderung
y = [int(x) for x in years] + [int(years[-1]) + 5]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'js', '04-feld.js')
open(out, 'w').write('// International Geomagnetic Reference Field IGRF-14 (IAGA), 1900 to 2030\nconst FELD = ' + json.dumps(dict(y=y, n=N, c=c), separators=(',', ':')).replace('.0,', ',').replace('.0]', ']') + ';\n')
print(y[0], y[-1], len(y), 'Epochen, Grad', N, os.path.getsize(out), 'Bytes')
