# Schreibt src/js/08-zeichen.js: die Zeichen der Stationsmeldung (WMO) als Pfade, Mitte im Ursprung, y nach unten, 100 = halbes Geviert.
# Schrift «wx_symbols» aus MetPy (pip download metpy), nach dem OGC-Projekt WorldWeatherSymbols, CC BY 4.0. Braucht fonttools.
# Aufruf: python3 bodenkarte/werkzeug/zeichen.py <metpy/plots/fonts/wx_symbols.ttf>
import json, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
f = TTFont(sys.argv[1]); c = f.getBestCmap(); gs = f.getGlyphSet()
# Schlüsselzahl -> Zeichen, wie CodePointMapping in metpy/plots/wx_symbols.py
def mapping(num, start, fj=(), cj=()):
    fj, cj, p, R, code = list(fj), list(cj), start, [], 0
    while code < num:
        if cj and code >= cj[0][0]: k = cj.pop(0)[1]; R += [0] * k; code += k
        else:
            R.append(p)
            if fj and code >= fj[0][0]: p += fj.pop(0)[1]
            code += 1; p += 1
    return R
ww = mapping(100, 0xE9A2, [(7, 2), (93, 2), (94, 2), (95, 2), (97, 2)], [(0, 4)])
cl, cm, ch, a = mapping(10, 0xE933, [(7, 1)], [(0, 1)]), mapping(10, 0xE93D, (), [(0, 1)]), mapping(10, 0xE946, (), [(0, 1)]), mapping(9, 0xE900)
want = {'w%d' % k: ww[k] for k in (10, 17, 50, 60, 70, 28, 20, 21, 22, 25, 29, 41, 45, 51, 53, 61, 63, 65, 71, 73, 80, 81, 85, 86, 95, 96)}
for k in range(1, 10): want.update({'l%d' % k: cl[k], 'm%d' % k: cm[k], 'h%d' % k: ch[k]})
for k in range(9): want['a%d' % k] = a[k]
O, q = {}, 100 / 512
for k, u in want.items():
    g = c[u]; b = BoundsPen(gs); gs[g].draw(b); x0, y0, x1, y1 = b.bounds; s = SVGPathPen(gs, ntos=lambda v: str(int(round(v))))
    gs[g].draw(TransformPen(s, (q, 0, 0, -q, -(x0 + x1) / 2 * q, (y0 + y1) / 2 * q))); O[k] = [round((x1 - x0) * q), round((y1 - y0) * q), s.getCommands()]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'js', '08-zeichen.js')
open(out, 'w').write('// Zeichen der Stationsmeldung (WMO), Mitte im Ursprung: [Breite, Höhe, Pfad]; w = ww, l/m/h = CL/CM/CH, a = Drucktendenz. Erzeugt mit werkzeug/zeichen.py.\n// World Weather Symbols, OGC MetOcean DWG, CC BY 4.0 (github.com/OGCMetOceanDWG/WorldWeatherSymbols), über die Schrift von MetPy.\nconst GLY = ' + json.dumps(O, separators=(',', ':')) + ';\n')
print(len(O), 'Zeichen', os.path.getsize(out), 'Bytes')
